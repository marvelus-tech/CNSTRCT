import type { Agent, Routine } from "./types";
import type { DeskPayload } from "./desk";

/** Remove playbook text from agent rows returned to the browser. */
export function redactAgentForClient(agent: Agent): Agent {
  return { ...agent, instructions: "" };
}

export function redactRoutineForClient(routine: Routine): Routine {
  return { ...routine, prompt: "" };
}

export function redactDeskForClient(desk: DeskPayload): DeskPayload {
  return {
    ...desk,
    agents: desk.agents.map((agent) => ({
      ...redactAgentForClient(agent),
      routines: agent.routines.map(redactRoutineForClient),
      rows: agent.rows,
      computer: agent.computer,
    })),
  };
}

export function redactAgentsForClient(agents: Agent[]): Agent[] {
  return agents.map(redactAgentForClient);
}