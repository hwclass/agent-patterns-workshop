import { personaDebateSystem } from "./systems/personaDebate.js";
import { runSystem } from "./core/runSystem.js";
import { createOllamaLlm } from "./plugins/ollamaLlm.js";
import { createLightpandaBrowserSearchTool } from "./plugins/lightpandaBrowser.js";
import { createConsoleRenderer } from "./plugins/consoleRenderer.js";
import { createToolPolicy } from "./plugins/toolPolicy.js";

const DEFAULT_TOPIC = "Should browser-use agents obey robots.txt by default?";

function parseArgs(args) {
  const input = {
    topic: DEFAULT_TOPIC,
    statement: "",
    searchQuery: "",
    requireSearch: false,
  };

  for (const arg of args) {
    if (arg.startsWith("--topic=")) {
      input.topic = arg.slice("--topic=".length);
    } else if (arg.startsWith("--statement=")) {
      input.statement = arg.slice("--statement=".length);
    } else if (arg.startsWith("--search=")) {
      input.searchQuery = arg.slice("--search=".length);
    } else if (arg === "--require-search") {
      input.requireSearch = true;
    }
  }

  return input;
}

const llm = createOllamaLlm();
const browserSearch = await createLightpandaBrowserSearchTool();

try {
  const finalState = await runSystem({
    system: personaDebateSystem,
    input: parseArgs(process.argv.slice(2)),
    ports: {
      llm,
      renderer: createConsoleRenderer(),
      toolPolicy: createToolPolicy(),
      tools: {
        "browser.search": browserSearch,
      },
    },
  });

  console.log("\n\nFINAL STATE:");
  console.log(JSON.stringify(finalState, null, 2));
} finally {
  await browserSearch.stop();
}
