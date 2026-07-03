import React, { useState, useEffect } from "react";
import { materialTemplates } from "../materialsData";
import { CalculationLog } from "../types";
import { HelpCircle, Save, Sparkles, RefreshCw, Calculator as CalcIcon, Copy, Image, Check, Share2, FileSpreadsheet } from "lucide-react";
import PopUpCalculator from "./PopUpCalculator";

interface CalculatorProps {
  onSaveLog: (log: Omit<CalculationLog, "id" | "date" | "spreadsheetSynced">) => void;
  onAnalyze: (logData: any) => void;
  isAnalyzing: boolean;
  activeLog?: CalculationLog | null;
  logs?: CalculationLog[];
}

export default function Calculator({ onSaveLog, onAnalyze, isAnalyzing, activeLog, logs = [] }: CalculatorProps) {
  // Input States
  const [processName, setProcessName] = useState("");
  const [selectedTemplateKey, setSelectedTemplateKey] = useState("เศษอาหาร / ขยะอินทรีย์");
  const [unit, setUnit] = useState("kg");

  const [inputWeight, setInputWeight] = useState<number | "">(100);
  const [productWeight, setProductWeight] = useState<number | "">(75);
  const [wasteWeight, setWasteWeight] = useState<number | "">(20);
  const [recoveredWeight, setRecoveredWeight] = useState<number | "">(12);
  const [materialCost, setMaterialCost] = useState<number | "">("");

  // Advanced Mode - allows manual overriding of waste weight
  const [isAdvanced, setIsAdvanced] = useState(false);

  // Explanations modal / helper states
  const [showEFactorInfo, setShowEFactorInfo] = useState(false);
  const [showLossInfo, setShowLossInfo] = useState(false);

  // PopUp Calculator States
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [calcTarget, setCalcTarget] = useState<"input" | "product" | "cost" | null>(null);
  const [calcTitle, setCalcTitle] = useState("");
  const [calcInitial, setCalcInitial] = useState<number | "">("");
  const [calcUnit, setCalcUnit] = useState("");

  const openCalculator = (target: "input" | "product" | "cost") => {
    setCalcTarget(target);
    if (target === "input") {
      setCalcTitle("คำนวณ น้ำหนักวัตถุดิบตั้งต้น (Input)");
      setCalcInitial(inputWeight);
      setCalcUnit(unit);
    } else if (target === "product") {
      setCalcTitle("คำนวณ น้ำหนักผลผลิตที่ได้ (Product)");
      setCalcInitial(productWeight);
      setCalcUnit(unit);
    } else if (target === "cost") {
      setCalcTitle("คำนวณ ต้นทุนวัตถุดิบรวม (Total Cost)");
      setCalcInitial(materialCost);
      setCalcUnit("บาท");
    }
    setIsCalcOpen(true);
  };

  const handleCalcSave = (value: number) => {
    if (calcTarget === "input") {
      setInputWeight(value);
    } else if (calcTarget === "product") {
      setProductWeight(value);
    } else if (calcTarget === "cost") {
      setMaterialCost(value);
    }
  };

  // Populate form if active log changes
  useEffect(() => {
    if (activeLog) {
      setProcessName(activeLog.processName || "");
      setSelectedTemplateKey(activeLog.materialType || "custom");
      setUnit(activeLog.unit || "kg");
      setInputWeight(activeLog.inputWeight);
      setProductWeight(activeLog.productWeight);
      setWasteWeight(activeLog.wasteWeight);
      setRecoveredWeight(activeLog.recoveredWeight);
      setMaterialCost(activeLog.materialCost !== undefined ? activeLog.materialCost : "");
    }
  }, [activeLog]);

  // Auto-calculate waste weight if not in advanced mode
  useEffect(() => {
    if (!isAdvanced && inputWeight !== "" && productWeight !== "") {
      const calcWaste = Math.max(0, Number(inputWeight) - Number(productWeight));
      setWasteWeight(calcWaste);
    }
  }, [inputWeight, productWeight, isAdvanced]);

  // Handle template selection
  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const key = e.target.value;
    setSelectedTemplateKey(key);
    if (key !== "custom") {
      const template = materialTemplates[key];
      // When a template is loaded, optionally reset to some default values or just keep custom entries
    }
  };

  // Convert inputs to numbers safely
  const wInput = Number(inputWeight) || 0;
  const wProduct = Number(productWeight) || 0;
  const wWaste = Number(wasteWeight) || 0;
  const wRecovered = Number(recoveredWeight) || 0;
  const totalCost = Number(materialCost) || 0;

  // Real-time Calculations
  const yieldPercent = wInput > 0 ? (wProduct / wInput) * 100 : 0;
  const wastePercent = wInput > 0 ? (wWaste / wInput) * 100 : 0;
  
  // Unaccounted Material Loss
  const unaccountedLoss = Math.max(0, wInput - wProduct - wWaste);
  const lossPercent = wInput > 0 ? (unaccountedLoss / wInput) * 100 : 0;

  // Recovery rate from waste
  const recoveryPercent = wWaste > 0 ? (wRecovered / wWaste) * 100 : 0;

  // Net Waste & E-Factor
  const netWaste = Math.max(0, wWaste - wRecovered);
  const eFactor = wProduct > 0 ? netWaste / wProduct : 0;

  // Real-time Cost Calculations (True Cost after Waste)
  const rawCostPerUnit = wInput > 0 && totalCost > 0 ? totalCost / wInput : 0;
  const trueCostPerUnit = wProduct > 0 && totalCost > 0 ? totalCost / wProduct : 0;
  const costIncreasePercent = rawCostPerUnit > 0 ? ((trueCostPerUnit - rawCostPerUnit) / rawCostPerUnit) * 100 : 0;
  const wasteLossValue = wInput > 0 && totalCost > 0 ? (netWaste / wInput) * totalCost : 0;

  const handleExportCSV = () => {
    if (!logs || logs.length === 0) {
      alert("ไม่มีประวัติข้อมูลสำหรับการส่งออกในขณะนี้");
      return;
    }

    const headers = [
      "ID",
      "วันที่",
      "ชื่อกระบวนการ",
      "ประเภทวัสดุ",
      "น้ำหนักวัตถุดิบนำเข้า (Input)",
      "น้ำหนักผลผลิตสำเร็จรูป (Product)",
      "น้ำหนักของเสียเกิดขึ้น (Waste)",
      "น้ำหนักของเสียกู้คืนได้ (Recovered)",
      "ยิลด์อัตราผลผลิต % (Yield %)",
      "อัตราของเสีย % (Waste %)",
      "ยิลด์การกู้คืนของเสีย % (Recovery %)",
      "หน่วยวัดน้ำหนัก",
      "ดัชนี E-Factor",
      "ต้นทุนวัตถุดิบรวม (บาท)",
      "ต้นทุนจริงสุทธิหลังหัก Waste (บาท/หน่วย)"
    ];

    const rows = logs.map(log => [
      log.id,
      log.date,
      log.processName,
      log.materialType,
      log.inputWeight,
      log.productWeight,
      log.wasteWeight,
      log.recoveredWeight,
      log.yieldPercent.toFixed(2),
      log.wastePercent.toFixed(2),
      log.recoveryPercent.toFixed(2),
      log.unit,
      log.eFactor.toFixed(4),
      log.materialCost !== undefined ? log.materialCost : "-",
      log.trueCostPerUnit !== undefined ? log.trueCostPerUnit.toFixed(2) : "-"
    ]);

    const csvContent = "\uFEFF" + [
      headers.join(","),
      ...rows.map(row => row.map(value => {
        const valStr = String(value);
        if (valStr.includes(",") || valStr.includes("\"") || valStr.includes("\n")) {
          return `"${valStr.replace(/"/g, '""')}"`;
        }
        return valStr;
      }).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `YieldMaster_Logs_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Material Balance representation
  const activeTemplate = selectedTemplateKey !== "custom" ? materialTemplates[selectedTemplateKey] : null;

  // Get E-Factor Badge details
  const getEFactorStatus = (ef: number) => {
    if (ef === 0) return { label: "Zero Net Waste 🌟", color: "bg-emerald-50 text-emerald-700 border-emerald-200" };
    if (ef < 0.1) return { label: "ดีเยี่ยม (Excellent) 🌱", color: "bg-emerald-50 text-emerald-700 border-emerald-200" };
    if (ef <= 1.0) return { label: "ดีมาก (Very Good) ✅", color: "bg-teal-50 text-teal-700 border-teal-200" };
    if (ef <= 5.0) return { label: "ปานกลาง (Moderate) ⚠️", color: "bg-amber-50 text-amber-700 border-amber-200" };
    return { label: "ควรปรับปรุง (Needs Work) 🛑", color: "bg-rose-50 text-rose-700 border-rose-200" };
  };

  const efBadge = getEFactorStatus(eFactor);

  const handleReset = () => {
    setProcessName("");
    setSelectedTemplateKey("เศษอาหาร / ขยะอินทรีย์");
    setUnit("kg");
    setInputWeight(100);
    setProductWeight(75);
    setWasteWeight(20);
    setRecoveredWeight(12);
    setMaterialCost("");
    setIsAdvanced(false);
  };

  const handleSave = () => {
    if (wInput <= 0) {
      alert("กรุณากรอกน้ำหนักวัตถุดิบตั้งต้นให้มากกว่า 0");
      return;
    }
    if (wProduct + wWaste > wInput) {
      if (!confirm("ค่าน้ำหนักผลผลิตรวมกับของเสียมีค่ามากกว่าน้ำหนักวัตถุดิบตั้งต้น คุณต้องการบันทึกต่อไปหรือไม่?")) {
        return;
      }
    }

    onSaveLog({
      processName: processName || "กระบวนการทั่วไป",
      materialType: selectedTemplateKey === "custom" ? "กำหนดเอง" : selectedTemplateKey,
      inputWeight: wInput,
      productWeight: wProduct,
      wasteWeight: wWaste,
      recoveredWeight: wRecovered,
      yieldPercent,
      wastePercent,
      recoveryPercent,
      unit,
      eFactor,
      materialCost: materialCost !== "" ? Number(materialCost) : undefined,
      trueCostPerUnit: trueCostPerUnit > 0 ? trueCostPerUnit : undefined,
    });
  };

  const triggerAiAnalysis = () => {
    if (wInput <= 0) {
      alert("กรุณากรอกข้อมูลน้ำหนักก่อนให้ AI วิเคราะห์");
      return;
    }
    onAnalyze({
      processName: processName || "กระบวนการทั่วไป",
      materialType: selectedTemplateKey === "custom" ? "ทั่วไป/อื่นๆ" : selectedTemplateKey,
      inputWeight: wInput,
      productWeight: wProduct,
      wasteWeight: wWaste,
      recoveredWeight: wRecovered,
      yieldPercent,
      wastePercent,
      recoveryPercent,
      unit,
      eFactor,
      materialCost: materialCost !== "" ? Number(materialCost) : undefined,
      trueCostPerUnit: trueCostPerUnit > 0 ? trueCostPerUnit : undefined,
    });
  };

  // Summary and Image Export helpers
  const [copied, setCopied] = useState(false);

  const handleCopySummary = () => {
    const summaryText = `📊 *รายงานสมดุลมวลสารและต้นทุนหลังหักของเสีย* 📊
------------------------------------------
📁 *กระบวนการ:* ${processName || "ทั่วไป"}
🌾 *ประเภทเศษวัสดุ:* ${selectedTemplateKey === "custom" ? "กำหนดเอง" : selectedTemplateKey}
📅 *วันที่คำนวณ:* ${new Date().toLocaleDateString("th-TH")}
------------------------------------------
⚖️ *สมดุลน้ำหนักมวลสาร:*
- วัตถุดิบนำเข้า (Input): ${wInput} ${unit}
- ผลผลิตที่ได้ (Product): ${wProduct} ${unit}
- ของเสียที่เกิดขึ้น (Waste): ${wWaste} ${unit}
- ของเสียกู้คืน (Recovered): ${wRecovered} ${unit}
- อัตราผลผลิต (Net Product Yield): ${yieldPercent.toFixed(1)}%
- ดัชนีสิ่งแวดล้อม (E-Factor): ${eFactor.toFixed(3)} (ยิ่งต่ำยิ่งดี)

💰 *วิเคราะห์ข้อมูลต้นทุน:*
- ต้นทุนวัตถุดิบรวม: ${totalCost > 0 ? totalCost.toLocaleString("th-TH") + " บาท" : "-"}
- ต้นทุนวัตถุดิบตั้งต้นเฉลี่ย: ${rawCostPerUnit > 0 ? `${rawCostPerUnit.toFixed(2)} บาท/${unit}` : "-"}
- *ต้นทุนจริงสุทธิหลังหัก Waste (ราคาต่อหน่วยผลผลิตสุทธิ):* ${trueCostPerUnit > 0 ? `${trueCostPerUnit.toFixed(2)} บาท/${unit}` : "-"}
${trueCostPerUnit > 0 && rawCostPerUnit > 0 ? `⚠️ ของเสียส่งผลให้ต้นทุนต่อหน่วยผลผลิตเพิ่มขึ้น +${costIncreasePercent.toFixed(1)}%` : ""}
------------------------------------------
คำนวณดัชนี E-Factor สุทธิด้วยแอปพลิเคชัน Green Yield App ✨`;

    navigator.clipboard.writeText(summaryText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleExportImage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 620;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background gradient
    const grad = ctx.createLinearGradient(0, 0, 800, 620);
    grad.addColorStop(0, "#0f172a");
    grad.addColorStop(1, "#1e293b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 620);

    // Header
    ctx.fillStyle = "#10b981";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("WASTE & YIELD SUMMARY REPORT", 50, 60);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("รายงานสรุปดัชนีชี้วัดมวลสารและต้นทุนสเปคความยั่งยืน", 50, 90);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(50, 110);
    ctx.lineTo(750, 110);
    ctx.stroke();

    // Process Info
    ctx.fillStyle = "#94a3b8";
    ctx.font = "14px sans-serif";
    ctx.fillText("ชื่อกระบวนการ:", 50, 140);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(processName || "กระบวนการทั่วไป", 170, 140);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "14px sans-serif";
    ctx.fillText("ประเภทเศษวัสดุ:", 50, 170);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(selectedTemplateKey === "custom" ? "กำหนดเอง" : selectedTemplateKey, 170, 170);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "14px sans-serif";
    ctx.fillText("วันที่บันทึกข้อมูล:", 440, 140);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(new Date().toLocaleDateString("th-TH"), 560, 140);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "14px sans-serif";
    ctx.fillText("หน่วยที่วัด:", 440, 170);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(unit, 560, 170);

    // Box 1: Material Weight Balance
    ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
    ctx.fillRect(50, 200, 330, 180);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.strokeRect(50, 200, 330, 180);

    ctx.fillStyle = "#10b981";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("สมดุลน้ำหนักมวลสาร", 70, 230);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "13px sans-serif";
    ctx.fillText(`วัตถุดิบนำเข้า (Input):`, 70, 265);
    ctx.fillText(`ผลิตภัณฑ์ที่ได้ (Product):`, 70, 295);
    ctx.fillText(`ของเสียที่เกิด (Waste):`, 70, 325);
    ctx.fillText(`ของเสียกู้คืน (Recovered):`, 70, 355);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(`${wInput} ${unit}`, 260, 265);
    ctx.fillText(`${wProduct} ${unit}`, 260, 295);
    ctx.fillText(`${wWaste} ${unit}`, 260, 325);
    ctx.fillText(`${wRecovered} ${unit}`, 260, 355);

    // Box 2: Cost Analysis
    ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
    ctx.fillRect(410, 200, 340, 180);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.strokeRect(410, 200, 340, 180);

    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText("การวิเคราะห์ด้านต้นทุน (Cost)", 430, 230);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "13px sans-serif";
    ctx.fillText("ต้นทุนวัตถุดิบรวม:", 430, 265);
    ctx.fillText("ต้นทุนวัตถุดิบเฉลี่ยก่อนหัก:", 430, 295);
    ctx.fillText("ต้นทุนจริงหลังหัก Waste:", 430, 335);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(`${totalCost > 0 ? totalCost.toLocaleString("th-TH") : "-"} บาท`, 620, 265);
    ctx.fillText(`${rawCostPerUnit > 0 ? rawCostPerUnit.toFixed(2) : "-"} บาท/${unit}`, 620, 295);

    ctx.fillStyle = "#10b981";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(`${trueCostPerUnit > 0 ? trueCostPerUnit.toFixed(2) : "-"} บาท/${unit}`, 620, 335);

    // Highlight row
    ctx.fillStyle = "rgba(16, 185, 129, 0.08)";
    ctx.fillRect(50, 400, 700, 120);
    ctx.strokeStyle = "rgba(16, 185, 129, 0.2)";
    ctx.strokeRect(50, 400, 700, 120);

    ctx.fillStyle = "#10b981";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText("อัตราผลผลิตสำเร็จรูป (PRODUCT YIELD)", 80, 435);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText(`${yieldPercent.toFixed(1)}%`, 80, 485);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText("ดัชนีผลกระทบ E-FACTOR", 450, 435);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText(eFactor.toFixed(3), 450, 485);

    // Footer
    ctx.fillStyle = "#64748b";
    ctx.font = "11px sans-serif";
    ctx.fillText("สร้างโดยระบบคำนวณสมดุลมวลสารและต้นทุนความยั่งยืน", 50, 560);
    ctx.fillText(`เวลาส่งออก: ${new Date().toLocaleString("th-TH")}`, 450, 560);

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `WasteYield_Summary_${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      alert("ดาวน์โหลดรูปภาพสำเร็จรูป (กรุณาจับภาพหน้าจอ bento card บนสมาร์ทโฟนเพื่อส่ง LINE ได้เช่นกัน!)");
    }
  };

  return (
    <div className="space-y-5" id="calculator-section">
      {/* Input Parameters Card (Bento Card) */}
      <div className="bg-white rounded-[28px] p-6 shadow-sm border border-slate-200/80" id="inputs-card">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2.5 font-display">
            <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
              <CalcIcon className="w-4 h-4" />
            </div>
            เครื่องคำนวณ Yield
          </h2>
          <button 
            onClick={handleReset}
            className="text-xs text-slate-500 hover:text-emerald-600 flex items-center gap-1 transition-colors font-bold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            ล้างค่าใหม่
          </button>
        </div>

        <div className="space-y-4">
          {/* Process & Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wide">ชื่อกระบวนการ / หัวข้อ</label>
              <input
                type="text"
                placeholder="เช่น ผลิตแยมส้ม, กลั่นขยะพลาสติก"
                value={processName}
                onChange={(e) => setProcessName(e.target.value)}
                className="w-full text-sm font-bold bg-slate-50 border-2 border-slate-100/80 rounded-2xl py-3 px-4 text-slate-800 outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wide">หน่วยวัดน้ำหนัก</label>
              <div className="relative">
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full text-sm font-bold bg-slate-50 border-2 border-slate-100/80 rounded-2xl py-3 px-4 text-slate-700 outline-none focus:border-emerald-500 transition-colors appearance-none bg-white cursor-pointer"
                >
                  <option value="kg">กิโลกรัม (kg)</option>
                  <option value="g">กรัม (g)</option>
                  <option value="ton">ตัน (ton)</option>
                  <option value="lbs">ปอนด์ (lbs)</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>
          </div>

          {/* Material Template Selector */}
          <div>
            <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wide">ประเภทเศษวัสดุ / ของเสีย</label>
            <div className="relative">
              <select
                value={selectedTemplateKey}
                onChange={handleTemplateChange}
                className="w-full text-sm font-bold bg-slate-50 border-2 border-slate-100/80 rounded-2xl py-3.5 px-4 text-slate-700 outline-none focus:border-emerald-500 transition-colors appearance-none bg-white cursor-pointer"
              >
                {Object.keys(materialTemplates).map((key) => (
                  <option key={key} value={key}>
                    {key}
                  </option>
                ))}
                <option value="custom">กำหนดเอง (Custom / Other)</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-500">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          </div>

          {/* Template guidelines if selected */}
          {activeTemplate && (
            <div className="bg-emerald-50/70 rounded-2xl p-4 text-xs border border-emerald-100/80 text-emerald-900 space-y-1.5 leading-relaxed">
              <p>🎯 <strong>สัดส่วนอ้างอิง:</strong> ค่ายิลด์ที่ได้บ่อย: {activeTemplate.typicalYieldRange.min}-{activeTemplate.typicalYieldRange.max}% | ยิลด์กู้คืน: {activeTemplate.typicalRecoveryRate.min}-{activeTemplate.typicalRecoveryRate.max}%</p>
              <p className="text-emerald-800/90 font-medium">💡 <strong>แนวทางความยั่งยืน:</strong> {activeTemplate.sustainabilityTips}</p>
            </div>
          )}

          {/* Numeric Inputs Grid */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wide flex items-center justify-between">
                <span>วัตถุดิบตั้งต้น (Input)</span>
                <button
                  type="button"
                  onClick={() => openCalculator("input")}
                  className="text-[9px] px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md border border-slate-200/80 font-bold transition-all flex items-center gap-1 cursor-pointer"
                  title="เปิดเครื่องคิดเลข"
                >
                  <CalcIcon className="w-2.5 h-2.5" /> เครื่องคิดเลข
                </button>
              </label>
              <div className="relative">
                <input
                  type="text"
                  readOnly
                  value={inputWeight !== "" ? inputWeight : ""}
                  onClick={() => openCalculator("input")}
                  placeholder="แตะเพื่อคำนวณ"
                  className="w-full bg-slate-50 border-2 border-slate-100/80 rounded-2xl py-3 px-4 text-lg font-black text-slate-800 outline-none focus:border-emerald-500 transition-colors cursor-pointer"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 uppercase select-none pointer-events-none">{unit}</span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wide flex items-center justify-between">
                <span>ผลผลิตที่ได้ (Product)</span>
                <button
                  type="button"
                  onClick={() => openCalculator("product")}
                  className="text-[9px] px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md border border-slate-200/80 font-bold transition-all flex items-center gap-1 cursor-pointer"
                  title="เปิดเครื่องคิดเลข"
                >
                  <CalcIcon className="w-2.5 h-2.5" /> เครื่องคิดเลข
                </button>
              </label>
              <div className="relative">
                <input
                  type="text"
                  readOnly
                  value={productWeight !== "" ? productWeight : ""}
                  onClick={() => openCalculator("product")}
                  placeholder="แตะเพื่อคำนวณ"
                  className="w-full bg-slate-50 border-2 border-slate-100/80 rounded-2xl py-3 px-4 text-lg font-black text-slate-800 outline-none focus:border-emerald-500 transition-colors cursor-pointer"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 uppercase select-none pointer-events-none">{unit}</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wide">
                  ของเสียที่ได้ (Waste)
                </label>
                <button
                  type="button"
                  onClick={() => setIsAdvanced(!isAdvanced)}
                  className={`text-[9px] px-2 py-0.5 rounded-lg border font-bold transition-all cursor-pointer ${
                    isAdvanced ? "bg-amber-50 text-amber-600 border-amber-200" : "bg-slate-100 text-slate-500 border-slate-200"
                  }`}
                >
                  {isAdvanced ? "ปลดล็อคแล้ว 🔓" : "ล็อคอัตโนมัติ 🔒"}
                </button>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  disabled={!isAdvanced}
                  value={wasteWeight}
                  onChange={(e) => setWasteWeight(e.target.value === "" ? "" : Number(e.target.value))}
                  className={`w-full bg-slate-50 border-2 rounded-2xl py-3 px-4 text-lg font-black outline-none transition-colors ${
                    isAdvanced ? "border-amber-200 text-amber-600 focus:border-amber-500" : "border-slate-100/80 text-slate-400/80 cursor-not-allowed"
                  }`}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 uppercase">{unit}</span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wide">
                กู้คืนมาใช้ใหม่ (Recovered)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max={wWaste}
                  value={recoveredWeight}
                  onChange={(e) => setRecoveredWeight(e.target.value === "" ? "" : Number(e.target.value))}
                  className="w-full bg-slate-50 border-2 border-slate-100/80 rounded-2xl py-3 px-4 text-lg font-black text-slate-800 outline-none focus:border-emerald-500 transition-colors"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 uppercase">{unit}</span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wide flex items-center justify-between">
                <span>ต้นทุนวัตถุดิบรวม (Total Cost)</span>
                <button
                  type="button"
                  onClick={() => openCalculator("cost")}
                  className="text-[9px] px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md border border-slate-200/80 font-bold transition-all flex items-center gap-1 cursor-pointer"
                  title="เปิดเครื่องคิดเลข"
                >
                  <CalcIcon className="w-2.5 h-2.5" /> เครื่องคิดเลข
                </button>
              </label>
              <div className="relative">
                <input
                  type="text"
                  readOnly
                  placeholder="แตะระบุต้นทุน"
                  value={materialCost !== "" ? materialCost : ""}
                  onClick={() => openCalculator("cost")}
                  className="w-full bg-slate-50 border-2 border-slate-100/80 rounded-2xl py-3 px-4 text-lg font-black text-slate-800 outline-none focus:border-emerald-500 transition-colors cursor-pointer"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 uppercase select-none pointer-events-none">บาท</span>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wide">
                ราคาวัตถุดิบเฉลี่ยก่อนหัก (Raw Material Rate)
              </label>
              <div className="bg-slate-50 border-2 border-slate-100/80 rounded-2xl py-3 px-4 text-slate-800 font-extrabold flex items-center justify-between h-[52px]">
                <span className="text-sm">{rawCostPerUnit > 0 ? `${rawCostPerUnit.toFixed(2)} บาท / ${unit}` : "กรอกต้นทุนเพื่อคำนวณ"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Analysis Dashboard Card (Bento Card Layout) */}
      <div className="bg-white rounded-[28px] p-6 shadow-sm border border-slate-200/80 space-y-5" id="analysis-card">
        <h3 className="text-base font-extrabold text-slate-900 font-display">📊 ผลคำนวณและสัดส่วนวิเคราะห์</h3>

        {/* Emerald PRO Highlight Card */}
        <div className="bg-emerald-600 rounded-[24px] p-6 text-white flex flex-col justify-between shadow-xl shadow-emerald-100/50 relative overflow-hidden">
          <div>
            <div className="text-emerald-100 font-bold uppercase tracking-widest text-[10px] mb-1">อัตราผลผลิตสุทธิ (Net Product Yield)</div>
            <div className="text-5xl font-black font-display tracking-tight flex items-baseline">
              {yieldPercent.toFixed(1)}
              <span className="text-2xl font-light opacity-80 ml-0.5">%</span>
            </div>
          </div>
          
          <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-md mt-5">
            <div className="flex justify-between items-end">
              <div>
                <div className="text-[10px] text-emerald-100 uppercase font-extrabold mb-1">ผลผลิตสุทธิที่กู้คืนได้ (Net Yielded)</div>
                <div className="text-xl font-black">{wProduct.toFixed(1)} <span className="text-xs font-normal opacity-90">{unit}</span></div>
              </div>
              <div className="text-right text-emerald-200 text-[10px] font-bold">
                หมุนเวียนวัสดุสำเร็จ
              </div>
            </div>
          </div>
        </div>

        {/* True Cost after Waste Bento Card */}
        {totalCost <= 0 ? (
          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[24px] p-5 text-slate-500 text-center space-y-1.5">
            <p className="text-xs font-bold text-slate-700">💡 ต้องการคำนวณด้านการเงินและต้นทุนสุทธิ?</p>
            <p className="text-[11px] text-slate-400">กรอก "ต้นทุนวัตถุดิบรวม (Total Cost)" เพื่อวิเคราะห์ราคาต่อหน่วย, % ส่วนต่างที่บานปลาย และมูลค่าความสูญเสียจากของเสีย</p>
          </div>
        ) : (
          <div className="bg-slate-950 rounded-[24px] p-5 text-white flex flex-col justify-between shadow-xl shadow-slate-950/25 relative overflow-hidden border border-slate-800">
            <div className="absolute right-0 top-0 translate-x-1/3 -translate-y-1/3 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="mb-4">
              <div className="text-emerald-400 font-extrabold uppercase tracking-widest text-[9px] mb-1.5 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                วิเคราะห์เชิงการเงินและต้นทุนสุทธิ (Financial Metrics)
              </div>
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">ต้นทุนจริงสุทธิหลังหัก Waste ต่อหน่วย (Net Yield Cost)</h4>
              <div className="text-3xl font-black font-display tracking-tight text-emerald-400 flex items-baseline mt-0.5">
                {trueCostPerUnit.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                <span className="text-xs font-normal text-slate-400 ml-1.5">บาท / {unit}</span>
              </div>
              <p className="text-[9px] text-slate-400 mt-1">คำนวณจริงจากผลผลิตที่กู้คืนและหักกลบสัดส่วนของเสียเป็นมูลค่าจริงหน้างาน</p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3.5 border-t border-slate-800">
              <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-2">
                <span className="block text-[8px] text-slate-400 uppercase font-black leading-tight">ราคาต้นทุนดิบ</span>
                <span className="block text-xs font-extrabold text-slate-200 mt-0.5">
                  {rawCostPerUnit.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className="text-[8px] text-slate-500 block">บาท / {unit}</span>
              </div>

              <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-2">
                <span className="block text-[8px] text-slate-400 uppercase font-black leading-tight">ต้นทุนบานปลาย</span>
                <span className="block text-xs font-extrabold text-orange-400 mt-0.5">
                  +{costIncreasePercent.toFixed(1)}%
                </span>
                <span className="text-[8px] text-slate-500 block">Cost Overhead</span>
              </div>

              <div className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-2">
                <span className="block text-[8px] text-slate-400 uppercase font-black leading-tight">เงินสูญเปล่า</span>
                <span className="block text-xs font-extrabold text-rose-400 mt-0.5">
                  {wasteLossValue.toLocaleString("th-TH", { maximumFractionDigits: 1 })}
                </span>
                <span className="text-[8px] text-slate-500 block">บาท (Waste Loss)</span>
              </div>
            </div>
          </div>
        )}

        {/* E-Factor Callout */}
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase tracking-wider">
              ดัชนีผลกระทบ E-Factor
              <button onClick={() => setShowEFactorInfo(!showEFactorInfo)} className="text-slate-400 hover:text-emerald-600 cursor-pointer">
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="text-2xl font-black text-slate-800 mt-1 font-display">{eFactor.toFixed(3)}</div>
            <div className="text-[10px] text-slate-400 font-bold mt-0.5">(ของเสียสุทธิ {netWaste.toFixed(1)} {unit} ต่อผลิตภัณฑ์ 1 {unit})</div>
          </div>
          <div className="flex flex-col items-start sm:items-end">
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border uppercase tracking-wider ${efBadge.color}`}>
              {efBadge.label}
            </span>
            <span className="text-[9px] text-slate-400 mt-1 font-bold">ค่ายิ่งต่ำยิ่งเป็นมิตรต่อสิ่งแวดล้อม</span>
          </div>
        </div>

        {/* Explanatory notes if triggered */}
        {showEFactorInfo && (
          <div className="bg-amber-50/80 rounded-2xl p-4 text-xs text-amber-800 border border-amber-100 space-y-1.5 leading-relaxed">
            <p><strong>Environmental Factor (E-Factor)</strong> คือดัชนีชี้วัดความยั่งยืนในอุตสาหกรรม คำนวณจากน้ำหนักของของเสียสุทธิที่ปล่อยสู่สิ่งแวดล้อม (ของเสียลบปริมาณที่กู้คืนได้) หารด้วยน้ำหนักของผลิตภัณฑ์สำเร็จรูปที่ได้</p>
            <p>🎯 ค่า E-Factor ในฝันคือ 0 (Zero-Waste) หมายถึงของเสียทั้งหมดถูกนำกลับมาใช้ใหม่ได้อย่างสมบูรณ์แบบ</p>
          </div>
        )}

        {/* Main Metrics Progress Bars (Waste Breakdown style) */}
        <div className="space-y-4">
          {/* Yield % */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
              <span>ค่ายิลด์ผลิตภัณฑ์สำเร็จรูป (Product Yield)</span>
              <span className="font-extrabold text-emerald-600">{yieldPercent.toFixed(1)}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, yieldPercent)}%` }}></div>
            </div>
          </div>

          {/* Waste Rate % */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
              <span>อัตราการเกิดของเสีย (Waste Rate)</span>
              <span className="font-extrabold text-orange-500">{wastePercent.toFixed(1)}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-orange-400 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, wastePercent)}%` }}></div>
            </div>
          </div>

          {/* Recovery Rate % */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
              <span>ยิลด์การกู้คืนของเสีย (Recovery Yield / Recycling Efficiency)</span>
              <span className="font-extrabold text-indigo-600">{recoveryPercent.toFixed(1)}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, recoveryPercent)}%` }}></div>
            </div>
            <p className="text-[10px] text-slate-400 font-bold mt-1.5">สัดส่วนของเสียที่นำกลับมาใช้ประโยชน์ได้จริง จากของเสียทั้งหมด {wWaste} {unit}</p>
          </div>

          {/* Unaccounted Loss Rate % */}
          {unaccountedLoss > 0 && (
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-1.5">
                <span className="flex items-center gap-1">
                  การสูญหายอื่น ๆ (Loss)
                  <button onClick={() => setShowLossInfo(!showLossInfo)} className="text-slate-400 hover:text-rose-500 cursor-pointer">
                    <HelpCircle className="w-3 h-3" />
                  </button>
                </span>
                <span className="font-extrabold text-red-400">{lossPercent.toFixed(1)}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-red-400 rounded-full transition-all duration-500" style={{ width: `${Math.min(100, lossPercent)}%` }}></div>
              </div>
              <p className="text-[10px] text-red-400/80 font-bold mt-1.5">สูญหายลอยไปในอากาศ น้ำ หรือสารปนเปื้อนที่ตรวจสอบไม่ได้ {unaccountedLoss.toFixed(1)} {unit}</p>
            </div>
          )}

          {showLossInfo && (
            <div className="bg-rose-50 rounded-2xl p-4 text-xs text-rose-800 border border-rose-100 space-y-1.5 leading-relaxed">
              <p><strong>น้ำหนักสูญหาย (Unaccounted Loss)</strong> เกิดจากความแตกต่างของวัตถุดิบตั้งต้น หักลบด้วยผลผลิตและของเสียที่คุณระบุจริง</p>
              <p>มักเกิดจากการระเหยของน้ำหรือก๊าซ ฝุ่นละอองที่ลอยออกจากเครื่องจักร หรือการรั่วไหลเล็ก ๆ น้อย ๆ ในระบบท่อลำเลียง</p>
            </div>
          )}
        </div>

        {/* Visual Balance Bar (Slick Mobile Visualization) */}
        <div className="space-y-2 pt-2">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">แผนผังสมดุลมวลสาร (Material Balance Diagram)</span>
          <div className="h-6 rounded-xl overflow-hidden flex text-white text-[10px] font-bold shadow-sm">
            {wProduct > 0 && (
              <div 
                className="bg-emerald-500 h-full flex items-center justify-center transition-all duration-300 relative group"
                style={{ flexGrow: wProduct }}
                title={`ผลผลิต: ${yieldPercent.toFixed(1)}%`}
              >
                <span>{yieldPercent > 12 ? `ผลผลิต ${yieldPercent.toFixed(0)}%` : ""}</span>
              </div>
            )}
            {wRecovered > 0 && (
              <div 
                className="bg-indigo-500 h-full flex items-center justify-center transition-all duration-300"
                style={{ flexGrow: wRecovered }}
                title={`กู้คืน: ${(wRecovered/wInput * 100).toFixed(1)}%`}
              >
                <span>{((wRecovered/wInput)*100) > 12 ? `กู้คืน ${((wRecovered/wInput)*100).toFixed(0)}%` : ""}</span>
              </div>
            )}
            {netWaste > 0 && (
              <div 
                className="bg-amber-500 h-full flex items-center justify-center transition-all duration-300"
                style={{ flexGrow: netWaste }}
                title={`ปล่อยทิ้งสุทธิ: ${(netWaste/wInput * 100).toFixed(1)}%`}
              >
                <span>{((netWaste/wInput)*100) > 12 ? `ขยะ ${(netWaste/wInput * 100).toFixed(0)}%` : ""}</span>
              </div>
            )}
            {unaccountedLoss > 0 && (
              <div 
                className="bg-red-400 h-full flex items-center justify-center transition-all duration-300"
                style={{ flexGrow: unaccountedLoss }}
                title={`สูญหายอื่น ๆ: ${lossPercent.toFixed(1)}%`}
              >
                <span>{lossPercent > 12 ? `สูญหาย ${lossPercent.toFixed(0)}%` : ""}</span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 pt-1 justify-center font-bold">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block"></span> ผลผลิต</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-indigo-500 inline-block"></span> ของเสียกู้คืนได้</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-amber-500 inline-block"></span> ของเสียทิ้งสุทธิ</span>
            {unaccountedLoss > 0 && (
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-red-400 inline-block"></span> สูญหาย/ระเหย</span>
            )}
          </div>
        </div>

        {/* Action Buttons (Bento Style Action buttons) */}
        <div className="grid grid-cols-2 gap-3 pt-3">
          <button
            onClick={handleSave}
            className="flex items-center justify-center gap-2 py-4 px-4 rounded-2xl border-2 border-slate-200 text-slate-800 font-extrabold text-sm hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer shadow-sm font-sans"
          >
            <Save className="w-4 h-4 text-slate-600" />
            บันทึกประวัติ
          </button>

          <button
            onClick={triggerAiAnalysis}
            disabled={isAnalyzing}
            className="flex items-center justify-center gap-2 py-4 px-4 rounded-2xl bg-slate-900 text-white font-extrabold text-sm hover:bg-slate-800 active:scale-98 transition-all shadow-lg shadow-slate-200 cursor-pointer disabled:opacity-50 font-sans"
          >
            <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
            {isAnalyzing ? "กำลังวิเคราะห์..." : "วิเคราะห์ด้วย AI ✨"}
          </button>
        </div>

        {/* Share & Copy Reports Section */}
        <div className="border-t border-slate-100 pt-4 space-y-3">
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider">📤 บันทึก & ส่งออกผลงาน (Export & Share Module)</div>
          <div className="grid grid-cols-1 gap-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleCopySummary}
                className={`flex items-center justify-center gap-1.5 py-3.5 px-4 rounded-2xl font-extrabold text-xs transition-all cursor-pointer shadow-sm ${
                  copied 
                    ? "bg-emerald-50 border-2 border-emerald-500 text-emerald-700 animate-pulse" 
                    : "bg-white border-2 border-slate-200 text-slate-700 hover:bg-slate-50 active:bg-slate-100"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    คัดลอกสำเร็จแล้ว!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-emerald-500" />
                    คัดลอกสรุปส่ง LINE 💬
                  </>
                )}
              </button>

              <button
                onClick={handleExportImage}
                className="flex items-center justify-center gap-1.5 py-3.5 px-4 rounded-2xl bg-indigo-50 border-2 border-indigo-100 text-indigo-700 font-extrabold text-xs hover:bg-indigo-100/50 active:bg-indigo-100 transition-colors cursor-pointer shadow-sm"
              >
                <Image className="w-4 h-4 text-indigo-500" />
                บันทึกรูปภาพ (.PNG) 📸
              </button>
            </div>

            <button
              onClick={handleExportCSV}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-slate-50 border-2 border-slate-200/80 text-slate-700 font-extrabold text-xs hover:bg-slate-100 active:bg-slate-200/50 transition-colors cursor-pointer shadow-sm"
            >
              <FileSpreadsheet className="w-4 h-4 text-slate-500" />
              ส่งออกรายงานข้อมูลทั้งหมดเป็นไฟล์ CSV/Excel (ภาษาไทย UTF-8) 📊
            </button>
          </div>
        </div>
      </div>

      {/* PopUp Calculator Modal */}
      {isCalcOpen && (
        <PopUpCalculator
          isOpen={isCalcOpen}
          onClose={() => setIsCalcOpen(false)}
          onSave={handleCalcSave}
          initialValue={calcInitial}
          title={calcTitle}
          unit={calcUnit}
        />
      )}
    </div>
  );
}
