import ollama from "ollama";

export class AIAgent {
  constructor({ id, name, model, systemPrompt }) {
    this.id = id;
    this.name = name;
    this.model = model;
    this.systemPrompt = systemPrompt;
    this.history = [];
  }

  async reply(userPrompt) {
    const messages = [
      { role: "system", content: this.systemPrompt },
      ...this.history,
      { role: "user", content: userPrompt },
    ];

    const response = await ollama.chat({
      model: this.model,
      messages,
      stream: false,
    });

    const content = response.message?.content?.trim() ?? "";

    this.history.push({ role: "user", content: userPrompt });
    this.history.push({ role: "assistant", content });

    return content;
  }
}
