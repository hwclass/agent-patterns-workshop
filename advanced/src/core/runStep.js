import { buildMessages } from "./buildMessages.js";

export async function runStep({ step, system, state, ports }) {
  const agent = system.agents[step.agentId];
  const task = typeof step.task === "function"
    ? step.task({ step, state, system, ports, agent })
    : step.task;

  const messages = buildMessages({ agent, state, task });

  ports.renderer?.agentStarted?.({ step, agent });

  const result = await ports.llm.chat({
    model: agent.model,
    messages,
  });

  return {
    ...state,
    transcript: [
      ...state.transcript,
      {
        round: step.round ?? state.round,
        agentId: agent.id,
        speaker: agent.name,
        content: result.content.trim(),
      },
    ],
  };
}
