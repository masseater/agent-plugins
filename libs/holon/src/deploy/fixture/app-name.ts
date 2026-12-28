import { appNamed } from "@r_masseater/workers-otel/app-name";

/** @hime5 holon.deploy.fixture.app-name.app-name */
export const APP_NAME = "relay";

export const { prefix: PREFIX, requireAppPrefix } = appNamed(APP_NAME);
