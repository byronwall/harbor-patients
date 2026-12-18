# Harbor evidence log

[Requirements and screenshots](README.md#proof-of-implementation) · [API tests](tests/test_api.py) · [Browser tests](tests/patients.spec.ts)

Captured from a fresh PostgreSQL volume and a local Docker build of `67264a3`. All records are fictional. Each exchange includes the request ID from FastAPI. Bodies are complete. Only selected headers are shown.

## HTTP exchanges

### Health

```http
GET /health HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 1b6561251e64

{"status":"ok"}
```

### Directory

```http
GET /patients?size=1 HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: f6bfb176848c

{"items":[{"name":"Maya Chen","dob":"1984-04-10","contact":"maya.chen1@example.org","address":"111 Elm Street, Fairview, IN","status":"Active","blood":"O+","conditions":"Asthma","allergies":"Penicillin","visit":"2026-12-12","id":1,"age":42}],"total":120,"page":1,"size":1}
```

### Active

```http
GET /patients?size=1&status=Active HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 66a7a387cccd

{"items":[{"name":"Maya Chen","dob":"1984-04-10","contact":"maya.chen1@example.org","address":"111 Elm Street, Fairview, IN","status":"Active","blood":"O+","conditions":"Asthma","allergies":"Penicillin","visit":"2026-12-12","id":1,"age":42}],"total":96,"page":1,"size":1}
```

### Inactive

```http
GET /patients?size=1&status=Inactive HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 60498a6544e8

{"items":[{"name":"Noah Williams","dob":"1989-10-16","contact":"noah.williams4@example.org","address":"114 Cedar Street, Fairview, IN","status":"Inactive","blood":"O-","conditions":"Type 2 diabetes","allergies":"Latex","visit":"2026-12-06","id":4,"age":37}],"total":24,"page":1,"size":1}
```

### Combined filters

```http
GET /patients?q=Maya%20Chen&condition=Eczema&min_age=50&sort=name&order=asc HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: fb153d949a89

{"items":[{"name":"Maya Chen","dob":"1956-07-07","contact":"maya.chen103@example.org","address":"213 Birch Street, Fairview, IN","status":"Active","blood":"B-","conditions":"Eczema","allergies":"Sulfa","visit":"2026-05-22","id":103,"age":70}],"total":1,"page":1,"size":20}
```

### Visit asc

```http
GET /patients?size=3&sort=visit&order=asc HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 769e932a7b6e

{"items":[{"name":"Samira Ahmed","dob":"1957-06-08","contact":"samira.ahmed120@example.org","address":"230 Cedar Street, Fairview, IN","status":"Active","blood":"AB-","conditions":"Hypothyroidism","allergies":"","visit":"2026-04-18","id":120,"age":69},{"name":"Marcus Jackson","dob":"1999-11-03","contact":"marcus.jackson119@example.org","address":"229 Birch Street, Fairview, IN","status":"Inactive","blood":"B-","conditions":"Eczema","allergies":"Latex","visit":"2026-04-20","id":119,"age":27},{"name":"Jonah Clark","dob":"1986-04-26","contact":"jonah.clark118@example.org","address":"228 Maple Street, Fairview, IN","status":"Active","blood":"A-","conditions":"None reported","allergies":"Sulfa","visit":"2026-04-22","id":118,"age":40}],"total":120,"page":1,"size":3}
```

### Visit desc

```http
GET /patients?size=3&sort=visit&order=desc HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: d716fadc96d0

{"items":[{"name":"Maya Chen","dob":"1984-04-10","contact":"maya.chen1@example.org","address":"111 Elm Street, Fairview, IN","status":"Active","blood":"O+","conditions":"Asthma","allergies":"Penicillin","visit":"2026-12-12","id":1,"age":42},{"name":"James Wilson","dob":"1963-08-06","contact":"james.wilson2@example.org","address":"112 Maple Street, Fairview, IN","status":"Active","blood":"A+","conditions":"Hypertension","allergies":"None reported","visit":"2026-12-10","id":2,"age":63},{"name":"Olivia Martinez","dob":"1976-03-11","contact":"olivia.martinez3@example.org","address":"113 Birch Street, Fairview, IN","status":"Active","blood":"B+","conditions":"Migraine","allergies":"Sulfa","visit":"2026-12-08","id":3,"age":50}],"total":120,"page":1,"size":3}
```

### Invalid profile

```http
POST /patients HTTP/1.1
Accept: application/json
Content-Type: application/json

{"name": " ", "dob": "1990-05-12", "contact": "invalid"}

HTTP/1.1 422 Unprocessable Content
X-Request-ID: 943453109ae5

{"detail":[{"type":"string_too_short","loc":["body","name"],"msg":"String should have at least 1 character","input":" ","ctx":{"min_length":1}},{"type":"string_pattern_mismatch","loc":["body","contact"],"msg":"String should match pattern '^$|^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$'","input":"invalid","ctx":{"pattern":"^$|^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"}}]}
```

### Create patient

```http
POST /patients HTTP/1.1
Accept: application/json
Content-Type: application/json

{"name": "Taylor Park", "dob": "1990-05-12", "contact": "taylor@example.org", "address": "42 Sample Way", "allergies": "Latex", "conditions": "Asthma", "blood": "B+", "visit": "2026-03-15", "status": "Active"}

HTTP/1.1 201 Created
X-Request-ID: ea13b32620b7

{"name":"Taylor Park","dob":"1990-05-12","contact":"taylor@example.org","address":"42 Sample Way","status":"Active","blood":"B+","conditions":"Asthma","allergies":"Latex","visit":"2026-03-15","id":121,"age":36}
```

### Read patient

```http
GET /patients/121 HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 071ab10dc1d3

{"name":"Taylor Park","dob":"1990-05-12","contact":"taylor@example.org","address":"42 Sample Way","status":"Active","blood":"B+","conditions":"Asthma","allergies":"Latex","visit":"2026-03-15","id":121,"age":36}
```

### Update patient

```http
PUT /patients/121 HTTP/1.1
Accept: application/json
Content-Type: application/json

{"name": "Taylor Park", "dob": "1990-05-12", "contact": "taylor@example.org", "address": "42 Sample Way", "allergies": "Pollen", "conditions": "Asthma", "blood": "B+", "visit": "2026-03-15", "status": "Inactive"}

HTTP/1.1 200 OK
X-Request-ID: 6ad79b9dbde4

{"name":"Taylor Park","dob":"1990-05-12","contact":"taylor@example.org","address":"42 Sample Way","status":"Inactive","blood":"B+","conditions":"Asthma","allergies":"Pollen","visit":"2026-03-15","id":121,"age":36}
```

### Empty history

```http
GET /patients/121/notes HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: fa4e05ef1f39

[]
```

### Note on March 20

```http
POST /patients/121/notes HTTP/1.1
Accept: application/json
Content-Type: application/json

{"text": "Call returned", "timestamp": "2026-03-20T12:00:00Z"}

HTTP/1.1 201 Created
X-Request-ID: e6413a2a0447

{"timestamp":"2026-03-20T12:00:00Z","text":"Call returned","id":181,"patient_id":121}
```

### Note on March 14

```http
POST /patients/121/notes HTTP/1.1
Accept: application/json
Content-Type: application/json

{"text": "Review requested", "timestamp": "2026-03-14T12:00:00Z"}

HTTP/1.1 201 Created
X-Request-ID: 0997233eb761

{"timestamp":"2026-03-14T12:00:00Z","text":"Review requested","id":182,"patient_id":121}
```

### All notes

```http
GET /patients/121/notes HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 11d792b25147

[{"timestamp":"2026-03-20T12:00:00Z","text":"Call returned","id":181,"patient_id":121},{"timestamp":"2026-03-14T12:00:00Z","text":"Review requested","id":182,"patient_id":121}]
```

### Summary before deletion

```http
GET /patients/121/summary HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 213b976c5cb2

{"summary":"Taylor Park, age 36. Blood type: B+. Conditions: Asthma. Allergies: Pollen. On Mar 14, 2026, staff recorded “Review requested” On Mar 20, 2026, staff recorded “Call returned”"}
```

### Wrong patient

```http
DELETE /patients/1/notes/182 HTTP/1.1
Accept: application/json

HTTP/1.1 404 Not Found
X-Request-ID: c2a539f4aedb

{"detail":"Note not found"}
```

### Delete note

```http
DELETE /patients/121/notes/182 HTTP/1.1
Accept: application/json

HTTP/1.1 204 No Content
X-Request-ID: 880154dfc02b
```

### Remaining history

```http
GET /patients/121/notes HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 24761fdc4735

[{"timestamp":"2026-03-20T12:00:00Z","text":"Call returned","id":181,"patient_id":121}]
```

### Summary after deletion

```http
GET /patients/121/summary HTTP/1.1
Accept: application/json

HTTP/1.1 200 OK
X-Request-ID: 8254a12262b6

{"summary":"Taylor Park, age 36. Blood type: B+. Conditions: Asthma. Allergies: Pollen. On Mar 20, 2026, staff recorded “Call returned”"}
```

### Delete patient

```http
DELETE /patients/121 HTTP/1.1
Accept: application/json

HTTP/1.1 204 No Content
X-Request-ID: dfc65eea1e7d
```

### Deleted record

```http
GET /patients/121 HTTP/1.1
Accept: application/json

HTTP/1.1 404 Not Found
X-Request-ID: db61c97bd139

{"detail":"Patient not found"}
```

### Deleted history

```http
GET /patients/121/notes HTTP/1.1
Accept: application/json

HTTP/1.1 404 Not Found
X-Request-ID: b58d3a8620fb

{"detail":"Patient not found"}
```

## Middleware log

Match the first column after INFO to each HTTP response above. The middleware logs the route template, status and elapsed time. It leaves patient names, query values and note bodies out of these lines.

```text
INFO:     f6bfb176848c GET /patients 200 195.3ms
INFO:     66a7a387cccd GET /patients 200 10.0ms
INFO:     60498a6544e8 GET /patients 200 3.3ms
INFO:     fb153d949a89 GET /patients 200 20.8ms
INFO:     769e932a7b6e GET /patients 200 6.5ms
INFO:     d716fadc96d0 GET /patients 200 4.1ms
INFO:     943453109ae5 POST /patients 422 3.1ms
INFO:     ea13b32620b7 POST /patients 201 15.8ms
INFO:     071ab10dc1d3 GET /patients/{id} 200 14.1ms
INFO:     6ad79b9dbde4 PUT /patients/{id} 200 81.1ms
INFO:     fa4e05ef1f39 GET /patients/{id}/notes 200 43.8ms
INFO:     e6413a2a0447 POST /patients/{id}/notes 201 13.3ms
INFO:     0997233eb761 POST /patients/{id}/notes 201 3.5ms
INFO:     11d792b25147 GET /patients/{id}/notes 200 6.5ms
INFO:     213b976c5cb2 GET /patients/{id}/summary 200 16.3ms
INFO:     c2a539f4aedb DELETE /patients/{id}/notes/{note_id} 404 27.1ms
INFO:     880154dfc02b DELETE /patients/{id}/notes/{note_id} 204 10.2ms
INFO:     24761fdc4735 GET /patients/{id}/notes 200 9.1ms
INFO:     8254a12262b6 GET /patients/{id}/summary 200 9.3ms
INFO:     dfc65eea1e7d DELETE /patients/{id} 204 12.0ms
INFO:     db61c97bd139 GET /patients/{id} 404 3.7ms
INFO:     b58d3a8620fb GET /patients/{id}/notes 404 3.2ms
```

## Browser measurements

Chrome opened the directory at 1360 × 900. The network entries below show all JavaScript assets before and after navigating to the new record. The record chunk first appears on navigation. The last five lines count mounted patient links on a 100-row page. The scroll fraction is relative to the available scroll distance.

```text
Directory [ 'index-XZbDsqUe.js' ]
Record [ 'index-XZbDsqUe.js', 'RecordView-BGerW-D5.js' ]
scroll 0 14
scroll 0.25 21
scroll 0.5 21
scroll 0.75 21
scroll 1 14
```

[Midpoint screenshot](docs/images/virtual.png) · [Next page](docs/images/page-two.png) · [Windowing and row code](web/src/PatientList.tsx)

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

The fresh build of 67264a3 reached Alembic revision 02. After the temporary patients were deleted, both API prefixes returned identical profiles, histories and summaries across all 120 fixture IDs. All 180 note texts appeared in their patient summaries. The active and inactive totals matched the rows.

### Browser check output

```text
  ✓  1 tests/patients.spec.ts:2:1 › direct links, duplicate names, keyboard search and return (2.9s)
  ✓  2 tests/patients.spec.ts:25:1 › save a profile, recover a draft, reconcile the summary (2.5s)
  ✓  3 tests/patients.spec.ts:68:1 › virtual rows, pagination and narrow layouts (7.3s)
  3 passed (14.2s)
```
