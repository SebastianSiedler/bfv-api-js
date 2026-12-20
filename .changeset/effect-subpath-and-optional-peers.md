---

## "bfv-api": major

Add tree-shakeable `bfv-api/effect` subpath export for Effect v4 using `effect/http` (`fetch`) and `effect/Schema` (zero Axios, Zodios, or Zod runtime dependencies).

### Breaking Changes

- Moved `@zodios/core` and `zod` from `dependencies` to optional `peerDependencies` (alongside optional `effect: "^4.0.0"`), so consumers using `bfv-api/effect` only install `effect`.
- Legacy default `bfv-api` consumers should ensure `@zodios/core` and `zod` are installed explicitly: `pnpm add bfv-api @zodios/core zod`.
