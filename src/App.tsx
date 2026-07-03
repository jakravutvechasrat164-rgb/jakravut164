import React, { useState, useEffect } from "react";
import Calculator from "./components/Calculator";
import LogsHistory from "./components/LogsHistory";
import AiAdvisor from "./components/AiAdvisor";
import SheetsSync from "./components/SheetsSync";
import { CalculationLog } from "./types";
import { Leaf, Sparkles, FileSpreadsheet, Calculator as CalcIcon, HelpCircle, Database, CloudLightning } from "lucide-react";
import { User } from "firebase/auth";
import { initAuth } from "./firebaseAuth";
import { fetchUserLogs, saveLogToFirestore, deleteLogFromFirestore } from "./firestoreService";

// Initial real-world examples to provide instant value
const INITIAL_LOGS: CalculationLog[] = [
  {
    id: "ex-1",
    date: "2026-07-02 14:15",
    processName: "รีไซเคิลขวดน้ำพลาสติก PET",
    materialType: "ขยะพลาสติก (PET/HDPE/PP)",
    inputWeight: 500,
    productWeight: 380,
    wasteWeight: 120,
    recoveredWeight: 96,
    yieldPercent: 76.0,
    wastePercent: 24.0,
    recoveryPercent: 80.0,
    unit: "kg",
    eFactor: 0.063, // (120 - 96) / 380
    spreadsheetSynced: false,
    analysis: `### 📊 การประเมินสถานะปัจจุบัน
ค่ายิลด์ผลิตภัณฑ์สำเร็จรูปอยู่ที่ **76.0%** และค่า **E-Factor อยู่ในเกณฑ์ดีเยี่ยม (Excellent: 0.063)** ซึ่งถือเป็นระดับที่ดีมากสำหรับอุตสาหกรรมแปรรูปเม็ดพลาสติกรีไซเคิล

### 💡 แนวทางลดของเสียที่ต้นทาง (Waste Reduction)
*   **การลดเศษครีบและหัวฉีด**: ตรวจสอบหัวรีดความร้อน (Extruder nozzle) เพื่อควบคุมความหนืดและลดการรั่วซึมของพลาสติกหลอมเหลว
*   **ปรับแต่งอุณหภูมิโมลด์**: ควบคุมความร้อนในแม่พิมพ์รีดเม็ดให้เสถียรเพื่อป้องกันการเกิดพลาสติกกรอบแตกไหม้เกรียม

### 🔄 แนวทางเพิ่มยิลด์การกู้คืน (Recovery & Recycling)
*   **การคัดแยกวัสดุส่วนเกิน**: นำเศษพลาสติกชนิดอื่น เช่น ฝาเกลียว (HDPE) หรือฟิล์มฉลากหุ้ม (PP) ที่แยกตัวจากบ่อน้ำคัดแยกความหนาแน่น นำไปล้างทำความสะอาดและบดหยาบเพื่อขายให้โรงงานผลิตสินค้าเกรดรองลงมา
*   **การอัดซ้ำแบบระมัดระวัง**: นำส่วนหัวฉีด (Purged plastic) มาบดละเอียดแล้วป้อนกลับเข้าเครื่องผลิตในอัตราส่วนไม่เกิน 15% ร่วมกับเม็ดใหม่เพื่อไม่ให้เสียคุณสมบัติทางกายภาพ

### 🌱 มุมมองความยั่งยืน (Green Impact)
*   การลด E-Factor ลงมาเหลือเพียง 0.063 ช่วยลดปริมาณคาร์บอนฟุตพริ้นท์ลงกว่า 65% เมื่อเทียบกับการใช้พลาสติกบริสุทธิ์ (Virgin PET) และลดค่าใช้จ่ายการส่งของเสียไปฝังกลบได้อย่างเด่นชัด`
  },
  {
    id: "ex-2",
    date: "2026-07-01 10:30",
    processName: "หมักปุ๋ยกากกาแฟอินทรีย์",
    materialType: "เศษอาหาร / ขยะอินทรีย์",
    inputWeight: 120,
    productWeight: 18,
    wasteWeight: 102,
    recoveredWeight: 81.6,
    yieldPercent: 15.0,
    wastePercent: 85.0,
    recoveryPercent: 80.0,
    unit: "kg",
    eFactor: 1.133, // (102 - 81.6) / 18
    spreadsheetSynced: false,
    analysis: `### 📊 การประเมินสถานะปัจจุบัน
ค่ายิลด์ปุ๋ยหมักแห้งอยู่ที่ **15.0%** ของน้ำหนักกากสดเริ่มต้น ซึ่งถือเป็นเรื่องปกติเนื่องจากกากกาแฟมีความชื้นสูงถึง 70-80% ดัชนี **E-Factor อยู่ในระดับดีมาก (Very Good: 1.13)** เนื่องจากคุณกู้คืนของเหลวและกากส่วนเกินไปทำประโยชน์อื่นได้ถึง 80%

### 💡 แนวทางลดของเสียที่ต้นทาง (Waste Reduction)
*   **การไล่น้ำล่วงหน้า**: บีบคั้นน้ำหรืออบแห้งด้วยแสงแดด (Solar Drying) ก่อนเข้าระบบหมัก เพื่อประหยัดพลังงานความร้อนในขั้นตอนสลายตัวและควบคุมอัตรา C/N Ratio ให้เสถียร

### 🔄 แนวทางเพิ่มยิลด์การกู้คืน (Recovery & Recycling)
*   **ทำก๊าซชีวภาพ**: นำของเหลวที่ได้จากการคั้นกากกาแฟ (Wastewater rich in organics) ไปหมักในถังหมักไร้อากาศ (Anaerobic Digester) เพื่อผลิตก๊าซมีเทนสำหรับเตาต้มน้ำ
*   **สารดับกลิ่นและดูดซับความชื้น**: บดตะกอนกากกาแฟที่เหลือจากการหมักแห้ง นำไปทำเป็นเม็ดชีวมวลอัดแข็งสำหรับเป็นเชื้อเพลิงพลังงานความร้อนสูง หรือผลิตเป็นวัสดุดูดซับกลิ่นในคอกสัตว์

### 🌱 มุมมองความยั่งยืน (Green Impact)
*   กระบวนการนี้เปลี่ยนขยะอินทรีย์ที่เดิมปล่อยก๊าซมีเทนสูงในบ่อฝังกลบ ให้กลายมาเป็นดินบำรุงพืชอินทรีย์คุณภาพสูง ช่วยกักเก็บคาร์บอนลงดิน (Carbon Sequestration)`
  }
];

