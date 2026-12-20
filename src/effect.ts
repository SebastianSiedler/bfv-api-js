import * as Context from "effect/Context";
import * as Data from "effect/Data";
import * as Effect from "effect/Effect";
import * as FetchHttpClient from "effect/http/FetchHttpClient";
import * as HttpClient from "effect/http/HttpClient";
import * as HttpClientRequest from "effect/http/HttpClientRequest";
import * as HttpClientResponse from "effect/http/HttpClientResponse";
import * as Layer from "effect/Layer";
import * as Schema from "effect/Schema";
import * as SchemaTransformation from "effect/SchemaTransformation";

export const DEFAULT_BASE_URL =
  "https://widget-prod.bfv.de/api/service/widget/v1";

const passthrough = <Fields extends Schema.Struct.Fields>(
  schema: Schema.Struct<Fields>,
) =>
  Schema.StructWithRest(schema, [Schema.Record(Schema.String, Schema.Unknown)]);

export const TeamSchema = passthrough(
  Schema.Struct({
    permanentId: Schema.String,
    name: Schema.String,
    typeName: Schema.String,
    seasonId: Schema.String,
    clubId: Schema.String,
    clubName: Schema.String,
    compoundId: Schema.String,
    competitionName: Schema.String,
    competitionBreadcrumb: Schema.String,
  }),
);
export type Team = Schema.Schema.Type<typeof TeamSchema>;

export const MatchSchema = passthrough(
  Schema.Struct({
    matchId: Schema.String,
    compoundId: Schema.String,
    competitionName: Schema.String,
    competitionType: Schema.String,
    teamType: Schema.String,
    kickoffDate: Schema.NullOr(Schema.String),
    kickoffTime: Schema.NullOr(Schema.String),
    homeTeamName: Schema.String,
    homeTeamPermanentId: Schema.String,
    homeClubId: Schema.NullOr(Schema.String),
    homeLogoPrivate: Schema.Boolean,
    guestTeamName: Schema.String,
    guestTeamPermanentId: Schema.String,
    guestClubId: Schema.NullOr(Schema.String),
    guestLogoPrivate: Schema.Boolean,
    result: Schema.String,
    tickerMatchId: Schema.NullOr(Schema.String),
    prePublished: Schema.Boolean,
  }),
);
export type Match = Schema.Schema.Type<typeof MatchSchema>;

export const ClubInformationSchema = passthrough(
  Schema.Struct({
    id: Schema.String,
    name: Schema.String,
    logoUrl: Schema.String,
    logoPublic: Schema.Boolean,
  }),
);
export type ClubInformation = Schema.Schema.Type<typeof ClubInformationSchema>;

export const TableEntrySchema = passthrough(
  Schema.Struct({
    position: Schema.optionalKey(Schema.Number),
    matches: Schema.optionalKey(Schema.Number),
    matchesWon: Schema.optionalKey(Schema.Number),
    matchesDrawn: Schema.optionalKey(Schema.Number),
    matchesLost: Schema.optionalKey(Schema.Number),
    goalsDiff: Schema.optionalKey(Schema.Number),
    points: Schema.optionalKey(Schema.Number),
    trend: Schema.optionalKey(Schema.Number),
    live: Schema.optionalKey(Schema.Boolean),
    team: Schema.optionalKey(
      passthrough(
        Schema.Struct({
          permanentId: Schema.optionalKey(Schema.String),
          name: Schema.optionalKey(Schema.String),
        }),
      ),
    ),
  }),
);
export type TableEntry = Schema.Schema.Type<typeof TableEntrySchema>;

export const ListMatchesResponseSchema = passthrough(
  Schema.Struct({
    state: Schema.Number,
    message: Schema.NullOr(Schema.Unknown),
    data: passthrough(
      Schema.Struct({
        team: TeamSchema,
        matches: Schema.Array(MatchSchema),
        actualMatchId: Schema.optionalKey(Schema.NullOr(Schema.String)),
      }),
    ),
  }),
);
export type ListMatchesResponse = Schema.Schema.Type<
  typeof ListMatchesResponseSchema
>;

