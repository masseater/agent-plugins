import { start } from "@r_masseater/node-repo/command";
import { Console, Effect, Option } from "effect";
import { Command, Flag } from "effect/cli";

import {
  continueThread,
  fetchTree,
  joinProject,
  markArchived,
  openRepository,
  pretty,
  privateStorage,
  readFile,
  readHome,
  registerProject,
} from "#hooks/index.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.join-project.project */
const project = Flag.String("project");
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.join-project.self */
const self = Flag.String("self");

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.join-project.register */
const register = Command.make(
  "register",
  { self },
  Effect.fn(function* register(flags) {
    const repository = yield* registerProject(flags.self);
    yield* Console.log(`${repository} に ${flags.self} を登録した。`);
  }),
);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.join-project.list-projects */
const listProjects = Command.make(
  "list",
  {},
  Effect.fn(function* listProjects() {
    const repository = yield* privateStorage();
    const directory = yield* openRepository(repository);
    const tree = yield* fetchTree(directory, "main");
    const text = yield* readFile(tree, "README.md");
    const page = text.pipe(Option.getOrElse(() => ""));
    yield* Console.log(page);
  }),
);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.join-project.join */
const join = Command.make(
  "join",
  { project, self },
  Effect.fn(function* join(flags) {
    const repository = yield* privateStorage();
    const report = yield* joinProject({ ...flags, repository });
    yield* Console.log(pretty(report));
  }),
);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.join-project.take */
const take = Command.make(
  "take",
  { thread: Flag.String("thread"), by: Flag.String("by") },
  Effect.fn(function* take(flags) {
    const home = yield* readHome().pipe(Effect.flatMap(Effect.fromOption));
    yield* continueThread(home, flags);
    yield* Console.log(`${flags.thread} を ${flags.by} が続けることを残した。`);
  }),
);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.join-project.archived */
const archived = Command.make(
  "archived",
  { project },
  Effect.fn(function* archived(flags) {
    const repository = yield* privateStorage();
    const directory = yield* openRepository(repository);
    yield* markArchived(directory, repository, flags.project);
    yield* Console.log(`${flags.project} をアーカイブ済みにした。`);
  }),
);

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.skills.join-project.command */
const command = Command.make("projects").pipe(
  Command.withSubcommands([register, listProjects, join, take, archived]),
);

start({ version: "0.0.0" }, { command });
