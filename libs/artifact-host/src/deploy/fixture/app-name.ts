import { appNamed } from "@r_masseater/workers-otel/app-name";

/** @hime5 artifact-host.deploy.fixture.app-name.app-name */
export const APP_NAME = "pages";

export const { prefix: PREFIX, requireAppPrefix } = appNamed(APP_NAME);
