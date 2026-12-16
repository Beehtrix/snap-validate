declare module 'snap-validate' {
  /**
   * Standard Schema v1 (https://standardschema.dev), vendored per the spec's
   * recommendation so snap-validate stays zero-dependency. Tools like tRPC,
   * TanStack Form, and Hono consume schemas through this interface.
   */
  export interface StandardSchemaV1<Input = unknown, Output = Input> {
    readonly '~standard': StandardSchemaV1.Props<Input, Output>;
  }

  export namespace StandardSchemaV1 {
    export interface Props<Input = unknown, Output = Input> {
      readonly version: 1;
      readonly vendor: string;
      readonly validate: (
        value: unknown
      ) => Result<Output> | Promise<Result<Output>>;
      readonly types?: Types<Input, Output> | undefined;
    }

    export type Result<Output> = SuccessResult<Output> | FailureResult;

    export interface SuccessResult<Output> {
      readonly value: Output;
      readonly issues?: undefined;
    }

    export interface FailureResult {
      readonly issues: ReadonlyArray<Issue>;
    }

    export interface Issue {
      readonly message: string;
      readonly path?: ReadonlyArray<PropertyKey | PathSegment> | undefined;
    }

    export interface PathSegment {
      readonly key: PropertyKey;
    }

    export interface Types<Input = unknown, Output = Input> {
      readonly input: Input;
      readonly output: Output;
    }

    export type InferInput<Schema extends StandardSchemaV1> = NonNullable<
      Schema['~standard']['types']
    >['input'];

    export type InferOutput<Schema extends StandardSchemaV1> = NonNullable<
      Schema['~standard']['types']
    >['output'];
  }

  /**
   * Result of a validation operation
   */
  export class ValidationResult {
    constructor(isValid: boolean, errors?: string[]);
    isValid: boolean;
    errors: string[];
    addError(message: string): ValidationResult;
  }

  /**
   * Password validation options
   */
  export interface PasswordOptions {
    minLength?: number;
    requireUppercase?: boolean;
    requireLowercase?: boolean;
    requireNumbers?: boolean;
    requireSpecialChars?: boolean;
  }

  /**
   * Card expiry validation options
   */
  export interface CardExpiryOptions {
    /** Date to compare with. Defaults to the device's current local time. */
    now?: Date;
  }

  /**
   * CVV validation options
   */
  export interface CvvOptions {
    /**
     * Amex needs 4 digits and the other brands 3. Without a brand (or with
     * null, as returned by detectCardBrand()) 3 or 4 digits are accepted.
     */
    brand?: CardBrand | Uppercase<CardBrand> | null;
  }

  /**
   * Phone number format types
   */
  export type PhoneFormat =
    | 'us'
    | 'international'
    | 'simple'
    | 'ca'
    | 'uk'
    | 'de'
    | 'in'
    | 'au'
    | 'fr';

  /**
   * Country codes for zip code validation
   */
  export type CountryCode =
    | 'us'
    | 'ca'
    | 'uk'
    | 'in'
    | 'de'
    | 'au'
    | 'fr'
    | 'nl';

  /**
   * Custom validation function that returns boolean, an error string, or a
   * ValidationResult
   */
  export type CustomValidatorFunction = (
    value: any
  ) => boolean | string | ValidationResult;

  /**
   * Async custom validation function
   */
  export type AsyncValidatorFunction = (
    value: any
  ) => Promise<boolean | string | ValidationResult>;

  /**
   * Value transform/sanitize function used by transform()
   */
  export type TransformFunction = (value: any) => any;

  /**
   * Conditional validation condition
   */
  export type ConditionalFunction = (value: any) => boolean;

  /**
   * Conditional validator function
   */
  export type ConditionalValidatorFunction = (value: any) => BaseValidator;

  /**
   * Base validator class with chainable validation methods
   */
  export class BaseValidator {
    constructor(value: any);
    value: any;
    rules: Array<() => ValidationResult>;
    asyncRules: Array<() => Promise<ValidationResult>>;
    isOptional: boolean;
    /**
     * @deprecated No-op. A timer cannot interrupt a synchronous regex on a
     * single thread, so this value is ignored. Retained for compatibility.
     */
    regexTimeout: number;

    /**
     * Set the field name used to prefix contextual error messages
     */
    setFieldName(name: string): BaseValidator;

    /**
     * Make field required
     */
    required(message?: string): BaseValidator;

    /**
     * Make field optional (skips validation if empty)
     */
    optional(): BaseValidator;

    /**
     * @deprecated No-op, retained for backward compatibility and chainability.
     * Regex execution cannot be interrupted by a timeout on a single thread, so
     * this setting is ignored.
     */
    setRegexTimeout(timeoutMs: number): BaseValidator;

    /**
     * Transform/sanitize the value before subsequent rules run
     */
    transform(fn: TransformFunction, errorMessage?: string): BaseValidator;

    /**
     * Require the value to strictly equal compareValue
     */
    equals(compareValue: any, message?: string): BaseValidator;

    /**
     * Require the value to be one of the allowed values
     */
    oneOf(allowedValues: any[], message?: string): BaseValidator;

    /**
     * Require a numeric value between min and max (inclusive)
     */
    between(min: number, max: number, message?: string): BaseValidator;

    /**
     * Set minimum length (string/array) or minimum value (number)
     */
    min(length: number, message?: string): BaseValidator;

    /**
     * Set maximum length (string/array) or maximum value (number)
     */
    max(length: number, message?: string): BaseValidator;

    /**
     * Require the value to be an array
     */
    array(message?: string): BaseValidator;

    /**
     * Validate each item of an array (synchronous)
     */
    arrayOf(
      validator: BaseValidator | ValidationFunction,
      message?: string
    ): BaseValidator;

    /**
     * Validate each item of an array (asynchronous)
     */
    arrayOfAsync(
      validator: BaseValidator | ValidationFunction,
      message?: string
    ): BaseValidator;

    /**
     * Validate a nested object against a schema (synchronous)
     */
    object(schema: Schema, message?: string): BaseValidator;

    /**
     * Validate a nested object against a schema (asynchronous)
     */
    objectAsync(schema: Schema, message?: string): BaseValidator;

    /**
     * Validate against regex pattern (synchronous)
     */
    pattern(regex: RegExp, message?: string): BaseValidator;

    /**
     * Validate against a regex pattern (asynchronous). Input-length and
     * static-safety guards apply; there is no runtime timeout interruption
     * (impossible for synchronous regex execution).
     */
    patternAsync(regex: RegExp, message?: string): BaseValidator;

    /**
     * Conditional validation
     */
    when(
      condition: boolean | ConditionalFunction,
      validator: BaseValidator | ConditionalValidatorFunction
    ): BaseValidator;

    /**
     * Custom synchronous validation
     */
    custom(
      validatorFn: CustomValidatorFunction,
      message?: string
    ): BaseValidator;

    /**
     * Custom asynchronous validation
     */
    customAsync(
      validatorFn: AsyncValidatorFunction,
      message?: string
    ): BaseValidator;

    /**
     * Standard Schema v1 interface (https://standardschema.dev). Rebinds this
     * instance's value on each validate() call: safe for sequential reuse,
     * but use toStandardSchema() for concurrent async validation.
     */
    readonly '~standard': StandardSchemaV1.Props<unknown, unknown>;

    /**
     * Execute synchronous validation
     */
    validate(): ValidationResult;

    /**
     * Execute asynchronous validation (includes sync rules)
     */
    validateAsync(): Promise<ValidationResult>;
  }

  /**
   * Predefined validators
   */
  export interface Validators {
    email(value: string): BaseValidator;
    phone(
      value: string,
      format?: PhoneFormat | Uppercase<PhoneFormat>
    ): BaseValidator;
    creditCard(value: string): BaseValidator;
    cardExpiry(value: string, options?: CardExpiryOptions): BaseValidator;
    cvv(value: string, options?: CvvOptions): BaseValidator;
    url(value: string): BaseValidator;
    password(value: string, options?: PasswordOptions): BaseValidator;
    alphanumeric(value: string): BaseValidator;
    numeric(value: string): BaseValidator;
    zipCode(
      value: string,
      country?: CountryCode | Uppercase<CountryCode>
    ): BaseValidator;
    uuid(value: string): BaseValidator;
  }

  /**
   * Result of schema validation
   */
  export interface SchemaValidationResult {
    isValid: boolean;
    errors: { [field: string]: ValidationResult };
    getErrors(): { [field: string]: string[] };
  }

  /**
   * Validation function type for schema
   */
  export type ValidationFunction = (value: any) => BaseValidator;

  /**
   * Schema definition type
   */
  export type Schema = { [field: string]: ValidationFunction | BaseValidator };

  /**
   * Predefined validator instances
   */
  export const validators: Validators;

  /**
   * Validate data against schema synchronously
   */
  export function validate(
    schema: Schema,
    data: { [key: string]: any }
  ): SchemaValidationResult;

  /**
   * Validate data against schema asynchronously
   */
  export function validateAsync(
    schema: Schema,
    data: { [key: string]: any }
  ): Promise<SchemaValidationResult>;

  /**
   * Safely test a regex asynchronously. Applies an input-length cap and the
   * isRegexSafe static heuristic, then runs the match. Returns a Promise.
   *
   * Note: there is NO runtime timeout interruption - a timer cannot stop a
   * synchronous regex on a single thread.
   *
   * @param timeoutMs @deprecated Ignored; retained for backward compatibility.
   */
  export function safeRegexTest(
    regex: RegExp,
    str: string,
    timeoutMs?: number
  ): Promise<boolean>;

  /**
   * Safely test regex with input length protection (synchronous)
   */
  export function safeRegexTestSync(
    regex: RegExp,
    str: string,
    maxLength?: number
  ): boolean;

  /**
   * Check if a regex pattern is safe (best-effort static heuristic)
   */
  export function isRegexSafe(regex: RegExp): boolean;

  /**
   * Card brands detected from a number's leading digits.
   */
  export type CardBrand =
    | 'amex'
    | 'diners'
    | 'jcb'
    | 'visa'
    | 'mastercard'
    | 'discover'
    | 'unionpay';

  /**
   * Card brand from a number's leading digits (spaces and dashes ignored).
   * Returns null for non-digit input or an unrecognised prefix. Only the
   * seven brands above are detected; regional or co-branded cards may not match.
   */
  export function detectCardBrand(
    number: string | null | undefined
  ): CardBrand | null;

  /**
   * Convert a snap-validate validator factory or schema object into a
   * reusable Standard Schema v1 (https://standardschema.dev), consumable by
   * tRPC, TanStack Form, Hono, and other Standard Schema tools.
   *
   * - Pass a factory `(value) => BaseValidator` for a single-value schema.
   * - Pass a snap-validate Schema object for object validation; issues carry
   *   a `path` of [fieldName], and the success value is a shallow copy of the
   *   input with transform()ed field values applied.
   *
   * snap-validate can't infer types from runtime validators, so pass the
   * data type if you want it typed in tools such as tRPC, Hono or TanStack
   * Form: `toStandardSchema<Signup>({ ... })`. The input type defaults to the
   * output type; pass both if they differ. Both default to `unknown`.
   */
  export function toStandardSchema<Output = unknown, Input = Output>(
    input: ValidationFunction | Schema
  ): StandardSchemaV1<Input, Output>;

  /**
   * Error details returned by safeParse / safeParseAsync on failure.
   */
  export interface ParseError {
    /** Every issue, in Standard Schema form ({ message, path? }). */
    readonly issues: ReadonlyArray<StandardSchemaV1.Issue>;
    /** Messages grouped by top-level field name. */
    readonly fieldErrors: { [field: string]: string[] };
    /** Messages that do not belong to a field. */
    readonly formErrors: string[];
  }

  /**
   * Result of safeParse / safeParseAsync. Narrow on `success`.
   */
  export type SafeParseResult<T = unknown> =
    | { readonly success: true; readonly data: T; readonly error?: undefined }
    | {
        readonly success: false;
        readonly data?: undefined;
        readonly error: ParseError;
      };

  /**
   * Validate synchronously and return { success, data } or
   * { success, error }. Accepts any Standard Schema (output type inferred),
   * a validator factory, or a schema object. Throws if the schema has async
   * rules; use safeParseAsync for those.
   */
  export function safeParse<S extends StandardSchemaV1>(
    schema: S,
    data: unknown
  ): SafeParseResult<StandardSchemaV1.InferOutput<S>>;
  export function safeParse<T = unknown>(
    schema: ValidationFunction | Schema,
    data: unknown
  ): SafeParseResult<T>;

  /**
   * Like safeParse, but supports async rules. Always returns a Promise.
   */
  export function safeParseAsync<S extends StandardSchemaV1>(
    schema: S,
    data: unknown
  ): Promise<SafeParseResult<StandardSchemaV1.InferOutput<S>>>;
  export function safeParseAsync<T = unknown>(
    schema: ValidationFunction | Schema,
    data: unknown
  ): Promise<SafeParseResult<T>>;
}
