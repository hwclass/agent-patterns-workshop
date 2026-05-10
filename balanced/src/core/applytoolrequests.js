const TOOL_PATTERN = /\[\[tool:([a-zA-Z0-9._-]+)\s+(.+?)\]\]/g;

export async function applyToolRequests({ content, agent, state, ports }) {
  const matches = [...content.matchAll(TOOL_PATTERN)];
  if (!matches.length) return { state, usedTools: false };

  let nextState = state;

  for (const [, toolId, rawInput] of matches) {
    const input = JSON.parse(rawInput);

    const decision = ports.toolPolicy.canUseTool({ agent, toolId });
    if (!decision.allowed) {
      throw new Error(decision.reason);
    }

    const tool = ports.tools[toolId];
    if (!tool) {
      throw new Error(`Missing tool implementation for ${toolId}`);
    }

    ports.renderer?.toolStarted?.({ toolId, input });

    const output = await tool.invoke(input);

    ports.renderer?.toolCompleted?.({ toolId, output });

    nextState = {
      ...nextState,
      toolResults: [
        ...nextState.toolResults,
        { agentId: agent.id, toolId, input, output },
      ],
    };
  }

  return { state: nextState, usedTools: true };
}
