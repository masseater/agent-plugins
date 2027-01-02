import { defineTheme, palettesFromSeed } from "@r_masseater/plover/theme";

/** @hime5 artifact-host.theme.hue */
const HUE = 200;

/** @hime5 artifact-host.theme.spacing */
const DENSITY = "compact";

/** @hime5 artifact-host.theme.corner */
const CORNER = "sm";

/**
 * @hime5 artifact-host.theme.theme
 * @stability experimental
 */
export const theme = defineTheme({
  colorScheme: "light dark",
  ...palettesFromSeed({ primaryHue: HUE }),
  fonts: { body: "system", display: "system", mono: "system" },
  radius: CORNER,
  density: DENSITY,
});
