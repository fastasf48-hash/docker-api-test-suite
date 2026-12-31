import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

async function api(method, path, body) {
  const res = await fetch(BASE_URL + path, {
    method,
    body: typeof body === 'string' ? body : body && JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

async function createTask(t, title = 'write tests') {
  const res = await api('POST', '/tasks', { title });
  assert.equal(res.status, 201);
  t.after(() => api('DELETE', `/tasks/${res.body.id}`));
  return res.body;
}

test('health check reports ok', async () => {
  assert.deepEqual(await api('GET', '/health'), { status: 200, body: { status: 'ok' } });
});

test('a created task can be read back and appears in the list', async (t) => {
  const task = await createTask(t, '  buy milk  ');
  assert.equal(task.title, 'buy milk');
  assert.equal(task.done, false);
  assert.deepEqual((await api('GET', `/tasks/${task.id}`)).body, task);
  assert.ok((await api('GET', '/tasks')).body.some((x) => x.id === task.id));
});

test('patch changes only the fields sent', async (t) => {
  const task = await createTask(t);
  const res = await api('PATCH', `/tasks/${task.id}`, { done: true });
  assert.deepEqual(res, { status: 200, body: { ...task, done: true } });
});

test('a rejected patch leaves the task unchanged', async (t) => {
  const task = await createTask(t);
  const res = await api('PATCH', `/tasks/${task.id}`, { title: 'changed', done: 'yes' });
  assert.equal(res.status, 400);
  assert.deepEqual((await api('GET', `/tasks/${task.id}`)).body, task);
});

test('a deleted task is gone', async (t) => {
  const task = await createTask(t);
  assert.equal((await api('DELETE', `/tasks/${task.id}`)).status, 204);
  assert.equal((await api('GET', `/tasks/${task.id}`)).status, 404);
  assert.equal((await api('DELETE', `/tasks/${task.id}`)).status, 404);
});

for (const [name, body, status] of [
  ['missing title', {}, 400],
  ['blank title', { title: '   ' }, 400],
  ['non-string title', { title: 42 }, 400],
  ['malformed JSON', '{"title":', 400],
  ['null body', 'null', 400],
  ['oversized body', { title: 'x'.repeat(10_001) }, 413],
]) {
  test(`create rejects ${name} with ${status}`, async () => {
    const res = await api('POST', '/tasks', body);
    assert.equal(res.status, status);
    assert.ok(res.body.error);
  });
}

test('unknown routes return 404 and unsupported methods 405', async (t) => {
  const task = await createTask(t);
  assert.equal((await api('GET', '/nope')).status, 404);
  assert.equal((await api('PUT', `/tasks/${task.id}`, {})).status, 405);
});
