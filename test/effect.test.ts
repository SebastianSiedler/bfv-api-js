import * as Effect from "effect/Effect";
import * as HttpClient from "effect/http/HttpClient";
import * as HttpClientResponse from "effect/http/HttpClientResponse";
import * as Layer from "effect/Layer";
import * as Schema from "effect/Schema";
import { describe, expect, it } from "vitest";
import {
  BfvApi,
  BfvApiError,
  layer,
  MatchResultFromStringSchema,
  parseMatchResult,
} from "../src/effect";

const teamPermanentId = "016PD5QT70000000VV0AG811VTE5EA5R";
const clubId = "00ES8GNLE0000009VV0AG08LVUPGND5I";
const compoundId = "03135AVG8S000008VS5489BTVU7GTVLE-G";

const mockHttpLayer = (
  handler: (url: URL) => { status?: number; body: unknown },
) =>
  Layer.succeed(
    HttpClient.HttpClient,
    HttpClient.make((request, url) => {
      const { status = 200, body } = handler(url);
      return Effect.succeed(
        HttpClientResponse.fromWeb(
          request,
          new Response(JSON.stringify(body), {
            status,
            headers: { "content-type": "application/json" },
          }),
        ),
      );
    }),
  );

describe("bfv-api/effect", () => {
  it("lists matches and preserves passthrough fields like actualMatchId", async () => {
    const http = mockHttpLayer((url) => {
      expect(url.pathname).toBe(
        `/api/service/widget/v1/team/${teamPermanentId}/matches`,
      );
      return {
        body: {
          state: 0,
          message: null,
          data: {
            actualMatchId: "match-1",
            team: {
              permanentId: teamPermanentId,
              name: "TSC Zeuzleben",
              typeName: "Herren",
              seasonId: "2627",
              clubId,
              clubName: "TSC Zeuzleben",
              compoundId,
              competitionName: "KL-Gr1 SW",
              competitionBreadcrumb: "Meisterschaften | Herren",
            },
            matches: [
              {
                matchId: "match-1",
                compoundId,
                competitionName: "KL-Gr1 SW",
                competitionType: "Meisterschaft",
                teamType: "Herren",
                kickoffDate: "01.07.2026",
                kickoffTime: "16:00",
                homeTeamName: "TSC Zeuzleben",
                homeTeamPermanentId: teamPermanentId,
                homeClubId: clubId,
                homeLogoPrivate: false,
                guestTeamName: "TSV Schonungen",
                guestTeamPermanentId: "016PD5RR64000000VV0AG811VTE5EA5R",
                guestClubId: "00ES8GNL40000004VV0AG08LVUPGND5I",
                guestLogoPrivate: false,
                result: "2:1",
                tickerMatchId: null,
                prePublished: false,
              },
            ],
          },
        },
      };
    });

    const program = Effect.gen(function* () {
      const api = yield* BfvApi;
      return yield* api.listMatches(teamPermanentId);
    }).pipe(Effect.provide(layer().pipe(Layer.provide(http))));

    const res = await Effect.runPromise(program);
    expect(res.data.actualMatchId).toBe("match-1");
    expect(res.data.matches).toHaveLength(1);
    expect(res.data.matches[0]?.result).toBe("2:1");
  });

  it("validates teamPermanentId length before making a request", async () => {
    let called = false;
    const http = mockHttpLayer(() => {
      called = true;
      return { body: {} };
    });

    const program = Effect.gen(function* () {
      const api = yield* BfvApi;
      return yield* Effect.flip(api.getClubInformation("wrongLength"));
    }).pipe(Effect.provide(layer().pipe(Layer.provide(http))));

    const err = await Effect.runPromise(program);
    expect(called).toBe(false);
    expect(err).toBeInstanceOf(BfvApiError);
    expect(err.operation).toBe("getClubInformation");
  });

  it("maps HTTP status errors to BfvApiError", async () => {
    const http = mockHttpLayer(() => ({
      status: 500,
      body: { error: "upstream failure" },
    }));

    const program = Effect.gen(function* () {
      const api = yield* BfvApi;
      return yield* Effect.flip(api.getCompetitionTable(compoundId));
    }).pipe(Effect.provide(layer().pipe(Layer.provide(http))));

    const err = await Effect.runPromise(program);
    expect(err).toBeInstanceOf(BfvApiError);
    expect(err.operation).toBe("getCompetitionTable");
  });

  it("parses scores, pending, not_played, cancelled, and unknown match results", () => {
    expect(parseMatchResult("2:1")).toEqual({
      kind: "score",
      home: 2,
      guest: 1,
      raw: "2:1",
    });
    expect(parseMatchResult("0:2 U")).toEqual({
      kind: "score",
      home: 0,
      guest: 2,
      suffix: "U",
      raw: "0:2 U",
    });
    expect(parseMatchResult("")).toEqual({ kind: "pending", raw: "" });
    expect(parseMatchResult("-:-")).toEqual({ kind: "pending", raw: "-:-" });
    expect(parseMatchResult("n.an.")).toEqual({
      kind: "not_played",
      raw: "n.an.",
    });
    expect(parseMatchResult("Abse.")).toEqual({
      kind: "cancelled",
      raw: "Abse.",
    });
    expect(parseMatchResult("Ausf.")).toEqual({
      kind: "cancelled",
      raw: "Ausf.",
    });
    expect(parseMatchResult("Wertung")).toEqual({
      kind: "unknown",
      raw: "Wertung",
    });
  });

  it("decodes and encodes MatchResultFromStringSchema", () => {
    const decode = Schema.decodeUnknownSync(MatchResultFromStringSchema);
    const encode = Schema.encodeSync(MatchResultFromStringSchema);

    const parsed = decode("Abse.");
    expect(parsed).toEqual({ kind: "cancelled", raw: "Abse." });
    expect(encode(parsed)).toBe("Abse.");

    const score = decode("0:2 U");
    expect(score).toEqual({
      kind: "score",
      home: 0,
      guest: 2,
      suffix: "U",
      raw: "0:2 U",
    });
    expect(encode(score)).toBe("0:2 U");
  });
});
