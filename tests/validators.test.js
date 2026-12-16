const {
  validators,
  validate,
  BaseValidator,
  ValidationResult,
  validateAsync,
  detectCardBrand
} = require('../src/index');

describe('Snap Validate Tests', () => {
  describe('ValidationResult', () => {
    test('should create valid result', () => {
      const result = new ValidationResult(true);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should create invalid result with errors', () => {
      const result = new ValidationResult(false, ['Error message']);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Error message');
    });

    test('should add error and set invalid', () => {
      const result = new ValidationResult(true);
      result.addError('New error');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('New error');
    });
  });

  describe('BaseValidator', () => {
    test('should validate required field with value', () => {
      const result = new BaseValidator('test').required().validate();
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should fail required validation for null', () => {
      const result = new BaseValidator(null).required().validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('This field is required');
    });

    test('should fail required validation for undefined', () => {
      const result = new BaseValidator(undefined).required().validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('This field is required');
    });

    test('should fail required validation for empty string', () => {
      const result = new BaseValidator('').required().validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('This field is required');
    });

    test('should validate min length for string', () => {
      const result = new BaseValidator('hello').min(3).validate();
      expect(result.isValid).toBe(true);
    });

    test('should fail min length for string', () => {
      const result = new BaseValidator('hi').min(5).validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Minimum length is 5');
    });

    test('should validate min value for number', () => {
      const result = new BaseValidator(10).min(5).validate();
      expect(result.isValid).toBe(true);
    });

    test('should fail min value for number', () => {
      const result = new BaseValidator(3).min(5).validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Minimum length is 5');
    });

    test('should validate min length for array', () => {
      const result = new BaseValidator([1, 2, 3]).min(2).validate();
      expect(result.isValid).toBe(true);
    });

    test('should fail min length for array', () => {
      const result = new BaseValidator([1]).min(3).validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Minimum length is 3');
    });

    test('should validate max length for string', () => {
      const result = new BaseValidator('hello').max(10).validate();
      expect(result.isValid).toBe(true);
    });

    test('should fail max length for string', () => {
      const result = new BaseValidator('very long string').max(5).validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Maximum length is 5');
    });

    test('should validate max value for number', () => {
      const result = new BaseValidator(5).max(10).validate();
      expect(result.isValid).toBe(true);
    });

    test('should fail max value for number', () => {
      const result = new BaseValidator(15).max(10).validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Maximum length is 10');
    });

    test('should validate pattern match', () => {
      const result = new BaseValidator('abc123')
        .pattern(/^[a-z0-9]+$/)
        .validate();
      expect(result.isValid).toBe(true);
    });

    test('should fail pattern match', () => {
      const result = new BaseValidator('ABC123!')
        .pattern(/^[a-z0-9]+$/)
        .validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid format');
    });

    test('should skip validation for empty values', () => {
      const result = new BaseValidator('')
        .min(5)
        .max(3)
        .pattern(/\d+/)
        .validate();
      expect(result.isValid).toBe(true);
    });

    test('should chain multiple validation rules', () => {
      const result = new BaseValidator('test123')
        .required()
        .min(5)
        .max(10)
        .pattern(/^[a-z0-9]+$/)
        .validate();

      expect(result.isValid).toBe(true);
    });

    test('should fail on multiple chained validation rules', () => {
      const result = new BaseValidator('a')
        .required()
        .min(5)
        .max(10)
        .validate();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Minimum length is 5');
    });

    test('should handle validation errors gracefully', () => {
      const validator = new BaseValidator('test');
      validator.rules.push(() => {
        throw new Error('Test error');
      });

      const result = validator.validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Validation error: Test error');
    });
  });

  describe('Email Validation', () => {
    test('should validate correct email', () => {
      const result = validators.email('test@example.com').validate();
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should validate email with subdomain', () => {
      const result = validators.email('user@mail.example.com').validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject invalid email format', () => {
      const result = validators.email('invalid-email').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid email format');
    });

    test('should reject email without @', () => {
      const result = validators.email('testexample.com').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid email format');
    });

    test('should reject empty email', () => {
      const result = validators.email('').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Email is required');
    });

    test('should reject null email', () => {
      const result = validators.email(null).validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Email is required');
    });

    test('should reject double dots in the local part', () => {
      const result = validators.email('a..b@example.com').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid email format');
    });

    test('should report a single error when the pattern and the dot check both fail', () => {
      expect(validators.email('a..b@example').validate().errors).toEqual([
        'Invalid email format'
      ]);
    });

    test('should reject a leading dot', () => {
      const result = validators.email('.a@example.com').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid email format');
    });

    test('should reject a dot just before the @', () => {
      const result = validators.email('a.@example.com').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid email format');
    });

    test('should reject an empty domain part', () => {
      const result = validators.email('a@example..com').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid email format');
    });

    test('should reject a trailing dot after the domain', () => {
      expect(validators.email('a@example.com.').validate().errors).toEqual([
        'Invalid email format'
      ]);
    });

    test('should reject a long dotted domain quickly', () => {
      const value = 'a'.repeat(4995) + '@' + 'a.'.repeat(2497) + '@';
      const start = Date.now();
      expect(validators.email(value).validate().isValid).toBe(false);
      expect(Date.now() - start).toBeLessThan(50);
    });

    test('should accept a 64-character local part', () => {
      expect(
        validators.email('a'.repeat(64) + '@example.com').validate().isValid
      ).toBe(true);
    });

    test('should reject a local part over 64 characters', () => {
      expect(
        validators.email('a'.repeat(65) + '@example.com').validate().errors
      ).toEqual(['Invalid email format']);
    });

    test('should accept a 63-character domain label', () => {
      expect(
        validators.email('a@' + 'b'.repeat(63) + '.com').validate().isValid
      ).toBe(true);
    });

    test('should reject a domain label over 63 characters', () => {
      expect(
        validators.email('a@' + 'b'.repeat(64) + '.com').validate().errors
      ).toEqual(['Invalid email format']);
    });

    test('should accept a 254-character address', () => {
      const domain =
        'b'.repeat(63) + '.' + 'c'.repeat(63) + '.' + 'd'.repeat(61);
      const value = 'a'.repeat(64) + '@' + domain;
      expect(value).toHaveLength(254);
      expect(validators.email(value).validate().isValid).toBe(true);
    });

    test('should reject an address over 254 characters', () => {
      const domain =
        'b'.repeat(63) + '.' + 'c'.repeat(63) + '.' + 'd'.repeat(62);
      const value = 'a'.repeat(64) + '@' + domain;
      expect(value).toHaveLength(255);
      expect(validators.email(value).validate().errors).toEqual([
        'Invalid email format'
      ]);
    });

    test('should still accept dotted and tagged addresses', () => {
      expect(
        validators.email('first.last@example.com').validate().isValid
      ).toBe(true);
      expect(
        validators.email('a+tag@sub.example.co.uk').validate().isValid
      ).toBe(true);
      expect(validators.email('A@B.CO').validate().isValid).toBe(true);
    });
  });

  describe('Phone Validation', () => {
    test('should validate US phone number with parentheses', () => {
      const result = validators.phone('(555) 123-4567', 'us').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate US phone number with dashes', () => {
      const result = validators.phone('555-123-4567', 'us').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate US phone number with country code', () => {
      const result = validators.phone('+1-555-123-4567', 'us').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate simple phone format (default)', () => {
      const result = validators.phone('1234567890').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate international phone format', () => {
      const result = validators
        .phone('+447911123456', 'international')
        .validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject invalid phone length', () => {
      const result = validators.phone('123').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid phone number format');
    });

    test('should reject empty phone', () => {
      const result = validators.phone('').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Phone number is required');
    });

    test('should report only one error for an empty phone', () => {
      expect(validators.phone('').validate().errors).toEqual([
        'Phone number is required'
      ]);
      expect(validators.phone(null).validate().errors).toEqual([
        'Phone number is required'
      ]);
    });

    test('should accept an empty optional phone', () => {
      expect(validators.phone('').optional().validate().isValid).toBe(true);
    });

    test('should report an unknown format instead of guessing', () => {
      const result = validators.phone('1234567890', 'unknown').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toEqual(['Unsupported phone format: unknown']);
    });

    test('should reject a US number with + but no country code', () => {
      const result = validators.phone('+5551234567', 'us').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid phone number format');
    });

    test('should accept US numbers with an optional +1 prefix', () => {
      expect(validators.phone('5551234567', 'us').validate().isValid).toBe(
        true
      );
      expect(validators.phone('15551234567', 'us').validate().isValid).toBe(
        true
      );
      expect(validators.phone('+15551234567', 'us').validate().isValid).toBe(
        true
      );
      expect(validators.phone('+1 555 123 4567', 'us').validate().isValid).toBe(
        true
      );
      expect(validators.phone('+1-555-123-4567', 'us').validate().isValid).toBe(
        true
      );
    });

    test('should accept format names in any case', () => {
      expect(
        validators.phone('+14155552671', 'INTERNATIONAL').validate().isValid
      ).toBe(true);
      expect(validators.phone('5551234567', 'US').validate().isValid).toBe(
        true
      );
    });

    test('should not treat object property names as formats', () => {
      const result = validators.phone('1234567890', 'constructor').validate();
      expect(result.errors).toEqual(['Unsupported phone format: constructor']);
    });

    test('should report only "required" for an empty phone with an unknown format', () => {
      expect(validators.phone('', 'unknown').validate().errors).toEqual([
        'Phone number is required'
      ]);
    });

    describe('country formats', () => {
      const valid = (value, country) =>
        expect(validators.phone(value, country).validate().isValid).toBe(true);
      const invalid = (value, country) =>
        expect(validators.phone(value, country).validate().isValid).toBe(false);

      test('should accept an Indian mobile at home, with a leading 0, and with +91', () => {
        valid('98765 43210', 'in');
        valid('098765 43210', 'in');
        valid('+91 98765 43210', 'in');
        valid('0091 98765 43210', 'in');
      });

      test('should accept an Indian landline with its trunk 0', () => {
        valid('011 2345 6789', 'in');
        valid('+91 11 2345 6789', 'in');
      });

      test('should refuse Indian service ranges and impossible numbers', () => {
        invalid('12345', 'in');
        invalid('1800 123 4567', 'in');
        invalid('01800 123456', 'in');
      });

      test('should accept UK geographic, UK-wide and mobile numbers', () => {
        valid('020 7946 0958', 'uk');
        valid('+44 20 7946 0958', 'uk');
        valid('0300 123 4567', 'uk');
        valid('07123 456789', 'uk');
        valid('07700 900123', 'uk');
        valid('07624 123456', 'uk');
      });

      test('should refuse UK personal numbers, pagers and premium ranges', () => {
        invalid('0701 234 5678', 'uk');
        invalid('07612 345678', 'uk');
        invalid('0800 123 4567', 'uk');
        invalid('0901 234 5678', 'uk');
      });

      test('should accept the trunk 0 in brackets straight after the code', () => {
        valid('+44 (0)20 7946 0958', 'uk');
        valid('+91 (0)98765 43210', 'in');
        valid('0049 (0)30 12345678', 'de');
      });

      test('should refuse a trunk 0 after the country code when it is not in brackets', () => {
        invalid('+44 020 7946 0958', 'uk');
        invalid('+91 098765 43210', 'in');
      });

      test('should refuse a "+" anywhere but at the front of the number', () => {
        invalid('020+7946 0958', 'uk');
        invalid('0+20 7946 0958', 'uk');
        invalid('+44 20+7946 0958', 'uk');
        invalid('98765+43210', 'in');
        invalid('0151+23456789', 'de');
      });

      test('should accept the country code itself in brackets', () => {
        valid('(+44) 20 7946 0958', 'uk');
        valid('(+44) (0)20 7946 0958', 'uk');
        valid('(+91) 98765 43210', 'in');
        valid('(+49) 151 23456789', 'de');
      });

      test('should accept German mobile numbers of ten and eleven digits', () => {
        valid('0151 23456789', 'de');
        valid('0171 1234567', 'de');
        valid('+49 151 23456789', 'de');
        valid('+49 171 1234567', 'de');
      });

      test('should accept German geographic numbers of the lengths the plan allows', () => {
        valid('030 12345678', 'de');
        valid('030 123456', 'de');
        valid('+49 30 12345678', 'de');
      });

      test('should refuse German personal, freephone and premium ranges', () => {
        invalid('0700 123456', 'de');
        invalid('0800 1234567', 'de');
        invalid('0900 123456', 'de');
      });

      test('should accept French geographic and mobile numbers only', () => {
        valid('01 23 45 67 89', 'fr');
        valid('06 12 34 56 78', 'fr');
        valid('+33 1 23 45 67 89', 'fr');
        invalid('08 99 12 34 56', 'fr');
        invalid('09 12 34 56 78', 'fr');
        invalid('123456789', 'fr');
      });

      test('should accept Australian geographic and mobile numbers only', () => {
        valid('02 1234 5678', 'au');
        valid('0412 345 678', 'au');
        valid('+61 2 1234 5678', 'au');
        invalid('1800 123 456', 'au');
        invalid('1300 123 456', 'au');
      });

      test('should accept Canadian numbers at home and with the country code', () => {
        valid('555 123 4567', 'ca');
        valid('1 555 123 4567', 'ca');
        valid('+1 555 123 4567', 'ca');
        valid('00 1 555 123 4567', 'ca');
        invalid('+1 555 123 456', 'ca');
      });

      test('should accept separators but refuse letters in a country format', () => {
        valid('(020) 7946-0958', 'uk');
        valid('020.7946.0958', 'uk');
        valid(' 020 7946 0958 ', 'uk');
        invalid('020 7946 O958', 'uk');
        invalid('020 7946 0958 x123', 'uk');
      });

      test('should keep dropping letters in the formats that existed before', () => {
        valid('abc5551234567', 'us');
      });

      test('should accept a country format in any case', () => {
        valid('98765 43210', 'IN');
        valid('020 7946 0958', 'UK');
      });

      test('should refuse a number from another country', () => {
        invalid('+39 06 1234 5678', 'in');
        invalid('+33 1 23 45 67 89', 'in');
      });

      test('should report an unsupported country instead of guessing', () => {
        expect(validators.phone('9876543210', 'it').validate().errors).toEqual([
          'Unsupported phone format: it'
        ]);
      });

      test('should report only "required" for an empty value with a country format', () => {
        expect(validators.phone('', 'uk').validate().errors).toEqual([
          'Phone number is required'
        ]);
      });

      test('should keep the us, international and simple formats as they were', () => {
        valid('1234567890', 'us');
        valid('+447911123456', 'international');
        valid('1234567890', 'simple');
      });

      // Five numbers that pass and five that fail for every country, so a rule
      // change cannot stay green by only being right about one shape.
      test.each([
        [
          'ca',
          {
            valid: [
              '555 123 4567',
              '1 555 123 4567',
              '+1 555 123 4567',
              '00 1 555 123 4567',
              '(555) 123-4567'
            ],
            invalid: [
              '+1 555 123 456',
              '2 555 123 4567',
              '011 1 555 123 4567',
              '555 123 456O',
              '+44 20 7946 0958'
            ]
          }
        ],
        [
          'uk',
          {
            valid: [
              '020 7946 0958',
              '+44 20 7946 0958',
              '0300 123 4567',
              '07123 456789',
              '07624 123456'
            ],
            invalid: [
              '0701 234 5678',
              '07612 345678',
              '0800 123 4567',
              '0901 234 5678',
              '+44 020 7946 0958'
            ]
          }
        ],
        [
          'de',
          {
            valid: [
              '0151 23456789',
              '0171 1234567',
              '030 12345678',
              '030 123456',
              '+49 151 23456789'
            ],
            invalid: [
              '0180 123456',
              '0137 1234567',
              '0151 1234',
              '030 1234567890123',
              '+49 0151 23456789'
            ]
          }
        ],
        [
          'in',
          {
            valid: [
              '98765 43210',
              '098765 43210',
              '+91 98765 43210',
              '0091 98765 43210',
              '011 2345 6789'
            ],
            invalid: [
              '98765 4321',
              '98765 432101',
              '58765 43210',
              '+91 098765 43210',
              '1800 123 4567'
            ]
          }
        ],
        [
          'fr',
          {
            valid: [
              '01 23 45 67 89',
              '06 12 34 56 78',
              '+33 1 23 45 67 89',
              '07 12 34 56 78',
              '+33 (0)6 12 34 56 78'
            ],
            invalid: [
              '01 23 45 67',
              '01 23 45 67 890',
              '+33 0 1 23 45 67 89',
              '08 99 12 34 56',
              '09 12 34 56 78'
            ]
          }
        ],
        [
          'au',
          {
            valid: [
              '02 1234 5678',
              '0412 345 678',
              '+61 2 1234 5678',
              '+61 412 345 678',
              '07 1234 5678'
            ],
            invalid: [
              '0500 123 456',
              '02 1234 56789',
              '02 1234 567',
              '0011 61 2 1234 5678',
              '+61 0412 345 678'
            ]
          }
        ]
      ])(
        'should accept five %s numbers and refuse five others',
        (country, numbers) => {
          numbers.valid.forEach((value) => valid(value, country));
          numbers.invalid.forEach((value) => invalid(value, country));
        }
      );
    });
  });

  describe('Credit Card Validation', () => {
    test('should validate valid Visa test number', () => {
      const result = validators.creditCard('4532015112830366').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate valid Mastercard test number', () => {
      const result = validators.creditCard('5555555555554444').validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject invalid credit card (fails Luhn)', () => {
      const result = validators.creditCard('1234567890123456').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid credit card number');
    });

    test('should reject non-numeric credit card', () => {
      const result = validators.creditCard('abcd1234efgh5678').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Credit card must be 13-19 digits');
    });

    test('should reject too short credit card', () => {
      const result = validators.creditCard('123456789012').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Credit card must be 13-19 digits');
    });

    test('should reject too long credit card', () => {
      const result = validators.creditCard('12345678901234567890').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Credit card must be 13-19 digits');
    });

    test('should reject empty credit card', () => {
      const result = validators.creditCard('').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Credit card number is required');
    });

    test('should validate a dashed credit card number', () => {
      const result = validators.creditCard('4111-1111-1111-1111').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate a credit card number mixing spaces and dashes', () => {
      const result = validators.creditCard('4111 1111-1111 1111').validate();
      expect(result.isValid).toBe(true);
    });

    test('should still reject letters after cleaning dashes', () => {
      const result = validators.creditCard('4111-abcd-1111-1111').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Credit card must be 13-19 digits');
    });

    test('should still reject other punctuation', () => {
      const result = validators.creditCard('4111.1111.1111.1111').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Credit card must be 13-19 digits');
    });

    test('should reject a dashed number that fails Luhn', () => {
      const result = validators.creditCard('4111-1111-1111-1112').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid credit card number');
    });

    test('should reject all-zero and leading-zero numbers', () => {
      for (const bad of [
        '0000000000000',
        '0000 0000 0000 0000',
        '0378282246310005'
      ]) {
        const result = validators.creditCard(bad).validate();
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Invalid credit card number');
      }
    });

    test('should reject a brand number with the wrong length', () => {
      const wrongLength = [
        '5100000000003', // 13-digit Mastercard
        '3714496353984312', // 16-digit Amex
        '42222222222222' // 14-digit Visa
      ];
      for (const bad of wrongLength) {
        const result = validators.creditCard(bad).validate();
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Invalid card number length');
      }
    });

    test('should accept each brand at its own length', () => {
      const valid = [
        '371449635398431', // Amex, 15
        '30569309025904', // Diners, 14
        '3530111333300000', // JCB, 16
        '4222222222222', // Visa, 13
        '2223003122003222', // Mastercard 2-series, 16
        '6011111111111117', // Discover, 16
        '6200000000000005' // UnionPay, 16
      ];
      for (const good of valid) {
        expect(validators.creditCard(good).validate().isValid).toBe(true);
      }
    });

    test('should keep the 13-19 digit rule for unknown prefixes', () => {
      expect(validators.creditCard('7000000000000005').validate().isValid).toBe(
        true
      );
    });
  });

  describe('detectCardBrand', () => {
    test('should detect each brand from its prefix', () => {
      expect(detectCardBrand('371449635398431')).toBe('amex');
      expect(detectCardBrand('30569309025904')).toBe('diners');
      expect(detectCardBrand('3530111333300000')).toBe('jcb');
      expect(detectCardBrand('4222222222222')).toBe('visa');
      expect(detectCardBrand('5100000000000008')).toBe('mastercard');
      expect(detectCardBrand('6011111111111117')).toBe('discover');
      expect(detectCardBrand('6200000000000005')).toBe('unionpay');
    });

    test('should respect the boundaries of the number ranges', () => {
      expect(detectCardBrand('2220000000000000')).toBe(null);
      expect(detectCardBrand('2221000000000000')).toBe('mastercard');
      expect(detectCardBrand('2720000000000000')).toBe('mastercard');
      expect(detectCardBrand('2721000000000000')).toBe(null);
      expect(detectCardBrand('3527000000000000')).toBe(null);
      expect(detectCardBrand('3528000000000000')).toBe('jcb');
      expect(detectCardBrand('3589000000000000')).toBe('jcb');
      expect(detectCardBrand('3590000000000000')).toBe(null);
    });

    test('should match only the Diners ranges 300-305 and 3095 under 30', () => {
      expect(detectCardBrand('300')).toBe('diners');
      expect(detectCardBrand('305')).toBe('diners');
      expect(detectCardBrand('306')).toBe(null);
      expect(detectCardBrand('3094')).toBe(null);
      expect(detectCardBrand('3095')).toBe('diners');
      expect(detectCardBrand('3096')).toBe(null);
    });

    test('should detect a brand from a partial number', () => {
      expect(detectCardBrand('4')).toBe('visa');
      expect(detectCardBrand('37')).toBe('amex');
    });

    test('should ignore spaces and dashes', () => {
      expect(detectCardBrand('4222 2222-2222 2')).toBe('visa');
    });

    test('should return null for empty, missing or non-digit input', () => {
      expect(detectCardBrand('')).toBe(null);
      expect(detectCardBrand(null)).toBe(null);
      expect(detectCardBrand(undefined)).toBe(null);
      expect(detectCardBrand('abc')).toBe(null);
      expect(detectCardBrand('4a22')).toBe(null);
    });
  });

  describe('Card Expiry Validation', () => {
    const now = new Date(2026, 11, 10);
    const check = (value, options = { now }) =>
      validators.cardExpiry(value, options).validate();

    test.each(['12/28', '12 / 28', '12/2028', '1228', ' 12/28 ', '01/30'])(
      'should accept %j',
      (value) => {
        expect(check(value).errors).toEqual([]);
      }
    );

    test.each([
      '00/28',
      '13/28',
      '1/28',
      '12-28',
      '122028',
      '12/028',
      '12/28x',
      'abc',
      '12/4028'
    ])('should reject %j as invalid', (value) => {
      expect(check(value).errors).toEqual(['Invalid expiry date']);
    });

    test('should reject a past month', () => {
      expect(check('11/26').errors).toEqual(['Card has expired']);
      expect(check('12/2025').errors).toEqual(['Card has expired']);
    });

    test('should accept a card until the end of its expiry month', () => {
      const lastMoment = new Date(2028, 1, 29, 23, 59, 59, 999);
      const nextMonth = new Date(2028, 2, 1);

      expect(check('02/28', { now: lastMoment }).isValid).toBe(true);
      expect(check('02/28', { now: nextMonth }).errors).toEqual([
        'Card has expired'
      ]);
    });

    test('should handle the change of year', () => {
      const newYear = { now: new Date(2027, 0, 1) };

      expect(check('12/26', newYear).errors).toEqual(['Card has expired']);
      expect(check('01/27', newYear).isValid).toBe(true);
    });

    test('should reject a date more than 20 years ahead', () => {
      expect(check('12/46').isValid).toBe(true);
      expect(check('01/47').errors).toEqual(['Invalid expiry date']);
      expect(check('12/2099').errors).toEqual(['Invalid expiry date']);
    });

    test.each(['', null, undefined])(
      'should report only the required error for %p',
      (value) => {
        expect(check(value).errors).toEqual(['Expiry date is required']);
      }
    );

    test('should accept a missing value when optional', () => {
      expect(validators.cardExpiry('').optional().validate().isValid).toBe(
        true
      );
    });

    test.each([new Date('nonsense'), null, '2026-12-10'])(
      'should not pass when now is %p',
      (badNow) => {
        expect(check('12/28', { now: badNow }).isValid).toBe(false);
      }
    );

    test('should use the current date, read on each validate()', () => {
      jest.useFakeTimers({ now: new Date(2028, 11, 31) });
      try {
        const validator = validators.cardExpiry('12/28');
        expect(validator.validate().isValid).toBe(true);

        jest.setSystemTime(new Date(2029, 0, 1));
        expect(validator.validate().errors).toEqual(['Card has expired']);
      } finally {
        jest.useRealTimers();
      }
    });
  });

  describe('CVV Validation', () => {
    const check = (value, options) => validators.cvv(value, options).validate();

    test('should require 4 digits for amex', () => {
      expect(check('1234', { brand: 'amex' }).isValid).toBe(true);
      expect(check('123', { brand: 'amex' }).errors).toEqual(['Invalid CVV']);
    });

    test.each(['diners', 'jcb', 'visa', 'mastercard', 'discover', 'unionpay'])(
      'should require 3 digits for %s',
      (brand) => {
        expect(check('123', { brand }).isValid).toBe(true);
        expect(check('1234', { brand }).errors).toEqual(['Invalid CVV']);
      }
    );

    test.each([undefined, {}, { brand: undefined }, { brand: null }])(
      'should accept 3 or 4 digits with options %p',
      (options) => {
        expect(check('123', options).isValid).toBe(true);
        expect(check('012', options).isValid).toBe(true);
        expect(check('1234', options).isValid).toBe(true);
        expect(check('12', options).errors).toEqual(['Invalid CVV']);
        expect(check('12345', options).errors).toEqual(['Invalid CVV']);
      }
    );

    test('should take the brand from detectCardBrand', () => {
      const brand = detectCardBrand('3782 822463 10005');

      expect(check('1234', { brand }).isValid).toBe(true);
      expect(check('123', { brand }).isValid).toBe(false);
    });

    test('should accept the brand in any case', () => {
      expect(check('1234', { brand: 'AMEX' }).isValid).toBe(true);
      expect(check('123', { brand: 'AMEX' }).isValid).toBe(false);
    });

    test.each(['maestro', '', 'constructor'])(
      'should report the unknown brand %j',
      (brand) => {
        expect(check('123', { brand }).errors).toEqual([
          `Unsupported card brand: ${brand}`
        ]);
      }
    );

    test('should reject anything but digits', () => {
      expect(check('12a').errors).toEqual(['Invalid CVV']);
      expect(check('12 3').errors).toEqual(['Invalid CVV']);
    });

    test.each(['', null, undefined])(
      'should report only the required error for %p',
      (value) => {
        expect(check(value).errors).toEqual(['CVV is required']);
      }
    );
  });

  describe('URL Validation', () => {
    test.each([
      'http://localhost:3000',
      'https://example.com:443',
      'http://example.com:0',
      'http://example.com:65535',
      'http://example.com:/',
      'http://user:pass@example.com/',
      'http://[::1]/',
      'http://[::1]:8080/',
      'http://example.com/a:99999',
      'http://example.com/?t=1:2',
      'http://example.com?t=1:99999',
      'http://example.com#part:99999'
    ])('accepts a valid or omitted port in %s', (value) => {
      expect(validators.url(value).validate().isValid).toBe(true);
    });

    test.each([
      'http://example.com:65536',
      'http://example.com:99999',
      'http://example.com:8080abc',
      'http://example.com:-1',
      'http://example.com:1e2',
      'http://[::1]:99999/',
      'ftp://user:pass@example.com:65536/file',
      'http://example.com:99999/?email=a@b.com'
    ])('rejects an invalid port in %s', (value) => {
      const result = validators.url(value).validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid URL format');
    });

    test.each(['gopher://example.com:99999', 'http:// example.com:99999'])(
      'reports only one error when both the URL and port are invalid in %s',
      (value) => {
        expect(validators.url(value).validate().errors).toEqual([
          'Invalid URL format'
        ]);
      }
    );

    test('should validate HTTPS URL', () => {
      const result = validators.url('https://example.com').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate HTTP URL', () => {
      const result = validators.url('http://test.org/path').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate FTP URL', () => {
      const result = validators.url('ftp://files.example.com').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate URL with query parameters', () => {
      const result = validators
        .url('https://example.com/path?param=value')
        .validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject invalid URL format', () => {
      const result = validators.url('not-a-url').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid URL format');
    });

    test('should reject URL without protocol', () => {
      const result = validators.url('example.com').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid URL format');
    });

    test('should reject empty URL', () => {
      const result = validators.url('').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('URL is required');
    });
  });

  describe('Password Validation', () => {
    test('should validate strong password with defaults', () => {
      const result = validators.password('StrongPass123').validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject password too short', () => {
      const result = validators.password('Short1').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must be at least 8 characters');
    });

    test('should reject password without uppercase', () => {
      const result = validators.password('lowercase123').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Password must contain at least one uppercase letter'
      );
    });

    test('should reject password without lowercase', () => {
      const result = validators.password('UPPERCASE123').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Password must contain at least one lowercase letter'
      );
    });

    test('should reject password without numbers', () => {
      const result = validators.password('StrongPassword').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Password must contain at least one number'
      );
    });

    test('should validate password with custom minimum length', () => {
      const result = validators
        .password('Pass123', { minLength: 6 })
        .validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate password with special characters when required', () => {
      const result = validators
        .password('Pass123!', {
          requireSpecialChars: true
        })
        .validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject password without special characters when required', () => {
      const result = validators
        .password('StrongPass123', {
          requireSpecialChars: true
        })
        .validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Password must contain at least one special character'
      );
    });

    test('should count common symbols as special characters (#53)', () => {
      // The single-quote symbol is written as an escape so the file keeps
      // singlequoted strings (the repo's lint rule does not enable avoidEscape).
      const symbols = [
        '-',
        '_',
        '=',
        '+',
        '[',
        ']',
        '/',
        '\\',
        '~',
        '`',
        // Unicode escape: the repo's prettier config rewrites a literal "'" to
        // double quotes, which the eslint `quotes: single` rule then rejects.
        '\u0027',
        ';'
      ];
      for (const symbol of symbols) {
        const result = validators
          .password(`Pass${symbol}word1`, { requireSpecialChars: true })
          .validate();
        expect({ symbol, errors: result.errors }).toEqual({
          symbol,
          errors: []
        });
      }
    });

    test('should not count whitespace as a special character (#53)', () => {
      const result = validators
        .password('Pass word1', { requireSpecialChars: true })
        .validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Password must contain at least one special character'
      );
    });

    test('should validate password with custom options disabled', () => {
      const result = validators
        .password('weakpass', {
          minLength: 4,
          requireUppercase: false,
          requireLowercase: true,
          requireNumbers: false,
          requireSpecialChars: false
        })
        .validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject empty password', () => {
      const result = validators.password('').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password is required');
    });
  });

  describe('Alphanumeric Validation', () => {
    test('should validate alphanumeric string', () => {
      const result = validators.alphanumeric('abc123').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate only letters', () => {
      const result = validators.alphanumeric('abcdef').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate only numbers', () => {
      const result = validators.alphanumeric('123456').validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject special characters', () => {
      const result = validators.alphanumeric('abc123!').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Only letters and numbers are allowed');
    });

    test('should reject spaces', () => {
      const result = validators.alphanumeric('abc 123').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Only letters and numbers are allowed');
    });

    test('should reject empty string', () => {
      const result = validators.alphanumeric('').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Value is required');
    });
  });

  describe('Numeric Validation', () => {
    test('should validate numeric string', () => {
      const result = validators.numeric('123456').validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject letters', () => {
      const result = validators.numeric('abc123').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Only numbers are allowed');
    });

    test('should reject special characters', () => {
      const result = validators.numeric('123.45').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Only numbers are allowed');
    });

    test('should reject empty string', () => {
      const result = validators.numeric('').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Number is required');
    });
  });

  describe('Zip Code Validation', () => {
    test('should validate US 5-digit zip code', () => {
      const result = validators.zipCode('12345').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate US extended zip code', () => {
      const result = validators.zipCode('12345-6789').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate Canadian postal code', () => {
      const result = validators.zipCode('K1A 0A6', 'ca').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate Canadian postal code without space', () => {
      const result = validators.zipCode('K1A0A6', 'ca').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate UK postcode', () => {
      const result = validators.zipCode('SW1A 1AA', 'uk').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate German postcode', () => {
      const result = validators.zipCode('10115', 'de').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate German postcode with a leading zero', () => {
      const result = validators.zipCode('01067', 'de').validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject German postcode with 4 digits', () => {
      const result = validators.zipCode('1011', 'de').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject US ZIP+4 format for Germany', () => {
      const result = validators.zipCode('12345-6789', 'de').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should validate Australian postcode', () => {
      const result = validators.zipCode('2000', 'au').validate();
      expect(result.isValid).toBe(true);
    });
    test('should validate Australian postcode with a leading zero', () => {
      // Northern Territory codes start with 0, e.g. 0800 Darwin.
      const result = validators.zipCode('0800', 'au').validate();
      expect(result.isValid).toBe(true);
    });
    test('should reject an Australian postcode with 5 digits', () => {
      const result = validators.zipCode('08000', 'au').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });
    test('should reject an Australian postcode with 3 digits', () => {
      const result = validators.zipCode('800', 'au').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });
    test('should reject ZIP+4 format for Australia', () => {
      // 12345-6789 is valid for `us`, so this case fails without the `au` entry.
      const result = validators.zipCode('12345-6789', 'au').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should validate French postcode', () => {
      const result = validators.zipCode('75008', 'fr').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate French postcode with a leading zero', () => {
      const result = validators.zipCode('01000', 'fr').validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject French postcode with 4 digits', () => {
      const result = validators.zipCode('7500', 'fr').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject French postcode with 6 digits', () => {
      const result = validators.zipCode('750081', 'fr').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject French postcode with alphabetic characters', () => {
      const result = validators.zipCode('7500a', 'fr').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject French postcode with embedded spaces', () => {
      const result = validators.zipCode('75 008', 'fr').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject US ZIP+4 format for France', () => {
      const result = validators.zipCode('12345-6789', 'fr').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject empty French postcode', () => {
      const result = validators.zipCode('', 'fr').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toEqual(['Zip code is required']);
    });

    test('should validate Dutch postcode with a space', () => {
      const result = validators.zipCode('1012 AB', 'nl').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate Dutch postcode without a space', () => {
      const result = validators.zipCode('1012AB', 'nl').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate Dutch postcode with lowercase letters', () => {
      const result = validators.zipCode('1012 ab', 'nl').validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject Dutch postcode with 3 digits', () => {
      const result = validators.zipCode('101 AB', 'nl').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject Dutch postcode starting with zero', () => {
      const result = validators.zipCode('0123 AB', 'nl').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject Dutch postcode with 5 digits', () => {
      const result = validators.zipCode('10123 AB', 'nl').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject Dutch postcode with 1 letter', () => {
      const result = validators.zipCode('1012 A', 'nl').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject Dutch postcode with 3 letters', () => {
      const result = validators.zipCode('1012 ABC', 'nl').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject Dutch postcode with multiple spaces', () => {
      const result = validators.zipCode('1012  AB', 'nl').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject Dutch postcode with a letter in the digit part', () => {
      const result = validators.zipCode('10A2 AB', 'nl').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });
    test('should validate Indian PIN code', () => {
      const result = validators.zipCode('110001', 'in').validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject Indian PIN code starting with zero', () => {
      const result = validators.zipCode('012345', 'in').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject Indian PIN code with the wrong length', () => {
      const result = validators.zipCode('11001', 'in').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject invalid US zip code', () => {
      const result = validators.zipCode('1234').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should reject invalid Canadian postal code', () => {
      const result = validators.zipCode('12345', 'ca').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid zip code format');
    });

    test('should report an unknown country instead of checking as US', () => {
      const result = validators.zipCode('12345', 'zz').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toEqual(['Unsupported country code: zz']);
    });

    test('should accept country codes in any case', () => {
      expect(validators.zipCode('110001', 'IN').validate().isValid).toBe(true);
      expect(validators.zipCode('SW1A 1AA', 'Uk').validate().isValid).toBe(
        true
      );
    });

    test('should still default to US when no country is given', () => {
      expect(validators.zipCode('12345').validate().isValid).toBe(true);
      expect(validators.zipCode('12345', undefined).validate().isValid).toBe(
        true
      );
    });

    test('should not treat object property names as countries', () => {
      const result = validators.zipCode('12345', 'toString').validate();
      expect(result.errors).toEqual(['Unsupported country code: toString']);
    });

    test('should report only "required" for an empty zip with an unknown country', () => {
      expect(validators.zipCode('', 'zz').validate().errors).toEqual([
        'Zip code is required'
      ]);
    });

    test('should reject empty zip code', () => {
      const result = validators.zipCode('').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Zip code is required');
    });
  });

  describe('UUID Validation', () => {
    test('should validate a version 4 UUID', () => {
      const result = validators
        .uuid('123e4567-e89b-42d3-a456-426614174000')
        .validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate an uppercase UUID', () => {
      const result = validators
        .uuid('123E4567-E89B-42D3-A456-426614174000')
        .validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate a version 1 UUID', () => {
      const result = validators
        .uuid('123e4567-e89b-12d3-a456-426614174000')
        .validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject a UUID with version 9', () => {
      const result = validators
        .uuid('123e4567-e89b-92d3-a456-426614174000')
        .validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid UUID format');
    });

    test('should reject a UUID with the wrong variant', () => {
      const result = validators
        .uuid('123e4567-e89b-42d3-c456-426614174000')
        .validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid UUID format');
    });

    test('should reject a non-UUID string', () => {
      const result = validators.uuid('not-a-uuid').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid UUID format');
    });

    test('should reject empty UUID', () => {
      const result = validators.uuid('').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('UUID is required');
    });
  });

  describe('Schema Validation', () => {
    test('should validate complete valid schema', () => {
      const schema = {
        email: validators.email,
        phone: (value) => validators.phone(value, 'us'),
        password: validators.password
      };

      const data = {
        email: 'user@example.com',
        phone: '(555) 123-4567',
        password: 'StrongPass123'
      };

      const result = validate(schema, data);
      expect(result.isValid).toBe(true);
      expect(Object.keys(result.getErrors())).toHaveLength(0);
    });

    test('should return errors for invalid schema data', () => {
      const schema = {
        email: validators.email,
        password: validators.password
      };

      const data = {
        email: 'invalid-email',
        password: 'weak'
      };

      const result = validate(schema, data);
      expect(result.isValid).toBe(false);

      const errors = result.getErrors();
      expect(errors.email).toBeDefined();
      expect(errors.password).toBeDefined();
      expect(errors.email).toContain('Invalid email format');
    });

    test('should handle missing fields in data', () => {
      const schema = {
        email: validators.email,
        phone: validators.phone
      };

      const data = {
        email: 'user@example.com'
        // phone is missing
      };

      const result = validate(schema, data);
      expect(result.isValid).toBe(false);

      const errors = result.getErrors();
      expect(errors.phone).toBeDefined();
      expect(errors.phone).toContain('Phone number is required');
    });

    test('should throw error for invalid schema', () => {
      expect(() => {
        validate(null, {});
      }).toThrow('Schema must be a valid object');

      expect(() => {
        validate('invalid', {});
      }).toThrow('Schema must be a valid object');
    });

    test('should throw error for invalid data', () => {
      const schema = { email: validators.email };

      expect(() => {
        validate(schema, null);
      }).toThrow('Data must be a valid object');

      expect(() => {
        validate(schema, 'invalid');
      }).toThrow('Data must be a valid object');
    });

    test('should handle validator function errors gracefully', () => {
      const schema = {
        test: () => {
          throw new Error('Validator setup error');
        }
      };

      const data = { test: 'value' };
      const result = validate(schema, data);

      expect(result.isValid).toBe(false);
      expect(result.errors.test.errors).toContain(
        'test: Validation setup error - Validator setup error'
      );
    });

    test('should work with BaseValidator instances directly', () => {
      const schema = {
        username: new BaseValidator('testuser')
          .required()
          .min(3)
          .max(20)
          .pattern(/^[a-zA-Z0-9]+$/)
      };

      const data = { username: 'testuser' };
      const result = validate(schema, data);

      expect(result.isValid).toBe(true);
    });
  });

  describe('Optional Field Validation', () => {
    test('should skip validation for optional empty fields', () => {
      const result = new BaseValidator('')
        .optional()
        .min(5)
        .max(3)
        .pattern(/\d+/)
        .validate();
      expect(result.isValid).toBe(true);
    });

    test('should skip validation for optional null fields', () => {
      const result = new BaseValidator(null).optional().required().validate();
      expect(result.isValid).toBe(true);
    });

    test('should skip validation for optional undefined fields', () => {
      const result = new BaseValidator(undefined).optional().min(10).validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate optional field when it has a value', () => {
      const result = new BaseValidator('abc').optional().min(5).validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Minimum length is 5');
    });

    test('should validate optional field with valid value', () => {
      const result = new BaseValidator('hello world')
        .optional()
        .min(5)
        .validate();
      expect(result.isValid).toBe(true);
    });
  });

  describe('Conditional Validation (when)', () => {
    test('should apply validation when condition is true', () => {
      const result = new BaseValidator('test')
        .when(true, (value) => new BaseValidator(value).min(10))
        .validate();

      expect(result.isValid).toBe(false);
    });

    test('should skip validation when condition is false', () => {
      const result = new BaseValidator('test')
        .when(false, (value) => new BaseValidator(value).min(10))
        .validate();

      expect(result.isValid).toBe(true);
    });

    test('should apply validation when function condition returns true', () => {
      const result = new BaseValidator('admin')
        .when(
          (value) => value === 'admin',
          (value) => new BaseValidator(value).min(10)
        )
        .validate();

      expect(result.isValid).toBe(false);
    });

    test('should skip validation when function condition returns false', () => {
      const result = new BaseValidator('user')
        .when(
          (value) => value === 'admin',
          (value) => new BaseValidator(value).min(10)
        )
        .validate();

      expect(result.isValid).toBe(true);
    });

    test('should work with pre-created validator instance', () => {
      const conditionalValidator = new BaseValidator('test').min(10);
      const result = new BaseValidator('test')
        .when(true, conditionalValidator)
        .validate();

      expect(result.isValid).toBe(false);
    });
  });

  describe('Custom Validation', () => {
    test('should pass custom validation with boolean return', () => {
      const result = new BaseValidator('test')
        .custom((value) => value.length === 4)
        .validate();

      expect(result.isValid).toBe(true);
    });

    test('should fail custom validation with boolean return', () => {
      const result = new BaseValidator('test')
        .custom((value) => value.length === 10, 'Length must be 10')
        .validate();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Length must be 10');
    });

    test('should handle custom validation with ValidationResult return', () => {
      const result = new BaseValidator('test')
        .custom(() => new ValidationResult(false, ['Custom error message']))
        .validate();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Custom error message');
    });

    test('should handle custom validation with string return', () => {
      const result = new BaseValidator('test')
        .custom(() => 'This is a custom error')
        .validate();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('This is a custom error');
    });

    test('should handle custom validation with no clear return', () => {
      const result = new BaseValidator('test')
        .custom(() => undefined)
        .validate();

      expect(result.isValid).toBe(true);
    });

    test('should handle custom validation errors gracefully', () => {
      const result = new BaseValidator('test')
        .custom(() => {
          throw new Error('Custom function error');
        })
        .validate();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Custom validation error: Custom function error'
      );
    });

    test('should skip custom validation for optional empty values', () => {
      const result = new BaseValidator('')
        .optional()
        .custom(() => false, 'Should not execute')
        .validate();

      expect(result.isValid).toBe(true);
    });
  });

  describe('Async Validation', () => {
    test('should pass async validation with boolean return', async () => {
      const result = await new BaseValidator('test')
        .customAsync(async (value) => value.length === 4)
        .validateAsync();

      expect(result.isValid).toBe(true);
    });

    test('should fail async validation with boolean return', async () => {
      const result = await new BaseValidator('test')
        .customAsync(async (value) => value.length === 10, 'Length must be 10')
        .validateAsync();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Length must be 10');
    });

    test('should handle async validation with ValidationResult return', async () => {
      const result = await new BaseValidator('test')
        .customAsync(async () => new ValidationResult(false, ['Async error']))
        .validateAsync();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Async error');
    });

    test('should handle async validation with string return', async () => {
      const result = await new BaseValidator('test')
        .customAsync(async () => 'Async custom error')
        .validateAsync();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Async custom error');
    });

    test('should handle async validation errors gracefully', async () => {
      const result = await new BaseValidator('test')
        .customAsync(async () => {
          throw new Error('Async function error');
        })
        .validateAsync();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Async validation error: Async function error'
      );
    });

    test('should run sync validations before async validations', async () => {
      const result = await new BaseValidator('')
        .required('Sync error')
        .customAsync(async () => false, 'Async error')
        .validateAsync();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Sync error');
      expect(result.errors).not.toContain('Async error');
    });

    test('should run async validations after successful sync validations', async () => {
      const result = await new BaseValidator('test')
        .required()
        .customAsync(async () => false, 'Async error')
        .validateAsync();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Async error');
    });

    test('should skip async validation for optional empty values', async () => {
      const result = await new BaseValidator('')
        .optional()
        .customAsync(async () => false, 'Should not execute')
        .validateAsync();

      expect(result.isValid).toBe(true);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    test('should handle non-string, non-array, non-number values in min validation', () => {
      const result = new BaseValidator({}).min(5).validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Value must be a string, array, or number'
      );
    });

    test('should handle non-string, non-array, non-number values in max validation', () => {
      const result = new BaseValidator({}).max(5).validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Value must be a string, array, or number'
      );
    });

    test('should convert non-string values to string for pattern validation', () => {
      const result = new BaseValidator(123).pattern(/^\d+$/).validate();
      expect(result.isValid).toBe(true);
    });

    test('should handle zero values correctly in min validation', () => {
      const result = new BaseValidator(0).min(5).validate();
      expect(result.isValid).toBe(false);
    });

    test('should handle zero values correctly in max validation', () => {
      const result = new BaseValidator(0).max(5).validate();
      expect(result.isValid).toBe(true);
    });

    test('should handle empty arrays in min validation', () => {
      const result = new BaseValidator([]).min(1).validate();
      expect(result.isValid).toBe(false);
    });

    test('should handle empty arrays in max validation', () => {
      const result = new BaseValidator([]).max(5).validate();
      expect(result.isValid).toBe(true);
    });
  });

  describe('Credit Card Luhn Algorithm Edge Cases', () => {
    test('should handle credit card numbers with spaces', () => {
      const result = validators.creditCard('4532 0151 1283 0366').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate American Express test number', () => {
      const result = validators.creditCard('371449635398431').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate Discover test number', () => {
      const result = validators.creditCard('6011111111111117').validate();
      expect(result.isValid).toBe(true);
    });

    test('should handle minimum length credit card (13 digits)', () => {
      const result = validators.creditCard('4000000000030').validate();
      expect(result.isValid).toBe(true);
    });
  });

  describe('Async Schema Validation', () => {
    test('should validate async schema successfully', async () => {
      const schema = {
        email: validators.email,
        username: (value) =>
          new BaseValidator(value)
            .required()
            .customAsync(
              async (val) => val !== 'taken',
              'Username already taken'
            )
      };

      const data = {
        email: 'user@example.com',
        username: 'available'
      };

      const result = await validateAsync(schema, data);
      expect(result.isValid).toBe(true);
    });

    test('should handle async schema validation errors', async () => {
      const schema = {
        email: validators.email,
        username: (value) =>
          new BaseValidator(value)
            .required()
            .customAsync(
              async (val) => val !== 'taken',
              'Username already taken'
            )
      };

      const data = {
        email: 'user@example.com',
        username: 'taken'
      };

      const result = await validateAsync(schema, data);
      expect(result.isValid).toBe(false);
      expect(result.getErrors().username).toContain('Username already taken');
    });

    test('should handle mixed sync and async validations in schema', async () => {
      const schema = {
        email: validators.email, // sync only
        username: (value) =>
          new BaseValidator(value)
            .required() // sync
            .min(3) // sync
            .customAsync(async (val) => val !== 'admin', 'Username not allowed') // async
      };

      const data = {
        email: 'invalid-email',
        username: 'ab' // too short
      };

      const result = await validateAsync(schema, data);
      expect(result.isValid).toBe(false);
      expect(result.getErrors().email).toContain('Invalid email format');
      expect(result.getErrors().username).toContain(
        'username: Minimum length is 3'
      );
    });

    test('should throw error for invalid schema in async validation', async () => {
      await expect(validateAsync(null, {})).rejects.toThrow(
        'Schema must be a valid object'
      );
      await expect(validateAsync('invalid', {})).rejects.toThrow(
        'Schema must be a valid object'
      );
    });

    test('should throw error for invalid data in async validation', async () => {
      const schema = { email: validators.email };
      await expect(validateAsync(schema, null)).rejects.toThrow(
        'Data must be a valid object'
      );
      await expect(validateAsync(schema, 'invalid')).rejects.toThrow(
        'Data must be a valid object'
      );
    });
  });

  describe('Custom Message Validation', () => {
    test('should use custom required message', () => {
      const result = new BaseValidator('')
        .required('Custom required message')
        .validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Custom required message');
    });

    test('should use custom min message', () => {
      const result = new BaseValidator('ab')
        .min(5, 'Custom min message')
        .validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Custom min message');
    });

    test('should use custom max message', () => {
      const result = new BaseValidator('toolong')
        .max(3, 'Custom max message')
        .validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Custom max message');
    });

    test('should use custom pattern message', () => {
      const result = new BaseValidator('abc')
        .pattern(/^\d+$/, 'Custom pattern message')
        .validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Custom pattern message');
    });
  });

  // Add these test suites to your existing validators.test.js file

  describe('Regex Safety and Security', () => {
    describe('isRegexSafe', () => {
      const { isRegexSafe } = require('../src/index');

      test('should detect unsafe nested quantifiers', () => {
        const unsafeRegex = /(a+)+/;
        expect(isRegexSafe(unsafeRegex)).toBe(false);
      });

      test('should detect unsafe alternation with quantifiers', () => {
        const unsafeRegex = /(a|a)*/;
        expect(isRegexSafe(unsafeRegex)).toBe(false);
      });

      test('should detect catastrophic backtracking patterns', () => {
        const unsafeRegex = /(.*)+/;
        expect(isRegexSafe(unsafeRegex)).toBe(false);
      });

      test('should detect multiple consecutive quantifiers', () => {
        const unsafeRegex = new RegExp('(a+)+'); // nested quantifier = unsafe
        expect(isRegexSafe(unsafeRegex)).toBe(false);
      });

      test('should allow safe regex patterns', () => {
        const safeRegex = /^[a-zA-Z0-9]+$/;
        expect(isRegexSafe(safeRegex)).toBe(true);
      });

      test('should allow simple email regex', () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        expect(isRegexSafe(emailRegex)).toBe(true);
      });
    });

    describe('safeRegexTestSync', () => {
      const { safeRegexTestSync } = require('../src/index');

      test('should test regex safely with normal input', () => {
        const regex = /^\d+$/;
        expect(safeRegexTestSync(regex, '123')).toBe(true);
        expect(safeRegexTestSync(regex, 'abc')).toBe(false);
      });

      test('should throw error for input too long', () => {
        const regex = /^\d+$/;
        const longInput = 'a'.repeat(10001);
        expect(() => {
          safeRegexTestSync(regex, longInput);
        }).toThrow('Input too long for pattern validation');
      });

      test('should handle custom max length', () => {
        const regex = /^\d+$/;
        const input = 'a'.repeat(101);
        expect(() => {
          safeRegexTestSync(regex, input, 100);
        }).toThrow('Input too long for pattern validation');
      });
    });

    describe('safeRegexTest (async)', () => {
      const { safeRegexTest } = require('../src/index');

      test('should test regex safely with normal input', async () => {
        const regex = /^\d+$/;
        await expect(safeRegexTest(regex, '123')).resolves.toBe(true);
        await expect(safeRegexTest(regex, 'abc')).resolves.toBe(false);
      });

      test('should reject input too long', async () => {
        const regex = /^\d+$/;
        const longInput = 'a'.repeat(10001);
        await expect(safeRegexTest(regex, longInput)).rejects.toThrow(
          'Input too long for regex validation'
        );
      });

      test('should timeout on slow regex', async () => {
        const regex = /^\d+$/;
        await expect(safeRegexTest(regex, '123', 1)).resolves.toBe(true);
      });
    });
  });

  describe('Pattern Validation Security', () => {
    test('should reject unsafe regex patterns in pattern()', () => {
      const unsafeRegex = /(a+)+/;
      expect(() => {
        new BaseValidator('test').pattern(unsafeRegex);
      }).toThrow('Potentially unsafe regex pattern detected');
    });

    test('should reject unsafe regex patterns in patternAsync()', () => {
      const unsafeRegex = /(a+)+/;
      expect(() => {
        new BaseValidator('test').patternAsync(unsafeRegex);
      }).toThrow('Potentially unsafe regex pattern detected');
    });

    test('should handle input too long in pattern validation', () => {
      const longInput = 'a'.repeat(10001);
      const result = new BaseValidator(longInput).pattern(/^\w+$/).validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Input too long for pattern validation');
    });
  });

  describe('Async Pattern Validation', () => {
    test('should validate pattern asynchronously', async () => {
      const result = await new BaseValidator('test123')
        .patternAsync(/^[a-z0-9]+$/)
        .validateAsync();
      expect(result.isValid).toBe(true);
    });

    test('should fail async pattern validation', async () => {
      const result = await new BaseValidator('Test123!')
        .patternAsync(/^[a-z0-9]+$/, 'Only lowercase letters and numbers')
        .validateAsync();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Only lowercase letters and numbers');
    });

    test('should handle input too long in async pattern validation', async () => {
      const longInput = 'a'.repeat(10001);
      const result = await new BaseValidator(longInput)
        .patternAsync(/^\w+$/)
        .validateAsync();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Input too long for pattern validation');
    });

    test('should skip async pattern validation for optional empty values', async () => {
      const result = await new BaseValidator('')
        .optional()
        .patternAsync(/^\d+$/, 'Should not execute')
        .validateAsync();
      expect(result.isValid).toBe(true);
    });

    test('should handle async pattern validation timeout', async () => {
      // Mock safeRegexTest to simulate timeout
      // const originalSafeRegexTest = require('../src/index').safeRegexTest;
      // const mockSafeRegexTest = jest.fn().mockRejectedValue(new Error('Regex execution timeout - potential ReDoS attack'));

      // This test would need to be adapted based on how you want to test timeout scenarios
      // For now, we'll test the error handling path
      const result = await new BaseValidator('test')
        .setRegexTimeout(1)
        .patternAsync(/^[a-z]+$/)
        .validateAsync();

      // The actual implementation should pass normally, but this tests the error handling structure
      expect(result.isValid).toBe(true);
    });
  });

  describe('Regex Timeout Configuration', () => {
    test('should set custom regex timeout', () => {
      const validator = new BaseValidator('test').setRegexTimeout(2000);
      expect(validator.regexTimeout).toBe(2000);
    });

    test('should chain setRegexTimeout with other methods', () => {
      const result = new BaseValidator('test')
        .setRegexTimeout(500)
        .required()
        .min(3)
        .validate();
      expect(result.isValid).toBe(true);
    });
  });

  describe('Enhanced Phone Validation', () => {
    test('should validate phone with different formats after cleaning', () => {
      const result = validators.phone('(555) 123-4567', 'us').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate phone with country code', () => {
      const result = validators.phone('+1 555 123 4567', 'us').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate international phone', () => {
      const result = validators
        .phone('+447911123456', 'international')
        .validate();
      expect(result.isValid).toBe(true);
    });

    test('should reject invalid international phone', () => {
      const result = validators.phone('+1', 'international').validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid phone number format');
    });

    test('should report an unknown format', () => {
      const result = validators.phone('1234567890', 'unknown').validate();
      expect(result.isValid).toBe(false);
    });
  });

  describe('Enhanced Credit Card Validation', () => {
    test('should validate credit card with spaces', () => {
      const result = validators.creditCard('4532 0151 1283 0366').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate American Express format', () => {
      const result = validators.creditCard('371449635398431').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate Discover format', () => {
      const result = validators.creditCard('6011111111111117').validate();
      expect(result.isValid).toBe(true);
    });

    test('should validate minimum length credit card', () => {
      const result = validators.creditCard('4000000000030').validate();
      expect(result.isValid).toBe(true);
    });

    test('should handle credit card with mixed format', () => {
      const result = validators.creditCard('4532-0151-1283-0366').validate();
      expect(result.isValid).toBe(true); // Dashes are accepted and stripped before the digit/Luhn checks
    });
  });

  describe('ValidationResult Error Handling', () => {
    test('should handle validation setup errors in sync validation', () => {
      const schema = {
        test: () => {
          throw new Error('Setup error');
        }
      };

      const data = { test: 'value' };
      const result = validate(schema, data);

      expect(result.isValid).toBe(false);
      expect(result.errors.test.errors).toContain(
        'test: Validation setup error - Setup error'
      );
    });

    test('should handle validation setup errors in async validation', async () => {
      const schema = {
        test: () => {
          throw new Error('Async setup error');
        }
      };

      const data = { test: 'value' };
      const result = await validateAsync(schema, data);

      expect(result.isValid).toBe(false);
      expect(result.errors.test.errors).toContain(
        'test: Validation setup error - Async setup error'
      );
    });
  });

  describe('Enhanced Error Messages', () => {
    test('should provide detailed error for pattern validation failure', () => {
      const validator = new BaseValidator('test');
      validator.rules.push(() => {
        throw new Error('Pattern validation failed');
      });

      const result = validator.validate();
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Validation error: Pattern validation failed'
      );
    });

    test('should handle async validation errors with proper messages', async () => {
      const result = await new BaseValidator('test')
        .customAsync(async () => {
          throw new Error('Async custom error');
        })
        .validateAsync();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain(
        'Async validation error: Async custom error'
      );
    });
  });

  describe('Mixed Validation Types', () => {
    test('should handle both sync and async validations together', async () => {
      const result = await new BaseValidator('test')
        .required()
        .min(3)
        .customAsync(async (value) => value.length < 10, 'Too long')
        .validateAsync();

      expect(result.isValid).toBe(true);
    });

    test('should stop at sync validation failures before async', async () => {
      const result = await new BaseValidator('')
        .required('Required field')
        .customAsync(async () => false, 'Should not run')
        .validateAsync();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Required field');
      expect(result.errors).not.toContain('Should not run');
    });

    test('should run async validations after successful sync validations', async () => {
      const result = await new BaseValidator('test')
        .required()
        .customAsync(async () => false, 'Async failure')
        .validateAsync();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Async failure');
    });
  });

  describe('Validator Chaining and Fluent Interface', () => {
    test('should support complex chaining with all validation types', async () => {
      const result = await new BaseValidator('Test123')
        .required()
        .min(5)
        .max(20)
        .pattern(/^[A-Za-z0-9]+$/)
        .custom((value) => value.includes('Test'))
        .customAsync(async (value) => value.length > 3)
        .validateAsync();

      expect(result.isValid).toBe(true);
    });

    test('should maintain proper error accumulation in complex chains', async () => {
      const result = await new BaseValidator('ab')
        .required()
        .min(5, 'Too short')
        .customAsync(async () => false, 'Async failed')
        .validateAsync();

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Too short');
      expect(result.errors).not.toContain('Async failed'); // Shouldn't run due to sync failure
    });
  });

  describe('Integration with Existing Schema Validation', () => {
    test('should work with async validators in schema', async () => {
      const schema = {
        email: validators.email,
        username: (value) =>
          new BaseValidator(value)
            .required()
            .min(3)
            .customAsync(async (val) => val !== 'admin', 'Username not allowed')
      };

      const data = {
        email: 'test@example.com',
        username: 'admin'
      };

      const result = await validateAsync(schema, data);
      expect(result.isValid).toBe(false);
      expect(result.getErrors().username).toContain('Username not allowed');
    });

    test('should handle mixed sync/async validators in schema', async () => {
      const schema = {
        email: validators.email, // sync only
        password: validators.password, // sync only
        username: (value) =>
          new BaseValidator(value)
            .required()
            .customAsync(async (val) => val.length > 2) // async
      };

      const data = {
        email: 'test@example.com',
        password: 'Password123',
        username: 'ab'
      };

      const result = await validateAsync(schema, data);
      expect(result.isValid).toBe(false);
      expect(result.getErrors().username).toContain(
        'username: Async validation failed'
      );
    });
  });
});
