import ollama from "ollama";

export function createOllamaLlm() {
  return {
    async streamChat({ model, messages, options = {}, onToken }) {
      const stream = await ollama.chat({
        model,
        messages,
        options,
        stream: true,
      });

      let content = "";

      for await (const chunk of stream) {
        const token = chunk.message?.content ?? "";

        if (token) {
          content += token;
          onToken?.(token);
        }
      }

      return { content: content.trim() };
    },
  };
}
