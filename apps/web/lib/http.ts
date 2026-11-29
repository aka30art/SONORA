import { RuleViolation } from "@sonora/blueprint";
import { NextResponse } from "next/server";

export async function handle<T>(fn: () => Promise<T>) {
  try {
    const data = await fn();
    if (data === null || data === undefined) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(data);
  } catch (e) {
    if (e instanceof RuleViolation) return NextResponse.json({ error: e.message, code: e.code }, { status: 422 });
    console.error(e);
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
