import { NextRequest, NextResponse } from "next/server";
import { analyzeRequestSchema } from "@/lib/schemas";
import { runAnalysis } from "@/lib/analysis";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const parsed = analyzeRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const { resume, jobDescription } = parsed.data;

  // Swap this line for a real LLM call when you're ready — the return
  // shape (AnalysisResult) is the only contract the UI depends on.
  const result = runAnalysis(resume, jobDescription);

  return NextResponse.json(result, { status: 200 });
}
