FROM jdxcode/mise:2026.11.14-debian@sha256:a7df8beaeca2fc6d2e829278e5eef253330db5cde50bb196462616573107b120 AS build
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


FROM node:26.13.1-slim@sha256:abe7e5a82b61a8ef67b315b85497c9e65173387ccf2f4a029248184b8e020be5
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
