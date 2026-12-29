import { describe, expect, it } from "vitest";
import { getModelType, getSupportedThinkingLevels } from "../src/models.ts";
import { builtinProviders } from "../src/providers/all.ts";
import modelSnapshot from "../src/providers/model-snapshot.json" with { type: "json" };
import type { AnyModel } from "../src/types.ts";

describe("built-in model snapshot", () => {
	it("overlays snapshot entries on every implemented static provider", () => {
		const snapshot = modelSnapshot as unknown as Record<string, readonly AnyModel[]>;
		for (const provider of builtinProviders()) {
			if (provider.id === "radius") continue;
			const snapshotId = provider.id === "azure-openai-responses" ? "azure" : provider.id;
			const models = provider.getAllModels?.() ?? provider.getModels();
			for (const entry of snapshot[snapshotId] ?? []) {
				const model = models.find(
					(candidate) => candidate.id === entry.id && getModelType(candidate) === getModelType(entry),
				);
				expect(model).toEqual({ ...entry, provider: provider.id });
			}
		}
	});

	it("includes Copilot GPT-6.3 Astra with its supported thinking levels", () => {
		const provider = builtinProviders().find((entry) => entry.id === "github-copilot");
		const model = provider?.getModels().find((entry) => entry.id === "gpt-6.3-astra");
		if (!model) throw new Error("Copilot GPT-6.3 Astra is missing");
		expect(model).toMatchObject({
			api: "openai-responses",
			contextWindow: 1050000,
			maxTokens: 128000,
		});
		expect(getSupportedThinkingLevels(model)).toEqual(["low", "medium", "high", "xhigh", "max"]);
	});
});
