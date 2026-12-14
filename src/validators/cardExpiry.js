const { BaseValidator } = require('../core/BaseValidator');
const { safeRegexTestSync } = require('../utils/safeRegex');

const MAX_MONTHS_AHEAD = 20 * 12;

const cardExpiry = (value, { now } = {}) => {
  return new BaseValidator(value)
    .required('Expiry date is required')
    .custom((val) => {
      // required() already reports a missing value
      if (val === null || val === undefined || val === '') {
        return true;
      }

      const text = String(val).replace(/\s/g, '');

      // MM/YY, MM/YYYY or MMYY
      if (!safeRegexTestSync(/^\d\d(\/\d\d|\/\d{4}|\d\d)$/, text)) {
        return 'Invalid expiry date';
      }

      const month = Number(text.slice(0, 2));

      if (month < 1 || month > 12) {
        return 'Invalid expiry date';
      }

      // A card works until the end of its expiry month, so compare whole months
      const yearText = text.slice(2).replace('/', '');
      const year = Number(yearText.length === 2 ? `20${yearText}` : yearText);
      const today = now === undefined ? new Date() : now;
      const monthsLeft =
        (year - today.getFullYear()) * 12 + month - 1 - today.getMonth();

      if (monthsLeft < 0) {
        return 'Card has expired';
      }

      // Written so that an invalid `now` (NaN) is refused too
      return monthsLeft <= MAX_MONTHS_AHEAD || 'Invalid expiry date';
    });
};

module.exports = { cardExpiry };
