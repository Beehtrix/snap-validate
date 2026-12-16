# Snap Validate ⚡

**Form-ready validators for email, phone, credit card, postcode and password rules.** One function call each, readable error messages, zero dependencies, under 6 KB.

[![npm version](https://img.shields.io/npm/v/snap-validate.svg?style=flat-square)](https://www.npmjs.com/package/snap-validate)
[![CI](https://github.com/aniru-dh21/snap-validate/actions/workflows/ci.yml/badge.svg)](https://github.com/aniru-dh21/snap-validate/actions/workflows/ci.yml)
[![npm bundle size](https://img.shields.io/bundlephobia/minzip/snap-validate?style=flat-square)](https://bundlephobia.com/package/snap-validate@latest)
[![Codecov](https://img.shields.io/codecov/c/github/aniru-dh21/snap-validate?style=flat-square)](https://codecov.io/gh/aniru-dh21/snap-validate)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

```javascript
import { validators } from 'snap-validate';

validators.phone('(555) 123-4567').validate().isValid;           // true
validators.creditCard('4111 1111 1111 1111').validate().isValid; // true (Luhn-checked)
validators.zipCode('SW1A 1AA', 'uk').validate().isValid;         // true
validators.password('hunter2').validate().errors;
// ['Password must be at least 8 characters',
//  'Password must contain at least one uppercase letter']
```

### Drop it into your form library

snap-validate implements [Standard Schema](https://standardschema.dev), so it plugs into React Hook Form, TanStack Form, tRPC, Hono and other compatible tools without an adapter:

```javascript
import { useForm } from 'react-hook-form';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { validators, toStandardSchema } from 'snap-validate';

const signup = toStandardSchema({
  email: validators.email,
  phone: (value) => validators.phone(value),
  password: validators.password
});

const form = useForm({ resolver: standardSchemaResolver(signup) });
// errors.email.message -> 'Invalid email format'
```

Step-by-step recipes, each tested against the framework's current release: [React Hook Form](docs/recipes/react-hook-form.md), [TanStack Form](docs/recipes/tanstack-form.md), [tRPC](docs/recipes/trpc.md), [Hono](docs/recipes/hono.md), [Express](docs/recipes/express.md), [Fastify](docs/recipes/fastify.md) and [Next.js server actions](docs/recipes/nextjs-server-actions.md).

### Why snap-validate?

- **Presets for the fields forms actually have.** Email, phone (US, international and seven countries), credit card with a Luhn check, US/Canadian/UK/German/Indian/Australian/French/Dutch postcodes, and configurable password rules. No regexes to write or maintain.
- **Plain JavaScript.** No schema language to learn and no TypeScript compiler needed. Type definitions are included if you use TypeScript.
- **Small.** Zero dependencies and under 6 KB minified and brotli-compressed for the whole library, with the budget enforced in CI.
- **Fits your stack.** CommonJS and ESM, [Standard Schema v1](https://standardschema.dev), and [`safeParse`](#safeparse-parse-style-results) results with errors already grouped by field.
- **Guards against regex denial-of-service.** Input-length limits and a check that rejects dangerous regex patterns.

**When to pick something else:** if you want TypeScript types inferred from your schemas, or deeply nested data schemas for an API, [Zod](https://zod.dev) or [Valibot](https://valibot.dev) are a better fit. snap-validate is for validating user input with as little setup as possible.

## Installation

```bash
npm install snap-validate
```

Runtime: Node.js **>= 18** (the published library has zero dependencies and also runs in browsers via a bundler — see [Browser Usage](#browser-usage)).

Both module systems are supported out of the box:

```javascript
// CommonJS
const { validators, validate } = require('snap-validate');

// ESM
import { validators, validate } from 'snap-validate';
```

### TypeScript

For TypeScript projects, types are included automatically:

```bash
npm install snap-validate
# Types are included - no need for @types/snap-validate
```

## Quick Start

```javascript
const { validators, validate } = require('snap-validate');

// Single field validation
const emailResult = validators.email('user@example.com').validate();
console.log(emailResult.isValid); // true

// Schema validation
const schema = {
  email: validators.email,
  phone: (value) => validators.phone(value, 'us'),
  password: validators.password
};

const data = {
  email: 'user@example.com',
  phone: '(555) 123-4567',
  password: 'SecurePass123'
};

const result = validate(schema, data);
console.log(result.isValid); // true
```

## safeParse: Parse-Style Results

`safeParse` returns the result shape most JavaScript validation code expects, with errors already grouped by field:

```javascript
import { validators, BaseValidator, safeParse, safeParseAsync } from 'snap-validate';

const signupSchema = {
  email: validators.email,
  age: (value) => new BaseValidator(value).between(18, 99, 'Must be between 18 and 99')
};

const ok = safeParse(signupSchema, { email: ' New@Example.com ', age: 30 });
// -> { success: true, data: { email: 'new@example.com', age: 30 } }   (transforms applied)

const bad = safeParse(signupSchema, { email: 'nope', age: 12 });
if (!bad.success) {
  bad.error.fieldErrors; // { email: ['Invalid email format'], age: ['Must be between 18 and 99'] }
  bad.error.formErrors;  // messages not tied to a field
  bad.error.issues;      // [{ message, path: ['email'] }, ...]
}

// Schemas with async rules (customAsync, patternAsync, ...) need safeParseAsync
const result = await safeParseAsync(signupSchema, input);
```

`safeParse` accepts a schema object, a single-value factory such as `(value) => validators.email(value)`, or any [Standard Schema](https://standardschema.dev), including schemas from other libraries. In TypeScript, `data` is inferred from typed Standard Schemas; for snap-validate schemas, pass the type: `safeParse<User>(signupSchema, input)`.

## Standard Schema Support

snap-validate implements [Standard Schema v1](https://standardschema.dev) — the common interface consumed by tRPC, TanStack Form, Hono, and a growing list of tools. Wrap any validator factory or schema object with `toStandardSchema()` and pass it to anything that accepts a Standard Schema:

```javascript
import { validators, BaseValidator, toStandardSchema } from 'snap-validate';

// Single-value schema (reusable, concurrency-safe)
const emailSchema = toStandardSchema((value) => validators.email(value));

// Object schema — issues carry field paths, transforms flow into the output
const signupSchema = toStandardSchema({
  email: validators.email,
  age: (value) => new BaseValidator(value).between(18, 99)
});

// Any Standard Schema consumer can now use these:
const result = signupSchema['~standard'].validate({ email: 'A@B.com', age: 30 });
// -> { value: { email: 'a@b.com', age: 30 } }          on success
// -> { issues: [{ message, path: ['email'] }, ...] }   on failure
```

Example with a Standard Schema-aware framework (TanStack Form):

```javascript
import { useForm } from '@tanstack/react-form';

const form = useForm({
  validators: { onChange: signupSchema } // snap-validate, no adapter needed
});
```

Sync validators return results synchronously; validators with async rules (`customAsync`, `patternAsync`, `arrayOfAsync`, `objectAsync`) return a Promise, per the spec. `BaseValidator` instances also expose `~standard` directly for tools that duck-type on the property — use `toStandardSchema()` when the same schema validates many values concurrently.

## TypeScript Support

Snap Validate includes comprehensive TypeScript definitions for enhanced developer experience:

```typescript
import { BaseValidator, validators, validate, ValidationResult } from 'snap-validate';

// Full type safety and auto-completion
const validator = new BaseValidator('test-value')
  .required('This field is required')
  .min(5, 'Must be at least 5 characters')
  .pattern(/^[a-zA-Z]+$/, 'Only letters allowed');

// Type-safe result handling
const result: ValidationResult = validator.validate();

// Schema validation with types
interface UserData {
  email: string;
  phone: string;
  password: string;
}

const userData: UserData = {
  email: 'john@example.com',
  phone: '1234567890',
  password: 'StrongPass123'
};

const schema = {
  email: validators.email,
  phone: (value: string) => validators.phone(value, 'us'),
  password: validators.password
};

const result = validate(schema, userData);
```

Features:

- Complete type definitions for all classes and functions  
- IntelliSense support in VS Code, WebStorm, and other editors  
- Compile-time validation prevents common usage errors  
- Generic support for flexible validation workflows  
- Rich JSDoc comments for comprehensive documentation  

## Security Features

### ReDoS Protection

Snap Validate includes built-in protection against Regular Expression Denial of Service (ReDoS) attacks:

- **Regex Safety Detection**: Best-effort static heuristic (`isRegexSafe`) that flags a few common catastrophic-backtracking shapes before a pattern is used
- **Input Length Limits**: Protects against extremely long input strings (10,000 character limit)
- **Safe Defaults**: All predefined validators use safe, optimized regex patterns

> **A note on timeouts:** earlier versions advertised a configurable regex "timeout." JavaScript runs regexes synchronously on a single thread, so a timer cannot interrupt a regex that is mid-backtrack — the event loop is blocked until it finishes. The timeout therefore never provided real protection and has been deprecated (see the CHANGELOG). The effective guards are the input-length cap and the `isRegexSafe` static check. For guaranteed linear-time matching, use a non-backtracking engine such as the native `re2` module.

```javascript
const { BaseValidator, isRegexSafe } = require('snap-validate');

// Check a custom pattern before using it
if (isRegexSafe(/^[a-zA-Z0-9]+$/)) {
  const validator = new BaseValidator(value)
    .pattern(/^[a-zA-Z0-9]+$/, 'Only alphanumeric characters allowed');
}

// Async pattern validation (applies the same length + safety guards)
const asyncValidator = new BaseValidator(value)
  .patternAsync(/^[a-zA-Z0-9]+$/, 'Only alphanumeric characters allowed');

const result = await asyncValidator.validateAsync();
```

## Available Validators

### Email Validation

```javascript
validators.email('user@example.com').validate();
```

### Phone Number Validation

```javascript
// US format (default)
validators.phone('(555) 123-4567').validate();

// International format
validators.phone('+1234567890', 'international').validate();

// Simple numeric
validators.phone('1234567890', 'simple').validate();

// A country's own shape, at home or with its country code
validators.phone('98765 43210', 'in').validate();       // Indian mobile
validators.phone('+91 98765 43210', 'in').validate();   // the same number
validators.phone('020 7946 0958', 'uk').validate();     // London landline
validators.phone('01 23 45 67 89', 'fr').validate();    // French landline
```

Country formats check the number's real shape: an Indian mobile starts 6-9, a
UK number dialled at home starts 0 and drops that 0 after `+44`, and a UK
mobile is one of Ofcom's mobile ranges rather than 070 or the pagers in 076.
Only mobile and geographic landline numbers pass; toll-free, premium-rate and
short-code ranges are refused. A country format also refuses a letter, so
`020 7946 O958` with a letter O fails instead of turning into a number. The
one place a trunk 0 is forgiven is `+44 (0)20 7946 0958`, the way it is
printed in a signature, and the country code itself may be bracketed too, as
in `(+44) 20 7946 0958`. A `+` anywhere but the front of the number is refused
rather than dropped, so `020+7946 0958` fails instead of passing as `020 7946
0958`.

`us`, `international` and `simple` keep working exactly as before. Supported
countries are `us`, `ca`, `uk`, `de`, `in`, `au` and `fr`.

### Credit Card Validation

```javascript
// Uses Luhn algorithm
validators.creditCard('4532015112830366').validate();

// Spaces and dashes are fine too
validators.creditCard('4532-0151-1283-0366').validate();
```

A recognised brand must use its own length: a 13-digit Mastercard or a 16-digit Amex is refused with "Invalid card number length". Numbers with an unknown prefix keep the 13 to 19 digit rule.

### Card Brand Detection

```javascript
import { detectCardBrand } from 'snap-validate';

detectCardBrand('4532 0151 1283 0366'); // 'visa'
detectCardBrand('37'); // 'amex' (works on partial input)
detectCardBrand('abc'); // null
```

Only seven brands are detected: `amex`, `diners`, `jcb`, `visa`, `mastercard`, `discover` and `unionpay`. Regional or co-branded cards may not match, or may get a partner's label.

### Card Expiry Validation

```javascript
// MM/YY, MM/YYYY or MMYY; spaces are ignored
validators.cardExpiry('12/28').validate();

// Compare with a date of your choice instead of today
validators.cardExpiry('12/28', { now: new Date(2028, 11, 31) }).validate();
```

A card is valid until the end of its expiry month. This uses the device's local time, which on a server is the server's time zone; pass `now` to control it. A two-digit year means `20YY`, and a date more than 20 years ahead is refused as a likely typo.

### CVV Validation

```javascript
// 3 or 4 digits when the brand is not known
validators.cvv('123').validate();

// 4 digits for Amex, 3 for the other brands
validators.cvv('1234', { brand: 'amex' }).validate();
validators.cvv(cvv, { brand: detectCardBrand(cardNumber) }).validate();
```

`brand` takes the names `detectCardBrand()` returns, in lower or upper case. `null` is the same as no brand, and any other name fails with `Unsupported card brand: maestro`.

### URL Validation

An explicit port must contain only digits and be between 0 and 65535. An empty port uses the default for the protocol.

```javascript
validators.url('https://example.com').validate();
validators.url('http://localhost:3000').validate().isValid; // true
validators.url('http://localhost:65536').validate().isValid; // false
```

### Password Validation

```javascript
// Default: min 8 chars, requires upper, lower, numbers
validators.password('SecurePass123').validate();

// Custom options
validators.password('MyPass123!', {
  minLength: 10,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true
}).validate();
```

### Alphanumeric Validation

```javascript
validators.alphanumeric('ABC123').validate();
```

### Numeric Validation

```javascript
validators.numeric('12345').validate();
```

### Zip Code Validation

```javascript
// US zip code
validators.zipCode('12345').validate();
validators.zipCode('12345-6789').validate();

// Canadian postal code
validators.zipCode('K1A 0A6', 'ca').validate();

// UK postal code
validators.zipCode('SW1A 1AA', 'uk').validate();

// German postal code
validators.zipCode('10115', 'de').validate();

// Indian PIN code
validators.zipCode('110001', 'in').validate();

// Australian postcode (leading zeros are valid)
validators.zipCode('0800', 'au').validate();

// French postal code (leading zeros are valid)
validators.zipCode('01000', 'fr').validate();

// Dutch postal code (space is optional)
validators.zipCode('1012 AB', 'nl').validate();
validators.zipCode('1012AB', 'nl').validate();
```

Country codes work in any case (`'in'` or `'IN'`). An unsupported code fails with `Unsupported country code: zz` rather than being checked against another country's format. The same applies to `phone()` formats.

### UUID Validation

```javascript
// Versions 1 to 8, upper or lower case
validators.uuid('123e4567-e89b-42d3-a456-426614174000').validate();
validators.uuid('not-a-uuid').validate(); // { isValid: false, errors: ['Invalid UUID format'] }
```

## Advanced Validation Features

### Conditional Validation

```javascript
const { BaseValidator } = require('snap-validate');

// Validate only when condition is met
const validator = new BaseValidator(value)
  .when(user.isAdmin, validators.required('Admin field required'))
  .min(5, 'Must be at least 5 characters');

// Optional validation - skip if empty/null/undefined
const optionalValidator = new BaseValidator(value)
  .optional()
  .pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Must be a valid email if provided');

// Function-based conditions
const conditionalValidator = new BaseValidator(value)
  .when(() => user.role === 'admin', validators.required())
  .max(100);
```

### Custom Validators

```javascript
const { BaseValidator, validators } = require('snap-validate');

// Synchronous custom validation
const customValidator = new BaseValidator(value)
  .custom((val) => val !== 'forbidden', 'Value cannot be forbidden')
  .custom((val) => {
    if (val.includes('admin') && !user.isAdmin) {
      return 'Only admins can use this value';
    }
    return true;
  });

// Asynchronous custom validation (validators.email returns a BaseValidator you can chain)
const asyncValidator = validators.email(email)
  .customAsync(async (email) => {
    const exists = await checkEmailExists(email);
    return !exists || 'Email already exists';
  }, 'Email validation failed');

// Use async validation
const result = await asyncValidator.validateAsync();
```

### Async Validation

```javascript
const { BaseValidator, validators, validateAsync } = require('snap-validate');

// Async validation for single field
const validator = new BaseValidator(username)
  .required()
  .min(3)
  .customAsync(async (username) => {
    const available = await checkUsernameAvailable(username);
    return available || 'Username is already taken';
  });

const result = await validator.validateAsync();

// Async schema validation
const asyncSchema = {
  username: (value) => new BaseValidator(value)
    .required()
    .customAsync(async (val) => {
      const available = await checkUsernameAvailable(val);
      return available || 'Username taken';
    }),
  
  email: (value) => validators.email(value)
    .customAsync(async (val) => {
      const exists = await checkEmailExists(val);
      return !exists || 'Email already registered';
    })
};

const asyncResult = await validateAsync(asyncSchema, userData);
```

## Security and Pattern Validation

### Safe Pattern Validation

```javascript
const { BaseValidator } = require('snap-validate');

// Synchronous pattern validation with built-in safety checks
const validator = new BaseValidator(value)
  .pattern(/^[a-zA-Z0-9]+$/, 'Only alphanumeric characters allowed');

// Asynchronous pattern validation (same length + static-safety guards)
const asyncValidator = new BaseValidator(value)
  .patternAsync(/^[a-zA-Z0-9]+$/, 'Only alphanumeric characters allowed');

const result = await asyncValidator.validateAsync();
```

### How the safety guards work

```javascript
const validator = new BaseValidator(value)
  .pattern(/your-pattern/, 'Error message');

// For every pattern, the library automatically:
// - Runs a best-effort static check (isRegexSafe) that rejects a few common
//   catastrophic-backtracking shapes (throws on a flagged pattern)
// - Limits input length to 10,000 characters to bound matching work
// - Provides clear error messages for security violations
//
// Note: there is no runtime timeout - a timer cannot interrupt a synchronous
// regex on a single thread. See the Security Features section above.
```

## Custom Validation

### Using BaseValidator

```javascript
const { BaseValidator } = require('snap-validate');

const customValidator = new BaseValidator('test-value')
  .required('This field is required')
  .min(5, 'Must be at least 5 characters')
  .max(20, 'Must be no more than 20 characters')
  .pattern(/^[a-zA-Z]+$/, 'Only letters allowed');

const result = customValidator.validate();
```

### Schema Validation with Custom Rules

```javascript
const schema = {
  username: (value) => new BaseValidator(value)
    .required()
    .min(3)
    .max(20)
    .pattern(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  
  email: validators.email,
  
  age: (value) => new BaseValidator(value)
    .required()
    .pattern(/^\d+$/, 'Age must be a number')
    .custom((val) => parseInt(val) >= 18, 'Must be 18 or older')
};

const userData = {
  username: 'john_doe',
  email: 'john@example.com',
  age: '25'
};

const result = validate(schema, userData);
```

## Error Handling

```javascript
const result = validators.email('invalid-email').validate();

if (!result.isValid) {
  console.log('Validation errors:', result.errors);
  // Output: ['Invalid email format']
}

// For schema validation
const schemaResult = validate(schema, data);
if (!schemaResult.isValid) {
  const errors = schemaResult.getErrors();
  console.log('Field errors:', errors);
  // Output: { email: ['Invalid email format'], password: ['Password too weak'] }
}

// Async error handling
try {
  const asyncResult = await validator.validateAsync();
  if (!asyncResult.isValid) {
    console.log('Async validation errors:', asyncResult.errors);
  }
} catch (error) {
  console.log('Validation exception:', error.message);
}

// Unsafe regex patterns are rejected when the rule is added, not during validation
try {
  new BaseValidator(value).pattern(/(a+)+$/, 'Error');
} catch (error) {
  console.log(error.message);
  // Output: 'Potentially unsafe regex pattern detected. Please use a simple pattern.'
}
```

## Browser Usage

Snap Validate provides both CommonJS (`require`) and ESM (`import`) entry points via its `exports` map (`src/index.js` and `esm/index.mjs`). In browser projects, you still need a bundler — such as [Vite](https://vitejs.dev/), [webpack](https://webpack.js.org/), [esbuild](https://esbuild.github.io/), or [Rollup](https://rollupjs.org/) — because `esm/index.mjs` wraps the CommonJS source:

```javascript
import { validators } from 'snap-validate';

const result = validators.email('user@example.com').validate();
console.log(result.isValid);
```

For quick prototypes without a bundler, you can load the package from a CDN that converts CommonJS to browser-ready ESM (such as [esm.sh](https://esm.sh/)):

```html
<script type="module">
  import { validators } from 'https://esm.sh/snap-validate';

  const result = validators.email('user@example.com').validate();
  console.log(result.isValid);
</script>
```

> A raw `<script src=".../src/index.js">` or `<script type="module" src=".../esm/index.mjs">` tag will not work directly in the browser without a bundler or CDN, because the underlying modules use `require()`.

## API Reference

### ValidationResult

- `isValid: boolean` - Whether validation passed
- `errors: string[]` - Array of error messages

### BaseValidator Methods

- `required(message?)` - Field is required
- `optional()` - Skip validation if empty/null/undefined
- `setFieldName(name)` - Set the field name used to prefix error messages
- `transform(fn, errorMessage?)` - Transform/sanitize the value before later rules run
- `equals(compareValue, message?)` - Require strict equality with a value
- `oneOf(allowedValues, message?)` - Require the value to be one of a set
- `between(min, max, message?)` - Require a number within an inclusive range
- `min(length, message?)` - Minimum length (string/array) or value (number)
- `max(length, message?)` - Maximum length (string/array) or value (number)
- `array(message?)` - Require the value to be an array
- `arrayOf(validator, message?)` - Validate each item of an array
- `arrayOfAsync(validator, message?)` - Validate each item of an array (async)
- `object(schema, message?)` - Validate a nested object against a schema
- `objectAsync(schema, message?)` - Validate a nested object against a schema (async)
- `pattern(regex, message?)` - Pattern matching validation with safety checks
- `patternAsync(regex, message?)` - Async pattern validation (length + static-safety guards)
- `when(condition, validator)` - Conditional validation
- `custom(fn, message?)` - Custom synchronous validation
- `customAsync(fn, message?)` - Custom asynchronous validation
- `validate()` - Execute synchronous validation
- `validateAsync()` - Execute asynchronous validation
- `setRegexTimeout(timeoutMs)` - **Deprecated (no-op).** Kept for compatibility; a timer cannot interrupt a synchronous regex, so the value is ignored

### Available Validators

- `validators.email(value)`
- `validators.phone(value, format?)`
- `validators.creditCard(value)`
- `validators.cardExpiry(value, options?)`
- `validators.cvv(value, options?)`
- `validators.url(value)`
- `validators.password(value, options?)`
- `validators.alphanumeric(value)`
- `validators.numeric(value)`
- `validators.zipCode(value, country?)`
- `validators.uuid(value)`

### TypeScript Types

- `ValidationResult` - Class for validation results (`isValid`, `errors`)
- `SchemaValidationResult` - Result of `validate` / `validateAsync` (`isValid`, `errors`, `getErrors()`)
- `SafeParseResult<T>` / `ParseError` - Result of `safeParse` / `safeParseAsync` (narrow on `success`)
- `StandardSchemaV1` - The vendored [Standard Schema v1](https://standardschema.dev) interface
- `ValidationFunction` - Type for validator functions used in schemas
- `Schema` - Type for validation schema objects
- `PasswordOptions` - Interface for password validation configuration
- `CardExpiryOptions` / `CvvOptions` - Interfaces for `cardExpiry` (`now`) and `cvv` (`brand`) options
- `PhoneFormat` / `CountryCode` - String-literal unions for `phone` / `zipCode` options
- `CustomValidatorFunction` / `AsyncValidatorFunction` / `TransformFunction` - Callback types
- `BaseValidator` - The chainable validator class

### Validation Functions

- `validate(schema, data)` - Synchronous schema validation
- `validateAsync(schema, data)` - Asynchronous schema validation
- `safeParse(schema, data)` - Returns `{ success: true, data }` or `{ success: false, error: { issues, fieldErrors, formErrors } }`; throws if the schema has async rules
- `safeParseAsync(schema, data)` - Same, with async rule support; returns a Promise
- `toStandardSchema(factoryOrSchema)` - Wrap a validator factory or schema object as a [Standard Schema v1](https://standardschema.dev) for use with tRPC, TanStack Form, Hono, etc.

### Security Functions

- `isRegexSafe(regex)` - Best-effort static check for a few dangerous regex shapes (returns `boolean`)
- `safeRegexTest(regex, str)` - Async regex test with input-length + safety guards (returns `Promise<boolean>`). A legacy `timeoutMs` third argument is accepted but ignored (deprecated)
- `safeRegexTestSync(regex, str, maxLength?)` - Synchronous regex test with input-length protection (returns `boolean`)

## Security Best Practices

1. **Use Built-in Validators**: The predefined validators are optimized for security and performance
2. **Validate Input Length**: Large inputs are automatically limited to prevent ReDoS attacks
3. **Test Custom Patterns**: Use `isRegexSafe()` to check custom regex patterns before deployment
4. **Handle Async Errors**: Always use try-catch blocks with async validation
5. **Consider a hardened engine**: For untrusted patterns needing guaranteed linear-time matching, pair the library with a non-backtracking engine such as the native `re2` module

## Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Development

> Development tooling (ESLint 10, size-limit) requires Node.js **22.19+ or 24.5+**. This is a contributor requirement only — the published library still supports Node >= 18 for consumers.

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Lint code
npm run lint

# Format code
npm run format

# Security audit
npm audit

# Type-check the TypeScript definitions (runs test-types.ts)
npm run type-check

# Check the bundle-size budget (6 kB)
npm run size

# Run the usage examples
npm run example
```

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for a detailed history of changes.

---

Made with ⚡ by [Ramachandra Anirudh Vemulapalli](https://github.com/aniru-dh21)