export const TeamInformationResponseSchema = passthrough(
  Schema.Struct({
    state: Schema.optionalKey(Schema.Number),
    message: Schema.optionalKey(Schema.NullOr(Schema.Unknown)),
    data: Schema.optionalKey(
      passthrough(
        Schema.Struct({
          team: Schema.optionalKey(
            passthrough(
              Schema.Struct({
                permanentId: Schema.optionalKey(Schema.String),
                name: Schema.optionalKey(Schema.String),
              }),
            ),
          ),
          teamType: Schema.optionalKey(
            passthrough(
              Schema.Struct({
                id: Schema.optionalKey(Schema.Number),
                name: Schema.optionalKey(Schema.String),
              }),
            ),
          ),
          club: Schema.optionalKey(ClubInformationSchema),
        }),
      ),
    ),
  }),
);
export type TeamInformationResponse = Schema.Schema.Type<
  typeof TeamInformationResponseSchema
>;

export const ClubInformationResponseSchema = passthrough(
  Schema.Struct({
    state: Schema.optionalKey(Schema.Number),
    message: Schema.optionalKey(Schema.NullOr(Schema.Unknown)),
    data: Schema.optionalKey(
      passthrough(
        Schema.Struct({
          club: Schema.optionalKey(ClubInformationSchema),
          number: Schema.optionalKey(Schema.String),
        }),
      ),
    ),
  }),
);
export type ClubInformationResponse = Schema.Schema.Type<
  typeof ClubInformationResponseSchema
>;

export const CompetitionTableResponseSchema = passthrough(
  Schema.Struct({
    state: Schema.optionalKey(Schema.Number),
    message: Schema.optionalKey(Schema.NullOr(Schema.Unknown)),
    data: Schema.optionalKey(
      passthrough(
        Schema.Struct({
          compoundId: Schema.optionalKey(Schema.String),
          competitionName: Schema.optionalKey(Schema.String),
          comment: Schema.optionalKey(Schema.NullOr(Schema.String)),
          configuration: Schema.optionalKey(
            passthrough(
              Schema.Struct({
                promotionTeamCount: Schema.optionalKey(Schema.Number),
                promotionPlayoffTeamCount: Schema.optionalKey(Schema.Number),
                relegationPlayoffTeamCount: Schema.optionalKey(Schema.Number),
                relegationTeamCount: Schema.optionalKey(Schema.Number),
              }),
            ),
          ),
          table: Schema.optionalKey(Schema.Array(TableEntrySchema)),
        }),
      ),
    ),
  }),
);
export type CompetitionTableResponse = Schema.Schema.Type<
  typeof CompetitionTableResponseSchema
>;

const IdNameSchema = passthrough(
  Schema.Struct({
    id: Schema.optionalKey(Schema.String),
    name: Schema.optionalKey(Schema.String),
  }),
);

const NumIdNameSchema = passthrough(
  Schema.Struct({
    id: Schema.optionalKey(Schema.Number),
    name: Schema.optionalKey(Schema.String),
  }),
);

export const CompetitionInformationResponseSchema = passthrough(
  Schema.Struct({
    state: Schema.optionalKey(Schema.Number),
    message: Schema.optionalKey(Schema.NullOr(Schema.Unknown)),
    data: Schema.optionalKey(
      passthrough(
        Schema.Struct({
          compoundId: Schema.optionalKey(Schema.String),
          competitionName: Schema.optionalKey(Schema.String),
          competitionNumber: Schema.optionalKey(Schema.String),
          competitionBreadcrumb: Schema.optionalKey(Schema.String),
          adCode: Schema.optionalKey(Schema.String),
          association: Schema.optionalKey(IdNameSchema),
          season: Schema.optionalKey(IdNameSchema),
          competitionType: Schema.optionalKey(NumIdNameSchema),
          teamType: Schema.optionalKey(NumIdNameSchema),
          leagueLevel: Schema.optionalKey(NumIdNameSchema),
          playingArea: Schema.optionalKey(IdNameSchema),
        }),
      ),
    ),
  }),
);
export type CompetitionInformationResponse = Schema.Schema.Type<
  typeof CompetitionInformationResponseSchema
>;

export const CANCELLED_MATCH_RESULTS = [
  "Abse.",
  "Abg.",
  "Ausf.",
  "Verl.",
  "Abbr.",
] as const;

export const CancelledMatchResultSchema = Schema.Literals(
  CANCELLED_MATCH_RESULTS,
);

export const PendingMatchResultSchema = Schema.Literals(["", "-:-"]);

export const NotPlayedMatchResultSchema = Schema.Literal("n.an.");

