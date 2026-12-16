/**
 * ReDoS stress tests: every validator gets long, deliberately awkward input
 * and must finish quickly. A pattern that backtracks badly shows up here as a
 * slow test, even when it looks harmless when you read it.
 *
 * Inputs sit just under MAX_INPUT_LENGTH (the longest a pattern will run on)
 * and, separately, far over it (which must be rejected before any regex runs).
 * The time limit is generous so slow CI machines don't cause false failures:
 * the safe patterns take about 1 ms, and the 0.5.2 between() bug took ~200 ms
 * at this length.
 */
const { validators, BaseValidator, detectCardBrand } = require('../src/index');
const { MAX_INPUT_LENGTH } = require('../src/utils/safeRegex');

const LIMIT_MS = 100;
const N = MAX_INPUT_LENGTH - 10;
const HUGE = 100000;

const timed = (fn) => {
  const start = process.hrtime.bigint();
  const result = fn();
  const ms = Number(process.hrtime.bigint() - start) / 1e6;
  return { ms, result };
};

const cases = [
  [
    'email: many local chars then @',
    () => validators.email('a@' + 'a'.repeat(N) + '@')
  ],
  [
    'email: dotted domain then @',
    () => validators.email('a'.repeat(N / 2) + '@' + 'a.'.repeat(N / 4) + '@')
  ],
  ['email: repeated @a', () => validators.email('a' + '@a'.repeat(N / 2))],
  [
    'url: long host then space',
    () => validators.url('http://a' + 'a'.repeat(N) + ' x')
  ],
  ['url: long numeric port', () => validators.url('http://a:' + '9'.repeat(N))],
  [
    'url: long authority before query',
    () => validators.url('http://' + 'a'.repeat(N - 8) + ':x?y')
  ],
  ['phone us: long digits', () => validators.phone('1'.repeat(N))],
  ['phone in: long digits', () => validators.phone('9'.repeat(N), 'in')],
  [
    'phone uk: long zeros then a digit',
    () => validators.phone('0'.repeat(N) + '1', 'uk')
  ],
  [
    'phone de: long zeros then a digit',
    () => validators.phone('0'.repeat(N) + '1', 'de')
  ],
  [
    'phone ca: long digits after the country prefix',
    () => validators.phone('15' + '5'.repeat(N), 'ca')
  ],
  [
    'phone au: long digits after the trunk prefix',
    () => validators.phone('02' + '9'.repeat(N), 'au')
  ],
  [
    'phone fr: long digits after the trunk prefix',
    () => validators.phone('01' + '9'.repeat(N), 'fr')
  ],
  [
    'phone international: long digits',
    () => validators.phone('+1' + '2'.repeat(N), 'international')
  ],
  [
    'phone simple: long digits',
    () => validators.phone('3'.repeat(N), 'simple')
  ],
  ['creditCard: long digits', () => validators.creditCard('4'.repeat(N))],
  ['creditCard: long dashes', () => validators.creditCard('4-'.repeat(N / 2))],
  [
    'cardExpiry: long digits then x',
    () => validators.cardExpiry('1'.repeat(N) + 'x')
  ],
  [
    'cardExpiry: long spaces then x',
    () => validators.cardExpiry('12/28' + ' '.repeat(N - 5) + 'x')
  ],
  ['cvv: long digits then x', () => validators.cvv('1'.repeat(N) + 'x')],
  ['zipCode uk: long letters', () => validators.zipCode('A'.repeat(N), 'uk')],
  [
    'zipCode ca: repeated A1',
    () => validators.zipCode('A1'.repeat(N / 2), 'ca')
  ],
  ['zipCode in: long digits', () => validators.zipCode('1'.repeat(N), 'in')],
  ['zipCode fr: long digits', () => validators.zipCode('1'.repeat(N), 'fr')],
  ['zipCode nl: long digits', () => validators.zipCode('1'.repeat(N), 'nl')],
  ['uuid: long hex', () => validators.uuid('a'.repeat(N))],
  ['uuid: repeated groups', () => validators.uuid('aaaaaaaa-'.repeat(N / 9))],
  ['email: many dots', () => validators.email('a' + '.'.repeat(N) + '@b.co')],
  [
    'password: long lowercase',
    () => validators.password('a'.repeat(N), { requireSpecialChars: true })
  ],
  [
    'alphanumeric: long then !',
    () => validators.alphanumeric('a'.repeat(N) + '!')
  ],
  ['numeric: long then x', () => validators.numeric('1'.repeat(N) + 'x')],
  [
    'between: long digits then x',
    () => new BaseValidator('1'.repeat(N) + 'x').between(1, 2)
  ],
  [
    'between: long digits, dot, digits then x',
    () =>
      new BaseValidator(
        '1'.repeat(N / 2) + '.' + '1'.repeat(N / 2) + 'x'
      ).between(1, 2)
  ],
  [
    'between: long spaces then x',
    () => new BaseValidator(' '.repeat(N) + 'x').between(1, 2)
  ],
  [
    'between: long exponent then x',
    () => new BaseValidator('1e' + '1'.repeat(N) + 'x').between(1, 2)
  ]
];

describe('ReDoS stress: input just under the length limit', () => {
  test.each(cases)('%s finishes quickly and is rejected', (_name, make) => {
    const { ms, result } = timed(() => make().validate());
    expect(result.isValid).toBe(false);
    expect(ms).toBeLessThan(LIMIT_MS);
  });
});

describe('ReDoS stress: input far over the length limit', () => {
  test.each([
    ['email', () => validators.email('a@' + 'a'.repeat(HUGE) + '@')],
    [
      'email (dotted domain)',
      () => validators.email('a@' + 'a.'.repeat(HUGE / 2) + '@')
    ],
    ['zipCode fr', () => validators.zipCode('1'.repeat(HUGE), 'fr')],
    ['uuid', () => validators.uuid('a'.repeat(HUGE))],
    ['url', () => validators.url('http://' + 'a'.repeat(HUGE) + ' ')],
    ['zipCode', () => validators.zipCode('1'.repeat(HUGE), 'us')],
    ['cardExpiry', () => validators.cardExpiry('1'.repeat(HUGE))],
    ['cvv', () => validators.cvv('1'.repeat(HUGE))],
    ['between', () => new BaseValidator('1'.repeat(HUGE) + 'x').between(1, 2)],
    [
      'between (valid-looking number)',
      () => new BaseValidator('1'.repeat(HUGE)).between(1, 2)
    ]
  ])('%s is rejected quickly', (_name, make) => {
    const { ms, result } = timed(() => make().validate());
    expect(result.isValid).toBe(false);
    expect(ms).toBeLessThan(LIMIT_MS);
  });
});

describe('ReDoS stress: detectCardBrand', () => {
  test.each([
    ['long digits', '4'.repeat(N)],
    ['long dashes', '4-'.repeat(N / 2)],
    ['long non-digits', 'a'.repeat(N)],
    ['huge input', '4'.repeat(HUGE)]
  ])('%s finishes quickly', (_name, input) => {
    const { ms } = timed(() => detectCardBrand(input));
    expect(ms).toBeLessThan(LIMIT_MS);
  });
});
