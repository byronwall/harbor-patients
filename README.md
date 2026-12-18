# Harbor Patients

A fictional practice with 120 patients and 180 care notes. Find the right chart, change a detail and see the history and summary update together.

![Harbor patient directory with birth dates, identifiers, conditions and last visits](docs/images/directory.png)

[How I made Harbor](HOW_I_MADE_IT.md) · [Jump to implementation proof](#proof-of-implementation) · [Read the build conversation](https://chatgpt.com/s/cx_6b24bbbe1a948191b53a619f5e4d15a2) · [Review the release checks](https://github.com/byronwall/harbor-patients/actions/workflows/check.yml)

**Total wall-clock time was 2 hours, 30 minutes, 15 seconds.** I counted from my first message at 9:25:39 p.m. to a cutoff of 11:55:54 p.m. Eastern on December 17, 2026. That includes research, design, planning, implementation, testing, CI waits and five minutes for wrap-up.

We verified the first public release after 1 hour, 33 minutes, 38 seconds. I spent the rest of the time reviewing the code, trying the app and working through fixes with Codex.

## Run locally

With Docker and Compose v2 installed, run this from the repository root.

```sh
docker compose up -d --wait
```

Open [Harbor](http://localhost:8000), [API docs](http://localhost:8000/docs) or [health](http://localhost:8000/health). The first run pulls the app and PostgreSQL images. No environment file or API key is required.

To run the pinned release from an empty directory, save its Compose file and start both services in one command.

```sh
curl -fsSLo docker-compose.yml https://raw.githubusercontent.com/byronwall/harbor-patients/v1.0.3/docker-compose.yml && docker compose -p harbor up -d --wait
```

For the commands below, add `-p harbor` after `docker compose` if you used the empty-directory option. Use `PORT=8080` to change the host port. See [.env.example](.env.example) for the defaults.

**Local demo only.** Use fictional data. The server binds to loopback and has no authentication or user roles.

## Try a two-minute walkthrough

1. Select **Active** on the overview. The filtered directory should show 96 patients on a fresh installation.
2. Search for **Maya Chen**. Two records share that name. Open the one born April 10, 1984.
3. Select **Edit profile**. Change the allergies and save. Check the summary.
4. Add a backdated note. The editor focuses automatically. Enter adds a line and ⌘Enter saves. The history runs newest first. The summary tells the story in chronological order.
5. Delete the note, reload and return to **All patients**. The previous search remains in the URL.
6. Clear the search and select **100 per page** to try the virtual list. Use **Show full page** to browse all rows without windowing.

![Patient record with editable demographics, notes and a dated summary](docs/images/record.png)

| Practice overview | Profile editor |
|---|---|
| ![Status distribution and recent visits](docs/images/overview.png) | ![Patient edit drawer](docs/images/drawer.png) |

[Dark theme](docs/images/dark.png) · [Phone layout](docs/images/mobile.png) · [Design intent](docs/intent/patient-dashboard/intent-brief.md) · [Scope](docs/intent/patient-dashboard/shape-brief.md) · [Original plan](docs/intent/patient-dashboard/implementation-plan.md)

## Sample data

```sh
docker compose exec app seed
```

The first startup applies Alembic migrations and writes the sample dataset in one seed transaction. The seed marker prevents ordinary restarts from restoring deletions. The manual command restores missing sample patients and notes. It skips existing fixture keys, preserves edits and leaves custom records alone. It reports inserted and skipped counts.

Use `docker compose down` to stop and retain the data. **Only for a disposable demo**, `docker compose down -v` removes the entire database, including your changes.

## How it works

| Startup | Note changes |
|:---:|:---:|
| ![Compose waits for PostgreSQL before initializing Harbor](docs/images/startup.svg) | ![Saving a note refreshes history and summary](docs/images/notes.svg) |

- **React and TypeScript.** Vite splits the overview and record routes. React Router keeps list state in the URL. The [Mantine theme](web/src/theme.ts) defines colors, control defaults and motion. Mantine Form owns drafts and validation. [TanStack Query](web/src/data.ts) groups directory, record and note requests so writes refresh affected data.
- **Directory.** PostgreSQL filters before counting and paging. Every sort has an ID tie-breaker. Search waits for a typing pause and cancels obsolete requests. Memoized rows and TanStack Virtual limit work on long pages.
- **FastAPI and PostgreSQL.** The server validates fields and checks note ownership. A deterministic template joins profile facts with dated notes. No model credentials or external patient data transfers are needed.
- **Delivery.** FastAPI serves the built frontend and JSON API. One app image and one PostgreSQL volume suffice. GitHub Actions checks both Linux AMD64 and ARM64 builds. Version tags publish the tested images to GHCR.

### API

Send `Accept: application/json` or use curl at the paths below. The React client uses the same handlers under `/api`. Browser navigation to a shared HTML route loads the app shell.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET, POST | `/patients` | Filtered page or new patient |
| GET, PUT, DELETE | `/patients/{id}` | Read, replace or permanently delete a profile |
| GET, POST | `/patients/{id}/notes` | List all notes or add timestamped text |
| DELETE | `/patients/{id}/notes/{note_id}` | Remove an owned note |
| GET | `/patients/{id}/summary` | Current narrative |

```sh
curl 'http://localhost:8000/patients?q=Maya%20Chen&status=Active&sort=name&order=asc&page=1&size=20'
```

Staff can mark a patient inactive in the UI. Permanent patient deletion is API-only and cascades to that patient’s notes.

## Development and checks

Build the same release locally without a registry pull of the Harbor image.

```sh
docker build -t harbor:local .
APP_IMAGE=harbor:local docker compose up -d --wait
```

For hot reload, stop the release first. Run `docker compose -p harbor-dev -f compose.dev.yml up --build`. Open [Vite](http://localhost:5173). Vite forwards API requests to Uvicorn. Both services watch source files.

For native checks use Node 24, pnpm 11, Python 3.13, uv and Chrome. The browser proof creates and removes its own Compose project on port 8124. It requires Docker.

```sh
pnpm install --frozen-lockfile
uv sync --frozen
pnpm lint
pnpm test
pnpm build
uv run ruff check api tests
uv run ruff format --check api tests
pnpm proof
```

For API tests, point `DATABASE_URL` at a **new, disposable** PostgreSQL database ending in `_test`. Use the `postgresql+psycopg://` scheme. [CI](.github/workflows/check.yml) provisions this database separately from the app.

```sh
uv run alembic upgrade head
uv run python -m api.seed --startup
uv run pytest -q
```

### Scope and trade-offs

The exercise suggests two to four hours and one or two extensions. This version includes all 14 stretch features. The [acceptance checklist](docs/intent/patient-dashboard/implementation-plan.md#brief-compliance) separates the core workflow from those additions. The demo does not implement clinical advice, identity management, live collaboration or production hosting.

## Proof of implementation

[23 HTTP exchanges](PROOF.md#http-exchanges) · [Browser measurements](PROOF.md#browser-measurements) · [Release checks](PROOF.md#release-checks) · [Acceptance checklist](docs/intent/patient-dashboard/implementation-plan.md#brief-compliance)

The examples use fictional data. The API trace and screenshots follow separate records named Taylor Park. Open any screenshot at full size to inspect the fields.

### Five core requirements

| Requirement | What to inspect |
|---|---|
| 1. Project setup | [Vite](web/vite.config.js), [strict TypeScript](tsconfig.json), [React routes, Mantine and Query](web/src/main.tsx), [Mantine component defaults](web/src/theme.ts), [layout CSS](web/src/style.css) and [lint and format scripts](package.json). [Health](PROOF.md#health) returned exactly `{"status":"ok"}`. The first startup populated [120 patients](PROOF.md#directory). |
| 2. Dashboard | The [overview](docs/images/overview.png) and [directory](docs/images/directory.png) share a header, sidebar and main area. Name, age, status and visit remain visible on [mobile](docs/images/mobile.png). Compare the [patient page](docs/images/record.png), [missing patient](docs/images/missing.png) and [unknown route](docs/images/unknown.png). [Browser tests](tests/patients.spec.ts) cover 390, 900, 1440 and 1920 px widths and restore a search after navigation. |
| 3. Notes and summary | [Enter a dated note](docs/images/note-entry.png), [check the updated summary](docs/images/note-saved.png), [confirm deletion](docs/images/note-confirm.png) and [reload](docs/images/note-removed.png). The [two-note trace](PROOF.md#all-notes) shows newest first. The [summary](PROOF.md#summary-before-deletion) includes identity, age, blood type, conditions, allergies and events in chronological order. |
| 4. Create and edit | See the [profile fields](docs/images/drawer.png), [created patient](docs/images/created.png) and [edited allergy](docs/images/edited.png). The API captures [all submitted fields](PROOF.md#create-patient) and [the status change](PROOF.md#update-patient). Compare [client validation](docs/images/validation.png), [server rejection](PROOF.md#invalid-profile) and the [preserved draft after a simulated connection failure](docs/images/offline.png). |
| 5. Packaging | The [Dockerfile](Dockerfile) builds React and serves it through FastAPI. [Compose](docker-compose.yml) starts the app and PostgreSQL. Compare [environment defaults](.env.example), [the clean release run](PROOF.md#release-checks) and the [independent source build](tests/proof.sh). |

| Draft retained after a failed save | Two lines saved with ⌘Enter |
|---|---|
| ![Failed patient save with entered data still present](docs/images/offline.png) | ![Timestamped note and refreshed patient summary](docs/images/note-saved.png) |

### Ten API operations

Each link opens a captured request and response. Match its request ID to the [server log](PROOF.md#middleware-log).

| Operation | Observed result |
|---|---|
| GET /health | [200 with status ok](PROOF.md#health) |
| GET /patients | [200 with page metadata](PROOF.md#directory) |
| POST /patients | [201 with ID 121](PROOF.md#create-patient) and [422 for invalid fields](PROOF.md#invalid-profile) |
| GET /patients/{id} | [200 with saved fields](PROOF.md#read-patient) and [404 after deletion](PROOF.md#deleted-record) |
| PUT /patients/{id} | [200 with Inactive status and Pollen allergy](PROOF.md#update-patient) |
| DELETE /patients/{id} | [204](PROOF.md#delete-patient) and [404 for the former history](PROOF.md#deleted-history) |
| GET /patients/{id}/notes | [Empty](PROOF.md#empty-history), [both entries](PROOF.md#all-notes) and [one remaining](PROOF.md#remaining-history) |
| POST /patients/{id}/notes | [201 for March 20](PROOF.md#note-on-march-20) and [201 for a backdated entry](PROOF.md#note-on-march-14) |
| DELETE /patients/{id}/notes/{note_id} | [404 under the wrong patient](PROOF.md#wrong-patient) and [204 under the owner](PROOF.md#delete-note) |
| GET /patients/{id}/summary | Compare [before](PROOF.md#summary-before-deletion) and [after deletion](PROOF.md#summary-after-deletion). Only March 20 remains. |

### All 14 stretch features

| # | Feature | Evidence |
|---:|---|---|
| 1 | Virtual scrolling | [Five scroll positions](PROOF.md#browser-measurements) mounted 14–21 rows on a [100-row page](docs/images/virtual.png). The [last page](docs/images/page-two.png) covers 101–120. |
| 2 | Lazy loading | The [browser network log](PROOF.md#browser-measurements) shows the record bundle first loaded after navigation. |
| 3 | Memoization | [Opening and closing a drawer](PROOF.md#row-renders) caused zero extra row calls with memoization and 40 without it. |
| 4 | API sorting and filtering | Compare [oldest](PROOF.md#visit-asc) and [newest](PROOF.md#visit-desc) visits. [Directory tests](tests/test_api.py) compare every ID for three sort keys in both directions. |
| 5 | Request middleware | [Actual logs](PROOF.md#middleware-log) show timings and request IDs for successful calls, validation errors and missing records. |
| 6 | Database migrations | CI [applies 01 then upgrades to head](.github/workflows/check.yml). [Revision 02](api/migrations/versions/02_notes.py) adds notes. The [fresh build](PROOF.md#release-checks) reached 02. |
| 7 | Theme switching | Compare [light](docs/images/record.png) and [dark](docs/images/dark.png). The [browser test](tests/patients.spec.ts) reloads and checks the saved choice. |
| 8 | Advanced filters | [Name, condition and minimum age](docs/images/combined.png) narrow two namesakes to [patient 103](PROOF.md#combined-filters). |
| 9 | Status chart | The [chart](docs/images/overview.png) shows [96 active](PROOF.md#active) and [24 inactive](PROOF.md#inactive). Selecting Active opens the [filtered directory](docs/images/active.png). |
| 10 | Endpoint tests | [Six PostgreSQL cases](tests/test_api.py) cover validation, dates, both route prefixes, ordering and seed recovery. A [seventh test](tests/test_negotiation.py) checks HTML, JSON and response headers. |
| 11 | Component tests | [The patient editor test](web/src/PatientDrawer.test.tsx) checks required fields, an omitted visit date and draft recovery when a request fails. |
| 12 | End-to-end tests | [Three Chrome journeys passed](PROOF.md#browser-check-output). They cover duplicate names, navigation, profile and note changes, paging and responsive layouts. |
| 13 | CI/CD | [Both platform builds and the registry job](https://github.com/byronwall/harbor-patients/actions/runs/50220764416) passed. A [clean pull](PROOF.md#release-checks) verified public access. |
| 14 | Docker hot reload | The [changed heading](docs/images/reload.png) kept the search intact. The [reload log](PROOF.md#docker-development-reload) shows Uvicorn restarting in the same container. |
