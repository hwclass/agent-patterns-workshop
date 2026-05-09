import { loadSkill } from "../core/loadSkill.js";

const practicalCaseBuilder = loadSkill("practical-case-builder");
const evidenceStressTester = loadSkill("evidence-stress-tester");

export const personaDebateSystem = {
  id: "persona-debate",
  version: "3.1.0",

  settings: {
    rounds: Number.parseInt(process.env.ROUNDS ?? "2", 10),
  },

  agents: {
    optimist: {
      id: "optimist",
      name: "Ada",
      model: process.env.OLLAMA_MODEL ?? "qwen2.5-coder:7b",
      allowedTools: [],
      skills: [practicalCaseBuilder],
      persona: `You are Ada, a technology optimist.
Keep your answer under 160 words.
Be concrete.
End with one question for Byron.`,
    },

    skeptic: {
      id: "skeptic",
      name: "Byron",
      model: process.env.OLLAMA_MODEL ?? "qwen2.5-coder:7b",
      allowedTools: ["browser.search"],
      skills: [evidenceStressTester],
      persona: `You are Byron, an ethical skeptic.
Keep your answer under 180 words.
You may request browser research exactly once by writing:
[[tool:browser.search {"query":"your search query"}]]
After tool results arrive, do not request another tool.`,
    },
  },

  initialState({ input }) {
    return {
      topic: input.topic,
      statement: input.statement ?? "",
      searchQuery: input.searchQuery ?? "",
      requireSearch: Boolean(input.requireSearch),
      round: 1,
      transcript: [],
      toolResults: [],
    };
  },

  plan({ system }) {
    const steps = [];

    for (let round = 1; round <= system.settings.rounds; round += 1) {
      steps.push({
        id: `round-${round}-optimist`,
        kind: "agent",
        round,
        agentId: "optimist",
        task({ state }) {
          return state.transcript.length === 0
            ? "Open the debate with your strongest practical argument."
            : "Respond to Byron's latest point and strengthen your position.";
        },
      });

      steps.push({
        id: `round-${round}-skeptic`,
        kind: "agent",
        round,
        agentId: "skeptic",
        task() {
          return round === 1
            ? "Respond to Ada. You may use your browser.search tool if research helps."
            : "Respond to Ada's latest argument. You may use your browser.search tool if research helps.";
        },
      });
    }

    return steps;
  },
};
