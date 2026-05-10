import { personaDebateSystem } from "./systems/personaDebate.js";
import { runSystem } from "./core/runSystem.js";
import { createOllamaLlm } from "./plugins/ollamaLlm.js";
import { createConsoleRenderer } from "./plugins/consoleRenderer.js";

const topic =
  process.argv.slice(2).join(" ") ||
  "Should software teams trust AI-generated code without reading it?";

const finalState = await runSystem({
  system: personaDebateSystem,
  input: { topic },
  ports: {
    llm: createOllamaLlm(),
    renderer: createConsoleRenderer(),
  },
});

console.log("FINAL STATE:");
console.log(JSON.stringify(finalState, null, 2));
