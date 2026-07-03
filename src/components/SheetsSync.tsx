import React, { useState, useEffect } from "react";
import { User } from "firebase/auth";
import { googleSignIn, logout, initAuth } from "../firebaseAuth";
import { listSpreadsheets, createWasteYieldSpreadsheet, syncLogsToSpreadsheet } from "../sheetsService";
import { CalculationLog } from "../types";
import { LogOut, FileSpreadsheet, CheckCircle, RefreshCcw, Loader, ExternalLink, Database } from "lucide-react";

interface SheetsSyncProps {
  logs: CalculationLog[];
  onLogsSynced: (updatedLogs: CalculationLog[]) => void;
  spreadsheetId: string | null;
  setSpreadsheetId: (id: string | null) => void;
  sheetUrl: string | null;
  setSheetUrl: (url: string | null) => void;
}

export default function SheetsSync({
  logs,
  onLogsSynced,
  spreadsheetId,
  setSpreadsheetId,
  sheetUrl,
  setSheetUrl
}: SheetsSyncProps) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [needsAuth, setNeedsAuth] = useState(true);

  // Spreadsheets list from Drive
  const [driveSheets, setDriveSheets] = useState<Array<{ id: string; name: string }>>([]);
  const [isLoadingSheets, setIsLoadingSheets] = useState(false);
  const [isCreatingSheet, setIsCreatingSheet] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState({ current: 0, total: 0 });

  // Load auth state on mount
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch spreadsheets once logged in
  useEffect(() => {
    if (accessToken) {
      fetchDriveSheets();
    }
  }, [accessToken]);

  const fetchDriveSheets = async () => {
    if (!accessToken) return;
    setIsLoadingSheets(true);
    try {
      const sheets = await listSpreadsheets(accessToken);
      setDriveSheets(sheets);
    } catch (err) {
      console.error("Error fetching spreadsheets:", err);
    } finally {
      setIsLoadingSheets(false);
    }
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setAccessToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error("Login failed:", err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setAccessToken(null);
      setNeedsAuth(true);
      setDriveSheets([]);
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleCreateNewSheet = async () => {
    if (!accessToken) return;
    setIsCreatingSheet(true);
    try {
      const result = await createWasteYieldSpreadsheet(accessToken);
      setSpreadsheetId(result.id);
      setSheetUrl(result.url);
      await fetchDriveSheets(); // Refresh the list
    } catch (err: any) {
      alert(`เกิดข้อผิดพลาดในการสร้างชีต: ${err.message}`);
    } finally {
      setIsCreatingSheet(false);
    }
  };

  const handleSelectSheet = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    if (id === "") {
      setSpreadsheetId(null);
      setSheetUrl(null);
    } else {
      setSpreadsheetId(id);
      setSheetUrl(`https://docs.google.com/spreadsheets/d/${id}`);
    }
  };

  const handleSync = async () => {
    if (!accessToken || !spreadsheetId) return;
    
    // Explicit confirmation dialog for modifying user spreadsheet data
    const confirmed = window.confirm(
      "คุณต้องการบันทึกข้อมูลและอัปโหลดประวัติการคำนวณทั้งหมดลงใน Google Sheets นี้ใช่หรือไม่?"
    );
    if (!confirmed) return;

    setIsSyncing(true);
    setSyncProgress({ current: 0, total: logs.filter(l => !l.spreadsheetSynced).length });

    try {
      const updatedLogs = await syncLogsToSpreadsheet(
        accessToken,
        spreadsheetId,
        logs,
        (current, total) => {
          setSyncProgress({ current, total });
        }
      );
      onLogsSynced(updatedLogs);
      alert("ซิงค์ข้อมูลลง Google Sheets เรียบร้อยแล้ว!");
    } catch (err: any) {
      alert(`การซิงค์ข้อมูลล้มเหลว: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const unsyncedCount = logs.filter((log) => !log.spreadsheetSynced).length;

  return (
    <div className="bg-white rounded-[28px] p-6 shadow-sm border border-slate-200/80 space-y-5" id="sheets-sync-card">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2.5 font-display">
          <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          เชื่อมโยง Google Sheets
        </h2>
        {user && (
          <button 
            onClick={handleLogout}
            className="text-slate-400 hover:text-rose-600 p-2 rounded-xl hover:bg-rose-50 transition-colors cursor-pointer"
            title="ออกจากระบบ"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>

      {needsAuth ? (
        <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
          <p className="text-xs text-slate-500 max-w-xs font-bold leading-relaxed">
            เชื่อมต่อบัญชี Google เพื่อเก็บข้อมูลการคำนวณของคุณลงใน Google Sheets โดยอัตโนมัติ ไม่ต้องกลัวข้อมูลสูญหาย
          </p>

          {/* Official Google Brand Styled Sign-In Button */}
          <button 
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="gsi-material-button flex items-center justify-center border border-[#dadce0] bg-white text-[#3c4043] rounded-2xl px-5 py-3 hover:bg-[#f8f9fa] shadow-sm transition-all duration-150 active:scale-98 cursor-pointer disabled:opacity-50"
          >
            <div className="gsi-material-button-state"></div>
            <div className="gsi-material-button-content-wrapper flex items-center gap-3">
              <div className="gsi-material-button-icon flex items-center">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: "block", width: "20px", height: "20px" }}>
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  <path fill="none" d="M0 0h48v48H0z"></path>
                </svg>
              </div>
              <span className="gsi-material-button-contents text-xs font-black uppercase tracking-wider text-slate-700">
                {isLoggingIn ? "กำลังเข้าสู่ระบบ..." : "เชื่อมต่อด้วย Google"}
              </span>
            </div>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* User Info Header */}
          <div className="flex items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100/80">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="User avatar" referrerPolicy="no-referrer" className="w-10 h-10 rounded-full border border-slate-200" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-850 flex items-center justify-center font-black">
                {user?.displayName?.substring(0, 1) || "U"}
              </div>
            )}
            <div>
              <div className="text-xs font-black text-slate-900">{user?.displayName}</div>
              <div className="text-[10px] text-slate-500 font-bold">{user?.email}</div>
            </div>
          </div>

          {/* Spreadsheet selection or creation */}
          <div className="space-y-3">
            <div>
              <label className="block text-[10px] font-black text-slate-500 mb-1.5 uppercase tracking-wide flex items-center justify-between">
                <span>เลือกสเปรดชีตเป้าหมาย</span>
                <button 
                  onClick={fetchDriveSheets} 
                  className="text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer"
                  disabled={isLoadingSheets}
                  title="รีเฟรชรายการ"
                >
                  <RefreshCcw className={`w-3.5 h-3.5 ${isLoadingSheets ? "animate-spin" : ""}`} />
                </button>
              </label>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <select
                    value={spreadsheetId || ""}
                    onChange={handleSelectSheet}
                    disabled={isLoadingSheets || isCreatingSheet}
                    className="w-full text-sm font-bold bg-slate-50 border-2 border-slate-100/80 rounded-2xl py-3 px-4 text-slate-700 outline-none focus:border-emerald-500 transition-colors appearance-none bg-white cursor-pointer"
                  >
                    <option value="">-- ยังไม่ได้เลือกสเปรดชีต --</option>
                    {driveSheets.map((sheet) => (
                      <option key={sheet.id} value={sheet.id}>
                        📁 {sheet.name}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-slate-500">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
                </div>

                <button
                  onClick={handleCreateNewSheet}
                  disabled={isCreatingSheet || isLoadingSheets}
                  className="px-4 py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-2xl text-xs font-black border border-emerald-100/80 flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isCreatingSheet ? (
                    <Loader className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    "สร้างใหม่ +"
                  )}
                </button>
              </div>
            </div>

            {/* Selected Spreadsheet status */}
            {spreadsheetId && (
              <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-600 animate-pulse" />
                  <span className="text-xs font-extrabold text-emerald-900">เชื่อมต่อคลังข้อมูลเรียบร้อย</span>
                </div>
                {sheetUrl && (
                  <a 
                    href={sheetUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-xs text-emerald-700 hover:text-emerald-900 font-extrabold flex items-center gap-1 bg-white border border-emerald-100 px-3 py-1.5 rounded-xl shadow-sm hover:scale-102 transition-transform"
                  >
                    เปิดดูชีตจริง
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            {/* Sync control */}
            {spreadsheetId && (
              <div className="pt-2">
                {unsyncedCount > 0 ? (
                  <div className="space-y-3">
                    <p className="text-xs text-orange-800 bg-orange-50 rounded-2xl p-4 border border-orange-100 font-bold leading-relaxed">
                      ⚠️ คุณมีบันทึกประวัติการคำนวณที่ยังไม่ได้ซิงค์ขึ้นสเปรดชีตจำนวน <strong>{unsyncedCount} รายการ</strong>
                    </p>
                    <button
                      onClick={handleSync}
                      disabled={isSyncing}
                      className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-850 text-white font-extrabold text-sm transition-all shadow-lg shadow-slate-200 cursor-pointer disabled:opacity-50"
                    >
                      {isSyncing ? (
                        <>
                          <Loader className="w-4 h-4 animate-spin" />
                          กำลังซิงค์ข้อมูล ({syncProgress.current}/{syncProgress.total})...
                        </>
                      ) : (
                        "ซิงค์ข้อมูลลง Google Sheets"
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-slate-500 bg-slate-50 p-4 rounded-2xl border border-slate-100/80 justify-center text-xs font-bold shadow-sm">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    ประวัติทั้งหมดถูกเชื่อมต่อและซิงค์ข้อมูลสมบูรณ์แล้ว
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