export const ParsedMatchResultSchema = Schema.Union([
  Schema.Struct({
    kind: Schema.Literal("score"),
    home: Schema.Number,
    guest: Schema.Number,
    suffix: Schema.optionalKey(Schema.String),
    raw: Schema.String,
  }),
  Schema.Struct({
    kind: Schema.Literal("pending"),
    raw: Schema.String,
  }),
  Schema.Struct({
    kind: Schema.Literal("not_played"),
    raw: Schema.String,
  }),
  Schema.Struct({
    kind: Schema.Literal("cancelled"),
    raw: Schema.String,
  }),
  Schema.Struct({
    kind: Schema.Literal("unknown"),
    raw: Schema.String,
  }),
]);
export type ParsedMatchResult = Schema.Schema.Type<
  typeof ParsedMatchResultSchema
>;

export const parseMatchResult = (raw: string): ParsedMatchResult => {
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed === "-:-") {
    return { kind: "pending", raw: trimmed };
  }
  if (trimmed === "n.an.") {
    return { kind: "not_played", raw: trimmed };
  }
  if ((CANCELLED_MATCH_RESULTS as readonly string[]).includes(trimmed)) {
    return { kind: "cancelled", raw: trimmed };
  }
  const scoreMatch = trimmed.match(/^(\d+)\s*:\s*(\d+)(?:\s+(.+))?$/);
  if (scoreMatch?.[1] !== undefined && scoreMatch[2] !== undefined) {
    const home = Number.parseInt(scoreMatch[1], 10);
    const guest = Number.parseInt(scoreMatch[2], 10);
    const suffix = scoreMatch[3]?.trim();
    return suffix
      ? { kind: "score", home, guest, suffix, raw: trimmed }
      : { kind: "score", home, guest, raw: trimmed };
  }
  return { kind: "unknown", raw: trimmed };
};

export const MatchResultFromStringSchema = Schema.String.pipe(
  Schema.decodeTo(
    ParsedMatchResultSchema,
    SchemaTransformation.transform({
      decode: parseMatchResult,
      encode: (parsed) => parsed.raw,
    }),
  ),
);

export const schemas = {
  Team: TeamSchema,
  Match: MatchSchema,
  ClubInformation: ClubInformationSchema,
  TableEntry: TableEntrySchema,
  ParsedMatchResult: ParsedMatchResultSchema,
  MatchResultFromString: MatchResultFromStringSchema,
  ListMatchesResponse: ListMatchesResponseSchema,
  TeamInformationResponse: TeamInformationResponseSchema,
  ClubInformationResponse: ClubInformationResponseSchema,
  CompetitionTableResponse: CompetitionTableResponseSchema,
  CompetitionInformationResponse: CompetitionInformationResponseSchema,
} as const;

const TeamPermanentIdSchema = Schema.String.pipe(
  Schema.check(Schema.isMinLength(32), Schema.isMaxLength(32)),
);
const ClubIdSchema = Schema.String.pipe(
  Schema.check(Schema.isMinLength(32), Schema.isMaxLength(32)),
);
const CompoundIdSchema = Schema.String.pipe(
  Schema.check(Schema.isMinLength(30), Schema.isMaxLength(40)),
);

export class BfvApiError extends Data.TaggedError("BfvApiError")<{
  readonly operation: string;
  readonly message: string;
  readonly cause?: unknown;
}> {}

export interface BfvApiService {
  readonly listMatches: (
    teamPermanentId: string,
  ) => Effect.Effect<ListMatchesResponse, BfvApiError>;
  readonly getTeamInformation: (
    teamPermanentId: string,
  ) => Effect.Effect<TeamInformationResponse, BfvApiError>;
  readonly getClubInformation: (
    teamPermanentId: string,
  ) => Effect.Effect<ClubInformationResponse, BfvApiError>;
  readonly getClubInformationById: (
    clubId: string,
  ) => Effect.Effect<ClubInformationResponse, BfvApiError>;
  readonly getCompetitionTable: (
    compoundId: string,
  ) => Effect.Effect<CompetitionTableResponse, BfvApiError>;
  readonly getCompetitionInformation: (
    compoundId: string,
  ) => Effect.Effect<CompetitionInformationResponse, BfvApiError>;
}

export class BfvApi extends Context.Service<BfvApi, BfvApiService>()(
  "bfv-api/BfvApi",
) {}

const normalizeBaseUrl = (baseUrl: string) =>
  baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;

