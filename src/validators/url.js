const { BaseValidator } = require('../core/BaseValidator');
const { MAX_INPUT_LENGTH } = require('../utils/safeRegex');

const urlRegex = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i;

const hasValidPort = (value) => {
  const text = String(value);
  // The pattern rule already reports oversized or malformed URLs.
  if (text.length > MAX_INPUT_LENGTH || !urlRegex.test(text)) return true;

  const start = text.indexOf('://');
  const [authority] = text.slice(start + 3).split(/[/?#]/, 1);
  const host = authority.slice(authority.lastIndexOf('@') + 1);
  // Skip colons inside a bracketed IPv6 address.
  const hostStart = host.startsWith('[') ? host.indexOf(']') + 1 : 0;
  const separator = host.indexOf(':', hostStart);
  if (separator < 0 || separator === host.length - 1) return true;

  const port = host.slice(separator + 1);
  return /^\d+$/.test(port) && Number(port) <= 65535;
};

const url = (value) => {
  return new BaseValidator(value)
    .required('URL is required')
    .pattern(urlRegex, 'Invalid URL format')
    .custom(hasValidPort, 'Invalid URL format');
};

module.exports = { url };
