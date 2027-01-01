import { Array as Arr, Record as Rec } from "effect";

/** @hime5 cc-jev-teacher.hooks-lib-questions.instructions */
type Instructions = string | Readonly<Record<string, string | number>>;

/** @hime5 cc-jev-teacher.hooks-lib-questions.noul-question */
export interface NoulQuestion {
  readonly type: "noul";
  readonly instructions: Instructions;
}

/** @hime5 cc-jev-teacher.hooks-lib-questions.noul-questions */
export type NoulQuestions<Key extends string = string> = Readonly<Record<Key, NoulQuestion>>;

export const noul = (instructions: Instructions): NoulQuestion => ({ type: "noul", instructions });

export const instructionsText = (question: NoulQuestion): string => {
  if (typeof question.instructions === "string") {
    return question.instructions;
  }
  return Arr.join(Arr.map(Rec.values<string, string | number>(question.instructions), String), " ");
};
