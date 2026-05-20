/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  BookOpen, 
  HelpCircle, 
  Compass, 
  Volume2, 
  Play, 
  RefreshCw, 
  Moon, 
  Sliders,
  ChevronRight,
  Sun,
  X,
  BookMarked
} from "lucide-react";
import { ambientSynth } from "../audio/ambientSynth";
import { MoodType } from "../types";

interface SleepStoryRecord {
  id: string;
  theme: string;
  title: string;
  story: string;
  ambientMix: {
    rain: number;
    fireplace: number;
    waves: number;
    crickets: number;
    vinyl: number;
  };
  timestamp: string;
}

interface AiSleepStoryProps {
  currentMood: MoodType;
}

export default function AiSleepStory({ currentMood }: AiSleepStoryProps) {
  const [themeInput, setThemeInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<Omit<SleepStoryRecord, "id" | "theme" | "timestamp"> | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  
  // Local storage for keeping beautiful bedtime stories
  const [savedStories, setSavedStories] = useState<SleepStoryRecord[]>(() => {
    const saved = localStorage.getItem("after2am_sleep_stories");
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
    localStorage.setItem("after2am_sleep_stories", JSON.stringify(savedStories));
  }, [savedStories]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setThemeInput(e.target.value);
    if (e.target.value.length % 5 === 0) {
      ambientSynth.triggerTypeKeyclick();
    }
  };

  const applyAmbientMix = (mix: SleepStoryRecord["ambientMix"]) => {
    // Lazy-initialize audio context if blocked
    ambientSynth.init();
    ambientSynth.resume();

    // Trigger volumes directly in synth
    ambientSynth.setRainVolume(mix.rain);
    ambientSynth.setFireplaceVolume(mix.fireplace);
    ambientSynth.setWavesVolume(mix.waves);
    ambientSynth.setCricketsVolume(mix.crickets);
    ambientSynth.setAmbientVolume(mix.vinyl);

    // Save to localStorage under the sound mixer key so that SoundMixer UI updates dynamically too!
    const updatedVolumes = {
      synth: 60, // keep the comforting therapeutic synth playing
      rain: mix.rain,
      vinyl: mix.vinyl,
      fireplace: mix.fireplace,
      waves: mix.waves,
      crickets: mix.crickets
    };
    localStorage.setItem("after2am_mixer_volumes", JSON.stringify(updatedVolumes));
  };

  const handleGenerateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!themeInput.trim() || isGenerating) return;

    ambientSynth.triggerTypeKeyclick();
    setIsGenerating(true);
    setResult(null);
    setErrorMsg("");

    try {
      const res = await fetch("/api/gemini/sleep-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: themeInput.trim(),
          userMood: currentMood
        })
      });

      if (!res.ok) {
        throw new Error("Story teller connection failed");
      }

      const data = await res.json();
      
      // Beautiful celestial sequence sound effects
      setTimeout(() => ambientSynth.triggerTypeKeyclick(), 100);
      setTimeout(() => ambientSynth.triggerTypeKeyclick(), 250);
      setTimeout(() => ambientSynth.triggerTypeKeyclick(), 400);

      const prediction = {
        title: data.title || "จินตภาพนิทราอันแสนละมุน",
        story: data.story || "หลับตาลงเถิดนะคนดี ปล่อยให้เรื่องราวในแต่ละวันไหลคลายคืนสู่ห้วงลมหายใจวิกาล...",
        ambientMix: data.ambientMix || { rain: 30, fireplace: 40, waves: 0, crickets: 50, vinyl: 30 }
      };

      setResult(prediction);

      // Apply the generated soundscape mix instantly!
      applyAmbientMix(prediction.ambientMix);

      // Save to local list
      const newRecord: SleepStoryRecord = {
        id: `story-${Date.now()}`,
        theme: themeInput.trim(),
        ...prediction,
        timestamp: new Date().toLocaleDateString("th-TH", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        })
      };

      setSavedStories(prev => [newRecord, ...prev].slice(0, 5)); // Keep last 5 bedtime stories
      setThemeInput("");

    } catch (err) {
      console.error(err);
      setErrorMsg("ดูเหมือนสัญญาณวิทยุกลอนนิทราจะติดขัดเล็กน้อย ช่วยกระซิบไอเดียเรื่องฝันใหม่อีกครั้งนะจ๊ะ");
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteStoryRecord = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    ambientSynth.triggerTypeKeyclick();
    setSavedStories(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="border border-white/[0.06] bg-black/45 backdrop-blur-md rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-2xl" id="sleep-story-root">
      <div className="absolute top-0 right-0 h-32 w-32 bg-purple-500/5 blur-2xl pointer-events-none" />
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.05] pb-5 mb-6">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-purple-950/30 text-purple-400 border border-purple-500/10">
            <BookOpen className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base md:text-lg font-serif font-medium text-white flex items-center gap-2">
              วรรณกรรมและเสียงธรรมชาติกล่อมนอน <span className="text-xs font-mono font-light text-purple-450/80">AI Sleep Dreamscape</span>
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed font-sans font-light mt-0.5">
              พิมพ์ฝันในจินตนาการ คาเฟ่ ขบวนรถไฟ หรือกระท่อมหญ้าแฝก... AI จะสังเคราะห์นิทานกล่อมนอนละเมียดละไม พร้อมปรับสมดุลวิทยุบรรยากาศกล่อมใจโดยอัตโนมัติ
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-zinc-950/40 px-2.5 py-1 rounded-lg border border-white/[0.04]">
          <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-ping" />
          <span className="text-[9px] font-mono text-purple-350 uppercase tracking-widest">
            Acoustic Stories Sync
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Interactive Input Panel */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          <form onSubmit={handleGenerateStory} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block">
                ปักภาพดินแดนในจิตนิมิตที่อยากไปเยือนก่อนหลับใหล
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={themeInput}
                  onChange={handleInputChange}
                  required
                  placeholder="เช่น 'กระท่อมไม้ไฟไหม้ผิงอุ่นท่ามกลางหิมะตกหนืด', 'คาเฟ่กรุงโตเกียวเงียบสงบในซอยแคบฝนหยอด'"
                  className="w-full bg-white/[0.02] hover:bg-white/[0.04] focus:bg-white/[0.06] border border-white/[0.06] rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-purple-500/40 placeholder-zinc-700 leading-relaxed font-sans transition-all duration-300 pr-10"
                />
                <button
                  type="submit"
                  disabled={isGenerating || !themeInput.trim()}
                  className="absolute right-2 top-1.5 h-8 w-8 rounded-lg bg-purple-900/30 hover:bg-purple-905/45 text-purple-200 border border-purple-500/20 flex items-center justify-center transition disabled:opacity-30 disabled:pointer-events-none"
                >
                  {isGenerating ? (
                    <RefreshCw className="h-3 w-3 animate-spin text-purple-400" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-purple-300/40" />
                  )}
                </button>
              </div>
            </div>

            {/* Quick Seeds */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[9px] font-mono text-zinc-650 uppercase">นิมิตยอดนิยม:</span>
              <button
                type="button"
                onClick={() => {
                  setThemeInput("ห้องสมุดโบราณอันเงียบสงัดที่มีเปียโนครอฝนพรมกระจกและฝุ่นละอองดึกดำบรรพ์");
                  ambientSynth.triggerTypeKeyclick();
                }}
                className="px-2 py-1 rounded-lg bg-white/[0.01]/70 hover:bg-white/[0.04] text-[9.5px] text-zinc-400 border border-white/[0.03] transition cursor-pointer"
              >
                📜 ห้องสมุดโบราณสะกดใจ
              </button>
              <button
                type="button"
                onClick={() => {
                  setThemeInput("ฝั่งมหาสมุทรเกลือคืนหนาว คลื่นแผ่วสลัว และกองฝืนไม้ประกายวาดวับผิงอุ่น");
                  ambientSynth.triggerTypeKeyclick();
                }}
                className="px-2 py-1 rounded-lg bg-white/[0.01]/70 hover:bg-white/[0.04] text-[9.5px] text-zinc-400 border border-white/[0.03] transition cursor-pointer"
              >
                🔥 ชายฝั่งเตาผิงระลอกน้ำ
              </button>
              <button
                type="button"
                onClick={() => {
                  setThemeInput("สวนพฤกษชาติยามราตรีที่มีเสียงจิ้งหรีดร้องลึกและฝนพรำนุ่มละมุนยอดใบตอง");
                  ambientSynth.triggerTypeKeyclick();
                }}
                className="px-2 py-1 rounded-lg bg-white/[0.01]/70 hover:bg-white/[0.04] text-[9.5px] text-zinc-400 border border-white/[0.03] transition cursor-pointer"
              >
                🌾 สวนหิ่งห้อยฝอยหญ้า
              </button>
            </div>
          </form>

          {errorMsg && (
            <p className="text-[10px] font-mono text-purple-450 bg-purple-950/15 border border-purple-950/40 p-3 rounded-xl text-center">{errorMsg}</p>
          )}

          {/* Generated Solace Reading Panel */}
          {result ? (
            <div className="p-6 md:p-7 rounded-2xl border border-purple-500/20 bg-black/60 shadow-[0_0_30px_rgba(168,85,247,0.15)] transition-all duration-700 animate-[fadeIn_0.6s_ease-out] relative">
              <div className="absolute top-3 right-3 flex items-center gap-1.5">
                <span className="animate-pulse flex h-2 w-2 rounded-full bg-emerald-500" />
                <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-wider">กำลังผสมผสานซาวนด์สเคปโดยอัตโนมัติ</span>
              </div>

              <h4 className="text-base font-serif font-medium text-white mb-3.5 tracking-tight border-b border-white/[0.04] pb-2 text-purple-300">
                📖 {result.title}
              </h4>
              
              <div className="space-y-4 max-h-[290px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-zinc-900 leading-relaxed">
                <p className="text-xs text-zinc-300 whitespace-pre-line font-light font-sans tracking-wide">
                  {result.story}
                </p>
              </div>

              {/* Connected Volumes Details */}
              <div className="mt-5 border-t border-white/[0.04] pt-3.5">
                <span className="text-[9px] font-mono text-zinc-550 uppercase tracking-widest block mb-2.5">
                  ระดับผสมเสียงธรรมชาติ (AI Automated Sound Mix Preview)
                </span>
                <div className="grid grid-cols-5 gap-1.5">
                  {Object.entries(result.ambientMix).map(([sound, vol]) => {
                    let label = "ฝนตก";
                    if (sound === "fireplace") label = "เตาผิง";
                    if (sound === "waves") label = "เกลียวคลื่น";
                    if (sound === "crickets") label = "จิ้งหรีด";
                    if (sound === "vinyl") label = "แผ่นเสียง";

                    return (
                      <div key={sound} className="bg-white/[0.02] border border-white/[0.03] p-1.5 py-2 rounded-xl text-center">
                        <span className="text-[9.5px] font-medium text-zinc-400 block mb-0.5">{label}</span>
                        <span className="text-[11px] font-mono text-purple-300 font-semibold">{vol}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center p-8 border border-white/[0.03] bg-white/[0.01]/40 rounded-2xl text-center text-zinc-650 h-56 gap-2">
              <Moon className="h-7 w-7 stroke-1 text-purple-500/40 animate-pulse" />
              <p className="text-[10px] font-mono uppercase tracking-wider max-w-sm leading-relaxed">
                ค่ำคืนนี้ขอพาคุณท่องจินตภาพ... ปักนิมิตที่เธออยากฝันถึง เพื่อให้ขัดเกลาเรื่องเล่าแห่งเทพกาลเวลากล่อมใจ
              </p>
            </div>
          )}
        </div>

        {/* Right Saved Library of Bedtime Tales */}
        <div className="lg:col-span-5 flex flex-col justify-start">
          <div className="border border-white/[0.04] bg-white/[0.01] rounded-2xl p-4 md:p-5 h-full space-y-4 flex flex-col">
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.03]">
              <h4 className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider flex items-center gap-1.5">
                <BookMarked className="h-3.5 w-3.5 text-purple-400" /> ประวัติวรรณกรรมกระซิบมู้ด ({savedStories.length})
              </h4>
              {savedStories.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    ambientSynth.triggerTypeKeyclick();
                    if (window.confirm("คุณต้องการลืมภาพฝันวรรณกรรมกล่อมนอนยามราตรีทั้งหมดไหมเพื่อฟื้นฟูที่ว่างใหม่?")) {
                      setSavedStories([]);
                    }
                  }}
                  className="text-[9px] font-mono text-zinc-500 hover:text-red-400 transition"
                >
                  ลบประวัติเรื่องเล่า
                </button>
              )}
            </div>

            {savedStories.length === 0 ? (
              <div className="flex-grow flex flex-col items-center justify-center p-6 text-center text-zinc-650 justify-items-center gap-2">
                <BookOpen className="h-6 w-6 stroke-1 text-zinc-700/60" />
                <p className="text-[9px] font-mono leading-relaxed max-w-xs uppercase">
                  ยังไม่ได้เก็บบทวรรณกรรมกล่อมใจ... เรื่องราวแสนหวานทั้งหมดจะบันทึกที่แผงหนังสือวิเศษจุดนี้
                </p>
              </div>
            ) : (
              <div className="flex-grow overflow-y-auto max-h-[300px] space-y-3 pr-1 scrollbar-thin scrollbar-thumb-zinc-900">
                {savedStories.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      ambientSynth.triggerTypeKeyclick();
                      setResult({
                        title: item.title,
                        story: item.story,
                        ambientMix: item.ambientMix
                      });
                      applyAmbientMix(item.ambientMix);
                    }}
                    className="p-3.5 rounded-xl border border-white/[0.04] bg-zinc-950/45 hover:bg-zinc-950/80 transition-all duration-300 cursor-pointer flex flex-col gap-1.5 hover:border-purple-500/20 group relative overflow-hidden"
                  >
                    <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
                      <span className="text-[8px] font-mono text-zinc-650 group-hover:text-zinc-500 transition">{item.timestamp}</span>
                      <button
                        type="button"
                        onClick={(e) => deleteStoryRecord(item.id, e)}
                        className="text-zinc-650 hover:text-red-400 p-0.5 rounded transition opacity-0 group-hover:opacity-100"
                        title="ลบวรรณกรรมนี้"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>

                    <h5 className="text-xs font-serif font-medium text-zinc-300 tracking-tight pr-10 truncate">
                      📖 {item.title}
                    </h5>

                    <p className="text-[10px] text-zinc-500 line-clamp-2 leading-relaxed font-sans font-light">
                      คีย์เวิร์ดฝัน: "{item.theme}"
                    </p>
                  </div>
                ))}
              </div>
            )}
            
            <div className="text-[8px] font-mono text-zinc-600 uppercase text-center flex items-center gap-1 justify-center border-t border-white/[0.03] pt-2 select-none">
              <Sparkles className="h-2.5 w-2.5 text-zinc-750" />
              หลับใหลอย่างสมดุล ละไว้เพียงลมหายใจบริสุทธิ์
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
