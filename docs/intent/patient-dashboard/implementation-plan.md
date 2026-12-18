---
title: Patient dashboard implementation plan
slug: patient-dashboard
phase: plan
status: current
last_updated: "2026-12-17"
---

# Patient dashboard implementation plan

## Plan at a glance

Prove identity first, then changes, then the complete reviewer experience. All five parts and fourteen stretch features belong in the release.

This document preserves the approach selected before coding. Use the [README](../../../README.md) for current commands and the test suite for executable checks.

## Brief compliance

The checks below define acceptance criteria. They are a plan, not a test report.

### Two deliberate departures

| Ascertain guidance | Approved decision | What the reviewer should see |
|---|---|---|
| Recommend spending no more than 2–4 hours | No time cap | Disclose the expanded scope in README.md. Report actual effort only if tracked. |
| Choose 1–2 individual stretch features | Include all 14 in one submission | Give the core walkthrough first. List the extensions separately with evidence. |



### Core acceptance checks

| Brief | Required proof before submission |
|---|---|
| 1 · Foundation | Start a new React TypeScript project with Vite. Show working component, state, routing and style choices. Run formatting, lint and type checks. Recreate PostgreSQL from migrations. Verify the exact health response and realistic startup seed. |
| 2 · Dashboard | Exercise every route and method below. Inspect the header with navigation, sidebar and main region. Confirm the named list remains usable at lower resolutions and with 100+ patients. |
| 3 · Notes | Add timestamp and text. GET must return **all** notes for that patient. Show each timestamp, delete one in the UI, then check the summary against the remaining history and profile. |
| 4 · Forms | Create and edit name, DOB, contact, address, allergies, conditions, blood type and status. Show a client error, bypass the client to exercise server rejection, then simulate an offline save. Verify useful messages and retained input. |
| 5 · Packaging | From a clean checkout verify the FastAPI Dockerfile builds the bundled React assets, Compose starts all three logical services and `.env.example` lists every required variable. Also prove the source build works independently of GHCR. |
| Submission | Verify anonymous repository access and follow the README from a fresh checkout. |

### Permitted choices and additions

- The brief allows pagination, template-generated summaries and React assets served by the backend. A separate React Dockerfile is unnecessary in this configuration.
- Patient DELETE is required in the API. The brief only mandates an on-screen delete action for notes. Staff can instead mark patients inactive. Cascading patient deletion to owned notes is a project choice.
- The brief gives a minimum of 15–20 patients. Seed 120 automatically on the first startup of each fresh database. Persist changes across restarts. Explicit reseeding is additional behavior.
- The fictional practice, Product styling, contrast targets, URL restoration, drawers, single GHCR app image and manual seed command extend the brief. The browser API prefix is an alias. Keep every original endpoint directly callable.
- Multiple roles, complex workflows and real-time updates describe future growth. Explain how the chosen boundaries support them. No implementation of those future features is required.

### Stretch acceptance checks

| Group | Each feature must have its own evidence |
|---|---|
| Performance (3) | Bound the rendered row count while scrolling a long list. Confirm lazy route chunks load on navigation. Show fewer unchanged row renders after memoization. |
| Backend (3) | Query sorting and filtering through the API. Verify request middleware on successes and failures. Run Alembic from empty and upgrade an existing schema. |
| Experience (3) | Toggle light and dark. Combine advanced filters. Reconcile the patient status chart with the directory. |
| Quality (3) | Run endpoint unit tests, critical component tests and end-to-end user journeys as distinct checks. |
| Developer experience (2) | Verify CI through GHCR delivery. Demonstrate frontend and backend hot reload in Docker. |

## Implementation strategy

- Use Vite, strict TypeScript, React Router, Mantine Core and Form, TanStack Query and scoped CSS. Configure pnpm, ESLint, formatting and type checks. Use FastAPI, Pydantic, SQLAlchemy and Alembic. Keep the brief’s API paths intact by mounting the API under `/api` in the browser and exposing the required root paths inside the API service or app. Resolve the route collision as described below.
- **Release routing.** Serve the frontend and API from one image. Mount the API at its declared paths inside FastAPI. For browser navigation to shared paths such as `/patients`, return the app shell only for explicit HTML navigation. JSON clients and default curl requests get the API. Strip `/api` for requests from the React client before dispatching to the same routes. Never turn an API error into HTML. Test both forms against the same records.
- **First local loop.** Run `pnpm proof` against an isolated Compose project. Test the API separately against a disposable PostgreSQL instance.
- **Development.** Use `docker compose -f compose.dev.yml up --build` for Vite and Uvicorn reload with source mounts and separate dependency directories. Use the real PostgreSQL engine for query and migration tests. Use request interception for delayed, failed or reordered browser responses. No live registry belongs in the edit loop.

