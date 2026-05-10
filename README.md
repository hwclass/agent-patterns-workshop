# Agent Workshop Setups

This repository contains three versions of the same idea: building agent systems with increasing architectural maturity.

The goal is not only to compare code styles, but to understand how design choices affect clarity, extensibility, control, and teaching value.

## Available setups

### 1. [Basic](./basic-agent-setup)
The simplest version.

Use this when you want:
- the fastest possible starting point
- a beginner-friendly mental model
- a small class-based agent loop that is easy to explain live

Characteristics:
- class-based agent implementation
- direct debate loop
- minimal abstraction
- easy to build quickly
- harder to scale and evolve cleanly

### 2. [Advanced](./advanced-agent-setup)
The more architectural version.

Use this when you want:
- a stateless functional core
- explicit state passing
- runtime separated from system definition
- a more maintainable and extensible design

Characteristics:
- agents as plain data
- plugin-style ports
- generic runtime
- functional orchestration
- cleaner for long-term growth
- more boilerplate for short workshops

### 3. [Balanced](./balanced-agent-setup)
The workshop version we refined and used in practice.

Use this when you want:
- the simplicity of the basic version
- the architectural clarity of the advanced version
- a setup that is still teachable in one live session

Characteristics:
- practical middle path
- streaming responses
- explicit state
- plugin boundaries
- browser tool integration
- suitable for real workshop delivery

## Why these three versions exist

These versions represent three different trade-off points:

- **Basic** shows how little code is needed to make the idea work
- **Advanced** shows how to structure the same idea with stronger architectural boundaries
- **Balanced** shows how to keep the code teachable without losing the most important design principles

In other words:

- Basic = fast to explain
- Advanced = clean to evolve
- Balanced = best for teaching and practical demos

## Suggested reading order

If you are new to the topic:

1. Start with [Basic](./basic-agent-setup)
2. Then move to [Advanced](./advanced-agent-setup)
3. Finish with [Balanced](./balanced-agent-setup)

That sequence makes it easier to see what each architectural improvement is actually buying you.

## Main takeaway

Agent systems do not need to begin with heavy frameworks.

You can build them from a few strong ideas:

- explicit state
- clear runtime boundaries
- isolated side effects
- tool access controlled by policy
- system behavior defined as data, not hidden inside orchestration

If your actual directory names differ, update the links above to match your repo structure.
