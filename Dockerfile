# ---- stage 1: build the React app ----
FROM node:22-alpine AS frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --legacy-peer-deps
COPY frontend/ ./
RUN npm run build

# ---- stage 2: FastAPI serves the API and the built app on one port ----
FROM python:3.12-slim
WORKDIR /app
ENV PYTHONUNBUFFERED=1 \
    ENV=production \
    DEMO_MODE=1 \
    SAPP_DATA_DIR=/data \
    FRONTEND_URL=http://localhost:8080
COPY backend/requirements.txt backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt
COPY backend/ backend/
COPY --from=frontend /app/frontend/dist frontend/dist
RUN useradd --create-home app && mkdir -p /data && chown app /data
USER app
EXPOSE 8080
# Hosts like Render inject PORT; default to 8080 (Fly.io, local docker run)
CMD ["sh", "-c", "exec python -m uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8080} --proxy-headers --forwarded-allow-ips '*'"]
