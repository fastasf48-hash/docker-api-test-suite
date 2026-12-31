# Docker API test suite

An API test suite that runs in Docker against a small tasks API. Docker Compose starts the API, waits for its health check, runs the tests in a second container, and exits with the test result.

## Run it

With Docker:

```
docker compose up --build --abort-on-container-exit --exit-code-from tests
```

Without Docker (Node 22 or later), in two terminals:

```
npm start
npm test
```

Set `BASE_URL` to test a copy of the API running somewhere else.

## What is tested

- Create, read, list, update and delete
- Partial updates, and that a rejected update changes nothing
- Bad input: missing, blank or non-string title, malformed JSON, null and oversized bodies
- 404 for unknown routes and deleted tasks, 405 for unsupported methods

GitHub Actions runs the Docker command above on every push and pull request.
