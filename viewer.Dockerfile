FROM jdxcode/mise:2026.12.11-debian@sha256:9ff8707494aa2a3d718488d7a61f6329a2d21d6aad9681d5a16b43ed719e190e AS build
WORKDIR /app
SHELL ["/bin/bash", "-euo", "pipefail", "-c"]
ENV NODE_ENV="production"

COPY ./.config .config
ENV MISE_ENV=""
RUN mise trust && mise install && eval "$(mise activate bash)"

COPY viewer/package.json package.json pnpm-lock.yaml pnpm-workspace.yaml ./
WORKDIR /app/viewer
RUN pnpm ci -P

COPY viewer/ .
COPY shared/ ../shared
COPY tsconfig.json ..
RUN pnpm run gen-licenses && pnpm run build


FROM node:26.15.1-slim@sha256:a74d637856659a6f5bb7e8e815a0c9c0be1901711ae0d0279c1e8a53e8d0c27e
WORKDIR /app
SHELL ["/bin/bash", "-euo", "pipefail", "-c"]
ENV NODE_ENV="production"

# renovate: datasource=deb depName=fontconfig-config
ENV FONTCONFIG_COFNIG_VERSION="2.15.0-2.3"
RUN apt-get update && apt-get install -y --no-install-recommends \
    fontconfig-config="${FONTCONFIG_COFNIG_VERSION}" \
    && rm -r /var/lib/apt/lists/* && apt-get clean

COPY --from=build /app/viewer/.output/ ./

RUN useradd -u 1001 runner
USER 1001

EXPOSE 3000
CMD ["node", "./server/index.mjs"]
