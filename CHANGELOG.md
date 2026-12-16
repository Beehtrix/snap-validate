# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **`cardExpiry` preset** - `validators.cardExpiry(value)` accepts `MM/YY`, `MM/YYYY` and `MMYY`, with or without spaces, and a card is valid until the end of its expiry month. A past month reports "Card has expired"; a bad format, a month outside 01 to 12 or a date more than 20 years ahead reports "Invalid expiry date". It uses the device's local time; pass `{ now }` to control it. ([#92](https://github.com/aniru-dh21/snap-validate/issues/92))
- **`cvv` preset** - `validators.cvv(value, { brand })` needs 4 digits for `amex` and 3 for the other brands `detectCardBrand()` returns. Without a brand, 3 or 4 digits are accepted. ([#92](https://github.com/aniru-dh21/snap-validate/issues/92))
- **`detectCardBrand(number)`** - returns the card brand (`amex`, `diners`, `jcb`, `visa`, `mastercard`, `discover` or `unionpay`) from the leading digits, or `null`. Spaces and dashes are ignored, partial input works (`'4'` is `visa`), and only seven brands are detected. It is exported at the top level, not as a validator. ([#92](https://github.com/aniru-dh21/snap-validate/issues/92))
- **Phone numbers checked against their country's own shape** - `validators.phone(value, 'in')`, and `'uk'`, `'de'`, `'fr'`, `'au'` and `'ca'`, accept a number written the way that country writes it, at home or with the country code: `98765 43210` and `+91 98765 43210`, `020 7946 0958` and `+44 (0)20 7946 0958`, `0151 23456789` and `+49 151 23456789`. Only mobile and geographic landline ranges pass, so a country's toll-free, premium-rate and service ranges are refused, such as UK `070` personal numbers, German `0700`, `0800` and `0900`, Indian `1800` and French `08` and `09`. A letter is refused rather than dropped, a trunk `0` straight after the country code is forgiven only in brackets, a `+` anywhere but the front of the number is refused, and the country code itself may be bracketed as in `(+44) 20 7946 0958`. `us`, `international` and `simple` are unchanged. ([#91](https://github.com/aniru-dh21/snap-validate/issues/91))

### Changed

- **`creditCard` checks the length for each card brand** - a number whose brand is recognised must use that brand's length, so a 13-digit Mastercard, a 16-digit Amex or a 14-digit Visa is now refused with "Invalid card number length". Numbers with an unknown prefix are checked as before. ([#92](https://github.com/aniru-dh21/snap-validate/issues/92))
- **Size budget raised from 5 kB to 6 kB** - the whole library is 4.92 kB (ESM, minified and brotli-compressed) with card brand detection, and the presets planned for 0.6.0 (card expiry and CVV, IP, IBAN, dates and others) won't fit under 5 kB. CI still enforces the budget, and the README, website and package description now say "under 6 KB". The README also now names the compression it measures (brotli; it previously said gzip). Apps will only pay for the validators they import once the native ESM build planned for 0.7.0 lands.

### Fixed

- **`email` rejects a domain label that starts or ends with a hyphen** - `-bad-.com` and `example-.com` passed, though no mail server can deliver to them (RFC 1035). `my-site.com` still passes. ([#106](https://github.com/aniru-dh21/snap-validate/issues/106))
- **Email addresses are checked against the standard length limits** - the local part may be at most 64 characters, each domain label at most 63, and the whole address at most 254 (RFC 5321 and RFC 1035). Addresses longer than that are rejected with "Invalid email format" instead of passing. ([#105](https://github.com/aniru-dh21/snap-validate/issues/105))
- **URL ports** - `validators.url` now rejects nonnumeric ports and ports above 65535 while allowing an empty port and colons in credentials, IPv6 addresses, paths, queries and fragments. ([#115](https://github.com/aniru-dh21/snap-validate/issues/115))

- **`creditCard` rejects numbers starting with 0** - an all-zero number like `0000 0000 0000 0000` passed, because its Luhn sum is 0. No card network issues numbers starting with 0, so these now fail with "Invalid credit card number". ([#102](https://github.com/aniru-dh21/snap-validate/issues/102))
- **Email check is linear on long input** - the email pattern could split a long domain with many dots in many ways, so rejecting a 10,000-character address took up to ~100 ms on slow machines (inputs over 10,000 characters were already refused before the pattern ran). The pattern now only checks for one `@` with something on each side, and the dot rules are plain string checks, so the same input takes under 1 ms.
- **Email addresses ending in a dot are rejected** - `a@example.com.` used to pass.

## [0.5.3] - 2026-12-13

### Security

- **`between()` could take seconds to reject long strings (ReDoS)** - the decimal-number check added in 0.5.2 could match a run of digits in many ways, so the time to reject a long non-number grew with the square of its length: about 0.2 seconds at 10,000 characters and 13 seconds at 100,000, blocking the event loop meanwhile. Only 0.5.2 is affected. The pattern is now unambiguous (linear time), and strings longer than 10,000 characters are rejected before any pattern runs, as with the other validators. If you use `between()` on user input, upgrade. ([#93](https://github.com/aniru-dh21/snap-validate/pull/93))

### Added

- **`uuid` preset** - `validators.uuid(value)` accepts RFC 9562 UUIDs, versions 1 to 8, in either case. An empty value reports "UUID is required", and anything else that isn't a UUID reports "Invalid UUID format". ([#71](https://github.com/aniru-dh21/snap-validate/issues/71))
- **French and Dutch postcodes** - `zipCode(value, 'fr')` accepts 5-digit French postcodes, and `zipCode(value, 'nl')` accepts Dutch postcodes such as `1012 AB`. ([#85](https://github.com/aniru-dh21/snap-validate/pull/85), [#88](https://github.com/aniru-dh21/snap-validate/pull/88))
- **ReDoS stress tests** - every validator is run against long, deliberately awkward inputs, both just under and far over the 10,000-character limit, and must finish within 100 ms. Suggested by a reader on r/javascript. ([#93](https://github.com/aniru-dh21/snap-validate/pull/93))
- **Test coverage** - `BaseValidator` is now at 97% line coverage. ([#48](https://github.com/aniru-dh21/snap-validate/pull/48))
- **Shareable playground links** - the [playground](https://aniru-dh21.github.io/snap-validate/) keeps the chosen preset, its options and the value in the page address, and a "Copy link" button shares that exact check, which makes bug reports easier. Card numbers and passwords are never put in the link; for those presets it shares only the options. ([#94](https://github.com/aniru-dh21/snap-validate/pull/94))
- **Contributor docs** - CONTRIBUTING.md and the pull request template now ask for a case in `tests/redos-stress.test.js` with every new validator or pattern. ([#89](https://github.com/aniru-dh21/snap-validate/pull/89))

### Changed

- **`numeric()` and `alphanumeric()` required messages** - an empty value now reports "Number is required" and "Value is required" instead of the generic "This field is required", matching the other presets. Only matters if your code compares this exact text. ([#72](https://github.com/aniru-dh21/snap-validate/issues/72))
- **Field name prefix on built-in messages** - a message now gets the `field: ` prefix when the field name appears only inside a longer word. Before, `age` skipped the prefix for "Must be shown on the page" because "page" contains "age". A field named `number` used to report "Only numbers are allowed" and now reports "number: Only numbers are allowed". A message that contains the field name as a whole word is unchanged. Only matters if your code compares this exact text. ([#60](https://github.com/aniru-dh21/snap-validate/issues/60))
- **Internal: one input-length constant** - `BaseValidator.patternAsync()` now uses `MAX_INPUT_LENGTH` from `src/utils/safeRegex.js` instead of a second hard-coded `10000`. No change in behaviour. ([#56](https://github.com/aniru-dh21/snap-validate/pull/56))

### Fixed

- **Email addresses with misplaced dots are rejected** - `a..b@example.com`, `.a@example.com`, `a.@example.com` and `a@.example.com` used to pass. ([#78](https://github.com/aniru-dh21/snap-validate/pull/78))
- **US phone numbers starting with `+` must include the country code** - `phone('+5551234567', 'us')` passed because the `+` and the `1` were optional independently. A leading `+` now requires the `1`, so `+5551234567` fails while `5551234567`, `15551234567`, `+15551234567`, `+1 555 123 4567` and `+1-555-123-4567` still pass. ([#68](https://github.com/aniru-dh21/snap-validate/issues/68))

## [0.5.2] - 2026-12-06

### Added

- **More postcode countries** - `zipCode()` now supports India (`'in'`, 6-digit PIN codes not starting with 0), Germany (`'de'`, 5 digits) and Australia (`'au'`, 4 digits), alongside `us`, `ca` and `uk`. ([#45](https://github.com/aniru-dh21/snap-validate/pull/45), [#50](https://github.com/aniru-dh21/snap-validate/pull/50), [#64](https://github.com/aniru-dh21/snap-validate/pull/64))
- **Country and format codes in any case** - `zipCode(value, 'IN')` and `phone(value, 'US')` now work the same as the lowercase codes. The TypeScript types accept both.
- **Playground presets** for `alphanumeric` and `numeric`, and the new postcode countries, on the [website](https://aniru-dh21.github.io/snap-validate/). ([#38](https://github.com/aniru-dh21/snap-validate/pull/38))
- **Docs** - the README's Browser Usage section now covers both the CommonJS and ESM entry points and loading from esm.sh. ([#47](https://github.com/aniru-dh21/snap-validate/pull/47)) The project also has a Code of Conduct and a pull request template.

### Changed

- **`max()` type-error message** - now reads "Value must be a string, array, or number", matching `min()` (it had no comma before "or"). Only matters if your code compares this exact text. ([#43](https://github.com/aniru-dh21/snap-validate/pull/43))

### Fixed

- **Unknown country or format codes were silently replaced** - `zipCode('12345', 'fr')` was checked as a US ZIP code and passed, and `phone(value, 'zz')` fell back to the `simple` format. They now fail with `Unsupported country code: fr` or `Unsupported phone format: zz`, so a typo in the code shows up instead of validating against the wrong rules. Calling `zipCode(value)` or `phone(value)` with no code still defaults to US. An empty value still reports only the "required" error.
- **`between` rejects partly numeric strings** - values such as `12abc` or `1e` were read as `12` and `1` and passed. A string must now be a plain decimal number: an optional sign, digits, an optional fraction and an optional exponent, with surrounding spaces allowed (`'12'`, `' -3.5 '`, `'1e3'`). Hexadecimal, binary and octal strings (`'0x10'`), `'Infinity'`, and values that are neither a number nor a string (such as `[12]`) are rejected. ([#61](https://github.com/aniru-dh21/snap-validate/issues/61))
- **`requireSpecialChars` accepts common symbols** - the special-character check was an explicit list (`!@#$%^&*(),.?":{}|<>`), so passwords like `Pass-word1` or `Pass_word1` were rejected. Any character that is not an ASCII letter, digit or whitespace now counts, which also covers `=`, `+`, `[`, `]`, `/`, `\`, `~`, `` ` ``, `'` and `;` (and non-ASCII characters such as `ä`). A space on its own still does not count. This makes validation more permissive: passwords that were rejected before may now pass, but nothing that passed before will fail. ([#53](https://github.com/aniru-dh21/snap-validate/issues/53))
- **`creditCard` accepts dashes** - card numbers written as `4111-1111-1111-1111` (or mixed, like `4111 1111-1111 1111`) were rejected with "Credit card must be 13-19 digits". Dashes and spaces are now stripped before the digit and Luhn checks. Letters and other punctuation still fail. ([#58](https://github.com/aniru-dh21/snap-validate/issues/58))

### Security

- Development dependencies only: `npm audit` now reports no vulnerabilities. The low-severity `deepmerge` advisory mentioned in 0.5.1 no longer appears.

## [0.5.1] - 2026-11-03

### Added

- **Typed `toStandardSchema`** - `toStandardSchema<Signup>({ ... })` now carries your data type into tRPC, Hono, TanStack Form, React Hook Form and `safeParse`. Previously TypeScript users got `unknown`, which made typed framework code awkward. The input type defaults to the output type (`toStandardSchema<Output, Input = Output>`). Type definitions only; code that doesn't pass a type is unchanged.
- **Integration recipes** - Tested guides for [React Hook Form](docs/recipes/react-hook-form.md), [TanStack Form](docs/recipes/tanstack-form.md), [tRPC](docs/recipes/trpc.md), [Hono](docs/recipes/hono.md) and [Express](docs/recipes/express.md), linked from the README and the website.

### Fixed

- **Empty phone numbers reported two errors** - `validators.phone('')` returned both "Phone number is required" and "Invalid phone number format". It now returns only the first, matching how `creditCard` handles empty input.

### Security

- Development dependencies only: `glob` and `minimatch` are overridden to their patched releases (GHSA-3g3m-2fjr-6pw4, GHSA-g3hv-75wg-m249). A low-severity `deepmerge` advisory remains in Jest's config loader; no patched version exists, and it isn't reachable from this project's own config.

## [0.5.0] - 2026-10-24

### Added

- **`safeParse(schema, data)` / `safeParseAsync(schema, data)`** - Validate and get the familiar result shape back: `{ success: true, data }` or `{ success: false, error }`, where `error` has `issues` (Standard Schema form), `fieldErrors` (messages grouped by field, ready for forms) and `formErrors` (messages not tied to a field).
  - Accepts a validator factory, a snap-validate schema object, or **any** Standard Schema v1, including schemas from other libraries.
  - TypeScript infers `data` from a typed Standard Schema; for snap-validate schemas pass the type explicitly, e.g. `safeParse<User>(schema, input)`.
  - `safeParse` throws a clear error if the schema has async rules; use `safeParseAsync` for those.

### Fixed

- **`transform()` applied more than once** - Calling `validate()` or `validateAsync()` again on the same validator re-applied every `transform()` to the already-transformed value (for example `x => x * 2` doubled again, flipping a valid value to invalid). Each run now starts from the original input. Reading `validator.value` after a run still returns the transformed value.
- **Example script** - `examples/basic-usage.js` crashed on the removed `safeRegexText` name and still demonstrated the deprecated regex timeout. It now runs cleanly and covers `transform`, `safeParse` and Standard Schema.
- **Release asset** - The tarball attached to GitHub releases was hand-built from `src/` only and missed `esm/` and `types/`. Releases now attach the exact `npm pack` tarball.

### Changed

- **Standard Schema issue messages** - Issues from schema objects no longer start with a `"field: "` prefix, since each issue's `path` already names the field. The prefix was also inconsistent: it was skipped whenever the message happened to contain the field name. The classic `validate()` / `getErrors()` output is unchanged.
- **Size claim** - The library is now ~4.6 KB min+gzip (3.8 KB brotli) with `safeParse` added. The README says "under 5 KB", and CI now enforces a 5 kB budget.

### Development

- **TypeScript checks that actually run** - `typescript` is now a devDependency (previously the scripts relied on a global `tsc`). `test-types.ts` was rewritten as compile-time assertions with exact-type checks and `@ts-expect-error` cases covering the whole API, and `types/index.d.ts` itself is now checked strictly. The declarations are verified against TypeScript 5.9, 6 and 7. The non-functional `lint-types` script was removed.
- **ESLint** now lints `esm/*.mjs`, and the pre-commit hook covers `.mjs` files.
- **Bundle-size budget** via `size-limit` (`npm run size`).
- **CI** - `actions/checkout`, `actions/setup-node` and `codecov-action` updated to v7 (Node 24 action runtime). Tests run on Node 18, 20, 22, 24 and 26. The lint job now also type-checks, checks the size budget, smoke-tests the ESM entry and runs the examples.
- **Dependabot** - Grouped monthly updates for GitHub Actions and dev tooling.
- Development tooling now needs Node 22.19+ or 24.5+ (ESLint 10 and size-limit). The published library still supports Node 18+.

## [0.4.5] - 2026-10-19

### Security

- Raised the `js-yaml` override from `4.2.0` to `^4.3.2` (development dependency chain only).

### Development

- Upgraded `lint-staged` from 15 to 17.

## [0.4.4] - 2026-07-06

### 🤝 Standard Schema Support

- **Standard Schema v1** - snap-validate now implements [Standard Schema](https://standardschema.dev), the common interface consumed by tRPC, TanStack Form, Hono, and other tools. No adapters needed.
  - New `toStandardSchema(factoryOrSchema)` export wraps a validator factory (`(value) => BaseValidator`) or a snap-validate schema object into a reusable, spec-compliant schema. Factory-wrapped schemas create a fresh validator per `validate()` call and are safe under concurrent async validation.
  - Object schemas emit issues with `path: [fieldName]` per the spec, and the success `value` is a shallow copy of the input with `transform()`ed field values applied.
  - `BaseValidator` instances also expose `~standard` directly (non-enumerable prototype property) for consumers that duck-type on it. An instance holds one value at a time — safe for sequential reuse; use `toStandardSchema()` for concurrent async use.
  - Sync validators return synchronous results; async rules return Promises, as the spec allows. The `StandardSchemaV1` types are vendored into the TypeScript declarations, keeping the library zero-dependency.

### 📦 Dual CJS + ESM

- **Native ESM entry point** - Added `esm/index.mjs` and a conditional `exports` map, so both `require('snap-validate')` and `import ... from 'snap-validate'` work out of the box in Node, Vite, and modern bundlers.
  - Implemented as a thin ESM wrapper over the single CommonJS implementation (no build step, no dual-package hazard: both entries share one `BaseValidator` class, so `instanceof` works across module systems).
  - Deep imports of internal files are no longer possible (`exports` map encapsulation); the public API is the package root.

### Changed

- **README positioning** - Documented the measured bundle size (~4 KB min+gzip for the entire library), the CJS/ESM story, and Standard Schema usage with framework examples.

## [0.4.3] - 2026-07-01

### 🔒 Security

#### Honest ReDoS protection
- **Removed ineffective regex timeout** - The previous "timeout protection" for regex could never work: JavaScript runs regexes synchronously on a single thread, so a timer cannot interrupt a pattern that is mid-backtrack. The fake timeout has been removed from `safeRegexTest`, and the documented protections now reflect reality: an input-length cap (10,000 characters) and the `isRegexSafe` static heuristic.
- **Deprecated timeout API (non-breaking)** - `setRegexTimeout()` and the `regexTimeout` field are retained for backward compatibility but are now documented no-ops. `safeRegexTest`'s third `timeoutMs` argument is still accepted but ignored. These are slated for removal in a future major version.
- **Clarified `isRegexSafe`** - Documented as a best-effort static heuristic that can miss dangerous patterns and occasionally over-reject safe ones — not a guarantee. For guaranteed linear-time matching, use a non-backtracking engine such as the native `re2` module.

#### Dependency security
- **Resolved all known advisories** - Cleared 29 `npm audit` findings (2 critical, 2 high, 25 moderate) down to zero, primarily by upgrading the Jest toolchain and pinning a patched `js-yaml` via an `overrides` entry.

### Changed

- **Modular source layout** - The single `src/index.js` was split into focused modules (`core/`, `utils/`, `validators/`, `schema/`) behind an unchanged public API. `require('snap-validate')` and all existing imports continue to work identically.
- **Consistent credit-card errors** - `creditCard` now routes through the shared `custom()` path, so within a schema its errors carry the field-name prefix like every other validator (e.g. `cardNumber: Credit card must be 13-19 digits`). Standalone usage is unchanged.

### Added

- **Expanded TypeScript definitions** - Added the previously-undeclared methods to the type definitions: `setFieldName`, `transform`, `equals`, `oneOf`, `between`, `array`, `arrayOf`, `arrayOfAsync`, `object`, and `objectAsync`, plus a `TransformFunction` type. Deprecated `setRegexTimeout` / `regexTimeout` / `safeRegexTest(timeoutMs)` are marked `@deprecated`.

### Fixed

- **Documentation accuracy** - Corrected the `safeRegexText` typo to `safeRegexTest`, replaced `validate.async(...)` references with the real `validateAsync(...)` export, and fixed examples that called `.email()` as if it were a `BaseValidator` method.
- **Dead code** - Removed an unused `catch` binding in `patternAsync` (surfaced by the stricter `no-unused-vars` in ESLint 10).

### Development

- **Jest 30** - Upgraded the test toolchain from Jest 24/25 to Jest 30.
- **ESLint 10 + flat config** - Migrated from ESLint 8 (`.eslintrc.js`) to ESLint 10 (`eslint.config.js`). Contributor tooling now requires Node.js >= 20.19; the published library still supports Node >= 18.
- **Removed `ts-jest`** - It was installed but never wired into the Jest config; TypeScript is checked via standalone `tsc`.
- **husky v9** - Updated the `prepare` script to `husky` and added a `pre-commit` hook running `lint-staged`.
- **CI** - Test matrix updated to Node `[18, 20, 22, 24]`; linting moved to its own job on Node 22.
- **Engines** - `engines.node` raised from `>=12.0.0` to `>=18.0.0` to match what the toolchain can test.

## [0.4.2] - 2026-05-12

### Security

- Dependency update: `@babel/plugin-transform-modules-systemjs` 7.27.1 → 7.29.4 (development dependency only; no library code changes).

## [0.4.1] - 2026-05-08

### Security

- Dependency updates from a security audit: `flatted` 3.3.3 → 3.4.2 and `picomatch` 2.3.1 → 2.3.2 (development dependencies only; no library code changes).

## [0.4.0] - 2026-03-02

### Added

- **Array validation** - `array(message?)`, `arrayOf(validator, message?)` and `arrayOfAsync(validator, message?)` to require an array and validate each item; item errors are reported with their index.
- **Nested objects** - `object(schema, message?)` and `objectAsync(schema, message?)` validate a nested object against a schema.
- **Transforms** - `transform(fn, errorMessage?)` sanitizes the value before later rules run (the built-in `email` validator now trims and lowercases).
- **Value checks** - `equals(value, message?)`, `oneOf(values, message?)` and `between(min, max, message?)`.
- **Field context** - `setFieldName(name)` prefixes error messages with the field name; schema validation sets it automatically.

### Security

- Bumped `js-yaml` and refreshed the lockfile to resolve audit findings in development dependencies.

### Tests

- Added a test suite for the new array, object and transform features (`tests/test-phase1.test.js`) and expanded the validator tests.

## [0.3.3] - 2025-07-13

### 🔧 TypeScript Support

#### Complete TypeScript Definitions
- **Full Type Safety** - Added comprehensive TypeScript definitions for all library functions and classes
- **Type-Safe Validation** - Complete type definitions for `BaseValidator` class with all methods
- **Schema Validation Types** - Proper typing for schema validation functions and results
- **Security Function Types** - Type definitions for all security utility functions

#### Enhanced Developer Experience
- **IntelliSense Support** - Full IDE support with auto-completion and parameter hints
- **Type Checking** - Compile-time validation of method usage and parameter types
- **JSDoc Integration** - Rich documentation comments visible in IDE tooltips
- **Generic Support** - Proper generic types for flexible validation workflows

### Added

#### TypeScript Definitions
- **`BaseValidator<T>`** - Generic base validator class with full method typing
- **`ValidationResult`** - Interface for validation results with `isValid` and `errors` properties
- **`ValidatorFunction`** - Type for validator functions used in schemas
- **`ValidationSchema`** - Type for validation schema objects
- **`PasswordOptions`** - Interface for password validation configuration
- **Security utility function types** - Complete typing for `isRegexSafe`, `safeRegexTest`, etc.

#### Type-Safe Methods
- **Async validation typing** - Proper `Promise<ValidationResult>` return types
- **Conditional validation** - Type-safe `when()` method with condition functions
- **Custom validator typing** - Proper types for sync and async custom validation functions
- **Pattern validation** - Type-safe regex pattern validation with security checks

### Enhanced

#### Developer Experience Improvements
- **IDE Integration** - Full auto-completion support in VS Code, WebStorm, and other TypeScript-aware editors
- **Type Inference** - Smart type inference for chained validation methods
- **Error Prevention** - Compile-time errors for invalid method usage
- **Documentation** - Rich JSDoc comments for all methods and interfaces

#### Build and Development
- **TypeScript Testing** - Added type checking to development workflow
- **Export Organization** - Clean module exports with proper TypeScript visibility
- **Type Validation** - Automated type checking in CI/CD pipeline

### Examples

#### Type-Safe Validation
```typescript
import { BaseValidator, validators, validate } from 'snap-validate';

// Fully typed validator with auto-completion
const validator = new BaseValidator('test-value')
  .required('This field is required')
  .min(5, 'Must be at least 5 characters')
  .pattern(/^[a-zA-Z]+$/, 'Only letters allowed');

// Type-safe result handling
const result = validator.validate();
if (!result.isValid) {
  console.log(result.errors); // string[]
}
```

#### Schema Validation with Types
```typescript
import { ValidationSchema, validate } from 'snap-validate';

const schema: ValidationSchema = {
  email: validators.email,
  phone: (value) => validators.phone(value, 'us'),
  password: (value) => validators.password(value, {
    minLength: 8,
    requireUppercase: true,
    requireNumbers: true
  })
};

const result = validate(schema, userData);
// Full type safety and auto-completion
```

#### Async Validation Types
```typescript
import { BaseValidator } from 'snap-validate';

const asyncValidator = new BaseValidator(email)
  .email()
  .customAsync(async (email: string) => {
    const exists = await checkEmailExists(email);
    return !exists || 'Email already exists';
  }, 'Email validation failed');

// Properly typed Promise return
const result: Promise<ValidationResult> = asyncValidator.validateAsync();
```

### Developer Notes
- **Zero Runtime Impact** - TypeScript definitions add no runtime overhead
- **Backward Compatibility** - All existing JavaScript usage continues to work unchanged
- **IDE Support** - Enhanced development experience with full IntelliSense support
- **Type Safety** - Compile-time validation prevents common usage errors

### Migration for TypeScript Users
- **No Breaking Changes** - Existing code continues to work without modifications
- **Gradual Adoption** - TypeScript users can gradually add type annotations
- **IDE Benefits** - Immediate improvement in development experience with auto-completion

## [0.3.1] - 2025-07-06

### 🔒 Security Fixes

#### Critical ReDoS Protection
- **ReDoS Vulnerability Fixed** - Resolved polynomial regular expression vulnerability in `pattern()` method (Line 116)
- **Regex Safety Detection** - Added `isRegexSafe()` function to detect potentially dangerous regex patterns before execution
  - Detects nested quantifiers like `(a+)+` or `(a*)*`
  - Identifies catastrophic backtracking patterns
  - Prevents exponential alternation patterns
  - Blocks multiple consecutive quantifiers
- **Input Length Protection** - Added 10,000 character limit for regex pattern validation to prevent ReDoS attacks
- **Timeout Protection** - Added `safeRegexText()` function with configurable timeout protection (default: 1 second)

#### Enhanced Security Features
- **Pattern Validation Enhancement** - The `pattern()` method now validates regex safety before execution
- **Async Pattern Validation** - New `patternAsync()` method for complex patterns requiring timeout protection
- **Configurable Timeouts** - Added `setRegexTimeout()` method for custom timeout settings
- **Safe Defaults** - All predefined validators now use simplified, safe regex patterns

### Added

#### New Security Methods
- **`isRegexSafe(regex)`** - Utility function to check if a regex pattern is safe to use
- **`safeRegexText(regex, str, timeoutMs)`** - Execute regex with timeout protection
- **`patternAsync(regex, message)`** - Async pattern validation with built-in timeout protection
- **`setRegexTimeout(timeoutMs)`** - Configure custom timeout for regex operations

#### Enhanced Error Handling
- **Security Error Messages** - Clear error messages for regex safety violations and timeouts
- **Timeout Error Handling** - Proper handling of regex timeout scenarios
- **Pattern Complexity Detection** - Automatic detection and prevention of complex regex patterns

### Enhanced

#### Predefined Validators Security Updates
- **Phone Validator** - Simplified regex patterns to prevent ReDoS detection
  - US format: `/^[+]?[1]?[0-9]{10}$/`
  - International format: `/^[+][1-9][0-9]{7,14}$/`
  - Simple format: `/^[0-9]{10,15}$/`
- **All Validators** - Enhanced with safety checks and input length limits
- **Pattern Testing** - Improved null/undefined handling with string conversion

#### Performance Improvements
- **Faster Regex Execution** - Optimized regex patterns for better performance
- **Memory Efficiency** - Reduced memory usage with input length limits
- **Error Boundary Protection** - Better error handling to prevent crashes

### Examples

#### Security-First Validation
```javascript
// Automatic safety checks
const validator = new BaseValidator(value)
  .pattern(/^[a-zA-Z0-9]+$/, 'Only alphanumeric characters allowed');

// Custom timeout configuration
const safeValidator = new BaseValidator(value)
  .setRegexTimeout(5000) // 5 second timeout
  .patternAsync(/complex-pattern/, 'Error message');

// Manual safety checking
const { isRegexSafe } = require('snap-validate');
if (isRegexSafe(userPattern)) {
  // Safe to use
} else {
  // Handle unsafe pattern
}
```

#### Async Pattern Validation
```javascript
const validator = new BaseValidator(value)
  .patternAsync(/^[a-zA-Z0-9]+$/, 'Only alphanumeric characters allowed');

const result = await validator.validateAsync();
```

### Security Notes
- **Breaking Change Prevention** - All security fixes maintain backward compatibility
- **Performance Impact** - Minimal performance impact with significant security improvements
- **Default Safety** - All operations are secure by default with configurable options for advanced use cases

## [0.3.0] - 2025-06-08

### Added

#### Conditional Validation
- **`when(condition, validator)`** - Execute validation only when condition is met
  - Supports both function and boolean conditions
  - Seamlessly integrates with existing validation chains
  - Enables complex conditional validation logic
- **`optional()`** - Skip validation for empty/null/undefined fields
  - Automatically handles common optional field scenarios
  - Works with all existing validators

#### Custom Validators
- **`custom(fn, message)`** - Add synchronous custom validation logic
  - Flexible return types: boolean, ValidationResult object, or error string
  - Comprehensive error handling for custom validation functions
  - Full integration with validator chaining
- **`customAsync(fn, message)`** - Support for asynchronous custom validation
  - Perfect for database checks, API calls, and external validations
  - Maintains consistent API with synchronous validators
  - Proper error handling and timeout support

#### Async Validation Support
- **`validateAsync()`** method on BaseValidator
  - Returns Promise-based validation results
  - Runs synchronous validations first, then asynchronous ones
  - Maintains same result structure as synchronous validation
- **`validateAsync(schema, data)`** function for schema validation
  - Full async support for complex validation schemas
  - Parallel execution of async validations for better performance
  - Consistent error handling across sync and async operations

### Enhanced
- **Validation chaining** - All new methods work seamlessly with existing validation chains
- **Error handling** - Improved error messages and exception handling for custom validators
- **Performance** - Optimized async validation execution with proper error boundaries

### Examples
```javascript
// Conditional validation
const validator = new BaseValidator(value)
  .when(user.isAdmin, validators.required('Admin field required'))
  .optional()
  .min(5);

// Custom synchronous validation
const customValidator = new BaseValidator(value)
  .custom((val) => val !== 'forbidden', 'Value cannot be forbidden')
  .required();

// Custom asynchronous validation
const asyncValidator = new BaseValidator(email)
  .email()
  .customAsync(async (email) => {
    const exists = await checkEmailExists(email);
    return !exists || 'Email already exists';
  }, 'Email validation failed');

const result = await asyncValidator.validateAsync();
```

## [0.2.1] - 2025-06-04

### Fixed

#### Critical Bug Fixes
- **Pattern Validation Fix** - Resolved issue where patterns were tested on null/undefined values, causing validation errors
- **Type safety improvements** - Added proper type checking and string conversion before regex testing
- **Luhn algorithm enhancement** - Fixed credit card validation with better null/undefined handling and string processing

#### Enhanced Error Handling
- **Robust error handling** - Added comprehensive try-catch blocks in validation methods
- **Input validation** - Added validation for schema and data parameters in main `validate()` function
- **Graceful degradation** - Improved handling of edge cases with null/undefined values
- **Detailed error messages** - More descriptive and consistent error messages throughout the library

### Enhanced

#### Validation Improvements
- **Enhanced min/max validation** - Better support for strings, arrays, and numbers with proper type checking
- **Safer regex handling** - Fixed potential undefined regex issues in phone and zipCode validators
- **Value handling** - Improved null/undefined checking using `!= null` pattern
- **Credit card validation** - Enhanced Luhn algorithm implementation with better error handling

#### Test Suite Enhancements
- **ValidationResult testing** - Added comprehensive tests for the core ValidationResult class
- **BaseValidator coverage** - Complete testing of all chaining methods (required, min, max, pattern)
- **Enhanced validator tests** - More thorough testing of all predefined validators with edge cases
- **Schema validation tests** - Improved testing of the main validate function with error scenarios
- **Error handling tests** - Added tests for validation exceptions and setup errors

### Added

#### New Features
- **Multi-type min/max support** - `min()` and `max()` methods now properly handle strings, arrays, and numbers
- **Better phone format handling** - Improved fallback for unknown phone number formats
- **Enhanced zip code support** - Better handling of international postal code formats

## [0.1.0] - 2025-06-01

### Added
- **Initial release** of snap-validate
- **Core validation patterns**
  - Email validation with comprehensive regex
  - Phone number validation (US, international, simple formats)
  - Credit card validation using Luhn algorithm
  - URL validation with protocol support
  - Password validation with customizable requirements
  - Alphanumeric and numeric validation
  - Zip code validation (US, CA, UK formats)
- **Schema validation support** - Validate entire objects against defined schemas
- **BaseValidator class** - Chainable validation with required, min, max, and pattern methods
- **Comprehensive test suite** - High code coverage with extensive edge case testing
- **CI/CD pipeline** - Automated testing and deployment
- **Lightning-fast performance** - Zero dependencies, optimized for speed
- **Cross-platform support** - Works in Node.js and browsers
- **TypeScript-friendly** - Clean API design for type inference

### Performance
- **Zero external dependencies** - Minimal footprint and fast installation
- **Optimized algorithms** - Fast regex patterns and efficient validation logic
- **Memory efficient** - Minimal object creation and smart caching

---

## Release Notes

### Version Numbering
This project follows [Semantic Versioning](https://semver.org/):
- **MAJOR** version for incompatible API changes
- **MINOR** version for backwards-compatible functionality additions
- **PATCH** version for backwards-compatible bug fixes

### Security Policy
- **Current version** (0.5.x): Full support with security fixes, new features, and bug fixes
- **Previous version** (0.4.x): Security fixes only
- **Older versions** (0.3.x and below): No longer supported; upgrade recommended

### Security Alerts
- **v0.4.3**: Removed the ineffective regex "timeout" protection and documented the real guards (input-length cap + `isRegexSafe` static heuristic); cleared all known dependency advisories
- **v0.3.1**: Added initial ReDoS mitigations (`isRegexSafe`, input-length cap)

### Upgrading
Each release entry above lists any behavior changes under **Changed**. Within 0.x, minor versions may include small behavior changes; check those sections before upgrading.
