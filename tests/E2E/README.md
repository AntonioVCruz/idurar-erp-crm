# Browser smoke tests

| Case | Coverage |
| --- | --- |
| TC-01 | Reject an incorrect password, sign in, reload an authenticated page, and sign out |
| TC-02 | Create a customer, edit its address, verify persisted details, and delete it |
| TC-05 | Save company identity fields, verify persistence after reload, then restore the original values |

## GitHub Actions

Enable Actions in the repository where both the base and head branches of the
pull request live. For fork validation, open the pull request within your fork.

1. Provision a dedicated testRigor Web Desktop Chrome suite for this workflow.
   Use one worker, a fresh browser context per case, and disable automatic
   reruns and previous-click retries. Keep its saved inventory free of unrelated
   cases and rules. The CLI can supersede an in-progress run, so reserve this
   suite for the workflow.
2. Set the Actions repository variable `TESTRIGOR_SMOKE_SUITE_ID` and secret
   `TESTRIGOR_SMOKE_SUITE_TOKEN` using that suite's CI token.
3. Create and apply the `run-browser-smoke` label to the pull request. Remove
   and reapply it to request a run for a newer commit.

The workflow checks out the PR head and starts IDURAR with a disposable MongoDB
database and synthetic credentials on the runner. testRigor reaches the
frontend and API via its localhost tunnel and runs cases labeled
`idurar-browser-smoke` in a branch-scoped run. Check the Actions artifact for
the tested commit, input hashes, service logs and JUnit report.

## Local checks

From the repository root with Node 22:

```sh
npm ci --prefix backend --ignore-scripts --no-audit --no-fund
npm ci --prefix frontend --ignore-scripts --no-audit --no-fund
node tests/E2E/check-files.mjs
node tests/E2E/start-local.mjs
```

The backend command starts a fresh loopback-only MongoDB and API on port 8888.
MongoMemoryServer downloads MongoDB on first use. In a second terminal from
`frontend/`, start Vite:

```sh
node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 3000 --strictPort
```

Open `http://localhost:3000` and sign in using the synthetic owner in
`variables.json`. Stop both processes when done. Stopping the backend disposes
of the scratch database.
