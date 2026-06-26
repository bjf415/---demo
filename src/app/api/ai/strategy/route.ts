import { NextResponse } from "next/server";
import { generateGrowthStrategy } from "@/services/mock-ai";

export async function GET() {
  const strategy = await generateGrowthStrategy();
  return NextResponse.json(strategy);
}
