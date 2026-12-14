/**
 * Snap Validate - Enhanced Lightweight validator library
 * Standard Schema Integration
 */

const { BaseValidator } = require('./core/BaseValidator');
const { ValidationResult } = require('./core/ValidationResult');
const validators = require('./validators');
const { validate, validateAsync } = require('./schema/validate');
const {
  safeRegexTest,
  safeRegexTestSync,
  isRegexSafe
} = require('./utils/safeRegex');
const { toStandardSchema } = require('./standard');
const { safeParse, safeParseAsync } = require('./parse');
const { detectCardBrand } = require('./utils/cardBrand');

module.exports = {
  BaseValidator,
  ValidationResult,
  validators,
  validate,
  validateAsync,
  toStandardSchema,
  safeRegexTest,
  safeRegexTestSync,
  isRegexSafe,
  safeParse,
  safeParseAsync,
  detectCardBrand
};
