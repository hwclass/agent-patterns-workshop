function formatTranscript(transcript = []) {
  return transcript
    .map((entry) => `${entry.speaker}: ${entry.content}`)
    .join("");
}

export function buildMessages({ agent, state, task }) {
  const transcript = formatTranscript(state.transcript);

  return [
    { role: "system", content: agent.persona },
    {
      role: "user",
      content: [
        `Topic: ${state.topic}`,
        transcript
          ? `Transcript:
${transcript}`
          : "",
        `Task: ${task}`,
      ]
        .filter(Boolean)
        .join(""),
    },
  ];
}
