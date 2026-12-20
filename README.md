# bfv-api-js

Unofficial TypeScript and JavaScript client for the Bavarian Football Association (BFV) Widget API. This project is not affiliated with the [BFV](https://www.bfv.de/).

[![npm version](https://img.shields.io/npm/v/bfv-api.svg)](https://www.npmjs.com/package/bfv-api)
[![license](https://img.shields.io/npm/l/bfv-api.svg)](https://github.com/SebastianSiedler/bfv-api-js/blob/main/LICENSE)

Single npm package (`bfv-api`) with tree-shakeable subpath exports and **optional peer dependencies**, so you only install what you use:

| Entry point      | Runtime                                                            | Peer dependencies to install |
| ---------------- | ------------------------------------------------------------------ | ---------------------------- |
| `bfv-api/effect` | Effect v4 (`effect/http` + `effect/Schema`, zero Axios/Zodios/Zod) | `effect`                     |
| `bfv-api`        | Zodios + Axios + Zod v3                                            | `@zodios/core` `zod`         |

---

## Usage: `bfv-api/effect` (Effect v4)

### Installation

```bash
pnpm add bfv-api effect
```

### Example

```ts
import * as Effect from "effect/Effect";
import { BfvApi, layerFetch } from "bfv-api/effect";

const teamPermanentId = "016PD5QT70000000VV0AG811VTE5EA5R";

const program = Effect.gen(function* () {
  const api = yield* BfvApi;
  return yield* api.listMatches(teamPermanentId);
}).pipe(Effect.provide(layerFetch()));

const { data } = await Effect.runPromise(program);
console.log(data.team.name, data.matches.length);
```

All 6 endpoints (`listMatches`, `getTeamInformation`, `getClubInformation`, `getClubInformationById`, `getCompetitionTable`, `getCompetitionInformation`) return typed Effects failing with tagged `BfvApiError`. Provide a custom `HttpClient` layer via `layer(baseUrl?)` for testing, retries, or tracing.

---

## Usage: `bfv-api` (Zodios + Zod v3)

### Installation

```bash
# pnpm
pnpm add bfv-api @zodios/core zod

# npm
npm install bfv-api @zodios/core zod

# yarn
yarn add bfv-api @zodios/core zod
```

### 1. List Matches for a Team

The `teamPermanentId` can be found in the URL on the official BFV team page:
`https://www.bfv.de/mannschaften/<my-team-name>/<team-permanent-id>`

```ts
import { bfvApi, type Match } from "bfv-api";

const teamPermanentId = "016PD5QT70000000VV0AG811VTE5EA5R";

const { data } = await bfvApi.listMatches({
  params: { teamPermanentId },
});

console.log(data.team.name);
data.matches.forEach((match: Match) => {
  console.log(
    `${match.kickoffDate} ${match.kickoffTime}: ${match.homeTeamName} vs ${match.guestTeamName} (${match.result})`,
  );
});
```

### 2. Get League Table / Standings

The `compoundId` represents the competition and can be found in match/team responses or the BFV competition URL:

```ts
import { bfvApi, type TableEntry } from "bfv-api";

const compoundId = "03135AVG8S000008VS5489BTVU7GTVLE-G";

const { data } = await bfvApi.getCompetitionTable({
  params: { compoundId },
});

console.log(`Table for ${data.competitionName}:`);
data.table?.forEach((entry: TableEntry) => {
  console.log(
    `${entry.position}. ${entry.team?.name} - ${entry.points} pts (${entry.matchesWon}-${entry.matchesDrawn}-${entry.matchesLost})`,
  );
});
```

### 3. Get Competition Info

```ts
const { data } = await bfvApi.getCompetitionInformation({
  params: { compoundId: "03135AVG8S000008VS5489BTVU7GTVLE-G" },
});

console.log(data.competitionBreadcrumb);
// "Meisterschaften | Herren | Kreisliga | Kreis Schweinfurt"
```

### 4. Get Team & Club Information

```ts
// Team info
const teamInfo = await bfvApi.getTeamInformation({
  params: { teamPermanentId: "016PD5QT70000000VV0AG811VTE5EA5R" },
});

// Club info by team ID
const clubInfo = await bfvApi.getClubInformation({
  queries: { teamPermanentId: "016PD5QT70000000VV0AG811VTE5EA5R" },
});

// Club info by club ID
const clubById = await bfvApi.getClubInformationById({
  params: { clubId: "00ES8GNLE0000009VV0AG08LVUPGND5I" },
});
```

### 5. Custom Client Factory

If you need custom Axios/Zodios configuration or request interception:

```ts
import { createApiClient } from "bfv-api";

const customClient = createApiClient(
  "https://widget-prod.bfv.de/api/service/widget/v1",
  {
    axiosConfig: {
      timeout: 5000,
    },
  },
);
```

---

## Contributing

1. Update the OpenAPI schema in `bfv_schema.yaml` if endpoints change.
2. Run `pnpm run generate` to regenerate `src/client.ts`, and update `src/effect.ts` if needed.
3. Run `pnpm run lint && pnpm run build && pnpm exec vitest run test/effect.test.ts` (and `pnpm test` to verify against the live BFV API).
4. Run `pnpm changeset` to document the change (use a **major** bump when moving peer deps).
5. Open a Pull Request into `main`. Once merged, the version PR and automated npm release are handled by GitHub Actions.
