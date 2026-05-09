export function createConsoleRenderer() {
  return {
    stepStarted({ step }) {
      console.log(`\n▶ ${step.id}`);
    },
    stepCompleted() {
      console.log("\n");
    },
    agentStarted({ agent, followUp = false }) {
      const label = followUp ? `${agent.name} (after tool)` : agent.name;
      process.stdout.write(`\n${label}: `);
    },
    token(token) {
      process.stdout.write(token);
    },
    toolStarted({ toolId, input }) {
      console.log(`\n🛠 ${toolId}`, input);
    },
    toolCompleted({ output }) {
      console.log(`\n✓ ${output.title}`);
    },
  };
}
