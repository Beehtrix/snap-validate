# Fastify

Fastify validates with JSON Schema, which cannot express everything a validator does (trimming, `custom()` checks, async rules that hit your database). The clean split is: let snap-validate own the body, and answer with Fastify's `reply.code(400)` and the same `fieldErrors` shape the other recipes use.

Two ways to connect it. Pick one per route.

## 1. A `preValidation` hook

```javascript
import Fastify from 'fastify';
import { validators } from 'snap-validate';

// validators.email() returns a BaseValidator, so the chain keeps going.
export const signupSchema = (value) => validators.email(value).required('Email is required');

const app = Fastify();

app.post('/signup', {
  preValidation: async (request, reply) => {
    const check = signupSchema(request.body?.email).customAsync(async (email) => {
      const taken = await emailExists(email); // your lookup
      return !taken || 'Email already registered';
    });

    const result = await check.validateAsync();
    if (!result.isValid) {
      return reply.code(400).send({ fieldErrors: { email: result.errors } });
    }
    request.email = check.value; // cleaned value, not the raw body
  },
});

const emailExists = async () => false;
```

`return reply...` ends the hook early; Fastify sends that reply and skips the handler. Without the `return`, the request goes on to the handler with a bad body.

## 2. Standard Schema, through a type provider

snap-validate implements [Standard Schema](https://standardschema.dev), so it drops into any type provider that accepts one. With Fastify's own `@fastify/type-provider-json-schema-to-ts` you keep JSON Schema at the edge; with a Standard Schema provider you pass the schema itself and get the parsed type for free:

```javascript
import { toStandardSchema } from 'snap-validate';

app.post('/signup', { schema: { body: toStandardSchema(signupSchema) } }, async (request) => {
  return { email: request.body.email };
});
```

The type of `request.body` follows the validator, so a renamed field is a compile error rather than a runtime surprise.

## Which one

| You need | Use |
| --- | --- |
| Async checks (database, network) | The `preValidation` hook |
| Types from the validator, no JSON Schema copy | `toStandardSchema` |
| OpenAPI generated from JSON Schema | Keep JSON Schema, add the hook for the rules it cannot express |

## Errors

Return `fieldErrors` keyed by field so one client-side renderer handles every recipe in this folder:

```json
{ "fieldErrors": { "email": ["Email already registered"] } }
```

For a body that fails as a whole (not one field), send `{ "formErrors": ["..."] }` instead.

## Notes

- Do not also set `schema.body` with JSON Schema for the same route unless you mean it: both run, and Fastify answers with its own `400` shape before your hook.
- The hook runs after body parsing, so a malformed JSON body never reaches it.
- `request.email` is set from `check.value`, which holds the trimmed value after `custom()` and `transform()` ran.
