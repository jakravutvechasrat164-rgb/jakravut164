import { CalculationLog } from "./types";

// Base Google API endpoints
const SHEETS_API_URL = "https://sheets.googleapis.com/v4/spreadsheets";
const DRIVE_API_URL = "https://www.googleapis.com/drive/v3/files";

/**
 * List the user's spreadsheets from Google Drive
 */
export async function listSpreadsheets(accessToken: string): Promise<Array<{ id: string; name: string }>> {
  try {
    const q = encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false");
    const response = await fetch(`${DRIVE_API_URL}?q=${q}&orderBy=modifiedTime desc&pageSize=20&fields=files(id,name)`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || "Failed to list spreadsheets from Drive.");
    }

    const data = await response.json();
    return data.files || [];
  } catch (error) {
    console.error("List Spreadsheets Error:", error);
    throw error;
  }
}

/**
 * Create a new spreadsheet in the user's Google Drive with default headers
 */
export async function createWasteYieldSpreadsheet(
  accessToken: string,
  title: string = "บันทึกการคำนวณยิลด์และของเสีย (Waste & Yield Logs)"
): Promise<{ id: string; url: string }> {
  try {
    // 1. Create Spreadsheet
    const response = await fetch(SHEETS_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        properties: {
          title: title,
        },
        sheets: [
          {
            properties: {
              title: "ประวัติการคำนวณ",
              gridProperties: {
                rowCount: 1000,
                columnCount: 20,
                frozenRowCount: 1, // Freeze the first row for better viewing
              },
            },
          },
        ],
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || "Failed to create spreadsheet.");
    }

    const sheetData = await response.json();
    const spreadsheetId = sheetData.spreadsheetId;
    const spreadsheetUrl = sheetData.spreadsheetUrl;

    // 2. Initialize Headers
    const headers = [
      "ID",
      "วันที่บันทึก",
      "ชื่อกระบวนการ/หัวข้อ",
      "ประเภทวัสดุ/ของเสีย",
      "วัตถุดิบตั้งต้น (Input)",
      "ผลิตภัณฑ์ที่ได้ (Product Output)",
      "ค่ายิลด์ผลิตภัณฑ์ (Yield %)",
      "ของเสียที่เกิดขึ้น (Waste Output)",
      "อัตราของเสีย (Waste %)",
      "ของเสียที่กู้คืนได้ (Recovered)",
      "ยิลด์การกู้คืนของเสีย (Recovery Yield %)",
      "ดัชนี E-Factor (ของเสียสุทธิ/ผลผลิต)",
      "หน่วยวัด",
      "ต้นทุนวัตถุดิบรวม (บาท)",
      "ต้นทุนจริงสุทธิหลังหัก Waste (บาท/หน่วย)",
      "คำแนะนำจาก AI"
    ];

    await appendRowToSpreadsheet(accessToken, spreadsheetId, "ประวัติการคำนวณ", headers);

    return {
      id: spreadsheetId,
      url: spreadsheetUrl,
    };
  } catch (error) {
    console.error("Create Spreadsheet Error:", error);
    throw error;
  }
}

/**
 * Append a row of data to a specific sheet in a Google Spreadsheet
 */
export async function appendRowToSpreadsheet(
  accessToken: string,
  spreadsheetId: string,
  range: string,
  values: string[]
): Promise<void> {
  try {
    const url = `${SHEETS_API_URL}/${spreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        values: [values],
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error?.message || "Failed to append data to spreadsheet.");
    }
  } catch (error) {
    console.error("Append Row Error:", error);
    throw error;
  }
}

/**
 * Sync a list of CalculationLogs to Google Sheets (appends only unsynced logs)
 */
export async function syncLogsToSpreadsheet(
  accessToken: string,
  spreadsheetId: string,
  logs: CalculationLog[],
  onProgress?: (index: number, total: number) => void
): Promise<CalculationLog[]> {
  const updatedLogs = [...logs];
  const unsyncedLogs = updatedLogs.filter((log) => !log.spreadsheetSynced);

  for (let i = 0; i < unsyncedLogs.length; i++) {
    const log = unsyncedLogs[i];
    const logIndex = updatedLogs.findIndex((l) => l.id === log.id);

    if (logIndex === -1) continue;

    // Standardize inputs for spreadsheet cells
    const rowValues = [
      log.id,
      log.date,
      log.processName || "ทั่วไป",
      log.materialType || "อื่นๆ",
      log.inputWeight.toString(),
      log.productWeight.toString(),
      `${log.yieldPercent.toFixed(2)}%`,
      log.wasteWeight.toString(),
      `${log.wastePercent.toFixed(2)}%`,
      log.recoveredWeight.toString(),
      `${log.recoveryPercent.toFixed(2)}%`,
      log.eFactor.toFixed(3),
      log.unit,
      log.materialCost !== undefined ? log.materialCost.toString() : "-",
      log.trueCostPerUnit !== undefined ? log.trueCostPerUnit.toFixed(2) : "-",
      log.analysis || "ไม่มี"
    ];

    try {
      await appendRowToSpreadsheet(accessToken, spreadsheetId, "ประวัติการคำนวณ!A:P", rowValues);
      updatedLogs[logIndex] = {
        ...log,
        spreadsheetSynced: true,
        spreadsheetId: spreadsheetId,
      };
    } catch (err) {
      console.error(`Failed to sync log ${log.id}:`, err);
      // Stop on first failure to prevent state mismatch
      throw err;
    }

    if (onProgress) {
      onProgress(i + 1, unsyncedLogs.length);
    }
  }

  return updatedLogs;
}
