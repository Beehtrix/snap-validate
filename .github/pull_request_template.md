## What does this change?

<!-- A sentence or two. If it changes behaviour, describe the before and after. -->

Closes #<!-- issue number, if there is one -->

## Type of change

<!-- Tick one. Use the same word as your commit prefix (see CONTRIBUTING.md). -->

- [ ] `feat`: new validator or feature
- [ ] `fix`: bug fix
- [ ] `docs`: README, recipes or other docs only
- [ ] `test`: tests only
- [ ] `chore` / `refactor`: no change for users

## Checklist

- [ ] I was assigned to the linked issue (not needed for typo or one-line doc fixes)
- [ ] `npm run test:coverage` passes (this is what CI runs, not just `npm test`)
- [ ] `npm run lint` and `npm run format:check` pass
- [ ] New or changed behaviour has tests
- [ ] If I added or changed a validator or regex: it has a case in `tests/redos-stress.test.js`
- [ ] If the public API changed: `types/index.d.ts` and `test-types.ts` are updated, and `npm run type-check` passes
- [ ] If I added code to the library: `npm run size` is still under the 6 kB budget
- [ ] If users will notice the change: README updated (and the website playground, if it affects a preset)

By submitting this pull request, I agree to follow the [Code of Conduct](https://github.com/aniru-dh21/snap-validate/blob/main/CODE_OF_CONDUCT.md).