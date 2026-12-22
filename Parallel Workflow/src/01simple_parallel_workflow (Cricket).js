
import {
  StateGraph,
  START,
  END,
  StateSchema,
} from "@langchain/langgraph";

import * as z from "zod";

// 1. Define the state
const BatsmanState = new StateSchema({
  runs: z.number(),
  balls: z.number(),
  fours: z.number(),
  sixes: z.number(),

  sr: z.number().optional(),
  bpb: z.number().optional(),
  boundary_percent: z.number().optional(),
  summary: z.string().optional(),
});

// 2. Calculate Strike Rate
function calculateSR(state) {
  const sr = (state.runs / state.balls) * 100;

  return {
    sr: Number(sr.toFixed(2)),
  };
}

// 3. Calculate Balls Per Boundary
function calculateBPB(state) {
  const totalBoundaries = state.fours + state.sixes;

  const bpb =
    totalBoundaries === 0
      ? 0
      : state.balls / totalBoundaries;

  return {
    bpb: Number(bpb.toFixed(2)),
  };
}

// 4. Calculate Boundary Percentage
function calculateBoundaryPercent(state) {
  const boundaryRuns =
    (state.fours * 4) + (state.sixes * 6);

  const boundaryPercent =
    state.runs === 0
      ? 0
      : (boundaryRuns / state.runs) * 100;

  return {
    boundary_percent: Number(boundaryPercent.toFixed(2)),
  };
}

// 5. Generate Summary
function summary(state) {
  const result = `
Strike Rate = ${state.sr}
Balls Per Boundary = ${state.bpb}
Boundary Percentage = ${state.boundary_percent}%
`;

  return {
    summary: result,
  };
}

// 6. Create graph
const graph = new StateGraph(BatsmanState);

// 7. Add nodes
graph.addNode("calculate_sr", calculateSR);
graph.addNode("calculate_bpb", calculateBPB);
graph.addNode(
  "calculate_boundary_percent",
  calculateBoundaryPercent
);
graph.addNode("summary", summary);

// 8. Add edges
graph.addEdge(START, "calculate_sr");
graph.addEdge(START, "calculate_bpb");
graph.addEdge(START, "calculate_boundary_percent");

// All three calculation nodes lead to summary
graph.addEdge("calculate_sr", "summary");
graph.addEdge("calculate_bpb", "summary");
graph.addEdge("calculate_boundary_percent", "summary");

graph.addEdge("summary", END);

// 9. Compile graph
const workflow = graph.compile();

// 10. Execute graph
const initialState = {
  runs: 100,
  balls: 50,
  fours: 6,
  sixes: 4,
};

const finalState = await workflow.invoke(initialState);

console.log(finalState.summary);
