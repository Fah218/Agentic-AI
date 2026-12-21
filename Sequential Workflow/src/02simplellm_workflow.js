import "dotenv/config";
import { StateGraph, START, END, StateSchema } from "@langchain/langgraph";
import { ChatOpenAI } from "@langchain/openai";
import * as z from "zod";

// Initialize the LLM
const model = new ChatOpenAI({
  model: "gpt-4o-mini",
  temperature: 0,
});

// 1. Define the state
const LLMState = new StateSchema({
  question: z.string(),
  answer: z.string().optional(),
});

// 2. Create the node
async function llmQA(state) {

  // Extract question from state
  const question = state.question;

  // Form a prompt
  const prompt = `Answer the following question: ${question}`;

  // Ask the question to the LLM
  const response = await model.invoke(prompt);

  // Update the state
  return {
    answer: response.content,
  };
}

// 3. Create the graph
const graph = new StateGraph(LLMState);

// 4. Add a node
graph.addNode("llm_qa", llmQA);

// 5. Add edges
graph.addEdge(START, "llm_qa");
graph.addEdge("llm_qa", END);

// 6. Compile the graph
const workflow = graph.compile();

// 7. Execute the graph
const initialState = {
  question: "How far is the Moon from the Earth?",
};

const finalState = await workflow.invoke(initialState);

// 8. Display the answer
console.log("Question:", initialState.question);
console.log("Answer:", finalState.answer);
