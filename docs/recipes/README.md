# Integration recipes

Step-by-step guides for using snap-validate with popular frameworks. Each one is tested against the framework's current release.

| Framework | How it connects |
|---|---|
| [React Hook Form](react-hook-form.md) | Built-in Standard Schema resolver |
| [TanStack Form](tanstack-form.md) | Pass the schema to the form's `validators` |
| [tRPC](trpc.md) | Pass the schema to `.input()` |
| [Hono](hono.md) | `@hono/standard-validator` middleware |
| [Express](express.md) | A small middleware using `safeParseAsync` |
| [Fastify](fastify.md) | Call `safeParse` in the route handler (or a `preValidation` hook) |
| [Next.js server actions](nextjs-server-actions.md) | `safeParse` inside the action, `fieldErrors` back to `useActionState` |

The first four work because snap-validate implements [Standard Schema](https://standardschema.dev). Any other tool that accepts a Standard Schema works the same way: wrap your schema with `toStandardSchema()` and pass it in.

Missing a framework? [Open an issue](https://github.com/aniru-dh21/snap-validate/issues) and say which one.
