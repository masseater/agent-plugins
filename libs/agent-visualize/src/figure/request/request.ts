import { Schema } from "effect";

/**
 * @hime5 agent-visualize.figure.request.theme-by-name
 * @hime5-distinct themes that a figure is drawn in follow the output of this package, which does not use plover
 */
export const THEME = { light: "light", dark: "dark" } as const;

export const THEMES = [THEME.light, THEME.dark] as const;

/** @hime5 agent-visualize.figure.request.format-by-name */
export const FORMAT = { svg: "svg", pdf: "pdf" } as const;

export const FORMATS = [FORMAT.svg, FORMAT.pdf] as const;

const ThemeSchema = Schema.Literals(THEMES);

const FormatSchema = Schema.Literals(FORMATS);

export type Theme = typeof ThemeSchema.Type;

export type Format = typeof FormatSchema.Type;

/** @hime5 agent-visualize.figure.request.rendered */
export type Rendered = Uint8Array;

/** @hime5 agent-visualize.figure.request.render-request */
export interface RenderRequest {
  readonly file: string;
  readonly theme: Theme;
  readonly format: Format;
}
