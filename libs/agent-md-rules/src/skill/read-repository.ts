import { MARKDOWN_EXTENSION } from "@r_masseater/glossary";
import { run } from "@r_masseater/node-repo/process";
import { segments } from "@r_masseater/quinvaro";
import { Array as Arr, Effect, Option, String as Str, pipe } from "effect";

/** @hime5 agent-md-rules.read-repository.nul */
const NUL = "\0";

/** @hime5 agent-md-rules.read-repository.skill-document */
const SKILLS = "skills";

/** @hime5 agent-md-rules.read-repository.min-depth */
const FILES_BELOW_SKILL = 2;

/** @hime5 agent-md-rules.read-repository.fixtures */
const FIXTURES = "fixtures";

const isSkillDocument = (file: string): boolean => {
  const parts = segments(file);
  return (
    Str.endsWith(MARKDOWN_EXTENSION)(file) &&
    !Arr.contains(parts, FIXTURES) &&
    Option.exists(
      Arr.findFirstIndex(parts, (part) => part === SKILLS),
      (index) => parts.length > index + FILES_BELOW_SKILL,
    )
  );
};

/** @internal */
export const skillDocumentsIn = Effect.fn(function* skillDocumentsIn(root: string) {
  const listed = yield* run(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { cwd: root },
  );
  return pipe(Str.split(listed, NUL), Arr.filter(isSkillDocument), Arr.dedupe);
});
