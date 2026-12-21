
import "dotenv/config";

import {
  StateGraph,
  START,
  END,
  StateSchema,
} from "@langchain/langgraph";

import { ChatOpenAI } from "@langchain/openai";
import * as z from "zod";

// Initialize the LLM
const model = new ChatOpenAI({
  model: "gpt-4o-mini",
  temperature: 0,
});

// 1. Define the state
const BlogState = new StateSchema({
  title: z.string(),
  outline: z.string().optional(),
  content: z.string().optional(),
});

// 2. Node 1: Create blog outline
async function createOutline(state) {

  // Fetch title from state
  const title = state.title;

  // Create prompt
  const prompt = `
    Generate a detailed outline for a blog
    on the topic: ${title}
  `;

  // Call LLM
  const response = await model.invoke(prompt);

  // Return state update
  return {
    outline: response.content,
  };
}

// 3. Node 2: Create blog content
async function createBlog(state) {

  const title = state.title;
  const outline = state.outline;

  const prompt = `
    Write a detailed blog on the title: ${title}

    Use the following outline:
    ${outline}
  `;

  // Call LLM
  const response = await model.invoke(prompt);

  // Return state update
  return {
    content: response.content,
  };
}

// 4. Create graph
const graph = new StateGraph(BlogState);

// 5. Add nodes
graph.addNode("create_outline", createOutline);
graph.addNode("create_blog", createBlog);

// 6. Add edges
graph.addEdge(START, "create_outline");
graph.addEdge("create_outline", "create_blog");
graph.addEdge("create_blog", END);

// 7. Compile graph
const workflow = graph.compile();

// 8. Execute graph
const initialState = {
  title: "Rise of AI in India",
};

const finalState = await workflow.invoke(initialState);

// 9. Display results
console.log("\n========== BLOG OUTLINE ==========\n");
console.log(finalState.outline);

console.log("\n========== GENERATED BLOG ==========\n");
console.log(finalState.content);
