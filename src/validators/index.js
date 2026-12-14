const { email } = require('./email');
const { phone } = require('./phone');
const { creditCard } = require('./creditCard');
const { cardExpiry } = require('./cardExpiry');
const { cvv } = require('./cvv');
const { url } = require('./url');
const { password } = require('./password');
const { alphanumeric } = require('./alphanumeric');
const { numeric } = require('./numeric');
const { zipCode } = require('./zipCode');
const { uuid } = require('./uuid');

module.exports = {
  email,
  phone,
  creditCard,
  cardExpiry,
  cvv,
  url,
  password,
  alphanumeric,
  numeric,
  zipCode,
  uuid
};
