import { Effect, Metric } from "effect";

/** @hime5 sarashina-equipment.hooks.lib.telemetry.bound-50 */
const BOUND_50 = 50;
/** @hime5 sarashina-equipment.hooks.lib.telemetry.bound-100 */
const BOUND_100 = 100;
/** @hime5 sarashina-equipment.hooks.lib.telemetry.bound-250 */
const BOUND_250 = 250;
/** @hime5 sarashina-equipment.hooks.lib.telemetry.bound-500 */
const BOUND_500 = 500;
/** @hime5 sarashina-equipment.hooks.lib.telemetry.bound-1000 */
const BOUND_1000 = 1000;
/** @hime5 sarashina-equipment.hooks.lib.telemetry.bound-2000 */
const BOUND_2000 = 2000;
/** @hime5 sarashina-equipment.hooks.lib.telemetry.bound-4000 */
const BOUND_4000 = 4000;
/** @hime5 sarashina-equipment.hooks.lib.telemetry.bound-8000 */
const BOUND_8000 = 8000;
/** @hime5 sarashina-equipment.hooks.lib.telemetry.bound-15000 */
const BOUND_15000 = 15_000;
/** @hime5 sarashina-equipment.hooks.lib.telemetry.bound-30000 */
const BOUND_30000 = 30_000;
/** @hime5 sarashina-equipment.hooks.lib.telemetry.duration-boundaries */
const DURATION_BOUNDARIES: readonly number[] = [
  BOUND_50,
  BOUND_100,
  BOUND_250,
  BOUND_500,
  BOUND_1000,
  BOUND_2000,
  BOUND_4000,
  BOUND_8000,
  BOUND_15000,
  BOUND_30000,
];
/** @hime5 sarashina-equipment.hooks.lib.telemetry.increment */
const INCREMENT = 1;
/** @hime5 sarashina-equipment.hooks.lib.telemetry.http-rate-limited */
const HTTP_RATE_LIMITED = 429;
/** @hime5 sarashina-equipment.hooks.lib.telemetry.http-forbidden */
const HTTP_FORBIDDEN = 403;

/** @hime5 sarashina-equipment.hooks.lib.telemetry.api-requests */
const apiRequests = Metric.counter("sarashina_api_requests_total", {
  description: "Total Sarashina API requests grouped by model, endpoint, and outcome",
  incremental: true,
});

/** @hime5 sarashina-equipment.hooks.lib.telemetry.api-duration */
const apiDurationMs = Metric.histogram("sarashina_api_duration_ms", {
  description: "Duration of Sarashina API calls in milliseconds",
  boundaries: DURATION_BOUNDARIES,
});

/** @hime5 sarashina-equipment.hooks.lib.telemetry.api-outcome */
export const API_OUTCOME = {
  ok: "ok",
  rateLimited: "rate_limited",
  forbidden: "forbidden",
  error: "error",
} as const;
export type ApiOutcome = (typeof API_OUTCOME)[keyof typeof API_OUTCOME];

/** @hime5 sarashina-equipment.hooks.lib.telemetry.api-record */
export interface ApiRecord {
  readonly model: string;
  readonly endpoint: string;
  readonly status: number;
  readonly outcome: ApiOutcome;
  readonly durationMs: number;
}

/** @internal */
export const recordApiCall = (record: ApiRecord): Effect.Effect<void> => {
  const requestMetric = apiRequests.pipe(
    Metric.withAttributes({
      model: record.model,
      endpoint: record.endpoint,
      outcome: record.outcome,
    }),
  );
  const durationMetric = apiDurationMs.pipe(
    Metric.withAttributes({ model: record.model, endpoint: record.endpoint }),
  );
  const annotate = Effect.annotateCurrentSpan({
    "sarashina.model": record.model,
    "sarashina.endpoint": record.endpoint,
    "sarashina.status": record.status,
    "sarashina.rate_limited": record.status === HTTP_RATE_LIMITED,
    "sarashina.forbidden": record.status === HTTP_FORBIDDEN,
  });
  return Effect.all(
    [
      annotate,
      Metric.update(requestMetric, INCREMENT),
      Metric.update(durationMetric, record.durationMs),
    ],
    { concurrency: 1 },
  ).pipe(Effect.asVoid);
};
