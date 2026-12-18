export type SkillNames = string[];

declare module "claude-code" {
  interface PluginState {
    cogload: {
      skills: SkillNames;
      published: boolean;
      figureAsked: boolean;
      lpAsked: boolean;
    };
  }
}
