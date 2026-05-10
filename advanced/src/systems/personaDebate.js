export const personaDebateSystem = {
  id: "persona-debate-advanced",
  version: "2.0.0",

  settings: {
    rounds: Number.parseInt(process.env.ROUNDS ?? "2", 10),
  },

  agents: {
    optimist: {
      id: "optimist",
      name: "Ada",
      model: process.env.OLLAMA_MODEL ?? "qwen2.5-coder:7b",
      persona: `You are Ada, a technology optimist.
Keep your answer under 160 words.
Be concrete.
End with one question for Byron.`,
    },
    skeptic: {
      id: "skeptic",
      name: "Byron",
      model: process.env.OLLAMA_MODEL ?? "qwen2.5-coder:7b",
      persona: `You are Byron, an ethical skeptic.
Keep your answer under 180 words.
Challenge Ada's assumptions.
End with one question for Ada.`,
    },
  },

  initialState({ input }) {
    return {
      topic: input.topic,
      round: 1,
      transcript: [],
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
          if (state.transcript.length === 0) {
            return "Open the debate with your strongest practical argument.";
          }
          return "Respond to Byron's latest point and strengthen your position.";
        },
      });

      steps.push({
        id: `round-${round}-skeptic`,
        kind: "agent",
        round,
        agentId: "skeptic",
        task() {
          return "Respond to Ada's latest argument and strengthen your counterargument.";
        },
      });
    }

    return steps;
  },
};
