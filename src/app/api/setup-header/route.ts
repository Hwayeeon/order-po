import { NextRequest, NextResponse } from "next/server";
import { createHeaderRow } from "../google-sheets.action";

export async function POST(request: NextRequest) {
  try {
    const result = await createHeaderRow();

    if (result.success) {
      return NextResponse.json(
        { message: "Header row created successfully" },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { error: "Failed to create header", details: result.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
