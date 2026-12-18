---
title: Patient dashboard — product shape
slug: patient-dashboard
phase: shape
status: current
last_updated: "2026-12-17"
---

# Patient dashboard

**Outcome:** Practice staff find the right person, update the record and read a current account of what happened.

**Primary flow:** Overview → filtered directory → patient record → save an edit or note → check the summary → return to the same results.

## Feature scope

```text
Fictional practice · planned for one submission
├── Practice overview
│   ├── Header, sidebar, home and directory navigation
│   ├── Patient status chart with exact counts and text labels
│   └── Select a status to open the matching directory
├── Full-width patient directory
│   ├── Name, DOB, identifier, age, last visit, conditions and status
│   ├── Search by name or ID while typing
│   ├── Status tabs and combined condition, age and last-visit filters
│   ├── Sort by name, age or last visit and page through all matches
│   └── Open a record or start a patient
├── Patient record
│   ├── Identity, personal details and medical facts
│   ├── Dated care notes with add and delete controls
│   ├── Mark inactive and retain history. Patient deletion is API-only.
│   ├── Human-readable summary from saved profile and history
│   └── Create and edit in the same form
│       ├── Name, DOB, contact details, address and last visit
│       └── Conditions, allergies, blood type and status
├── Reading and navigation
│   ├── Light and dark themes with clear focus and status text
│   ├── Responsive rows, keyboard navigation and phone-width forms
│   └── Direct record links, useful 404s and return to results
└── Reviewer and developer experience
    ├── Seeded Compose startup, migrations and hot reload on both services
    ├── Run `docker compose exec app seed` to replenish missing sample data
    ├── Server sorting and filtering, request logs and reproducible failures
    ├── Virtualized long pages, lazy routes and memoized stable rows
    ├── API, component and end-to-end tests
    └── CI/CD publishes one GHCR app image for one-command Compose startup
```

## Behavior

| Situation | Expected result |
|---|---|
| Two patients share a name | Show distinguishing details before selection and in the open drawer. Never save through a different patient’s URL. |
| A slow search finishes last | Only the latest query changes the rows and count. A new filter starts on page one. |
| An edit removes a match | Return to the same filters, update the count and move back one page if the last page emptied. |
| A save fails | Keep the draft, identify invalid fields and explain retry. If the result is uncertain, check the record before repeating a create. |
| A save succeeds but reading fails | Confirm the save. Retry the read alone. Never present a stale summary as current. |
| A backdated note arrives | Insert it by recorded time. Show newest notes first and narrate events from oldest to newest. |
| The reviewer restarts the app | Preserve changes and deletions. Only the explicit seed command restores missing demo patients and sample notes. It skips edited and custom records. |
| Staff delete a note | Confirm the specific note and patient. Remove it from both history and narrative. |
| No allergy data exists | Say “Not recorded.” Preserve an explicit “None reported.” |
| An unknown URL or missing record opens | Give the correct explanation and a visible route back to the directory. |

## Decisions and boundaries

The release image serves the built UI and API together. Compose starts PostgreSQL separately. A reviewer can run `docker compose up` from the release checkout without a compiler, registry login or environment file. Development keeps hot reload for both services.

Use the [directory](../../images/directory.png), [record](../../images/record.png) and [drawer](../../images/drawer.png) as visual references. Keep a compact full-width shell, a fictional identity and a consistent theme across views.

The database owns saved facts. The URL owns selection and filters. A draft belongs only to its open form. Generate summaries on demand with a deterministic template. This keeps setup credential-free and makes deleted information easy to check.

A short page alone would handle the example data. Offer a large page size to demonstrate virtualization where it helps. Preserve ordinary rows on short pages and an accessible paged path if windowing loses keyboard focus. All fourteen stretch items stay in scope.

**First proof:** Can staff find a specific patient who starts beyond the first page?

**Try:** Start an empty local Compose project. Search for a fixture with a duplicate name and open the intended record by DOB.

**Observe:** Check the returned ID against the seed manifest, reload the detail URL and return to the filtered list.

**Decide:** Continue only if identity and results survive. Otherwise fix the query, route or initialization before adding writes.
