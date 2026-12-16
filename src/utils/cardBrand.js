const { safeRegexTestSync, MAX_INPUT_LENGTH } = require('./safeRegex');

/**
 * Card brands detected from the leading digits (IIN prefix) of a card number.
 * Each brand lists the number lengths its cards use. The first matching
 * brand wins, so keep the order.
 */
const brandRules = [
  { brand: 'amex', pattern: /^3[47]/, lengths: [15] },
  {
    brand: 'diners',
    pattern: /^(?:30[0-5]|3095|36|38|39)/,
    lengths: [14, 15, 16, 17, 18, 19]
  },
  {
    brand: 'jcb',
    pattern: /^35(?:2[89]|[3-8]\d)/,
    lengths: [16, 17, 18, 19]
  },
  { brand: 'visa', pattern: /^4/, lengths: [13, 16, 19] },
  {
    brand: 'mastercard',
    pattern: /^(?:5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/,
    lengths: [16]
  },
  {
    brand: 'discover',
    pattern: /^(?:6011|64[4-9]|65)/,
    lengths: [16, 17, 18, 19]
  },
  { brand: 'unionpay', pattern: /^62/, lengths: [16, 17, 18, 19] }
];

/**
 * Returns the card brand for a number's leading digits, or null.
 * Works on partial input (e.g. '4' is visa), ignores spaces and dashes,
 * and returns null for anything that is not all digits.
 */
const detectCardBrand = (number) => {
  if (number === null || number === undefined) {
    return null;
  }

  const digits = String(number).replace(/[\s-]/g, '');

  if (digits.length > MAX_INPUT_LENGTH) {
    return null;
  }

  if (!safeRegexTestSync(/^\d+$/, digits)) {
    return null;
  }

  const rule = brandRules.find(({ pattern }) => pattern.test(digits));

  return rule ? rule.brand : null;
};

/**
 * Returns the number lengths a brand uses, or null when the brand is unknown.
 */
const getBrandLengths = (brand) => {
  const rule = brandRules.find((candidate) => candidate.brand === brand);

  return rule ? rule.lengths : null;
};

module.exports = { detectCardBrand, getBrandLengths };
