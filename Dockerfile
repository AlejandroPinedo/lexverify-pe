FROM python:3.12-slim

ENV DEBIAN_FRONTEND=noninteractive \
    ELAN_HOME=/root/.elan \
    PATH="/root/.elan/bin:${PATH}" \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y --no-install-recommends \
    bash \
    build-essential \
    ca-certificates \
    curl \
    git \
    && rm -rf /var/lib/apt/lists/*

# Install elan without a default toolchain, then install the exact pinned version.
RUN curl -fsSL https://elan.lean-lang.org/elan-init.sh -o /tmp/elan-init.sh \
    && sh /tmp/elan-init.sh -y --no-modify-path --default-toolchain none \
    && rm -f /tmp/elan-init.sh \
    && elan --version

WORKDIR /app

COPY lean/lean-toolchain /app/lean/lean-toolchain
RUN elan toolchain install "$(cat /app/lean/lean-toolchain)" \
    && elan default "$(cat /app/lean/lean-toolchain)"

COPY pipeline/pyproject.toml /app/pipeline/pyproject.toml
COPY pipeline/schemas/__init__.py /app/pipeline/schemas/__init__.py
COPY pipeline/ingest/__init__.py /app/pipeline/ingest/__init__.py
COPY pipeline/verifier/__init__.py /app/pipeline/verifier/__init__.py
RUN pip install --no-cache-dir -e "/app/pipeline[dev]"

COPY . /app

RUN cd /app/lean && lake build

CMD ["bash", "-c", "cd /app/lean && lake build && cd /app/pipeline && pytest -v"]
