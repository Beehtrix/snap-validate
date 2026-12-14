const { BaseValidator } = require('../core/BaseValidator');
const { MAX_INPUT_LENGTH } = require('../utils/safeRegex');

// RFC 5321 and RFC 1035 limits. Mail servers refuse anything longer.
const MAX_LOCAL_LENGTH = 64;
const MAX_LABEL_LENGTH = 63;
const MAX_ADDRESS_LENGTH = 254;

const isBadLength = (v) => {
  const at = v.indexOf('@');
  const domain = v.slice(at + 1);
  return (
    v.length > MAX_ADDRESS_LENGTH ||
    at > MAX_LOCAL_LENGTH ||
    domain.split('.').some((label) => label.length > MAX_LABEL_LENGTH)
  );
};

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
        (!v.includes('..') &&
          !v.startsWith('.') &&
          !v.endsWith('.') &&
          !v.includes('.@') &&
          !v.includes('@.') &&
          !isBadLength(v) &&
          // the domain needs at least one dot: 'a@b' isn't deliverable
          v.slice(v.indexOf('@') + 1).includes('.')),
      'Invalid email format'
    );
};

module.exports = { email };
