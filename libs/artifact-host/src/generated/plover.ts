/// <reference path="../../node_modules/.plover/site-config.d.ts" />

import type { ArtifactRoute as routes } from "#/screen/index.ts";
import type {
  AddComment as service0,
  AnswerAsk as service1,
  DecideReview as service2,
  IssueKey as service3,
  ListArtifacts as service4,
  ListKeys as service5,
  ResolveThread as service6,
  RestoreVersion as service7,
  RevokeKey as service8,
  SetPageState as service9,
  ShareArtifact as service10,
  ViewArtifact as service11,
} from "#/view/index.ts";
import type {
  AddCommentLive as server0,
  ResolveThreadLive as server1,
  AnswerAskLive as server2,
  DecideReviewLive as server3,
  SetPageStateLive as server4,
  ShareArtifactLive as server5,
  RestoreVersionLive as server6,
  IssueKeyLive as server7,
  RevokeKeyLive as server8,
} from "#/viewing/changes.server.ts";
import type {
  ViewArtifactLive as server9,
  ListArtifactsLive as server10,
  ListKeysLive as server11,
} from "#/viewing/reads.server.ts";

import type { app } from "#/app.ts";

/** @stability experimental */
export type { Register } from "@r_masseater/plover/register";

declare module "@r_masseater/plover/register" {
  interface Register {
    readonly remote:
      | typeof service0
      | typeof service1
      | typeof service2
      | typeof service3
      | typeof service4
      | typeof service5
      | typeof service6
      | typeof service7
      | typeof service8
      | typeof service9
      | typeof service10
      | typeof service11;
    readonly server:
      | typeof server0
      | typeof server1
      | typeof server2
      | typeof server3
      | typeof server4
      | typeof server5
      | typeof server6
      | typeof server7
      | typeof server8
      | typeof server9
      | typeof server10
      | typeof server11;
    readonly routes: typeof routes;
  }
}

/** @stability experimental */
export type App = typeof app;
