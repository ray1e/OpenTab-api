# OpenTab

OpenTab is an Express API.

## Project structure

- [`server/`](./server/) contains the Express API, its tests, and API-specific documentation.

## Requirements

- Node.js 24
- npm
- MongoDB for running the API locally

## Install dependencies

```bash
npm ci --prefix server
```

## Run locally

Run the API:

```bash
npm --prefix server run dev
```

See [`server/README.md`](./server/README.md) for API details and configuration.

## Continuous integration

The root `package.json` provides the commands used by GitHub Actions:

```bash
npm test
npm run lint:fix
npm run prettier:fix
```
