import logging
from pathlib import Path
from time import monotonic
from uuid import uuid4

from fastapi import APIRouter, FastAPI, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from api import notes, patients

app = FastAPI(title="Harbor Patients")
# FastAPI registers its schema and documentation routes during initialization.
for route in list(app.routes):
    app.add_route("/api" + route.path, route.endpoint, include_in_schema=False)

api = APIRouter()
log = logging.getLogger("uvicorn.error")
web = Path("web/dist")


@app.middleware("http")
async def requests(request: Request, call_next):
    start = monotonic()
    key = uuid4().hex[:12]
    path = request.url.path
    if (
        not path.startswith("/api/")
        and web.exists()
        and request.method == "GET"
        and "text/html" in request.headers.get("accept", "")
        and not path.startswith(("/assets/", "/docs", "/openapi", "/health", "/redoc"))
        and (path.count("/") <= 2 or not path.startswith("/patients/"))
    ):
        return FileResponse(web / "index.html", headers={"Vary": "Accept"})
    code = 500
    try:
        response = await call_next(request)
        code = response.status_code
        response.headers["X-Request-ID"] = key
        response.headers["Vary"] = "Accept"
        return response
    finally:
        route = getattr(request.scope.get("route"), "path", "unknown")
        log.info(
            "%s %s %s %s %.1fms",
            key,
            request.method,
            route,
            code,
            (monotonic() - start) * 1000,
        )


@api.get("/health")
def health():
    return {"status": "ok"}


api.include_router(patients.router)
api.include_router(notes.router)
app.include_router(api)
app.include_router(api, prefix="/api", include_in_schema=False)
if web.exists():
    app.mount("/assets", StaticFiles(directory=web / "assets"))
