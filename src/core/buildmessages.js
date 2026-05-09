export function formatTranscript(transcript = []) {
  return transcript
    .map((entry) => `${entry.speaker}: ${entry.content}`)
    .join("\n\n");
}

export function formatToolResults(toolResults = []) {
  return toolResults
    .map((result) => {
      return `[${result.toolId}] ${result.input.query}
TITLE: ${result.output.title}
URL: ${result.output.url}
EXTRACT:
${result.output.extract}`;
    })
    .join("\n\n");
}

export function formatSkills(skills = []) {
  return skills
    .map((skill) => {
      return `${skill.name}
Description: ${skill.description}
Location: ${skill.location}

${skill.body}`;
    })
    .join("\n\n");
}

export function buildMessages({ agent, state, task }) {
  const transcript = formatTranscript(state.transcript);
  const tools = formatToolResults(state.toolResults);
  const skills = formatSkills(agent.skills);

  return [
    {
      role: "system",
      content: [
        agent.persona,
        skills ? `Skills:\n${skills}` : "",
      ].filter(Boolean).join("\n\n"),
    },
    {
      role: "user",
      content: [
        `Topic: ${state.topic}`,
        state.statement ? `Statement: ${state.statement}` : "",
        transcript ? `Transcript:\n${transcript}` : "",
        tools ? `Tool Results:\n${tools}` : "",
        `Task: ${task}`,
      ].filter(Boolean).join("\n\n"),
    },
  ];
}
