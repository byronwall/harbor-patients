# Harbor Patients

A fictional practice with 120 patients and 180 care notes. Find the right chart, change a detail and see the history and summary update together.

![Harbor patient directory with birth dates, identifiers, conditions and last visits](docs/images/directory.png)

[Read the build conversation](https://chatgpt.com/s/cx_6b24ae26d270819192b19338ad5c5250) · [Review the release checks](https://github.com/byronwall/harbor-patients/actions/runs/50220764416)

**Total agent session time was 1 hour, 33 minutes, 38 seconds.** The first request arrived at 9:25:39 p.m. Eastern on December 17, 2026. Verification of the public release finished at 10:59:17 p.m. This elapsed time includes research, design, planning, implementation, testing and CI waits.

## Run locally

With Docker and Compose v2 installed, run this from the repository root.

```sh
docker compose up -d --wait
```

Open [Harbor](http://localhost:8000), [API docs](http://localhost:8000/docs) or [health](http://localhost:8000/health). The first run pulls the app and PostgreSQL images. No environment file or API key is required.

To run the pinned release from an empty directory, save its Compose file and start both services in one command.

```sh
curl -fsSLo docker-compose.yml https://raw.githubusercontent.com/byronwall/harbor-patients/v1.0.1/docker-compose.yml && docker compose -p harbor up -d --wait
```

For the commands below, add `-p harbor` after `docker compose` if you used the empty-directory option. Use `PORT=8080` to change the host port. See [.env.example](.env.example) for the defaults.

**Local demo only.** Use fictional data. The server binds to loopback and has no authentication or user roles.

## Try a two-minute walkthrough

1. Select **Active** on the overview. The filtered directory should show 96 patients on a fresh installation.
2. Search for **Maya Chen**. Two records share that name. Open the one born April 10, 1984.
3. Select **Edit profile**. Change the allergies and save. Check the summary.
4. Add a backdated note. The history runs newest first. The summary tells the story in chronological order.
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

- **React and TypeScript.** Vite splits the overview and record routes. React Router keeps list state in the URL. Mantine manages forms and drawers. TanStack Query owns saved data. CSS variables keep both themes consistent.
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
