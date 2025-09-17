"use server";
import { google } from "googleapis";

interface OrderData {
  detailPesanan: string;
  total: number;
  panitia: string;
  customerName: string;
  customerPhone: string;
  status: string;
  timestamp: string;
}

export async function getSheetData(spreadsheetId: string, range: string) {
  const glAuth = new google.auth.GoogleAuth({
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
    credentials: {
      type: "service_account",
      project_id: process.env.GOOGLE_CLOUD_PROJECT_ID,
      private_key_id: process.env.GOOGLE_PRIVATE_KEY_ID,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      client_id: process.env.GOOGLE_CLIENT_ID,
      universe_domain: "googleapis.com",
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const glsheets = google.sheets({ version: "v4", auth: glAuth });

  const response = await glsheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });

  return response.data.values;
}

export async function writeOrderToSheet(orderData: OrderData) {
  // Add retry logic for better reliability
  const MAX_RETRIES = 3;
  const MAX_DELAY_MS = 8000; // Maximum delay of 8 seconds
  let lastError: Error | unknown;

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const glAuth = new google.auth.GoogleAuth({
        projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
        credentials: {
          type: "service_account",
          project_id: process.env.GOOGLE_CLOUD_PROJECT_ID,
          private_key_id: process.env.GOOGLE_PRIVATE_KEY_ID,
          private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
          client_email: process.env.GOOGLE_CLIENT_EMAIL,
          client_id: process.env.GOOGLE_CLIENT_ID,
          universe_domain: "googleapis.com",
        },
        scopes: ["https://www.googleapis.com/auth/spreadsheets"],
      });

      const glsheets = google.sheets({ version: "v4", auth: glAuth });
      const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;

      // Validate required environment variables
      if (!spreadsheetId) {
        throw new Error("GOOGLE_SPREADSHEET_ID is not configured");
      }

      // Prepare the data row with format: tanggal, nama, nomor hp, pesanan, total, panitia, status
      const values = [
        [
          orderData.timestamp,
          orderData.customerName,
          orderData.customerPhone,
          orderData.detailPesanan,
          `Rp ${orderData.total.toLocaleString()}`,
          orderData.panitia,
          orderData.status,
        ],
      ];

      // Write to the sheet with 7 columns
      const response = await glsheets.spreadsheets.values.append({
        spreadsheetId,
        range: "'Minggu 1'!A:G", // Use the actual sheet name with quotes for spaces
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: values,
        },
      });

      console.log("Order written to sheet successfully:", response.data);
      return { success: true, data: response.data };
    } catch (error) {
      lastError = error;
      console.error(`Attempt ${attempt + 1}/${MAX_RETRIES} failed:`, error);

      // If this is the last attempt, don't wait
      if (attempt === MAX_RETRIES - 1) {
        break;
      }

      // Wait before retrying (exponential backoff)
      const delayMs = Math.min(Math.pow(2, attempt) * 1000, MAX_DELAY_MS);
      console.log(`Retrying in ${delayMs}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  // If we get here, all retries failed
  console.error("All retry attempts failed:", lastError);
  return {
    success: false,
    error: lastError instanceof Error ? lastError.message : "Unknown error",
  };
}

export async function createHeaderRow() {
  try {
    const glAuth = new google.auth.GoogleAuth({
      projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
      credentials: {
        type: "service_account",
        project_id: process.env.GOOGLE_CLOUD_PROJECT_ID,
        private_key_id: process.env.GOOGLE_PRIVATE_KEY_ID,
        private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        client_id: process.env.GOOGLE_CLIENT_ID,
        universe_domain: "googleapis.com",
      },
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const glsheets = google.sheets({ version: "v4", auth: glAuth });
    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;

    // Create header with format: Tanggal, Nama, Nomor HP, Pesanan, Total, Panitia, Status
    const headerValues = [
      ["Tanggal", "Nama", "Nomor HP", "Pesanan", "Total", "Panitia", "Status"],
    ];

    await glsheets.spreadsheets.values.update({
      spreadsheetId,
      range: "'Minggu 1'!A1:G1", // Use the actual sheet name
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: headerValues,
      },
    });

    console.log("Header row created successfully");
    return { success: true };
  } catch (error) {
    console.error("Error creating header:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function getSheetInfo() {
  try {
    const glAuth = new google.auth.GoogleAuth({
      projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
      credentials: {
        type: "service_account",
        project_id: process.env.GOOGLE_CLOUD_PROJECT_ID,
        private_key_id: process.env.GOOGLE_PRIVATE_KEY_ID,
        private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
        client_email: process.env.GOOGLE_CLIENT_EMAIL,
        client_id: process.env.GOOGLE_CLIENT_ID,
        universe_domain: "googleapis.com",
      },
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const glsheets = google.sheets({ version: "v4", auth: glAuth });
    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;

    // Get spreadsheet metadata to see available sheets
    const sheetInfo = await glsheets.spreadsheets.get({
      spreadsheetId,
    });

    console.log(
      "Available sheets:",
      sheetInfo.data.sheets?.map((s) => s.properties?.title)
    );
    return { success: true, sheets: sheetInfo.data.sheets };
  } catch (error) {
    console.error("Error getting sheet info:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
