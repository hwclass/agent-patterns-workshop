import { AIAgent } from "./AIAgent.js";

const topic =
  process.argv.slice(2).join(" ") ||
  "Should software teams trust AI-generated code without reading it?";
const rounds = Number.parseInt(process.env.ROUNDS ?? "2", 10);
const model = process.env.OLLAMA_MODEL ?? "qwen2.5-coder:7b";

const ada = new AIAgent({
  id: "ada",
  name: "Ada",
  model,
  systemPrompt: `You are Ada, a technology optimist.
        Keep your answer under 160 words.
        Be concrete.
        End with one question for Byron.`,
});

const byron = new AIAgent({
  id: "byron",
  name: "Byron",
  model,
  systemPrompt: `You are Byron, an ethical skeptic.
        Keep your answer under 180 words.
        Challenge Ada's assumptions.
        End with one question for Ada.`,
});

let lastMessage = `Topic: ${topic}

Open the debate with your strongest practical argument.`;
const transcript = [];

for (let round = 1; round <= rounds; round += 1) {
  const adaReply = await ada.reply(lastMessage);
  transcript.push({ round, speaker: "Ada", content: adaReply });
  console.log(`
Ada [round ${round}]:
${adaReply}
`);

  const byronPrompt =
    round === 1
      ? `Respond to Ada's opening argument.

Ada said:
${adaReply}`
      : `Respond to Ada's latest point and strengthen your counterargument.

Ada said:
${adaReply}`;

  const byronReply = await byron.reply(byronPrompt);
  transcript.push({ round, speaker: "Byron", content: byronReply });
  console.log(`Byron [round ${round}]:
${byronReply}
`);

  lastMessage = `Respond to Byron's latest point and strengthen your position.

Byron said:
${byronReply}`;
}

console.log("FINAL TRANSCRIPT:");
console.log(JSON.stringify(transcript, null, 2));
