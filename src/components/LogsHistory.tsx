import React, { useState } from "react";
import { CalculationLog } from "../types";
import { Trash2, FileCheck, FileX, Calendar, ChevronRight, ChevronDown, Award, AlertCircle, Download } from "lucide-react";

interface LogsHistoryProps {
  logs: CalculationLog[];
  onDeleteLog: (id: string) => void;
  onSelectLog: (log: CalculationLog) => void;
  activeLogId?: string;
}

export default function LogsHistory({ logs, onDeleteLog, onSelectLog, activeLogId }: LogsHistoryProps) {
  const [filterMaterial, setFilterMaterial] = useState("all");
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const handleDelete = (id: string, name: string) => {
    // Explicit confirmation dialog before deletion
    const confirmed = window.confirm(`คุณแน่ใจหรือไม่ว่าต้องการลบประวัติการคำนวณของ "${name}"? การดำเนินการนี้ไม่สามารถย้อนกลับได้`);
    if (confirmed) {
      onDeleteLog(id);
    }
  };

  const handleExportCSV = () => {
    if (logs.length === 0) {
      alert("ไม่มีข้อมูลที่จะส่งออก");
      return;
    }

    // Define CSV headers
    const headers = [
      "ID",
      "วันที่",
      "ชื่อกระบวนการ",
      "ประเภทวัสดุ",
      "น้ำหนักวัตถุดิบ (Input)",
      "น้ำหนักผลผลิต (Product)",
      "น้ำหนักของเสีย (Waste)",
      "น้ำหนักที่กู้คืน (Recovered)",
      "ค่ายิลด์ผลผลิต (%)",
      "อัตราส่วนของเสีย (%)",
      "ยิลด์รีไซเคิลของเสีย (%)",
      "หน่วยวัดน้ำหนัก",
      "ดัชนี E-Factor สุทธิ",
      "ต้นทุนวัตถุดิบรวม (บาท)",
      "ต้นทุนจริงหลังหัก Waste ต่อหน่วยผลผลิตสุทธิ (บาท)"
    ];

    // Map logs to rows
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

    // Construct CSV content. Add UTF-8 BOM to display Thai language correctly in Excel.
    const csvContent = "\uFEFF" + [
      headers.join(","),
      ...rows.map(row => row.map(value => {
        // Escape quotes and commas if needed
        const valStr = String(value);
        if (valStr.includes(",") || valStr.includes("\"") || valStr.includes("\n")) {
          return `"${valStr.replace(/"/g, '""')}"`;
        }
        return valStr;
      }).join(","))
    ].join("\n");

    // Download file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `WasteYield_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const uniqueMaterials = Array.from(new Set(logs.map((log) => log.materialType)));

  const filteredLogs = filterMaterial === "all"
    ? logs
    : logs.filter((log) => log.materialType === filterMaterial);

  const getEFactorColor = (ef: number) => {
    if (ef === 0) return "text-emerald-600";
    if (ef < 0.1) return "text-emerald-600";
    if (ef <= 1.0) return "text-teal-600";
    if (ef <= 5.0) return "text-amber-600";
    return "text-rose-600";
  };

  return (
    <div className="bg-white rounded-[28px] p-6 shadow-sm border border-slate-200/80 space-y-4" id="history-section">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2.5 font-display">
          <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
            <Calendar className="w-4 h-4" />
          </div>
          ประวัติการคำนวณ ({filteredLogs.length})
        </h2>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* CSV Export Button */}
          {logs.length > 0 && (
            <button
              onClick={handleExportCSV}
              className="text-xs font-black bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-100/80 rounded-xl py-2 px-3 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm hover:scale-102"
              title="ส่งออกรายงานทั้งหมดเป็นไฟล์ CSV (สามารถนำเข้า Excel ได้)"
            >
              <Download className="w-3.5 h-3.5" />
              ส่งออก CSV
            </button>
          )}

          {/* Simple Material Filter */}
          {uniqueMaterials.length > 0 && (
            <div className="relative">
              <select
                value={filterMaterial}
                onChange={(e) => setFilterMaterial(e.target.value)}
                className="text-xs font-bold px-3 py-2 border-2 border-slate-100 bg-slate-50 rounded-xl focus:outline-none focus:border-emerald-500 appearance-none pr-8 cursor-pointer text-slate-700"
              >
                <option value="all">ทั้งหมด</option>
                {uniqueMaterials.map((mat) => (
                  <option key={mat} value={mat}>
                    {mat.length > 15 ? `${mat.substring(0, 15)}...` : mat}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-500">
                <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>
          )}
        </div>
      </div>

      {filteredLogs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-slate-400 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-black text-slate-700">ยังไม่มีบันทึกข้อมูลการคำนวณ</p>
            <p className="text-[10px] text-slate-400 mt-1">กรอกข้อมูลและกดปุ่ม "บันทึกประวัติ" ด้านบนเพื่อเริ่มบันทึก</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
          {filteredLogs.map((log) => {
            const isExpanded = expandedLogId === log.id;
            const isActive = activeLogId === log.id;

            return (
              <div
                key={log.id}
                className={`border-2 rounded-[22px] transition-all overflow-hidden ${
                  isActive 
                    ? "border-slate-900 shadow-sm" 
                    : "border-slate-100 hover:border-slate-200"
                }`}
              >
                {/* Header Row */}
                <div 
                  className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-slate-50/50"
                  onClick={() => {
                    onSelectLog(log);
                    setExpandedLogId(isExpanded ? null : log.id);
                  }}
                >
                  <div className="flex items-start gap-2.5">
                    <div className="pt-1">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-500" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900 leading-snug">
                        {log.processName || "ทั่วไป"}
                      </h4>
                      <div className="flex items-center gap-2 text-[9px] text-slate-400 mt-1 font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-0.5">
                          <Calendar className="w-3 h-3" />
                          {log.date}
                        </span>
                        <span>•</span>
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg font-bold">
                          {log.materialType}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs font-black text-slate-900">Yield {log.yieldPercent.toFixed(1)}%</div>
                      <div className={`text-[9px] font-black uppercase tracking-wider ${getEFactorColor(log.eFactor)}`}>
                        E-Factor {log.eFactor.toFixed(2)}
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(log.id, log.processName);
                      }}
                      className="p-2 hover:text-rose-600 rounded-xl hover:bg-rose-50 text-slate-400 transition-colors cursor-pointer"
                      title="ลบบันทึกนี้"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="bg-slate-50/70 border-t border-slate-100 p-4 space-y-3.5 text-xs text-slate-600">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">ข้อมูลมวลสาร ({log.unit})</div>
                        <div className="space-y-1 mt-1.5 font-bold">
                          <div className="flex justify-between">
                            <span className="text-slate-500">วัตถุดิบนำเข้า (Input):</span>
                            <span className="font-extrabold text-slate-800">{log.inputWeight}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">ผลิตภัณฑ์ที่ได้ (Product):</span>
                            <span className="font-extrabold text-emerald-600">{log.productWeight}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">ของเสียที่เกิด (Waste):</span>
                            <span className="font-extrabold text-amber-600">{log.wasteWeight}</span>
                          </div>
                          <div className="flex justify-between border-t border-slate-200/50 pt-1">
                            <span className="text-slate-500">ของเสียที่กู้คืน (Recovered):</span>
                            <span className="font-extrabold text-indigo-600">{log.recoveredWeight}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">สัดส่วนเปรียบเทียบ</div>
                        <div className="space-y-1 mt-1.5 font-bold">
                          <div className="flex justify-between">
                            <span className="text-slate-500">ค่ายิลด์ผลผลิต:</span>
                            <span className="font-extrabold text-emerald-600">{log.yieldPercent.toFixed(1)}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">อัตราส่วนของเสีย:</span>
                            <span className="font-extrabold text-amber-600">{log.wastePercent.toFixed(1)}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">ยิลด์รีไซเคิลของเสีย:</span>
                            <span className="font-extrabold text-indigo-600">{log.recoveryPercent.toFixed(1)}%</span>
                          </div>
                          <div className="flex justify-between border-t border-slate-200/50 pt-1">
                            <span className="text-slate-500">ดัชนี E-Factor สุทธิ:</span>
                            <span className="font-extrabold text-slate-900">{log.eFactor.toFixed(3)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Sync Status Badge */}
                    <div className="flex items-center justify-between border-t border-slate-200/40 pt-3">
                      <div className="flex items-center gap-1.5 font-bold">
                        {log.spreadsheetSynced ? (
                          <>
                            <FileCheck className="w-4 h-4 text-emerald-600" />
                            <span className="text-[10px] text-emerald-700">ซิงค์แล้วใน Google Sheets</span>
                          </>
                        ) : (
                          <>
                            <FileX className="w-4 h-4 text-slate-400" />
                            <span className="text-[10px] text-slate-400">บันทึกอยู่ในเครื่องนี้เท่านั้น</span>
                          </>
                        )}
                      </div>
                      
                      <button
                        onClick={() => onSelectLog(log)}
                        className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-[10px] font-black text-slate-800 cursor-pointer transition-colors shadow-sm"
                      >
                        นำข้อมูลขึ้นคำนวณด้านบน
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
