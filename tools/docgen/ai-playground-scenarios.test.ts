import { expect, it } from "bun:test";
import { existsSync } from "node:fs";
import { COMPONENTS } from "../../docs/src/core/data/components";
import type { ComponentDocs } from "../../docs/src/core/scope";
import { aiPlaygroundScenarios } from "./ai-playground-scenarios";

it("compiles a default and a selectable scenario for every AI playground on each platform", async () => {
  const ai = COMPONENTS.filter(component => component.section === "AI");
  expect(Object.keys(aiPlaygroundScenarios).sort()).toEqual(ai.map(component => component.slug).sort());
  for (const component of ai) {
    const dir = component.dir ?? component.slug;
    const base = new URL(`../../docs/src/core/examples/${component.category.toLowerCase()}/${dir}/${dir}-docs.tsx`, import.meta.url);
    for (const suffix of ["", ".ios", ".android"]) {
      const platform = new URL(base.href.replace(/\.tsx$/, suffix + ".tsx"));
      const { docs }: { docs: ComponentDocs } = await import(existsSync(platform) ? platform.pathname : base.pathname);
      const scenarios = docs.examples.filter(example => example.render.playground);
      expect(scenarios.length).toBeGreaterThanOrEqual(2);
      const scenario = scenarios.find(example => example.label === aiPlaygroundScenarios[component.slug]);
      expect(scenario).toBeDefined();
      const sources = Object.values(scenario!.render.playground!);
      expect(sources.some(source => source.code({ props: {}, omit: [] }) === scenario!.code)).toBe(true);
    }
  }
});