export default function App() {
  const [logs, setLogs] = useState<CalculationLog[]>([]);
  const [activeTab, setActiveTab] = useState<"calc" | "ai" | "history">("calc");
  const [activeLog, setActiveLog] = useState<CalculationLog | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  
  // States to keep track of current analysis target
  const [currentAnalysis, setCurrentAnalysis] = useState<string | undefined>(undefined);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentDateString, setCurrentDateString] = useState("");

  // Dynamic Thai date formatting on mount
  useEffect(() => {
    const d = new Date();
    const months = [
      "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
      "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
    ];
    setCurrentDateString(`${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear() + 543}`);
  }, []);

  // Google Sheets state shared across tabs
  const [spreadsheetId, setSpreadsheetId] = useState<string | null>(() => {
    return localStorage.getItem("waste_yield_spreadsheet_id");
  });
  const [sheetUrl, setSheetUrl] = useState<string | null>(() => {
    return localStorage.getItem("waste_yield_sheet_url");
  });

  // Load from local storage or Firestore on mount and auth state change
  useEffect(() => {
    const unsubscribe = initAuth(
      async (user, token) => {
        setCurrentUser(user);
        setIsLoadingLogs(true);
        try {
          const firestoreLogs = await fetchUserLogs(user.uid);
          if (firestoreLogs && firestoreLogs.length > 0) {
            setLogs(firestoreLogs);
          } else {
            // Seed Firestore with local logs if any
            const savedLogs = localStorage.getItem("waste_yield_logs");
            let parsedLocal = INITIAL_LOGS;
            if (savedLogs) {
              try {
                parsedLocal = JSON.parse(savedLogs);
              } catch (e) {
                parsedLocal = INITIAL_LOGS;
              }
            }
            // Batch upload local logs to Firestore
            for (const log of parsedLocal) {
              await saveLogToFirestore(user.uid, log);
            }
            setLogs(parsedLocal);
          }
        } catch (err) {
          console.error("Failed to load or sync logs with Firestore", err);
        } finally {
          setIsLoadingLogs(false);
        }
      },
      () => {
        setCurrentUser(null);
        const savedLogs = localStorage.getItem("waste_yield_logs");
        if (savedLogs) {
          try {
            setLogs(JSON.parse(savedLogs));
          } catch (err) {
            setLogs(INITIAL_LOGS);
          }
        } else {
          setLogs(INITIAL_LOGS);
          localStorage.setItem("waste_yield_logs", JSON.stringify(INITIAL_LOGS));
        }
      }
    );
    return () => unsubscribe();
  }, []);

  // Sync spreadsheet details
  useEffect(() => {
    if (spreadsheetId) {
      localStorage.setItem("waste_yield_spreadsheet_id", spreadsheetId);
    } else {
      localStorage.removeItem("waste_yield_spreadsheet_id");
    }
  }, [spreadsheetId]);

  useEffect(() => {
    if (sheetUrl) {
      localStorage.setItem("waste_yield_sheet_url", sheetUrl);
    } else {
      localStorage.removeItem("waste_yield_sheet_url");
    }
  }, [sheetUrl]);

  // Handle saving a calculation log
  const handleSaveLog = async (logData: Omit<CalculationLog, "id" | "date" | "spreadsheetSynced">) => {
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    const newLog: CalculationLog = {
      ...logData,
      id: "log-" + Date.now(),
      date: formattedDate,
      spreadsheetSynced: false,
      analysis: currentAnalysis // Save the active analysis with the log if it exists!
    };

    const updatedLogs = [newLog, ...logs];
    setLogs(updatedLogs);

    if (currentUser) {
      try {
        await saveLogToFirestore(currentUser.uid, newLog);
        alert("บันทึกข้อมูลการคำนวณลงระบบคลาวด์ (Firestore) สำเร็จแล้ว! ☁️");
      } catch (err) {
        console.error("Failed to save log to Firestore", err);
        alert("บันทึกข้อมูลลงเครื่องสำเร็จ แต่ล้มเหลวในการซิงค์ขึ้นคลาวด์ (Firestore)");
      }
    } else {
      localStorage.setItem("waste_yield_logs", JSON.stringify(updatedLogs));
      alert("บันทึกข้อมูลการคำนวณลงเครื่องเรียบร้อยแล้ว! 💾 (ลงชื่อเข้าใช้เพื่อสำรองข้อมูลขึ้นระบบคลาวด์)");
    }
    
    setActiveLog(newLog);
  };

  // Delete a log
  const handleDeleteLog = async (id: string) => {
    const updated = logs.filter((log) => log.id !== id);
    setLogs(updated);

    if (currentUser) {
      try {
        await deleteLogFromFirestore(currentUser.uid, id);
      } catch (err) {
        console.error("Failed to delete log from Firestore", err);
      }
    } else {
      localStorage.setItem("waste_yield_logs", JSON.stringify(updated));
    }

    if (activeLog?.id === id) {
      setActiveLog(null);
      setCurrentAnalysis(undefined);
    }
  };

  // Select a log from history to populate inputs or view analysis
  const handleSelectLog = (log: CalculationLog) => {
    setActiveLog(log);
    setCurrentAnalysis(log.analysis);
    setActiveTab("calc");
  };

  // Call the server API to generate Gemini AI advice
  const handleAnalyzeWithAi = async (calculationDetails: any) => {
    setIsAnalyzing(true);
    setActiveTab("ai");
    setCurrentAnalysis(undefined);

    try {
      const response = await fetch("/api/analyze-waste", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(calculationDetails),
      });

      const data = await response.json();

      if (data.success && data.analysis) {
        setCurrentAnalysis(data.analysis);
        
        // If there is an active log already saved, let's update it in history too
        if (activeLog) {
          const updatedLogs = logs.map((log) => {
            if (log.id === activeLog.id) {
              return { ...log, analysis: data.analysis };
            }
            return log;
          });
          setLogs(updatedLogs);
          
          if (currentUser) {
            const matchedLog = updatedLogs.find(l => l.id === activeLog.id);
            if (matchedLog) {
              await saveLogToFirestore(currentUser.uid, matchedLog);
            }
          } else {
            localStorage.setItem("waste_yield_logs", JSON.stringify(updatedLogs));
          }
          
          setActiveLog({ ...activeLog, analysis: data.analysis });
        }
      } else {
        throw new Error(data.error || "เกิดข้อผิดพลาดในการวิเคราะห์ข้อมูล");
      }
    } catch (error: any) {
      console.error(error);
      alert(error.message || "ไม่สามารถติดต่อเครื่องวิเคราะห์ของ AI ได้ โปรดตรวจสอบคีย์ API ของคุณในระบบหลังบ้าน");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Called when SheetsSync updates logged items to "synced" status
  const handleLogsSynced = async (updatedLogs: CalculationLog[]) => {
    setLogs(updatedLogs);
    
    if (currentUser) {
      try {
        for (const log of updatedLogs) {
          await saveLogToFirestore(currentUser.uid, log);
        }
      } catch (err) {
        console.error("Failed to sync sheet states to Firestore", err);
      }
    } else {
      localStorage.setItem("waste_yield_logs", JSON.stringify(updatedLogs));
    }

    if (activeLog) {
      const activeFromList = updatedLogs.find(l => l.id === activeLog.id);
      if (activeFromList) {
        setActiveLog(activeFromList);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] font-sans text-slate-800 antialiased py-0 sm:py-8 flex justify-center items-start">
      {/* Mobile-size frame container with Bento styling */}
      <div className="w-full max-w-md bg-[#f1f5f9] min-h-screen sm:min-h-[850px] sm:rounded-[36px] sm:border border-slate-200/80 sm:shadow-2xl sm:shadow-slate-300/60 flex flex-col overflow-hidden relative px-4 py-5 gap-5">
        
        {/* App Header (Bento Style) */}
        <header className="flex justify-between items-end mb-1 px-1">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight font-display">
              YieldMaster <span className="text-emerald-600 font-extrabold text-sm align-super bg-emerald-100/80 px-2 py-0.5 rounded-lg ml-0.5">PRO</span>
            </h1>
            <p className="text-[11px] text-slate-500 font-bold mt-0.5">ระบบคำนวณและวิเคราะห์ค่ายิลด์จากของเสีย</p>
          </div>
          <div className="text-right">
            <div className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">วันที่ประมวลผล</div>
            <div className="text-xs font-extrabold text-slate-700 font-display">{currentDateString || "กำลังดึงข้อมูล..."}</div>
          </div>
        </header>

        {/* Tab Controls (Bento Style Pill Container) */}
        <nav className="bg-white rounded-2xl border border-slate-200/70 p-1 shrink-0 flex gap-1 shadow-sm">
          <button
            onClick={() => setActiveTab("calc")}
            className={`flex-1 flex flex-col items-center justify-center py-2.5 rounded-xl transition-all gap-1 cursor-pointer ${
              activeTab === "calc"
                ? "bg-slate-900 text-white font-bold shadow-sm"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50/80 font-medium"
            }`}
          >
            <CalcIcon className="w-4 h-4" />
            <span className="text-[10px] font-bold tracking-wide">คำนวณ Yield</span>
          </button>

          <button
            onClick={() => setActiveTab("ai")}
            className={`flex-1 flex flex-col items-center justify-center py-2.5 rounded-xl transition-all gap-1 cursor-pointer relative ${
              activeTab === "ai"
                ? "bg-slate-900 text-white font-bold shadow-sm"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50/80 font-medium"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="text-[10px] font-bold tracking-wide">วิเคราะห์ด้วย AI</span>
            {isAnalyzing && (
              <span className="absolute top-1 right-3 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 flex flex-col items-center justify-center py-2.5 rounded-xl transition-all gap-1 cursor-pointer ${
              activeTab === "history"
                ? "bg-slate-900 text-white font-bold shadow-sm"
                : "text-slate-500 hover:text-slate-800 hover:bg-slate-50/80 font-medium"
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span className="text-[10px] font-bold tracking-wide">ประวัติ & ชีต</span>
          </button>
        </nav>

        {/* Primary Screen Area */}
        <main className="flex-1 overflow-y-auto pb-10 scrollbar-none">
          {activeTab === "calc" && (
            <Calculator
              onSaveLog={handleSaveLog}
              onAnalyze={handleAnalyzeWithAi}
              isAnalyzing={isAnalyzing}
              activeLog={activeLog}
              logs={logs}
            />
          )}

          {activeTab === "ai" && (
            <AiAdvisor
              analysis={currentAnalysis}
              isAnalyzing={isAnalyzing}
              materialType={activeLog?.materialType}
            />
          )}

          {activeTab === "history" && (
            <div className="space-y-5">
              <SheetsSync
                logs={logs}
                onLogsSynced={handleLogsSynced}
                spreadsheetId={spreadsheetId}
                setSpreadsheetId={setSpreadsheetId}
                sheetUrl={sheetUrl}
                setSheetUrl={setSheetUrl}
              />

              <LogsHistory
                logs={logs}
                onDeleteLog={handleDeleteLog}
                onSelectLog={handleSelectLog}
                activeLogId={activeLog?.id}
              />
            </div>
          )}
        </main>

        {/* Bottom Bar Info (Sleek Bento Status Bar) */}
        <footer className="shrink-0 flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest px-1 pt-1 border-t border-slate-200/50">
          <div className="flex gap-4">
            <span>User ID: ST-09221</span>
            <span>Machine: LINE-A4</span>
          </div>
          <div className="flex gap-1.5 items-center font-bold text-slate-500">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            System Online
          </div>
        </footer>
      </div>
    </div>
  );
}
