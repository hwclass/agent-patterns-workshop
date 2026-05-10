import { runStep } from "./runStep.js";

export async function runSystem({ system, input, ports }) {
  let state = system.initialState({ input, system, ports });
  const steps = system.plan({ state, system, ports });

  for (const step of steps) {
    state = {
      ...state,
      round: step.round ?? state.round,
    };

    ports.renderer?.stepStarted?.({ step, state });

    state = await runStep({
      step,
      system,
      state,
      ports,
    });

    ports.renderer?.stepCompleted?.({ step, state });
  }

  return state;
}

