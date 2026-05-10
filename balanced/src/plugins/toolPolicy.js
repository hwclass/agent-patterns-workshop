export function createToolPolicy() {
  return {
    canUseTool({ agent, toolId }) {
      if (!agent.allowedTools?.includes(toolId)) {
        return {
          allowed: false,
          reason: `Agent ${agent.id} is not allowed to use ${toolId}.`,
        };
      }

      return { allowed: true };
    },
  };
}
