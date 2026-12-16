# Fastify

Validate Fastify request bodies with snap-validate. Fastify has no built-in validator for arbitrary rules, so this recipe calls `safeParse` in the route handler and replies `400` with `fieldErrors` when it fails.

_Tested with fastify 5.12.8 and snap-validate 0.5.2._

## Install

```bash
npm install snap-validate fastify
```

## Validated route

```js
import Fastify from 'fastify';
import { validators, safeParse } from 'snap-validate';

const signupSchema = {
  email: validators.email,
  phone: (value) => validators.phone(value, 'international'),
  password: validators.password
};

const fastify = Fastify();

// Validate the body and reply 400 with field errors if it fails
fastify.post('/signup', async (request, reply) => {
  const result = safeParse(signupSchema, request.body ?? {});
  if (!result.success) {
    return reply.code(400).send({ fieldErrors: result.error.fieldErrors });
  }
  const body = result.data; // email already trimmed and lowercased
  return reply.code(201).send({ created: body.email });
});

await fastify.listen({ port: 3000 });
```

Posting `{ "email": "ana@", "phone": "0412", "password": "hunter2" }` returns `400`:

```json
{
  "fieldErrors": {
    "email": ["Invalid email format"],
    "phone": ["Invalid phone number format"],
    "password": [
      "Password must be at least 8 characters",
      "Password must contain at least one uppercase letter"
    ]
  }
}
```

A request with no body gets a `400` listing the required fields, not a crash. (If the request sends `Content-Type: application/json` with an empty body, Fastify rejects it first with its own `400`.)

## Sharing the check with a preValidation hook

When several routes share one schema, move the check into a `preValidation` hook instead of repeating it in every handler:

```js
// Validates request.body against a snap-validate schema. On success,
// replaces request.body with the cleaned data; on failure, replies 400
// with field errors.
const validateBody = (schema) => async (request, reply) => {
  const result = safeParse(schema, request.body ?? {});
  if (!result.success) {
    reply.code(400).send({ fieldErrors: result.error.fieldErrors });
    return;
  }
  request.body = result.data;
};

fastify.post(
  '/signup',
  { preValidation: validateBody(signupSchema) },
  async (request, reply) => {
    return reply.code(201).send({ created: request.body.email });
  }
);
```

Sending the reply inside the hook stops the request there, so the handler only runs for valid bodies.

## Fastify's built-in JSON Schema validation

Fastify can validate a request body against a JSON Schema declared on the route (`schema: { body: { ... } }`) before the handler runs, and rejects invalid payloads with a `400` of its own shape. You don't need it for routes validated with snap-validate: leave `schema` off the route and let `safeParse` be the single source of truth for the rules and the error shape. If a route does declare `schema.body`, Fastify's check runs first and snap-validate never sees the rejected payload.
