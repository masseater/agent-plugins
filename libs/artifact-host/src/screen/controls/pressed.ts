type Pressed<Idle extends string> = Readonly<{
  look: Idle | "solid";
  state: "false" | "true";
}>;

/** @stability experimental */
export const pressedAs = <Idle extends string>(pressed: boolean, idle: Idle): Pressed<Idle> => {
  if (pressed) {
    return { look: "solid", state: "true" };
  }
  return { look: idle, state: "false" };
};
