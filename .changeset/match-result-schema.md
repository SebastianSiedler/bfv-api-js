---
"bfv-api": minor
---

Add Effect `Schema` support for BFV match result statuses in `bfv-api/effect`:

- Export `ParsedMatchResultSchema`, `ParsedMatchResult`, `MatchResultFromStringSchema`, `CANCELLED_MATCH_RESULTS`, and `parseMatchResult(raw)` handling `score`, `pending` (`""`, `"-:-"`), `not_played` (`"n.an."`), `cancelled` (`"Abse."`, `"Abg."`, `"Ausf."`, `"Verl."`, `"Abbr."`), and `unknown` (safe catch-all).
- Document known `Match.result` status strings in `bfv_schema.yaml` while keeping raw `Match.result` as `string` for backwards compatibility.
