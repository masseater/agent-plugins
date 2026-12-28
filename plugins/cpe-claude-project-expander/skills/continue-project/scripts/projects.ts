import { start } from "@r_masseater/node-repo/command";
import { Console, Effect, Option } from "effect";
import { Command, Flag } from "effect/cli";

import {
  continueProject,
  fetchTree,
  openRepository,
  pretty,
  privateStorage,
  readFile,
  registerProject,
} from "#hooks";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.continue-project.project */
const project = Flag.String("project");
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.continue-project.self */
const self = Flag.String("self");

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.continue-project.register */
const register = Command.make(
  "register",
  { self },
  Effect.fn(function* register(flags) {
    const repository = yield* registerProject(flags.self);
    yield* Console.log(`${repository} に ${flags.self} を登録した。`);
  }),
);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.continue-project.list */
const list = Command.make(
  "list",
  {},
  Effect.fn(function* list() {
    const repository = yield* privateStorage();
    const directory = yield* openRepository(repository);
    const tree = yield* fetchTree(directory, "main");
    const text = yield* readFile(tree, "README.md");
    const page = text.pipe(Option.getOrElse(() => ""));
    yield* Console.log(page);
  }),
);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.continue-project.resume */
const resume = Command.make(
  "continue",
  { project, self },
  Effect.fn(function* resume(flags) {
    const repository = yield* privateStorage();
    const report = yield* continueProject({ ...flags, repository });
    yield* Console.log(pretty(report));
  }),
);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.continue-project.command */
const command = Command.make("projects").pipe(Command.withSubcommands([register, list, resume]));

start({ version: "0.0.0" }, { command });
