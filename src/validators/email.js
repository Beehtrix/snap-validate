const { BaseValidator } = require('../core/BaseValidator');
const { MAX_INPUT_LENGTH } = require('../utils/safeRegex');

const email = (value) => {
  // One @ with something on each side. Neither side can contain an @, so
  // there's only one way to match and a long non-address fails in linear
  // time. (The earlier `[^\s@]+\.[^\s@]+` could split a dotted domain many
  // ways, which got slow near the length limit.) The dot rules are checked
  // below with plain string tests.
  const emailRegex = /^[^\s@]+@[^\s@]+$/;
  return new BaseValidator(value)
    .transform((v) => (typeof v === 'string' ? v.trim().toLowerCase() : v))
    .required('Email is required')
    .pattern(emailRegex, 'Invalid email format')
    .custom(
      (v) =>
        typeof v !== 'string' ||
        // pattern() has already reported too-long or badly formed values.
        // Check the length first so the regex never runs on huge input.
        v.length > MAX_INPUT_LENGTH ||
        !emailRegex.test(v) ||
        // RFC 5321 limits the local part to 64 characters and the whole
        // address to 254; RFC 1035 limits each domain label to 63.
        (v.length <= 254 &&
          v.slice(0, v.indexOf('@')).length <= 64 &&
          v
            .slice(v.indexOf('@') + 1)
            .split('.')
            .every((label) => label.length <= 63) &&
          !v.includes('..') &&
          !v.startsWith('.') &&
          !v.endsWith('.') &&
          !v.includes('.@') &&
          !v.includes('@.') &&
          // a domain label can't start or end with a hyphen (RFC 1035), so
          // 'a@-bad-.com' can never receive mail
          !v
            .slice(v.indexOf('@') + 1)
            .split('.')
            .some((label) => label.startsWith('-') || label.endsWith('-')) &&
          // the domain needs at least one dot: 'a@b' isn't deliverable
          v.slice(v.indexOf('@') + 1).includes('.')),
      'Invalid email format'
    );
};

module.exports = { email };
