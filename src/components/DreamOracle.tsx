/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Moon, 
  HelpCircle, 
  Compass, 
  Music, 
  RefreshCw, 
  Flame, 
  Award, 
  Trash2,
  Bookmark,
  ChevronRight,
  Sun
} from "lucide-react";
import { ambientSynth } from "../audio/ambientSynth";
import { MoodType } from "../types";

interface DreamRecord {
  id: string;
  dreamInput: string;
  interpretation: string;
  comfortPoem: string;
  recommendedColor: string;
  ambientTrack: string;
  timestamp: string;
}

interface DreamOracleProps {
  currentMood: MoodType;
}

export default function DreamOracle({ currentMood }: DreamOracleProps) {
  const [dreamInput, setDreamInput] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<Omit<DreamRecord, "id" | "dreamInput" | "timestamp"> | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  
  // Persistence for favorite dreamed oracle interpretations
  const [savedDreams, setSavedDreams] = useState<DreamRecord[]>(() => {
    const saved = localStorage.getItem("after2am_dream_journal");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (_) {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem("after2am_dream_journal", JSON.stringify(savedDreams));
  }, [savedDreams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDreamInput(e.target.value);
    if (e.target.value.length % 4 === 0) {
      ambientSynth.triggerTypeKeyclick();
    }
  };

  const handleAnalyzeDream = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dreamInput.trim() || isAnalyzing) return;

    ambientSynth.triggerTypeKeyclick();
    setIsAnalyzing(true);
    setResult(null);
    setErrorMsg("");

    try {
      const res = await fetch("/api/gemini/dream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dreamInput: dreamInput.trim(),
          userMood: currentMood
        })
      });

      if (!res.ok) {
        throw new Error("Oracle connection failed");
      }

      const data = await res.json();
      
      // Multi-sound chime effect on success
      setTimeout(() => ambientSynth.triggerTypeKeyclick(), 100);
      setTimeout(() => ambientSynth.triggerTypeKeyclick(), 250);

      const prediction = {
        interpretation: data.interpretation || "ความฝันของคุณซ่อนความลับที่อ่อนโยนเอาไว้ในห้วงสลัว...",
        comfortPoem: data.comfortPoem || "ดึกแล้วหลับไหล... ปล่อยเรื่องกังวลลอยหายไปกับสายฝน",
        recommendedColor: data.recommendedColor || "indigo",
        ambientTrack: data.ambientTrack || "Soft Piano"
      };

      setResult(prediction);

      // Auto save to dream list
      const newRecord: DreamRecord = {
        id: `dream-${Date.now()}`,
        dreamInput: dreamInput.trim(),
        ...prediction,
        timestamp: new Date().toLocaleDateString("th-TH", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        })
      };

      setSavedDreams(prev => [newRecord, ...prev].slice(0, 8)); // keep top 8 dreams

    } catch (err) {
      console.error(err);
      setErrorMsg("ดูเหมือนสัญญาณเชื่อมโยงกับวิกาลเทพบำบัดจะเบาบางลงจ้ะ ช่วยลองส่งสัญญาณความครุ่นคิดใหม่อีกครั้งนะ");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const deleteDreamRecord = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    ambientSynth.triggerTypeKeyclick();
    setSavedDreams(prev => prev.filter(d => d.id !== id));
  };

  const getColorAuraShadow = (color: string) => {
    switch (color) {
      case "violet": return "shadow-[0_0_25px_rgba(139,92,246,0.25)] border-violet-500/30 text-violet-300";
      case "indigo": return "shadow-[0_0_25px_rgba(99,102,241,0.25)] border-indigo-500/30 text-indigo-300";
      case "rose": return "shadow-[0_0_25px_rgba(244,63,94,0.25)] border-rose-500/30 text-rose-300";
      case "amber": return "shadow-[0_0_25px_rgba(245,158,11,0.25)] border-amber-500/30 text-amber-300";
      case "emerald": return "shadow-[0_0_25px_rgba(16,185,129,0.25)] border-emerald-500/30 text-emerald-300";
      default: return "shadow-[0_0_25px_rgba(168,85,247,0.2)] border-purple-500/25 text-purple-350";
    }
  };

  const getColorBgBadge = (color: string) => {
    switch (color) {
      case "violet": return "bg-violet-950/40 text-violet-300 border-violet-500/20";
      case "indigo": return "bg-indigo-950/40 text-indigo-300 border-indigo-500/20";
      case "rose": return "bg-rose-950/40 text-rose-300 border-rose-500/20";
      case "amber": return "bg-amber-950/40 text-amber-300 border-amber-500/20";
      case "emerald": return "bg-emerald-950/40 text-emerald-300 border-emerald-500/20";
      default: return "bg-purple-950/40 text-purple-300 border-purple-500/20";
    }
  };

  return (
    <div className="border border-white/[0.06] bg-black/45 backdrop-blur-md rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-2xl" id="dream-oracle-root">
      <div className="absolute top-0 left-0 h-32 w-32 bg-indigo-500/5 blur-2xl pointer-events-none" />
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.05] pb-5 mb-6">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-950/30 text-indigo-400 border border-indigo-500/10">
            <Compass className="h-5 w-5 animate-spin" style={{ animationDuration: "10s" }} />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-serif font-medium text-white flex items-center gap-2">
              ห้วงฝันนิทราอุ่น <span className="text-xs font-mono font-light text-indigo-400/80">AI Night Dream Oracle</span>
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans font-light mt-0.5">
              พิมพ์ฝันร้าย วิตกกังวลในหัวใจ หรือภาพจำลองฝันสลาย เพื่อถอดรหัสความกังวลและร้อยเรียงบทกวีประโลมเกลี้ยงกล่อมให้หลับใหลอย่างสงบใจ
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-zinc-950/40 px-2 py-1 rounded-lg border border-white/[0.04]">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-ping" />
          <span className="text-[9px] font-mono text-indigo-300 uppercase tracking-widest">
            AI healing oracle
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Input panel */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          <form onSubmit={handleAnalyzeDream} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">
                บรรยายความรู้สึก นิมิตฝัน หรือสิ่งที่รบกวนจินตนาการคืนนี้
              </label>
              <textarea
                value={dreamInput}
                onChange={handleInputChange}
                rows={4}
                required
                placeholder="เช่น 'ฝันว่าวิ่งหาใครบางคนท่ามกลางฝนตกชุ่มในเมืองสลัวๆ แล้วสะดุ้งตื่นขึ้นมาหลงทาง', 'คิดพะวักพะวนกังวลเรื่องดนตรีชิ้นสำคัญที่จะส่งสอบพรุ่งนี้ กลัวทำได้ไม่ดี... '"
                className="w-full bg-white/[0.02] hover:bg-white/[0.04] focus:bg-white/[0.06] border border-white/[0.06] rounded-xl px-4 py-3.5 text-xs text-white focus:outline-none focus:border-indigo-500/40 placeholder-zinc-700 leading-relaxed resize-none font-sans transition-all duration-300 h-28"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {/* Quick Prompt seeds */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[9px] font-mono text-zinc-650 uppercase">ตัวอย่าง:</span>
                <button
                  type="button"
                  onClick={() => {
                    setDreamInput("ฝันว่าบินพุ่งขึ้นไปเคียงข้างสายฝนสีม่วงสลัว ได้เหยียบบนดวงจันทร์อุ่นมากๆ");
                    ambientSynth.triggerTypeKeyclick();
                  }}
                  className="px-2 py-1 rounded-lg bg-white/[0.01] hover:bg-white/[0.04] text-[9px] text-zinc-400 border border-white/[0.03] transition"
                >
                  🌙 บินแตะดวงจันทร์
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDreamInput("คิดสะกดใจพะวงกังวลเรื่องงานวันพรุ่งนี้ รู้สึกหายใจไม่ทั่วท้องจนนอนไม่หลับ");
                    ambientSynth.triggerTypeKeyclick();
                  }}
                  className="px-2 py-1 rounded-lg bg-white/[0.01] hover:bg-white/[0.04] text-[9px] text-zinc-400 border border-white/[0.03] transition"
                >
                  💼 กังวลวันพรุ่งนี้
                </button>
              </div>

              <button
                type="submit"
                disabled={isAnalyzing || !dreamInput.trim()}
                className="py-2.5 px-5 bg-indigo-900/30 hover:bg-indigo-900/50 border border-indigo-500/35 text-indigo-200 disabled:opacity-40 disabled:pointer-events-none rounded-xl text-xs font-mono transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                    กำลังกวนจิตฝัน...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-indigo-350 animate-pulse" />
                    ประคองถอดทำนายกวี
                  </>
                )}
              </button>
            </div>
          </form>

          {errorMsg && (
            <p className="text-[10px] font-mono text-amber-500 bg-amber-950/10 border border-amber-950/35 p-3 rounded-lg text-center">{errorMsg}</p>
          )}

          {/* Dream Oracle Results section */}
          {result && (
            <div className={`p-5 rounded-2xl border bg-black/50 transition-all duration-700 animate-[fadeIn_0.6s_ease-out] relative overflow-hidden ${getColorAuraShadow(result.recommendedColor)}`}>
              <div className="absolute top-0 right-0 h-16 w-16 bg-white/[0.01] blur-md pointer-events-none" />
              
              <div className="flex flex-wrap items-center gap-2 mb-3.5">
                <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded-md border text-zinc-400 border-zinc-700/50 flex items-center gap-1 bg-zinc-950/40">
                  🟣 ตะกอนออร่าฝัน: <span className="font-semibold underline uppercase text-white">{result.recommendedColor}</span>
                </span>
                <span className={`text-[9.5px] font-mono uppercase px-2 py-0.5 rounded-md border flex items-center gap-1.5 ${getColorBgBadge(result.recommendedColor)}`}>
                  <Music className="h-2.5 w-2.5 animate-pulse" /> {result.ambientTrack}
                </span>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-[9.5px] font-mono text-zinc-500 uppercase tracking-widest mb-1 flex items-center gap-1 text-xs">
                    🌌 การถอดคำทำนายทางจิตใจ (Oracle Interpretation)
                  </h4>
                  <p className="text-xs text-zinc-350 leading-relaxed font-sans font-light">
                    {result.interpretation}
                  </p>
                </div>

                <div className="border-t border-white/[0.04] pt-3 bg-indigo-950/5 p-3 rounded-xl border border-indigo-500/5">
                  <h4 className="text-[9.5px] font-mono text-indigo-300 uppercase tracking-widest mb-2 flex items-center gap-1">
                    ✍️ บทระบายกวีประคองนิทรา (Sleep Solace Poem)
                  </h4>
                  <p className="text-sm font-handwritten tracking-wide text-zinc-100 whitespace-pre-line leading-relaxed italic pl-3 border-l-2 border-indigo-500/40">
                    {result.comfortPoem}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Saved journals (Aura & Dream Records Stack) */}
        <div className="lg:col-span-5 flex flex-col justify-start">
          <div className="border border-white/[0.04] bg-white/[0.01] rounded-2xl p-4 md:p-5 h-full space-y-4 flex flex-col">
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.03]">
              <h4 className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider flex items-center gap-1.5">
                <Bookmark className="h-3.5 w-3.5 text-indigo-400" /> ประวัติถ้อยจารึกฝัน ({savedDreams.length})
              </h4>
              {savedDreams.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    ambientSynth.triggerTypeKeyclick();
                    if (window.confirm("คุณจันทร์ต้องการให้ลบบันทึกประวัติฝันทั้งหมดเพื่อลืมเลือนนิมิตสะกดสายตาไหม?")) {
                      setSavedDreams([]);
                    }
                  }}
                  className="text-[9px] font-mono text-zinc-500 hover:text-red-400 transition"
                >
                  ล้างวิสัยทัศน์ฝัน
                </button>
              )}
            </div>

            {savedDreams.length === 0 ? (
              <div className="flex-grow flex flex-col items-center justify-center p-6 text-center text-zinc-600 gap-2">
                <Moon className="h-6 w-6 stroke-1 text-zinc-750" />
                <p className="text-[10px] font-mono leading-relaxed max-w-xs uppercase">
                  ยังไม่ได้บันทึกนิมิตฝันทิพย์ใดๆ... บรรยายความหวั่นใจด้านซ้ายแล้วให้ AI ทำนาย บทกวีเกลาอักษรจะมาจารึกอยู่ตรงนี้
                </p>
              </div>
            ) : (
              <div className="flex-grow overflow-y-auto max-h-[340px] space-y-3.5 pr-1 scrollbar-thin scrollbar-thumb-zinc-900">
                {savedDreams.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      ambientSynth.triggerTypeKeyclick();
                      setResult({
                        interpretation: item.interpretation,
                        comfortPoem: item.comfortPoem,
                        recommendedColor: item.recommendedColor,
                        ambientTrack: item.ambientTrack
                      });
                    }}
                    className={`p-3.5 rounded-xl border border-white/[0.04] bg-zinc-950/40 hover:bg-zinc-950/80 transition-all duration-300 cursor-pointer flex flex-col gap-1.5 hover:border-indigo-500/20 group relative overflow-hidden`}
                  >
                    {/* Tiny aura indicator tag at right */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <span className="text-[8px] font-mono text-zinc-600 group-hover:text-zinc-400 transition">{item.timestamp}</span>
                      <button
                        type="button"
                        onClick={(e) => deleteDreamRecord(item.id, e)}
                        className="text-zinc-600 hover:text-red-400 p-0.5 rounded transition opacity-0 group-hover:opacity-100"
                        title="ลบฝันนี้"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`inline-block h-2 w-2 rounded-full ${
                        item.recommendedColor === "violet" ? "bg-violet-500" :
                        item.recommendedColor === "indigo" ? "bg-indigo-500" :
                        item.recommendedColor === "rose" ? "bg-rose-500" :
                        item.recommendedColor === "amber" ? "bg-amber-500" :
                        item.recommendedColor === "emerald" ? "bg-emerald-500" : "bg-purple-500"
                      } animate-pulse`} />
                      <span className="text-[9.5px] font-serif font-medium text-zinc-300 truncate max-w-[150px]">
                        "{item.dreamInput.slice(0, 25)}..."
                      </span>
                    </div>

                    <p className="text-[10px] text-zinc-500 line-clamp-2 leading-relaxed font-sans font-light">
                      {item.interpretation}
                    </p>
                  </div>
                ))}
              </div>
            )}
            
            <div className="text-[8px] font-mono text-zinc-600 uppercase text-center flex items-center gap-1 justify-center border-t border-white/[0.03] pt-2 select-none">
              <Sun className="h-2.5 w-2.5 text-zinc-650" />
              กลั่นอักษรสานด้วยใจ คลี่คลายทุกสิ่งยามอรุณรุ่ง
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
