import { buildMessages } from "./buildMessages.js";
import { applyToolRequests } from "./applyToolRequests.js";

const BROWSER_SEARCH_PATTERN = /\[\[tool:browser\.search\s+.+?\]\]/g;

function hasBrowserSearchResult(state) {
  return state.toolResults.some((result) => result.toolId === "browser.search");
}

function removeBrowserSearchRequests(content) {
  return content.replace(BROWSER_SEARCH_PATTERN, "").trim();
}

async function runBrowserSearch({ query, agent, state, ports }) {
  const toolId = "browser.search";
  const input = { query };
  const tool = ports.tools[toolId];

  if (!tool) {
    throw new Error(`Missing tool implementation for ${toolId}`);
  }

  ports.renderer?.toolStarted?.({ toolId, input });

  const output = await tool.invoke(input);

  ports.renderer?.toolCompleted?.({ toolId, output });

  return {
    ...state,
    toolResults: [
      ...state.toolResults,
      { agentId: agent.id, toolId, input, output },
    ],
  };
}

export async function runStep({ step, system, state, ports }) {
  const agent = system.agents[step.agentId];
  const task = typeof step.task === "function"
    ? step.task({ step, state, system, ports, agent })
    : step.task;
  const alreadySearched = hasBrowserSearchResult(state);
  const effectiveTask = agent.id === "skeptic" && state.requireSearch && alreadySearched
    ? `${task} Browser search has already been used; do not request more tools.`
    : task;

  const messages = buildMessages({ agent, state, task: effectiveTask });

  ports.renderer?.agentStarted?.({ agent, step });

  const first = await ports.llm.streamChat({
    model: agent.model,
    messages,
    onToken: (token) => ports.renderer?.token?.(token),
  });

  const contentForToolRequests = agent.id === "skeptic" && state.requireSearch && alreadySearched
    ? removeBrowserSearchRequests(first.content)
    : first.content;

  const { state: stateAfterTools, usedTools } = await applyToolRequests({
    content: contentForToolRequests,
    agent,
    state,
    ports,
  });

  let finalContent = contentForToolRequests;
  let nextState = stateAfterTools;
  const shouldForceSearch = agent.id === "skeptic"
    && state.requireSearch
    && !alreadySearched
    && !hasBrowserSearchResult(stateAfterTools);

  if (shouldForceSearch) {
    nextState = await runBrowserSearch({
      query: state.searchQuery || state.topic,
      agent,
      state: nextState,
      ports,
    });
  }

  if (usedTools || shouldForceSearch) {
    const followUpMessages = buildMessages({
      agent,
      state: nextState,
      task: "Use the available tool results. Do not request more tools.",
    });

    ports.renderer?.agentStarted?.({ agent, step, followUp: true });

    const second = await ports.llm.streamChat({
      model: agent.model,
      messages: followUpMessages,
      onToken: (token) => ports.renderer?.token?.(token),
    });

    finalContent = second.content;
  }

  return {
    ...nextState,
    transcript: [
      ...nextState.transcript,
      {
        round: step.round ?? nextState.round,
        agentId: agent.id,
        speaker: agent.name,
        content: finalContent.trim(),
      },
    ],
  };
}