## Milestone 1: Find the right patient on a fresh installation

Create `api/app/main.py`, the patient and note tables, synthetic fixture manifest and local Compose services. Use consecutive Alembic revisions for patients and notes so the seed command can populate both before note editing ships. Start with paginated `GET /patients` and `GET /patients/{id}`. Return exactly `{"status":"ok"}` at `GET /health`.

Route `/` to the dashboard, `/patients` to `web/src/Directory.tsx`, `/patients/:id` to the record and unmatched paths to a 404 page. Verify each patient row retains name, age, last visit and status.

Use a [healthy database and a completed initialization job](https://docs.docker.com/compose/how-tos/startup-order/) before the app starts. Run [Alembic upgrade head](https://alembic.sqlalchemy.org/en/latest/tutorial.html) for new and existing volumes. Initialize the sample dataset once per fresh database using a persisted initialization marker. Run seed writes and that marker in one transaction. Never infer first run from an empty patient table.

Package a `seed` executable in the app image. Both automatic setup and `docker compose exec app seed` call the same fixture writer. Propose 120 invented patients with stable fixture keys, duplicate names, different DOBs, mixed statuses, long addresses, absent visits and dated notes. Use unique fixture keys on both tables. Insert missing rows only. Associate notes by fixture identity. Skip an existing fixture even if someone changed its fields. User-created rows have no fixture key. A manual seed restores deleted fixture rows, including deleted sample notes. Ordinary restarts never do. Print inserted and skipped counts for patients and notes. Document this distinction alongside the command.

**Verify.** Run `pnpm proof`. Compare every seeded ID across pages to the manifest. Find a patient initially outside page one. Verify the selected DOB and ID, reload and go Back. Test HTML navigation, bare JSON and prefixed API requests. Run seed twice and require zero inserts on the second call. Interrupt a seed transaction and verify a clean retry.

### Desired end state

A reviewer can open a known patient from a reproducible dataset. If IDs disagree, stop writes and correct the query or seed mapping. The read-only directory remains the baseline.

## Milestone 2: Edit a record without losing the directory

Add POST /patients and GET, PUT and DELETE /patients/{id}. Scope permanent deletion to the API. Delete owned notes in the same transaction. Mark inactive in the UI without deleting history. Use 201 for creates, 200 for reads and updates, 204 for successful deletes, 404 for absent records and 422 for invalid input. Add request middleware that records method, route template, duration, status and request ID. Exclude raw URLs, request bodies and patient details.

Implement the shared patient drawer in `web/src/patients`. Include all [profile fields](shape-brief.md). Derive age from DOB on a consistent date. Validate required name, possible birth date, contact formats, status and visit dates on both sides. Preserve inputs on failures. Map validation locations to fields. Refresh affected lists and the record after a save.

**Verify.** Add API unit tests for validation and age boundaries, PostgreSQL integration checks for CRUD and focused component tests for editing and failed saves. Edit a synthetic profile, add a custom patient, delete a fixture and restart. Confirm the deletion persists. Run seed explicitly. Require only missing fixtures to return. Compare the edited and custom records before and after. Inspect captured logs for leaked test values.

### Desired end state

Staff can manage records and recover from failed saves. If writes prove unreliable, revert the drawer and write routes together. Preserve the existing database.

## Milestone 3: Read a trustworthy history after every note change

Add GET and POST /patients/{id}/notes, DELETE /patients/{id}/notes/{note_id} and GET /patients/{id}/summary. Use a parent foreign key and index by patient, timestamp and ID. Require a timestamp with offset and nonblank text. Store instants consistently and display local time. Check both IDs in a delete. Keep profile and history reads for a summary consistent.

Render the profile, notes, add-note drawer and confirmation. Compose a dated narrative from saved facts. Include name, age, blood type, conditions and allergies. Preserve note wording and distinguish unavailable data from an empty history. [Invalidate](https://tanstack.com/query/latest/docs/framework/react/guides/invalidations-from-mutations) the patient’s notes and summary after a write. Refresh the summary on a profile edit too.

**Verify.** Reject a note deletion through another patient’s URL. Check both records afterward. Add notes out of order and with equal timestamps. Remove one and verify the result after reload. Simulate refresh failure after commit. Retry only the read. Cover the complete workflow in Playwright.

### Desired end state

A saved note changes the history and summary together. A failed summary leaves the source notes accessible. Revert the narrative view independently if it disagrees with those notes.

**API coverage gate.** Exercise all ten method/path pairs from milestones 1–3 against the unprefixed API and its browser alias using equivalent isolated data. Check status codes and response bodies. Include endpoint unit tests with controlled dependencies for invalid patient input, missing patients, blank notes and wrong-parent deletion. Database integration tests also verify the resulting stored rows.

## Milestone 4: Explore the whole practice in either theme

Add status counts and a chart to `web/src/Overview.tsx`. Link each segment to the matching directory. Share filter predicates between counts and rows. Put filters, sort and page in the URL. Debounce searches and cancel obsolete reads.

Keep 20-row pages simple. Offer a 100-row option with [measured virtual rows](https://tanstack.com/virtual/latest/docs/api/virtualizer). Preserve focus and a standard paged option. Lazy-load record and overview modules. Profile before and after memoizing unchanged patient rows. Keep the evidence with the build. Use theme tokens for both palettes. Persist the chosen theme and retain accessible chart labels.

**Verify.** Compare all chart counts and filtered IDs to independent fixture expectations. Traverse every page for each supported sort direction, including ties. Delay an old search past a newer response. Verify scroll, focus and last-row access with a large generated test set. Inspect network chunks and React render counts. Check the approved directory, record and drawers at 390, 900, 1440 and 1920 pixels. Test both themes, keyboard navigation, contrast, long values, empty results and failed requests. Target at least 4.5:1 for normal text.

### Desired end state

The directory remains responsive and the chart reconciles with it. Keep ordinary pages available if windowing misbehaves. Fix the regression before claiming the stretch feature.

## Milestone 5: Run the published image with one command

Build the frontend in a Node stage and copy the compiled assets into the FastAPI runtime. Include migrations, the fixture manifest and seed executable. Serve immutable static assets separately from the HTML fallback. Supply `docker-compose.yml`, development Compose, Dockerfile, `.env.example` and README. Use local demo defaults and a named PostgreSQL volume. Release Compose must work without a build, source mount, credential or copied environment file.

In `.github/workflows`, run lint, types, API and component tests, migration checks and browser journeys on pull requests. Test the actual image locally before publishing. On a trusted release tag, use [GitHub Actions package permissions](https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images) to push the tested app to GHCR. Publish a version and commit tag, record the digest and verify the release Compose reference resolves to it. Use the same app image for initialization. Keep PostgreSQL separate. Check [public package visibility](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility) explicitly. A public repository alone does not prove anonymous pulls.

**Verify.** In a clean environment without registry credentials or cached images, run `docker compose up` from the matching release checkout. Also publish the self-contained Compose file with the release so reviewers can run it without the source tree. Document a single shell command that streams the pinned file to `docker compose -p patient-demo -f - up`. Test that command from an empty folder. Run `docker compose exec app seed` from the checkout and verify its output. Check the directory, record, note edit cycle and restart persistence. Separately change frontend copy and an API response in development and observe both reload without rebuilding.

### Desired end state

A reviewer can launch the tested version and replenish sample data. Document startup, manual seed semantics, test commands, architecture, assumptions and recovery. Keep the prior working image and compatible Compose release available. Test older schema compatibility before rollback. Use a separate demo volume if incompatible. Never silently discard a volume. A failed push or private package blocks release acceptance.

## Below the cut line

No stretch item is deferred. Exclude a hosted service, real patient data, sign-in, role management, live updates and external model credentials.

## Preserve the design record

Keep the design documents alongside the source. Use the README for operating instructions and release notes for changes since the original plan.
