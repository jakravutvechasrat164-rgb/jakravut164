import React from "react";
import ReactMarkdown from "react-markdown";
import { Sparkles, Copy, Check, Loader, Leaf } from "lucide-react";

interface AiAdvisorProps {
  analysis?: string;
  isAnalyzing: boolean;
  materialType?: string;
}

export default function AiAdvisor({ analysis, isAnalyzing, materialType }: AiAdvisorProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    if (!analysis) return;
    navigator.clipboard.writeText(analysis);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 text-white rounded-[28px] p-6 shadow-sm space-y-4 border border-slate-800" id="ai-advisor-section">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-white tracking-wide font-display">วิศวกร AI สีเขียว (Green AI Advisor)</h2>
            <p className="text-[10px] text-slate-400 font-bold">คำแนะนำเพิ่มประสิทธิภาพยิลด์และการกู้คืนวัสดุ</p>
          </div>
        </div>

        {analysis && !isAnalyzing && (
          <button
            onClick={handleCopy}
            className="p-2 rounded-xl hover:bg-slate-800 transition-colors text-slate-300 hover:text-white cursor-pointer"
            title="คัดลอกบทวิเคราะห์"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
        )}
      </div>

      {isAnalyzing ? (
        <div className="py-10 flex flex-col items-center justify-center space-y-4 text-center">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-400 animate-spin"></div>
            <Sparkles className="w-4 h-4 text-emerald-400 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="space-y-1">
            <p className="text-xs text-slate-200 font-bold">วิศวกร AI กำลังคำนวณและประเมินสัดส่วนของเสีย...</p>
            <p className="text-[10px] text-slate-500 font-bold">วิเคราะห์หาค่ามวลสาร ดัชนี E-factor และเทียบเคียงมาตรฐานอุตสาหกรรม</p>
          </div>
        </div>
      ) : analysis ? (
        <div className="prose prose-sm prose-invert max-w-none text-slate-200 text-xs leading-relaxed space-y-3">
          <div className="markdown-body">
            <ReactMarkdown>{analysis}</ReactMarkdown>
          </div>
        </div>
      ) : (
        <div className="py-8 flex flex-col items-center justify-center text-center space-y-3 text-slate-400">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center">
            <Leaf className="w-6 h-6 text-emerald-500/40" />
          </div>
          <div className="space-y-1.5 max-w-xs">
            <p className="text-xs font-black text-slate-200">พร้อมประเมินด้วย AI แล้ว!</p>
            <p className="text-[10px] text-slate-400 leading-relaxed font-bold">
              กรอกข้อมูลการคำนวณในกระบวนการผลิตของคุณ และกดปุ่ม <strong className="text-emerald-400 font-extrabold">"วิเคราะห์ด้วย AI ✨"</strong> เพื่อรับคำแนะนำในการลดปริมาณของเสียและแนวทางการเพิ่มยิลด์กู้คืนโดยละเอียด
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
