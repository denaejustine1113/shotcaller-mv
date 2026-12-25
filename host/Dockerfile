# ShotCaller MV prep server. Build from the repo root: docker compose build
# the full image has the C compiler one library (diffq) needs; it stays out of the final image
FROM python:3.11-bookworm AS libs
RUN python -m venv /venv
ENV PATH=/venv/bin:$PATH
# the CPU build of PyTorch: the server has no GPU, and the default build adds several GB of CUDA
ARG TORCH_INDEX=https://download.pytorch.org/whl/cpu
RUN pip install --no-cache-dir --index-url "$TORCH_INDEX" torch==2.16.0 torchvision==0.29.2 torchaudio==2.11.1
COPY host/requirements.lock /tmp/requirements.lock
RUN pip install --no-cache-dir -r /tmp/requirements.lock

FROM python:3.11-slim-bookworm
RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg libsamplerate0 \
 && rm -rf /var/lib/apt/lists/*
COPY --from=libs /venv /venv
ENV PATH=/venv/bin:$PATH

COPY tools/prep/prep.py host/app.py /app/
# samplerate is only loaded by the reverb model, so check it by name
RUN python /app/app.py check && python -c "import samplerate"

RUN useradd --uid 10001 --create-home app \
 && mkdir -p /data /models && chown app:app /data /models
USER app
WORKDIR /tmp
# ORT_DISABLE_TELEMETRY: onnxruntime reports usage to Microsoft by default
ENV ORT_DISABLE_TELEMETRY=1 PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 HOME=/tmp TMPDIR=/data/tmp \
    SHOTCALLER_MODELS=/models/separator XDG_CACHE_HOME=/models/cache TORCH_HOME=/models/torch \
    NUMBA_CACHE_DIR=/tmp/numba MPLCONFIGDIR=/tmp/matplotlib
EXPOSE 8080
CMD ["python", "/app/app.py", "serve"]
