import { Number as Num, Option, String as Str, pipe } from "effect";

/** @hime5 artifact-host.delivery.file-answer.answered-file */
type AnsweredFile = Readonly<{
  bytes: ArrayBuffer;
  contentType: string;
  policy: string;
  open: boolean;
}>;

/** @hime5 artifact-host.delivery.file-answer.span */
type Span = Readonly<{ start: number; end: number }>;

/** @hime5 artifact-host.delivery.file-answer.range-unit */
const RANGE_UNIT = "bytes=";

/** @hime5 artifact-host.delivery.file-answer.adjacent-offset */
const ADJACENT_OFFSET = 1;

const spanOf = (range: string, size: number): Option.Option<Span> => {
  const [first, last = ""] = pipe(range, Str.slice(RANGE_UNIT.length), Str.split("-"));
  const end = pipe(
    Num.parse(last),
    Option.getOrElse(() => size - ADJACENT_OFFSET),
    Num.min(size - ADJACENT_OFFSET),
  );
  return Num.parse(first).pipe(
    Option.filter(() => pipe(range, Str.startsWith(RANGE_UNIT))),
    Option.filter((start) => start <= end),
    Option.map((start) => ({ start, end })),
  );
};

const headersOf = ({ contentType, policy, open }: AnsweredFile): Headers => {
  const headers = new Headers({
    "content-type": contentType,
    "content-security-policy": policy,
    "x-robots-tag": "noindex, nofollow",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "cross-origin-resource-policy": "cross-origin",
    "accept-ranges": "bytes",
    "cache-control": "private, no-cache",
  });
  if (open) {
    headers.set("access-control-allow-origin", "*");
  }
  return headers;
};

export const fileAnswer = (request: Request, file: AnsweredFile): Response => {
  const { bytes } = file;
  const size = bytes.byteLength;
  const headers = headersOf(file);
  return pipe(
    Option.fromNullishOr(request.headers.get("range")),
    Option.flatMap((range) => spanOf(range, size)),
    Option.match({
      onNone: () => new Response(bytes, { headers }),
      onSome: ({ start, end }) => {
        headers.set("content-range", `bytes ${start}-${end}/${size}`);
        return new Response(bytes.slice(start, end + ADJACENT_OFFSET), { status: 206, headers });
      },
    }),
  );
};
