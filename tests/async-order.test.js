const { BaseValidator, safeParseAsync } = require('../src/index');

// Each async rule waits on a promise this test resolves by hand, so the order the
// results arrive in is the order the test picks, not the real clock.

function deferred() {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

function usernameCheck(gate, taken = 'alice') {
  return new BaseValidator('').customAsync(async (value) => {
    await gate.promise;
    return value !== taken;
  }, 'Username is taken');
}

describe('async checks that finish out of order', () => {
  test('each result belongs to its own input', async () => {
    const slow = deferred();
    const fast = deferred();
    const alice = safeParseAsync(usernameCheck(slow), 'alice');
    const bob = safeParseAsync(usernameCheck(fast), 'bob');

    fast.resolve();
    slow.resolve();
    const [bobResult, aliceResult] = await Promise.all([bob, alice]);

    expect(bobResult.success).toBe(true);
    expect(aliceResult.success).toBe(false);
    expect(
      aliceResult.error.issues.map((issue) => issue.message).join(' ')
    ).toContain('Username is taken');
  });

  test('the latest-wins guard keeps the newer result', async () => {
    const slow = deferred();
    const fast = deferred();
    let shown = null;
    let latest = 0;

    async function check(value, gate) {
      const id = ++latest;
      const result = await safeParseAsync(usernameCheck(gate), value);
      if (id !== latest) return; // a newer check started; drop this result
      shown = { value, result };
    }

    const first = check('alice', slow);
    const second = check('bob', fast);
    fast.resolve();
    await second;
    slow.resolve();
    await first;

    expect(shown.value).toBe('bob');
    expect(shown.result.success).toBe(true);
  });

  test('without the guard the late result wins, which is the bug', async () => {
    const slow = deferred();
    const fast = deferred();
    let shown = null;

    async function check(value, gate) {
      shown = {
        value,
        result: await safeParseAsync(usernameCheck(gate), value)
      };
    }

    const first = check('alice', slow);
    const second = check('bob', fast);
    fast.resolve();
    await second;
    slow.resolve();
    await first;

    expect(shown.value).toBe('alice');
    expect(shown.result.success).toBe(false);
  });
});
