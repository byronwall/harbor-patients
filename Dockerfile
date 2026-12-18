FROM node:24-slim AS client
WORKDIR /app
RUN npm_config_update_notifier=false corepack enable && corepack prepare pnpm@11.9.0 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY tsconfig.json ./
COPY web web

FROM client AS bundle
RUN pnpm build

FROM python:3.13-slim AS server
WORKDIR /app
COPY --from=ghcr.io/astral-sh/uv:0.9.26 /uv /usr/local/bin/uv
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev
ENV PATH="/app/.venv/bin:$PATH" PYTHONDONTWRITEBYTECODE=1
COPY api api
COPY alembic.ini .
RUN printf '#!/bin/sh\nexec python -m api.seed "$@"\n' > /usr/local/bin/seed && chmod +x /usr/local/bin/seed
USER 10001
EXPOSE 8000
CMD ["uvicorn","api.main:app","--host","0.0.0.0","--no-access-log"]

FROM server AS release
COPY --from=bundle /app/web/dist web/dist
