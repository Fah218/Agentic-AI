
import { StateGraph, START, END, StateSchema } from "@langchain/langgraph";
import * as z from "zod";

// 1. Define the state structure
const BMIState = new StateSchema({
  weight_kg: z.number(),
  height_m: z.number(),
  bmi: z.number().optional(),
  category: z.string().optional(),
});

// 2. Node 1: Calculate BMI
function calculateBMI(state) {
  const weight = state.weight_kg;
  const height = state.height_m;

  const bmi = weight / (height ** 2);

  return {
    bmi: Number(bmi.toFixed(2)),
  };
}

// 3. Node 2: Label BMI
function labelBMI(state) {
  const bmi = state.bmi;

  let category;

  if (bmi < 18.5) {
    category = "Underweight";
  } else if (bmi < 25) {
    category = "Normal weight";
  } else if (bmi < 30) {
    category = "Overweight";
  } else {
    category = "Obese";
  }

  return { category };
}

// 4. Create the graph
const graph = new StateGraph(BMIState);

// 5. Add nodes
graph.addNode("calculate_bmi", calculateBMI);
graph.addNode("label_bmi", labelBMI);

// 6. Add edges
graph.addEdge(START, "calculate_bmi");
graph.addEdge("calculate_bmi", "label_bmi");
graph.addEdge("label_bmi", END);

// 7. Compile the graph
const workflow = graph.compile();

// 8. Execute the graph
const initialState = {
  weight_kg: 80,
  height_m: 1.73,
};

const finalState = await workflow.invoke(initialState);

console.log("Final BMI State:", finalState);
