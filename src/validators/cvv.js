const { BaseValidator } = require('../core/BaseValidator');
const { safeRegexTestSync } = require('../utils/safeRegex');
const { getBrandLengths } = require('../utils/cardBrand');

const cvv = (value, { brand } = {}) => {
  // detectCardBrand() returns null for an unknown card, so null means "any"
  const hasBrand = brand !== null && brand !== undefined;
  const key = String(brand).toLowerCase();

  return new BaseValidator(value).required('CVV is required').custom((val) => {
    // required() already reports a missing value
    if (val === null || val === undefined || val === '') {
      return true;
    }

    if (hasBrand && !getBrandLengths(key)) {
      return `Unsupported card brand: ${brand}`;
    }

    const brandRegex = key === 'amex' ? /^\d{4}$/ : /^\d{3}$/;
    const regex = hasBrand ? brandRegex : /^\d{3,4}$/;

    return safeRegexTestSync(regex, String(val)) || 'Invalid CVV';
  });
};

module.exports = { cvv };
