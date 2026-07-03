import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini AI client to prevent startup crashes if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("Missing GEMINI_API_KEY environment variable. Please configure it in the Secrets panel.");
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

// API Endpoint for Waste and Yield Analysis
app.post("/api/analyze-waste", async (req, res) => {
  try {
    const {
      materialType,
      processName,
      inputWeight,
      productWeight,
      wasteWeight,
      recoveredWeight,
      yieldPercent,
      wastePercent,
      recoveryPercent,
      unit
    } = req.body;

    const ai = getGeminiClient();

    const prompt = `คุณคือวิศวกรโรงงานสีเขียวและผู้เชี่ยวชาญด้านการจัดการของเสียและการเพิ่มประสิทธิภาพกระบวนการ (Green Engineer & Lean Waste Specialist)
ผู้ใช้ได้ทำการคำนวณค่ายิลด์ (Yield) และของเสีย (Waste) จากกระบวนการผลิตของเขา ดังนี้:
- ชื่อกระบวนการ: ${processName || "ทั่วไป"}
- ประเภทวัสดุ/ของเสีย: ${materialType || "ไม่ได้ระบุ"}
- วัตถุดิบตั้งต้น (Input): ${inputWeight} ${unit}
- ผลิตภัณฑ์ที่ได้ (Product Output): ${productWeight} ${unit} (คิดเป็น ${yieldPercent}% ของวัตถุดิบตั้งต้น)
- ของเสียที่เกิดขึ้น (Waste Output): ${wasteWeight} ${unit} (คิดเป็น ${wastePercent}% ของวัตถุดิบตั้งต้น)
- ของเสียที่กู้คืนกลับมาได้ (Recovered Amount): ${recoveredWeight} ${unit} (คิดเป็นยิลด์การกู้คืน/รีไซเคิลของเสีย: ${recoveryPercent}% ของของเสียทั้งหมด)

โปรดวิเคราะห์ข้อมูลเหล่านี้และให้คำแนะนำในภาษาไทยที่สั้นกระชับ เป็นรูปธรรม และนำไปปฏิบัติได้จริง (Actionable advice) โดยแบ่งเป็นหัวข้อดังนี้:
1. 📊 **การประเมินสถานะปัจจุบัน**: ประเมินค่ายิลด์และการสูญเสียนี้ว่าอยู่ในระดับที่ดีหรือควรปรับปรุงเมื่อเทียบกับมาตรฐานอุตสาหกรรม
2. 💡 **แนวทางลดของเสียที่ต้นทาง (Waste Reduction)**: แนะนำวิธีปรับปรุงในกระบวนการเพื่อลดของเสียให้เหลือน้อยที่สุด
3. 🔄 **แนวทางเพิ่มยิลด์การกู้คืน (Recovery & Recycling Optimization)**: แนะนำวิธีการทางกายภาพหรือเคมีเฉพาะสำหรับประเภทวัสดุ "${materialType}" เพื่อนำของเสียนี้กลับมาใช้ใหม่ให้ได้ประสิทธิภาพสูงสุด
4. 🌱 **มุมมองความยั่งยืน (Green Impact)**: ประเมินผลกระทบเชิงสิ่งแวดล้อม (เช่น E-factor หรือ Carbon Footprint แบบสังเขป) และประโยชน์ที่จะได้

ตอบกลับด้วยรูปแบบ Markdown ที่จัดรูปแบบสวยงามสำหรับอ่านง่ายบนหน้าจอมือถือ (ใช้ Bullet points และไอคอนที่เหมาะสม) ไม่เวิ่นเว้อ`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    res.json({
      success: true,
      analysis: response.text || "ไม่สามารถดึงข้อมูลบทวิเคราะห์ได้ในขณะนี้"
    });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "เกิดข้อผิดพลาดในการเชื่อมต่อกับระบบวิเคราะห์ AI"
    });
  }
});

// Configure Vite middleware or static serving
async function setupVite() {
  const distPath = path.join(process.cwd(), "dist");
  const hasBuild = fs.existsSync(path.join(distPath, "index.html"));

  if (process.env.NODE_ENV !== "production" || !hasBuild) {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode serving static dist...");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

setupVite().catch((err) => {
  console.error("Failed to boot server:", err);
});
