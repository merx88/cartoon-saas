import { NextRequest, NextResponse } from "next/server";
import {
  runExplainComicGraph,
  type GraphState,
} from "@/agents/research-comic-agent/graph";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));

    const query: string | undefined = body.query;

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { ok: false, error: "Please provide a non-empty 'query' string." },
        { status: 400 }
      );
    }

    const graph = runExplainComicGraph();

    const initialState: Partial<GraphState> = { topic: query };

    const finalState = (await graph.invoke(initialState)) as GraphState;

    if (!finalState.cartoonResult) {
      return NextResponse.json(
        {
          ok: false,
          error: "cartoonResult is missing from graph state.",
        },
        { status: 500 }
      );
    }

    let cartoon: any;
    try {
      cartoon = JSON.parse(finalState.cartoonResult);
    } catch (e) {
      console.error("Failed to parse cartoonResult:", finalState.cartoonResult);
      return NextResponse.json(
        {
          ok: false,
          error: "cartoonResult is not valid JSON.",
        },
        { status: 500 }
      );
    }

    const base64: string | undefined =
      cartoon?.imageBase64?.imageBase64 ?? undefined;

    if (!base64) {
      return NextResponse.json(
        {
          ok: false,
          error: "No base64 image found in cartoonResult.",
        },
        { status: 500 }
      );
    }

    const dataUrl = `data:image/png;base64,${base64}`;

    return NextResponse.json(
      {
        ok: true,
        topic: cartoon?.scenario?.topic || query,
        imageBase64: dataUrl,
      },
      { status: 200 }
    );
  } catch (err: any) {
    console.error("agent api error", err);

    return NextResponse.json(
      {
        ok: false,
        error: err?.message ?? "Unknown error",
      },
      { status: 500 }
    );
  }
}
