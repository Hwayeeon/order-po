import { NextRequest, NextResponse } from "next/server";
import { writeOrderToSheet } from "../google-sheets.action";

// Input sanitization helper
function sanitizeInput(input: string): string {
  if (typeof input !== "string") return "";
  return input
    .trim()
    .replace(/[<>'"&]/g, "") // Remove potentially dangerous characters
    .slice(0, 500); // Limit length
}

// Phone number validation helper
function validatePhoneNumber(phone: string): boolean {
  const phoneRegex = /^(\+62|62|0)[\d\-\s()]{8,15}$/;
  const cleanPhone = phone.replace(/[\s\-()]/g, "");
  return phoneRegex.test(phone) && cleanPhone.length >= 9;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { detailPesanan, total, panitia, customerName, customerPhone } = body;

    // Validate and sanitize inputs
    if (
      !detailPesanan ||
      !total ||
      !panitia ||
      !customerName ||
      !customerPhone
    ) {
      return NextResponse.json(
        {
          error:
            "Missing required fields: detailPesanan, total, panitia, customerName, customerPhone",
        },
        { status: 400 }
      );
    }

    // Additional validation
    const sanitizedName = sanitizeInput(customerName);
    const sanitizedPhone = sanitizeInput(customerPhone);
    const sanitizedPanitia = sanitizeInput(panitia);

    if (!sanitizedName || sanitizedName.length < 2) {
      return NextResponse.json(
        { error: "Invalid customer name" },
        { status: 400 }
      );
    }

    if (!validatePhoneNumber(sanitizedPhone)) {
      return NextResponse.json(
        { error: "Invalid phone number format" },
        { status: 400 }
      );
    }

    if (typeof total !== "number" || total <= 0) {
      return NextResponse.json(
        { error: "Invalid total amount" },
        { status: 400 }
      );
    }

    const orderData = {
      detailPesanan: sanitizeInput(detailPesanan),
      total,
      panitia: sanitizedPanitia,
      customerName: sanitizedName,
      customerPhone: sanitizedPhone,
      status: "Belum Bayar",
      timestamp: new Date().toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    };

    const result = await writeOrderToSheet(orderData);

    if (result && result.success) {
      return NextResponse.json(
        { message: "Order successfully recorded", data: result.data },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        {
          error: "Failed to record order",
          details: result?.error || "Unknown error",
        },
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