const validateParam = <A>(
  operation: string,
  name: string,
  schema: Schema.Decoder<A>,
  value: string,
): Effect.Effect<A, BfvApiError> =>
  Schema.decodeUnknownEffect(schema)(value).pipe(
    Effect.mapError(
      (cause) =>
        new BfvApiError({
          operation,
          message: `Invalid ${name}: ${String(cause)}`,
          cause,
        }),
    ),
  );

export const makeBfvApiClient = (
  httpClient: HttpClient.HttpClient,
  baseUrl: string = DEFAULT_BASE_URL,
): BfvApiService => {
  const client = HttpClient.filterStatusOk(httpClient);
  const root = normalizeBaseUrl(baseUrl);

  const requestJson = <A>(
    operation: string,
    path: string,
    responseSchema: Schema.Decoder<A>,
    query?: Record<string, string>,
  ): Effect.Effect<A, BfvApiError> => {
    let request = HttpClientRequest.get(`${root}${path}`);
    if (query) {
      request = HttpClientRequest.setUrlParams(request, query);
    }

    return client.execute(request).pipe(
      Effect.flatMap(HttpClientResponse.schemaBodyJson(responseSchema)),
      Effect.mapError(
        (cause) =>
          new BfvApiError({
            operation,
            message: `BFV API request failed for ${operation}`,
            cause,
          }),
      ),
    );
  };

  return {
    listMatches: (teamPermanentId) =>
      validateParam(
        "listMatches",
        "teamPermanentId",
        TeamPermanentIdSchema,
        teamPermanentId,
      ).pipe(
        Effect.flatMap((id) =>
          requestJson(
            "listMatches",
            `/team/${encodeURIComponent(id)}/matches`,
            ListMatchesResponseSchema,
          ),
        ),
      ),

    getTeamInformation: (teamPermanentId) =>
      validateParam(
        "getTeamInformation",
        "teamPermanentId",
        TeamPermanentIdSchema,
        teamPermanentId,
      ).pipe(
        Effect.flatMap((id) =>
          requestJson(
            "getTeamInformation",
            `/team/${encodeURIComponent(id)}/info`,
            TeamInformationResponseSchema,
          ),
        ),
      ),

    getClubInformation: (teamPermanentId) =>
      validateParam(
        "getClubInformation",
        "teamPermanentId",
        TeamPermanentIdSchema,
        teamPermanentId,
      ).pipe(
        Effect.flatMap((id) =>
          requestJson(
            "getClubInformation",
            "/club/info",
            ClubInformationResponseSchema,
            { teamPermanentId: id },
          ),
        ),
      ),

    getClubInformationById: (clubId) =>
      validateParam(
        "getClubInformationById",
        "clubId",
        ClubIdSchema,
        clubId,
      ).pipe(
        Effect.flatMap((id) =>
          requestJson(
            "getClubInformationById",
            `/club/${encodeURIComponent(id)}/info`,
            ClubInformationResponseSchema,
          ),
        ),
      ),

    getCompetitionTable: (compoundId) =>
      validateParam(
        "getCompetitionTable",
        "compoundId",
        CompoundIdSchema,
        compoundId,
      ).pipe(
        Effect.flatMap((id) =>
          requestJson(
            "getCompetitionTable",
            `/competition/${encodeURIComponent(id)}/table`,
            CompetitionTableResponseSchema,
          ),
        ),
      ),

    getCompetitionInformation: (compoundId) =>
      validateParam(
        "getCompetitionInformation",
        "compoundId",
        CompoundIdSchema,
        compoundId,
      ).pipe(
        Effect.flatMap((id) =>
          requestJson(
            "getCompetitionInformation",
            `/competition/${encodeURIComponent(id)}/info`,
            CompetitionInformationResponseSchema,
          ),
        ),
      ),
  };
};

export const layer = (
  baseUrl: string = DEFAULT_BASE_URL,
): Layer.Layer<BfvApi, never, HttpClient.HttpClient> =>
  Layer.effect(
    BfvApi,
    Effect.map(HttpClient.HttpClient, (client) =>
      makeBfvApiClient(client, baseUrl),
    ),
  );

export const layerFetch = (
  baseUrl: string = DEFAULT_BASE_URL,
): Layer.Layer<BfvApi> =>
  layer(baseUrl).pipe(Layer.provide(FetchHttpClient.layer));
