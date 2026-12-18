# Harbor evidence log

[Requirements and screenshots](README.md#proof-of-implementation) · [API tests](tests/test_api.py) · [Browser tests](tests/patients.spec.ts)

Captured from a fresh PostgreSQL volume and a local Docker build of `db3bd8f`. All records are fictional. Each exchange includes the request ID from FastAPI. Bodies are complete. Only selected headers are shown.

## HTTP exchanges

### Health

```http
GET /health HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 9983ce5535d6

{"status":"ok"}
```

### Directory

```http
GET /patients?size=1 HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 76e58f60dec5

{"items":[{"name":"Maya Chen","dob":"1984-04-10","contact":"maya.chen1@example.org","address":"111 Elm Street, Fairview, IN","status":"Active","blood":"O+","conditions":"Asthma","allergies":"Penicillin","visit":"2026-12-12","id":1,"age":42}],"total":120,"page":1,"size":1}
```

### Active

```http
GET /patients?size=1&status=Active HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 18f8f54148f4

{"items":[{"name":"Maya Chen","dob":"1984-04-10","contact":"maya.chen1@example.org","address":"111 Elm Street, Fairview, IN","status":"Active","blood":"O+","conditions":"Asthma","allergies":"Penicillin","visit":"2026-12-12","id":1,"age":42}],"total":96,"page":1,"size":1}
```

### Inactive

```http
GET /patients?size=1&status=Inactive HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 09df4da3ad1f

{"items":[{"name":"Noah Williams","dob":"1989-10-16","contact":"noah.williams4@example.org","address":"114 Cedar Street, Fairview, IN","status":"Inactive","blood":"O-","conditions":"Type 2 diabetes","allergies":"Latex","visit":"2026-12-06","id":4,"age":37}],"total":24,"page":1,"size":1}
```

### Combined filters

```http
GET /patients?q=Maya%20Chen&condition=Eczema&min_age=50&sort=name&order=asc HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 62b70cf0453a

{"items":[{"name":"Maya Chen","dob":"1956-07-07","contact":"maya.chen103@example.org","address":"213 Birch Street, Fairview, IN","status":"Active","blood":"B-","conditions":"Eczema","allergies":"Sulfa","visit":"2026-05-22","id":103,"age":70}],"total":1,"page":1,"size":20}
```

### Visit asc

```http
GET /patients?size=3&sort=visit&order=asc HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: ff4e62b285b8

{"items":[{"name":"Samira Ahmed","dob":"1957-06-08","contact":"samira.ahmed120@example.org","address":"230 Cedar Street, Fairview, IN","status":"Active","blood":"AB-","conditions":"Hypothyroidism","allergies":"","visit":"2026-04-18","id":120,"age":69},{"name":"Marcus Jackson","dob":"1999-11-03","contact":"marcus.jackson119@example.org","address":"229 Birch Street, Fairview, IN","status":"Inactive","blood":"B-","conditions":"Eczema","allergies":"Latex","visit":"2026-04-20","id":119,"age":27},{"name":"Jonah Clark","dob":"1986-04-26","contact":"jonah.clark118@example.org","address":"228 Maple Street, Fairview, IN","status":"Active","blood":"A-","conditions":"None reported","allergies":"Sulfa","visit":"2026-04-22","id":118,"age":40}],"total":120,"page":1,"size":3}
```

### Visit desc

```http
GET /patients?size=3&sort=visit&order=desc HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 8cd5c6c23dd0

{"items":[{"name":"Maya Chen","dob":"1984-04-10","contact":"maya.chen1@example.org","address":"111 Elm Street, Fairview, IN","status":"Active","blood":"O+","conditions":"Asthma","allergies":"Penicillin","visit":"2026-12-12","id":1,"age":42},{"name":"James Wilson","dob":"1963-08-06","contact":"james.wilson2@example.org","address":"112 Maple Street, Fairview, IN","status":"Active","blood":"A+","conditions":"Hypertension","allergies":"None reported","visit":"2026-12-10","id":2,"age":63},{"name":"Olivia Martinez","dob":"1976-03-11","contact":"olivia.martinez3@example.org","address":"113 Birch Street, Fairview, IN","status":"Active","blood":"B+","conditions":"Migraine","allergies":"Sulfa","visit":"2026-12-08","id":3,"age":50}],"total":120,"page":1,"size":3}
```

### Invalid profile

```http
POST /patients HTTP/1.1
Accept: application/json
Content-Type: application/json

{"name": " ", "dob": "1990-05-12", "contact": "invalid"}

HTTP/1.1 422 Unprocessable Content
X-Request-ID: 5e156b0019b4

{"detail":[{"type":"string_too_short","loc":["body","name"],"msg":"String should have at least 1 character","input":" ","ctx":{"min_length":1}},{"type":"string_pattern_mismatch","loc":["body","contact"],"msg":"String should match pattern '^$|^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'","input":"invalid","ctx":{"pattern":"^$|^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"}}]}
```

### Create patient

```http
POST /patients HTTP/1.1
Accept: application/json
Content-Type: application/json

{"name": "Taylor Park", "dob": "1990-05-12", "contact": "taylor@example.org", "address": "42 Sample Way", "allergies": "Latex", "conditions": "Asthma", "blood": "B+", "visit": "2026-03-15", "status": "Active"}

HTTP/1.1 201 Created
X-Request-ID: ba15d021ffda

{"name":"Taylor Park","dob":"1990-05-12","contact":"taylor@example.org","address":"42 Sample Way","status":"Active","blood":"B+","conditions":"Asthma","allergies":"Latex","visit":"2026-03-15","id":121,"age":36}
```

### Read patient

```http
GET /patients/121 HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 3c0654e57f5f

{"name":"Taylor Park","dob":"1990-05-12","contact":"taylor@example.org","address":"42 Sample Way","status":"Active","blood":"B+","conditions":"Asthma","allergies":"Latex","visit":"2026-03-15","id":121,"age":36}
```

### Update patient

```http
PUT /patients/121 HTTP/1.1
Accept: application/json
Content-Type: application/json

{"name": "Taylor Park", "dob": "1990-05-12", "contact": "taylor@example.org", "address": "42 Sample Way", "allergies": "Pollen", "conditions": "Asthma", "blood": "B+", "visit": "2026-03-15", "status": "Inactive"}

HTTP/1.1 200 OK
X-Request-ID: de20b803b1cd

{"name":"Taylor Park","dob":"1990-05-12","contact":"taylor@example.org","address":"42 Sample Way","status":"Inactive","blood":"B+","conditions":"Asthma","allergies":"Pollen","visit":"2026-03-15","id":121,"age":36}
```

### Empty history

```http
GET /patients/121/notes HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 8839d3a8881f

[]
```

### Note on March 20

```http
POST /patients/121/notes HTTP/1.1
Accept: application/json
Content-Type: application/json

{"text": "Call returned", "timestamp": "2026-03-20T12:00:00Z"}

HTTP/1.1 201 Created
X-Request-ID: 663a62af4441

{"timestamp":"2026-03-20T12:00:00Z","text":"Call returned","id":181,"patient_id":121}
```

### Note on March 14

```http
POST /patients/121/notes HTTP/1.1
Accept: application/json
Content-Type: application/json

{"text": "Review requested", "timestamp": "2026-03-14T12:00:00Z"}

HTTP/1.1 201 Created
X-Request-ID: accfc01cb609

{"timestamp":"2026-03-14T12:00:00Z","text":"Review requested","id":182,"patient_id":121}
```

### All notes

```http
GET /patients/121/notes HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 9435184f17ae

[{"timestamp":"2026-03-20T12:00:00Z","text":"Call returned","id":181,"patient_id":121},{"timestamp":"2026-03-14T12:00:00Z","text":"Review requested","id":182,"patient_id":121}]
```

### Summary before deletion

```http
GET /patients/121/summary HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 36f54ad4fca7

{"summary":"Taylor Park, age 36. Blood type: B+. Conditions: Asthma. Allergies: Pollen. On Mar 14, 2026, staff recorded “Review requested” On Mar 20, 2026, staff recorded “Call returned”"}
```

### Wrong patient

```http
DELETE /patients/1/notes/182 HTTP/1.1
Accept: application/json

HTTP/1.1 404 Not Found
X-Request-ID: abf38ed89daa

{"detail":"Note not found"}
```

### Delete note

```http
DELETE /patients/121/notes/182 HTTP/1.1
Accept: application/json

HTTP/1.1 204 No Content
X-Request-ID: b3b32d1f1aa4
```

### Remaining history

```http
GET /patients/121/notes HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 93864d201866

[{"timestamp":"2026-03-20T12:00:00Z","text":"Call returned","id":181,"patient_id":121}]
```

### Summary after deletion

```http
GET /patients/121/summary HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: aeed94091a47

{"summary":"Taylor Park, age 36. Blood type: B+. Conditions: Asthma. Allergies: Pollen. On Mar 20, 2026, staff recorded “Call returned”"}
```

### Delete patient

```http
DELETE /patients/121 HTTP/1.1
Accept: application/json

HTTP/1.1 204 No Content
X-Request-ID: fa644361508a
```

### Deleted record

```http
GET /patients/121 HTTP/1.1
Accept: application/json

HTTP/1.1 404 Not Found
X-Request-ID: ae36396418d3

{"detail":"Patient not found"}
```

### Deleted history

```http
GET /patients/121/notes HTTP/1.1
Accept: application/json

HTTP/1.1 404 Not Found
X-Request-ID: 767e75e31f03

{"detail":"Patient not found"}
```

## Middleware log

Match the first column after INFO to each HTTP response above. The middleware logs the route template, status and elapsed time. It leaves patient names, query values and note bodies out of these lines.

```text
INFO:     76e58f60dec5 GET /patients 200 30.8ms
INFO:     18f8f54148f4 GET /patients 200 6.3ms
INFO:     09df4da3ad1f GET /patients 200 3.4ms
INFO:     62b70cf0453a GET /patients 200 9.7ms
INFO:     ff4e62b285b8 GET /patients 200 4.1ms
INFO:     8cd5c6c23dd0 GET /patients 200 3.9ms
INFO:     5e156b0019b4 POST /patients 422 1.5ms
INFO:     ba15d021ffda POST /patients 201 5.0ms
INFO:     3c0654e57f5f GET /patients/{id} 200 3.9ms
INFO:     de20b803b1cd PUT /patients/{id} 200 6.0ms
INFO:     8839d3a8881f GET /patients/{id}/notes 200 6.3ms
INFO:     663a62af4441 POST /patients/{id}/notes 201 5.0ms
INFO:     accfc01cb609 POST /patients/{id}/notes 201 4.2ms
INFO:     9435184f17ae GET /patients/{id}/notes 200 3.6ms
INFO:     36f54ad4fca7 GET /patients/{id}/summary 200 2.2ms
INFO:     abf38ed89daa DELETE /patients/{id}/notes/{note_id} 404 3.8ms
INFO:     b3b32d1f1aa4 DELETE /patients/{id}/notes/{note_id} 204 2.0ms
INFO:     93864d201866 GET /patients/{id}/notes 200 2.3ms
INFO:     aeed94091a47 GET /patients/{id}/summary 200 2.6ms
INFO:     fa644361508a DELETE /patients/{id} 204 2.5ms
INFO:     ae36396418d3 GET /patients/{id} 404 1.9ms
INFO:     767e75e31f03 GET /patients/{id}/notes 404 1.3ms
```

## Browser measurements

Chrome opened the directory at 1360 × 900. The network entries below show all JavaScript assets before and after navigating to the new record. The record chunk first appears on navigation. The last five lines count mounted patient links on a 100-row page. The scroll fraction is relative to the available scroll distance.

```text
Directory [
  'index-Btvpw5WM.js',
  'Directory-DWox6Pkw.js',
  'PatientList-DiP3PzVo.js',
  'useQuery-BRCobr0D.js',
  'PatientDrawer-BpSgbMHE.js'
]
Record [
  'index-Btvpw5WM.js',
  'Directory-DWox6Pkw.js',
  'PatientList-DiP3PzVo.js',
  'useQuery-BRCobr0D.js',
  'PatientDrawer-BpSgbMHE.js',
  'RecordView-BiKDO2Lx.js'
]
scroll 0 14
scroll 0.25 21
scroll 0.5 21
scroll 0.75 21
scroll 1 14
```

[Midpoint screenshot](docs/images/virtual.png) · [Next page](docs/images/page-two.png) · [Windowing and row code](web/src/PatientList.tsx)

### Theme checks

The [Mantine theme](web/src/theme.ts) defines both palettes, component defaults and transition timing. Chrome checked the overview, directory, record and editor in both modes. The five avatar color pairs measured at least 5:1 against their backgrounds.

### Row renders

In the Docker development build, Chrome intercepted the Vite response for PatientList.tsx. The probe incremented a counter at the start of Row. A second browser context replaced only the memo wrapper with an identity function. Each run loaded the same 20 records, opened Add patient and pressed Escape. Counts are cumulative. This measures component calls, not wall-clock speed.

| Row implementation | Initial | Drawer open | Drawer closed | Extra calls |
|---|---:|---:|---:|---:|
| React.memo | 20 | 20 | 20 | 0 |
| Without React.memo | 20 | 40 | 60 | 40 |

### Motion and keyboard

Chrome recorded three CSS transitions for each pointer opening of Add note, Edit profile and Delete note. The panel changed opacity and transform. Its backdrop changed opacity. Each took 160 ms. The keyboard and reduced-motion runs recorded no transitions. The note textbox held focus in each run, including immediately after cancelling a deletion.

[Keyboard test](tests/patients.spec.ts) · [Focused note field](docs/images/note-entry.png)

## Docker development reload

A separate copy of the source ran with [compose.dev.yml](compose.dev.yml). The probe set a marker on window, searched for Maya Chen and changed the directory heading in the mounted file. Vite replaced the heading in the same document. Both the marker and query survived. The [temporary heading](docs/images/reload.png) appears only in this test.

Changing the timestamp of api/main.py restarted Uvicorn inside the running container.

```text
INFO:     Started server process [15]
INFO:     Application startup complete.
WARNING:  WatchFiles detected changes in 'api/main.py'. Reloading...
INFO:     Finished server process [15]
INFO:     Started server process [155]
INFO:     Application startup complete.
```

## Release checks

The [two-platform release run](https://github.com/byronwall/harbor-patients/actions/runs/50220764416) built 1.0.1. The keyboard and motion checks above use the later source revision. Run `pnpm proof` to build the current checkout and test it against a disposable Compose volume.

A clean Docker configuration pulled the [1.0.1 release](https://github.com/byronwall/harbor-patients/releases/tag/v1.0.1) without stored credentials. Compose started both services with its downloaded file. The following results include the pull digest and the second seed run.

```text
Digest: sha256:841ea6723f47daeb161a5b640a0c2d77c5f8ff62f1570c0983675c04c6b5c608
Patients: 0 inserted, 120 skipped. Notes: 0 inserted, 180 skipped.
{"status":"ok"}
```

The fresh build of db3bd8f reached Alembic revision 02. After the temporary patients were deleted, both API prefixes returned identical profiles, histories and summaries across all 120 fixture IDs. All 180 note texts appeared in their patient summaries. The active and inactive totals matched the rows.

### Browser check output

```text
  ✓  1 tests/patients.spec.ts:2:1 › direct links, duplicate names, keyboard search and return (2.9s)
  ✓  2 tests/patients.spec.ts:25:1 › save a profile, recover a draft, reconcile the summary (2.9s)
  ✓  3 tests/patients.spec.ts:68:1 › virtual rows, pagination and narrow layouts (9.8s)
  3 passed (16.4s)
```

## Regression checks after the framework update

Chrome ran the same timing probes against the 1.0.2 release, the initial Mantine build and the fixes in `90297be`. The tests used disposable records.

| Check | Initial framework build | After the fix |
|---|---|---|
| Hold an old profile response until an allergy edit saves | The chart reverted while the summary kept the edit. | Both retained the edit. |
| Press Escape while deleting a note and try to delete another | Two requests ran and the second failure disappeared. | The pending confirmation stayed open. Only one request ran. A separate 503 test showed an error and allowed retry. |
| Request the prefixed documentation and schema | Both returned 404. | [Both paths returned 200](tests/test_negotiation.py), matching their canonical URLs. |

The [recovery tests](tests/recovery.spec.ts) also cover an offline delete and pressing Escape immediately after submitting a retry. Both failures kept the dialog open with an error and an enabled retry button.

The [API documentation test](tests/docs.spec.ts) follows each Swagger and ReDoc page to its schema and requests the patient list. Vite initially returned HTML for the schema, then a 404 for the patient list. All four paths now return patient data. To repeat the check with the development stack running, use `BASE_URL=http://localhost:5173 pnpm exec playwright test tests/docs.spec.ts`.

Two earlier limitations also reproduced on 1.0.2. A failed profile refresh on reconnect can discard an open note draft. A note near midnight can show a different day in the local timeline and the UTC summary.
