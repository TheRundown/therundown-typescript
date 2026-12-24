# Contributing

Thanks for helping improve the TheRundown TypeScript SDK.

## Where to report what

- A bug in this SDK, or a missing or wrong type: [open an issue](https://github.com/TheRundown/therundown-typescript/issues) with the SDK version, your Node.js version and a short script that shows the problem.
- A question about the API, your plan or your account: support@therundown.io.
- A security problem: email support@therundown.io. Please do not open a public issue for it.

Never put an API key in an issue, a pull request, a test or a log. If a key was exposed, rotate it in your [dashboard](https://therundown.io/api).

## Setup

You need Node.js 18 or later. Python 3.9 or later with PyYAML is needed if you regenerate code.

```sh
git clone https://github.com/TheRundown/therundown-typescript.git
cd therundown-typescript
npm ci
```

## Everyday commands

```sh
npm test               # build, then run the unit tests (no network)
npm run typecheck      # strict type check of the sources and the type tests
npm run format         # format with Prettier
npm run lint:package   # check the published package layout and its types
```

The unit tests use fixtures and local servers. They never call the API and need no key.

### Integration tests

The integration tests call the live API and need a key:

```sh
THERUNDOWN_API_KEY=... npm run test:integration
THERUNDOWN_API_KEY=... node scripts/run-readme-examples.mjs   # type-checks and runs every README example
```

They read data and use a small number of data points. The stream tests need a plan with WebSocket access.

## Project layout

| Path                                                                         | What it holds                                                                                           |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `src/core/`                                                                  | The HTTP transport, retries, errors, query encoding and pagination. Written by hand.                    |
| `src/stream/`                                                                | The WebSocket streams. Written by hand, apart from `payloads.ts`.                                       |
| `src/models.ts`, `src/params.ts`, `src/resources/`, `src/stream/payloads.ts` | Generated from the OpenAPI description. Do not edit by hand.                                            |
| `codegen/`                                                                   | The generator: the pinned OpenAPI description (`codegen/spec/openapi.yaml`), naming rules and emitters. |
| `test/`                                                                      | Unit tests. `test/fixtures/` and `test/operations.json` are generated.                                  |

## Changing generated code

Models, parameters and resource methods come from `codegen/spec/openapi.yaml`. To change them, change the generator or its inputs in `codegen/`, then run:

```sh
npm run generate
npm test
```

When the API returns a field the OpenAPI description lacks, add it to `codegen/patches.yaml` with a note on how it was confirmed. The generator fails when a patch is no longer needed, so patches do not go stale.

## Pull requests

- Keep each pull request to one change, with tests that fail without it.
- Run `npm test`, `npm run typecheck` and `npm run format` before you push.
- Add a line to `CHANGELOG.md` under an `Unreleased` heading for anything a user would notice.
- Response fields stay optional and unknown fields stay allowed, so an API addition never breaks an existing integration.

## Releases

Maintainers release by updating the version in `package.json`, `package-lock.json`, `src/version.ts`, `CHANGELOG.md` and the install command in the README, tagging `vX.Y.Z` and publishing a GitHub release. The `Publish` workflow builds, tests and publishes the package to npm with provenance.
