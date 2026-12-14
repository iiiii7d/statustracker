FROM jdxcode/mise:2026.12.6-debian@sha256:77e96cc1a2cb0c200de89e4a1377d7818c492f87a35dad9f3f37a2e71defa251 AS build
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


FROM node:26.15.0-slim@sha256:d1bc497dd8ceb2b022365a924f667bca16d1cfe64079911ede70f426a8346818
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
