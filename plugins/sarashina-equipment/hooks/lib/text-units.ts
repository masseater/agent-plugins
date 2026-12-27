/** @internal */
export const codePointsOf = (text: string): readonly string[] => {
  const result: string[] = [];
  for (const ch of text) {
    result.push(ch);
  }
  return result;
};
