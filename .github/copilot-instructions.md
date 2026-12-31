# Copilot instructions for Advayy Command (`advayy-admin`)

## Project scope and workspace rules

- `advayy-admin` is the Vite + React + TypeScript Admin Control & Analytics web app for the Advayy platform.
- Connects to the shared backend (`https://advayy-backend.onrender.com` by default, configurable via `VITE_API_BASE_URL`).

## Coding standards

- Read [CODING_STANDARDS.md](./CODING_STANDARDS.md) alongside this file before implementing any feature, enhancement, or bug fix.
- Always follow a **reuse-first** mindset: check `src/components/common/`, `src/components/charts/`, `src/hooks/`, and `src/utils/` before creating new UI widgets.

## Feature, enhancement, error, and build-fail lifecycle

- Create feature context docs under `features/feature-<name>/<name>.md` before writing code.
- Record enhancements under `enhancement/`.
- Record major fixes under `errors/YYYY-MM-DD-errors-<name>/<name>.md`.
- Record build failures under `build-fails/YYYY-MM-DD-build-<name>/build-<name>.md`.
- Never commit secrets, tokens, or `.env` credentials.

## Commit format convention

- Do not add a Copilot co-author trailer to commit messages.
- Format feature commits as `[F-<count> : <feature-name>] : <summary>`.
- Format enhancement commits as `[EN-<count> : <enhancement-name>] : <summary>`.
- Format error commits as `[E-<count> : <error-name>] : <summary>`.
- Format build-fail commits as `[BF-<count> : <issue-name>] : <summary>`.
- Continue the sequential count across prefixes in this repository.

## Validation before commit

- Run `npx tsc --noEmit`
- Run `npm run lint`
- Run `npm run build`
- Run `npm test`
