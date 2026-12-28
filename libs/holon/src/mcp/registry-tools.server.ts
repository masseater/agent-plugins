import {
  SaveMemberInput,
  SaveMemberOutput,
  SaveRoleInput,
  SaveRoleOutput,
} from "#/contract/index.ts";
import { saveMember, saveRole } from "#/requests/index.server.ts";

import { tool } from "./tool.server.ts";

/** @hime5 holon.mcp.registry-tools.registry-tools */
export const registryTools = [
  tool({
    name: "save_role",
    description:
      "Setup, only when a person asks: adds or edits a role. kind is director for sending work and worker for taking it. takes says what work to send to it. One worker role can be the default.",
    input: SaveRoleInput,
    output: SaveRoleOutput,
    readOnly: false,
    next: "Give the role to a member with save_member.",
    run: saveRole,
  }),
  tool({
    name: "save_member",
    description:
      "Setup, only when a person asks: adds a member, such as an AI service, or replaces the roles it has. One member can have director and worker roles.",
    input: SaveMemberInput,
    output: SaveMemberOutput,
    readOnly: false,
    next: "The member passes this name as as in every call.",
    run: saveMember,
  }),
] as const;
