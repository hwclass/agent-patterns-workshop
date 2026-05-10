# Advanced Agent Setup

Reconstructed from the earlier stateless / functional / plugin-shell design.

Characteristics:
- agents as plain data
- explicit state passing
- generic runtime separated from system definition
- renderer and LLM behind ports
- more maintainable, but more boilerplate than the basic setup

Run:

```bash
npm install
ollama pull llama3.1
npm run demo
```
