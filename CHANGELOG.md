# Changelog

## v4.0.1 (20261229)

- add upper bound to chart dimensions (4096)
- add upper bound to no. moving averages (5)
- fix name-to-uuid mapping
  - use lru-cache for name-to-uuid mapping
  - properly handle errors from name-to-uuid mapping
    - fix typo in errors in name-to-uuid mapping
- fix formatHours
- fix SQL
  - fix rollback creating unnecessary database
  - fix migration typo
  - fix all improper from-to timespan predicates
  - simplify downsampling of counts
- use text instead of json from webhook errors

## v4.0.0 (20261224)

Rewrite of Statustracker

- now split into two separate services: tracker (webhooks + count updates), viewer (web server and client)
- chart rendering no longer requires `puppeteer`, instead using Apache ECharts and SSR
- new UI with `@nuxt/ui`
  - % online statistics is now a chart instead of just text
  - fix hydration issues, hopefully
- config changes
  - JSON5 support
  - new config option `serverPauseGracePeriodMinutes`
  - optional periods for which a user is in a category
  - HTTP webhoooks, and Discord webhooks without `discord.js`
- recalculation script in tracker

### v4.0.0-beta.19 (20261222)

- standardise uuid

### v4.0.0-beta.18 (20261222)

- actually revert changes in beta 16
- one transaction per batch for player count recalculation
- upgrade dependencies

### v4.0.0-beta.17 (20261220)

- ~~revert the previous change~~
- just move the node file into the correct folder for now

### v4.0.0-beta.16 (20261220)

- set workdir of viewer Dockerfile to `/app/server` to fix missing node file

### v4.0.0-beta.15 (20261220)

- fix and finalise the script to recalculate player counts
- fix old categories showing up in percentOnline
- ensure one consistent `rolldown` and `tslib` version
- download nunito as npm package
- use nitro v3
- add aria label to progress bar

### v4.0.0-beta.14 (20261218)

- upgrade dependencies
  - upgrade node to 26.15.1

### v4.0.0-beta.13 (20261215)

- upgrade dependencies
- fix hydration errors for timezone difference between server and client
- first draft for player count recalculation

### v4.0.0-beta.12 (20261213)

- actually fix hydration errors
  - make user locale known to server
- proper wrapping of links in info card
- factor zod schema objects into shared file
- migrate stores to pinia

### v4.0.0-beta.11 (20261212)

- upgrade dependencies
- fix hydration errors
- range duration formatting for webhook messages
- decrease font size of % online chart

### v4.0.0-beta.10 (20261211)

- upgrade dependencies
- use a `ToggleGroup` for rolling averages card
- rework styling around presets in date card
- update links

### v4.0.0-beta.9 (20261204)

- upgrade dependencies
  - upgrade `cross-spawn`

### v4.0.0-beta.8 (20261130)

- fix additional white bar in % online chart
- fix off-centre loading progress bar

### v4.0.0-beta.7 (20261129)

- no longer bundle nunito fonts in tracker
- install `fontconfig-config` in docker image

### v4.0.0-beta.6 (20261128)

- bundle nunito fonts in tracker
- change nuxt compat version to 5

### v4.0.0-beta.5 (20261127)

- change `canvas` to `skia-canvas`
  - simplify `tracker` bundling

### v4.0.0-beta.4 (20261120)

- fix the previous release

### v4.0.0-beta.3 (20261120)

- fix migration for categories with null values

### v4.0.0-beta.2 (20261120)

- remove extra `cat_` in migration

### v4.0.0-beta.1 (20261120)

- allow UUIDs without hyphens

### v4.0.0-beta.0 (20261119)

Rewrite of Statustracker

- added most things from v3
- now split into two separate services: tracker (webhooks + count updates), viewer (web server and client)
- chart rendering no longer requires `puppeteer`
- new UI with `@nuxt/ui`
  - % online statistics is now a chart instead of just text
- config changes
  - JSON5 support
  - new config option `serverPauseGracePeriodMinutes`
  - optional periods for which a user is in a category (for future recalculation feature)
  - HTTP webhoooks, and Discord webhooks without `discord.js`

## v3.1.43 (20261218)

- upgrade dependencies
  - upgrade node to 26.15.1

## v3.1.42 (20261204)

- upgrade dependencies
  - bump `cross-spawn`

## v3.1.41 (20261203)

- upgrade dependencies

## v3.1.40 (20261119)

- upgrade dependencies

## v3.1.39 (20261112)

- upgrade dependencies

## v3.1.38 (20261107)

- upgrade dependencies

## v3.1.37 (20261022)

- upgrade dependencies
  - update docker images for eMudhra

## v3.1.36 (20261021)

- upgrade dependencies
  - update docker images for eMudhra

## v3.1.35 (20261010)

- upgrade dependencies

## v3.1.34 (20260912)

- upgrade dependencies

## v3.1.33 (20260813)

- upgrade dependencies
- upgrade nuxt to v4.5.2

## v3.1.32 (20260730)

- upgrade dependencies
- upgrade nuxt to v4.5.1

## v3.1.31 (20260722)

- upgrade dependencies
- upgrade nuxt to v4.5.0

## v3.1.30 (20260628)

- upgrade dependencies
- rework dockerfile

## v3.1.29 (20260615)

upgrade dependencies

## v3.1.28 (20260520)

upgrade dependencies

## v3.1.27 (20260519)

upgrade dependencies

## v3.1.26 (20260513)

migrate to mise and hk

## v3.1.25 (20260510)

upgrade dependencies

- upgrade pnpm v11

## v3.1.24 (20260414)

upgrade dependencies

## v3.1.23 (20260405)

upgrade dependencies

## v3.1.22 (20260331)

upload oci image instead of raw tar to GitHub releases

## v3.1.21 (20260331)

- upgrade dependencies
- rework ci

## v3.1.20 (20260321)

upgrade dependencies

## v3.1.19 (20260320)

upgrade dependencies

## v3.1.18 (20260318)

upgrade dependencies

## v3.1.17 (20260313)

upgrade dependencies

## v3.1.16 (20260305)

upgrade dependencies

## v3.1.15 (20260224)

upgrade dependencies

## v3.1.14 (20260224)

upgrade dependencies

## v3.1.13 (20260129)

upgrade dependencies

## v3.1.12 (20260123)

upgrade dependencies

## v3.1.11 (20260116)

upgrade dependencies

## v3.1.10 (20251127)

upgrade dependencies

## v3.1.9 (20251102)

upgrade dependencies

## v3.1.8 (20250926)

fix config.json path for docker

## v3.1.7 (20250926)

fix docker

## v3.1.6 (20250925)

upgrade dependencies

## v3.1.5 (20250827)

upgrade dependencies

## v3.1.4 (20250722)

upgrade dependencies

## v3.1.3 (20250716)

upgrade dependencies

## v3.1.2 (20250613)

- upgrade dependencies
- wrap two $fetch calls in useAsyncData
- fix nameToUUID not working due to 403 errors
- add status code and text to server fetches

## v3.1.1 (20250606)

- decrease size of `statistics` section to fit content
- increased margin of page

## v3.1.0 (20250606)

- upgrade dependencies
- webhooks also post statistics in addition to chart

## v3.0.3 (20250530)

- round to nearest minute for past `<x>` buttons

## v3.0.2 (20250527)

- from/to timestamps are now given as ints instead of floats

## v3.0.1 (20250526)

- webhooks message `from`, `to` templates now given as seconds and not ms
- `timezone` field in puppeteer

## v3.0.0 (20250525)

initial release
