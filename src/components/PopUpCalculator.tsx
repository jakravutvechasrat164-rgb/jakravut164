import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Delete, Check, Equal } from "lucide-react";

interface PopUpCalculatorProps {
  isOpen: boolean;
  onClose: () => void;
  initialValue: number | "";
  onSave: (value: number) => void;
  title: string;
  unit?: string;
}

export default function PopUpCalculator({
  isOpen,
  onClose,
  initialValue,
  onSave,
  title,
  unit = "",
}: PopUpCalculatorProps) {
  const [display, setDisplay] = useState<string>("");
  const [equation, setEquation] = useState<string>("");

  useEffect(() => {
    if (isOpen) {
      if (initialValue !== "" && !isNaN(Number(initialValue))) {
        setDisplay(initialValue.toString());
        setEquation(initialValue.toString());
      } else {
        setDisplay("0");
        setEquation("");
      }
    }
  }, [isOpen, initialValue]);

  // Safe expression evaluator with operator precedence
  const safeEvaluate = (expr: string): number => {
    const sanitized = expr.replace(/[^0-9.+\-*/]/g, "");
    if (!sanitized) return 0;

    try {
      // Split into tokens of numbers and operators
      const tokens = sanitized.match(/(\d+\.?\d*)|([+\-*/])/g);
      if (!tokens) return 0;

      const values: number[] = [];
      const ops: string[] = [];

      let i = 0;
      while (i < tokens.length) {
        const token = tokens[i];
        if (["+", "-", "*", "/"].includes(token)) {
          ops.push(token);
          i++;
        } else {
          let val = parseFloat(token);
          // High-priority operations (*, /)
          if (ops.length > 0 && ["*", "/"].includes(ops[ops.length - 1])) {
            const op = ops.pop();
            const prevVal = values.pop() ?? 0;
            if (op === "*") val = prevVal * val;
            else if (op === "/") val = val !== 0 ? prevVal / val : 0;
          }
          values.push(val);
          i++;
        }
      }

      // Low-priority operations (+, -)
      let result = values[0] ?? 0;
      let opIndex = 0;
      for (let j = 1; j < values.length; j++) {
        const op = ops[opIndex++];
        if (op === "+") result += values[j];
        else if (op === "-") result -= values[j];
      }

      // Round to 4 decimal places to prevent float precision issues (e.g. 0.1 + 0.2)
      return Math.round(result * 10000) / 10000;
    } catch (e) {
      return 0;
    }
  };

  const handleKeyPress = (char: string) => {
    if (char === "C") {
      setDisplay("0");
      setEquation("");
      return;
    }

    if (char === "backspace") {
      if (equation.length <= 1) {
        setDisplay("0");
        setEquation("");
      } else {
        const nextEq = equation.slice(0, -1);
        setEquation(nextEq);
        // Extract the last number for the main display
        const lastNumMatch = nextEq.match(/(\d+\.?\d*)$/);
        setDisplay(lastNumMatch ? lastNumMatch[0] : "0");
      }
      return;
    }

    if (char === "=") {
      if (!equation) return;
      const res = safeEvaluate(equation);
      setDisplay(res.toString());
      setEquation(res.toString());
      return;
    }

    // Handle operator keys
    if (["+", "-", "*", "/"].includes(char)) {
      if (!equation) {
        // If starting empty, allow negative sign
        if (char === "-") {
          setEquation("-");
          setDisplay("-");
        }
        return;
      }

      const lastChar = equation.slice(-1);
      if (["+", "-", "*", "/"].includes(lastChar)) {
        // Replace last operator
        setEquation(equation.slice(0, -1) + char);
      } else {
        setEquation(equation + char);
      }
      return;
    }

    // Handle digits and dots
    if (char === ".") {
      const parts = equation.split(/[+\-*/]/);
      const currentPart = parts[parts.length - 1] || "";
      if (currentPart.includes(".")) return; // Prevent multiple dots in one number
    }

    const nextEquation = equation === "0" && char !== "." ? char : equation + char;
    setEquation(nextEquation);

    // Update main display with the currently typed part
    const nextParts = nextEquation.split(/[+\-*/]/);
    setDisplay(nextParts[nextParts.length - 1] || "0");
  };

  const handleApply = () => {
    let finalValue = safeEvaluate(equation);
    if (isNaN(finalValue)) finalValue = 0;
    onSave(finalValue);
    onClose();
  };

  // Keyboard support inside popup
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key >= "0" && e.key <= "9") handleKeyPress(e.key);
      else if (e.key === ".") handleKeyPress(".");
      else if (e.key === "+") handleKeyPress("+");
      else if (e.key === "-") handleKeyPress("-");
      else if (e.key === "*") handleKeyPress("*");
      else if (e.key === "/") handleKeyPress("/");
      else if (e.key === "Enter" || e.key === "=") handleKeyPress("=");
      else if (e.key === "Backspace") handleKeyPress("backspace");
      else if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, equation]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />

          {/* Calculator Card Container */}
          <motion.div
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="relative bg-white rounded-[32px] w-full max-w-sm shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col z-10"
          >
            {/* Header */}
            <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-slate-800 font-display">{title}</h3>
                {unit && (
                  <p className="text-[10px] text-slate-400 font-bold mt-0.5 uppercase tracking-wide">
                    หน่วยประมวลผล: {unit}
                  </p>
                )}
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-200/50 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Screen / Display */}
            <div className="bg-slate-900 p-6 text-right flex flex-col justify-between h-28 relative">
              <div className="text-slate-400 font-mono text-xs tracking-wider overflow-x-auto whitespace-nowrap scrollbar-none pb-2 select-all">
                {equation || "0"}
              </div>
              <div className="text-white font-mono font-black text-3xl tracking-tight overflow-x-auto whitespace-nowrap scrollbar-none select-all">
                {display || "0"}
              </div>
            </div>

            {/* Keypad */}
            <div className="p-6 bg-slate-50/50 grid grid-cols-4 gap-2.5">
              {/* Row 1 */}
              <button
                onClick={() => handleKeyPress("C")}
                className="col-span-2 py-4 rounded-2xl bg-orange-100 hover:bg-orange-200 text-orange-600 font-extrabold text-sm transition-colors cursor-pointer active:scale-95 flex items-center justify-center"
              >
                ล้างข้อมูล (C)
              </button>
              <button
                onClick={() => handleKeyPress("backspace")}
                className="py-4 rounded-2xl bg-slate-200/70 hover:bg-slate-200 text-slate-600 font-bold text-sm transition-colors cursor-pointer active:scale-95 flex items-center justify-center"
              >
                <Delete className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleKeyPress("/")}
                className="py-4 rounded-2xl bg-slate-800 text-white font-extrabold text-lg transition-colors cursor-pointer active:scale-95 flex items-center justify-center"
              >
                ÷
              </button>

              {/* Row 2 */}
              <button
                onClick={() => handleKeyPress("7")}
                className="py-4 rounded-2xl bg-white border border-slate-200/60 shadow-sm hover:bg-slate-50 text-slate-800 font-black text-base transition-all cursor-pointer active:scale-95 flex items-center justify-center"
              >
                7
              </button>
              <button
                onClick={() => handleKeyPress("8")}
                className="py-4 rounded-2xl bg-white border border-slate-200/60 shadow-sm hover:bg-slate-50 text-slate-800 font-black text-base transition-all cursor-pointer active:scale-95 flex items-center justify-center"
              >
                8
              </button>
              <button
                onClick={() => handleKeyPress("9")}
                className="py-4 rounded-2xl bg-white border border-slate-200/60 shadow-sm hover:bg-slate-50 text-slate-800 font-black text-base transition-all cursor-pointer active:scale-95 flex items-center justify-center"
              >
                9
              </button>
              <button
                onClick={() => handleKeyPress("*")}
                className="py-4 rounded-2xl bg-slate-800 text-white font-extrabold text-lg transition-colors cursor-pointer active:scale-95 flex items-center justify-center"
              >
                ×
              </button>

              {/* Row 3 */}
              <button
                onClick={() => handleKeyPress("4")}
                className="py-4 rounded-2xl bg-white border border-slate-200/60 shadow-sm hover:bg-slate-50 text-slate-800 font-black text-base transition-all cursor-pointer active:scale-95 flex items-center justify-center"
              >
                4
              </button>
              <button
                onClick={() => handleKeyPress("5")}
                className="py-4 rounded-2xl bg-white border border-slate-200/60 shadow-sm hover:bg-slate-50 text-slate-800 font-black text-base transition-all cursor-pointer active:scale-95 flex items-center justify-center"
              >
                5
              </button>
              <button
                onClick={() => handleKeyPress("6")}
                className="py-4 rounded-2xl bg-white border border-slate-200/60 shadow-sm hover:bg-slate-50 text-slate-800 font-black text-base transition-all cursor-pointer active:scale-95 flex items-center justify-center"
              >
                6
              </button>
              <button
                onClick={() => handleKeyPress("-")}
                className="py-4 rounded-2xl bg-slate-800 text-white font-extrabold text-lg transition-colors cursor-pointer active:scale-95 flex items-center justify-center"
              >
                -
              </button>

              {/* Row 4 */}
              <button
                onClick={() => handleKeyPress("1")}
                className="py-4 rounded-2xl bg-white border border-slate-200/60 shadow-sm hover:bg-slate-50 text-slate-800 font-black text-base transition-all cursor-pointer active:scale-95 flex items-center justify-center"
              >
                1
              </button>
              <button
                onClick={() => handleKeyPress("2")}
                className="py-4 rounded-2xl bg-white border border-slate-200/60 shadow-sm hover:bg-slate-50 text-slate-800 font-black text-base transition-all cursor-pointer active:scale-95 flex items-center justify-center"
              >
                2
              </button>
              <button
                onClick={() => handleKeyPress("3")}
                className="py-4 rounded-2xl bg-white border border-slate-200/60 shadow-sm hover:bg-slate-50 text-slate-800 font-black text-base transition-all cursor-pointer active:scale-95 flex items-center justify-center"
              >
                3
              </button>
              <button
                onClick={() => handleKeyPress("+")}
                className="py-4 rounded-2xl bg-slate-800 text-white font-extrabold text-lg transition-colors cursor-pointer active:scale-95 flex items-center justify-center"
              >
                +
              </button>

              {/* Row 5 */}
              <button
                onClick={() => handleKeyPress("0")}
                className="col-span-2 py-4 rounded-2xl bg-white border border-slate-200/60 shadow-sm hover:bg-slate-50 text-slate-800 font-black text-base transition-all cursor-pointer active:scale-95 flex items-center justify-center"
              >
                0
              </button>
              <button
                onClick={() => handleKeyPress(".")}
                className="py-4 rounded-2xl bg-white border border-slate-200/60 shadow-sm hover:bg-slate-50 text-slate-800 font-black text-base transition-all cursor-pointer active:scale-95 flex items-center justify-center"
              >
                .
              </button>
              <button
                onClick={() => handleKeyPress("=")}
                className="py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-lg transition-colors cursor-pointer active:scale-95 flex items-center justify-center shadow-lg shadow-emerald-100"
              >
                <Equal className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Actions */}
            <div className="bg-slate-50 border-t border-slate-100 p-6 grid grid-cols-2 gap-3">
              <button
                onClick={onClose}
                className="py-3.5 px-4 rounded-2xl border-2 border-slate-200 text-slate-700 font-extrabold text-xs hover:bg-slate-100 transition-colors cursor-pointer text-center"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleApply}
                className="py-3.5 px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white font-extrabold text-xs transition-colors cursor-pointer shadow-md flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4 text-emerald-400" />
                นำผลลัพธ์ไปใส่ช่อง
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
