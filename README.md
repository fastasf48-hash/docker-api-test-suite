# Docker API test suite

[![tests](https://github.com/fastasf48-hash/docker-api-test-suite/actions/workflows/test.yml/badge.svg)](https://github.com/fastasf48-hash/docker-api-test-suite/actions/workflows/test.yml)
![Docker Compose](https://img.shields.io/badge/Docker_Compose-2496ED?logo=docker&logoColor=white)
![Node.js 22+](https://img.shields.io/badge/Node.js-22+-5FA04E?logo=nodedotjs&logoColor=white)
![No dependencies](https://img.shields.io/badge/dependencies-none-lightgrey)

An API test suite that runs entirely in Docker. One command starts a small tasks API, waits until it is healthy, runs 12 tests from a second container, and exits with the test result.

![GitHub Actions log showing 12 of 12 API tests passing inside Docker](docs/test-run.png)

*From the [first run on GitHub Actions](https://github.com/fastasf48-hash/docker-api-test-suite/actions/runs/52937838258).*

## How it works

```mermaid
flowchart LR
    C[docker compose up] --> A[api container]
    A -->|health check passes| T[tests container]
    T -->|HTTP requests| A
    T --> R[Exit code: pass or fail]
```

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

| Area | Checks |
|---|---|
| Tasks | Create, read, list, update and delete |
| Updates | Only the fields sent change, and a rejected update changes nothing |
| Bad input | Missing, blank or non-string title, malformed JSON, null and oversized bodies |
| Routing | 404 for unknown routes and deleted tasks, 405 for unsupported methods |

## Project files

| File | Purpose |
|---|---|
| [`server.js`](server.js) | The tasks API under test |
| [`test/tasks.test.js`](test/tasks.test.js) | The tests |
| [`compose.yaml`](compose.yaml) | The two containers and the health check |
| [`.github/workflows/test.yml`](.github/workflows/test.yml) | Runs the suite on every push and pull request |
