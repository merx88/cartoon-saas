import { StateGraph, START, END, Annotation } from "@langchain/langgraph";
import { DexyClient } from "@dexy-ai/agent-sdk";

export const StateAnnotation = Annotation.Root({
  topic: Annotation<string>(),
  researchResult: Annotation<string>(),
  cartoonResult: Annotation<string>(),
});

export type GraphState = typeof StateAnnotation.State;

const dexy = new DexyClient({
  apiKey: process.env.DEXY_API_KEY!,
  baseURL: "http://localhost:3000",
  debug: true,
});

export async function researchNode(
  state: GraphState
): Promise<Partial<GraphState>> {
  const topic = state.topic;

  const search = await dexy.search({ prompt: "Best agent for research" });
  const exec = await dexy.execute({
    agentId: search.agentId,
    input: topic,
  });

  return {
    researchResult: exec.output,
  };
}

export async function cartoonNode(
  state: GraphState
): Promise<Partial<GraphState>> {
  const baseText = state.researchResult;

  const search = await dexy.search({
    prompt: "Best agent for cartoon",
  });
  const exec = await dexy.execute({
    agentId: search.agentId,
    input: `${baseText}`,
  });

  return {
    cartoonResult: exec.output,
  };
}

export function runExplainComicGraph() {
  const graph = new StateGraph(StateAnnotation)
    .addNode("researchNode", researchNode)
    .addNode("cartoonNode", cartoonNode)
    .addEdge(START, "researchNode")
    .addEdge("researchNode", "cartoonNode")
    .addEdge("cartoonNode", END)
    .compile();

  return graph;
}
