import { existsSync } from "node:fs";
import { resolve } from "node:path";

import type { PlopTypes } from "@turbo/gen";

const workspaceNamePattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

function validateWorkspaceName(value: unknown): true | string {
  if (typeof value !== "string" || !workspaceNamePattern.test(value)) {
    return "Use lowercase kebab-case, starting with a letter.";
  }

  if (
    existsSync(resolve("apps", value)) ||
    existsSync(resolve("packages", value))
  ) {
    return `A workspace named "${value}" already exists.`;
  }

  return true;
}

function workspacePrompt(kind: "app" | "package"): PlopTypes.PromptQuestion {
  return {
    type: "input",
    name: "name",
    message: `What is the ${kind} name?`,
    validate: validateWorkspaceName,
  };
}

function addWorkspace(kind: "app" | "package"): PlopTypes.AddManyActionConfig {
  return {
    type: "addMany",
    destination: `{{ turbo.paths.root }}/${kind === "app" ? "apps" : "packages"}/{{ name }}`,
    base: `templates/${kind}`,
    templateFiles: `templates/${kind}/**/*.hbs`,
    stripExtensions: ["hbs"],
    globOptions: {},
  };
}

export default function generator(plop: PlopTypes.NodePlopAPI): void {
  plop.setGenerator("app", {
    description: "Create a minimal TypeScript application workspace",
    prompts: [workspacePrompt("app")],
    actions: [addWorkspace("app")],
  });

  plop.setGenerator("package", {
    description: "Create a minimal TypeScript library workspace",
    prompts: [workspacePrompt("package")],
    actions: [addWorkspace("package")],
  });
}
