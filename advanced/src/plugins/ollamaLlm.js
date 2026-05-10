import ollama from "ollama";

export function createOllamaLlm() {
  return {
    async chat({ model, messages }) {
      const response = await ollama.chat({
        model,
        messages,
        stream: false,
      });

      return {
        content: response.message?.content ?? "",
      };
    },
  };
}
