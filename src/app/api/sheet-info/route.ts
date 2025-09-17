import { NextRequest, NextResponse } from "next/server";
import { getSheetInfo } from "../google-sheets.action";

export async function GET(request: NextRequest) {
  try {
    const result = await getSheetInfo();

    if (result.success) {
      return NextResponse.json(
        { message: "Sheet info retrieved", sheets: result.sheets },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { error: "Failed to get sheet info", details: result.error },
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
