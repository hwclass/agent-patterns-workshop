# Balanced Agent Setup

The workshop version refined as the practical middle path between the basic and advanced setups.

Characteristics:
- simple enough to teach live
- stateless core with explicit state passing
- system definition separated from runtime
- plugins for LLM, browser tool, renderer, and policy
- streaming responses with accumulated final state
- practical enough for demos, structured enough to grow later

Run:

```bash
npm install
ollama pull llama3.1
npm run demo
```
