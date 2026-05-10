export function createConsoleRenderer() {
          return {
            stepStarted({ step }) {
              console.log(`
▶ ${step.id}`);
            },
            agentStarted({ agent }) {
              console.log(`${agent.name} is thinking...`);
            },
            stepCompleted({ state }) {
              const latest = state.transcript.at(-1);
              if (latest) {
                console.log(`
${latest.speaker}:
${latest.content}
`);
              }
            },
          };
        }
