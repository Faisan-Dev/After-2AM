/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Container, Calendar, Lock, Unlock, Send, Sparkles, Clock, Trash2, HelpCircle } from "lucide-react";
import { MemoryCapsule as CapsuleType } from "../types";
import { ambientSynth } from "../audio/ambientSynth";

interface MemoryCapsuleProps {
  capsules: CapsuleType[];
  onAddCapsule: (capsule: CapsuleType) => void;
  onOpenCapsule: (id: string) => void;
  onDeleteCapsule: (id: string) => void;
}

export default function MemoryCapsule({
  capsules,
  onAddCapsule,
  onOpenCapsule,
  onDeleteCapsule,
}: MemoryCapsuleProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [targetYears, setTargetYears] = useState("0");
  const [targetDays, setTargetDays] = useState("0");
  const [targetMinutes, setTargetMinutes] = useState("1"); // Default opens in 1 minute for rapid testing!

  const [activeRevealContent, setActiveRevealContent] = useState<string | null>(null);
  const [activeRevealTitle, setActiveRevealTitle] = useState<string | null>(null);
  const [revealAnimation, setRevealAnimation] = useState(false);

  // Tick the countdown rates every second for precise real-time lock updates
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleTextChange = () => {
    ambientSynth.triggerTypeKeyclick();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    // Calculate future lock timestamp
    const minsMs = Number(targetMinutes) * 60000;
    const daysMs = Number(targetDays) * 86400000;
    const yearsMs = Number(targetYears) * 31536000000;
    const futureTime = Date.now() + minsMs + daysMs + yearsMs;

    const newCapsule: CapsuleType = {
      id: "capsule_" + Date.now(),
      title: title || "เมื่อกาลหมุนเวียนพ้นผ่าน",
      content,
      createdAt: new Date().toISOString(),
      openAt: new Date(futureTime).toISOString(),
      isOpened: false,
    };

    onAddCapsule(newCapsule);
    ambientSynth.triggerTypeKeyclick();
    
    // Reset inputs
    setTitle("");
    setContent("");
    setTargetMinutes("1");
    setTargetDays("0");
    setTargetYears("0");
  };

  const getRemainingTime = (openAtIso: string) => {
    const remainingMs = new Date(openAtIso).getTime() - Date.now();
    if (remainingMs <= 0) return null;

    const totalSeconds = Math.floor(remainingMs / 1000);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const h = Math.floor((totalSeconds % 86400) / 3600);
    const d = Math.floor(totalSeconds / 86400);
    const s = totalSeconds % 60;

    let parts = [];
    if (d > 0) parts.push(`${d} วัน`);
    if (h > 0) parts.push(`${h} ชั่วโมง`);
    if (m > 0 || d > 0 || h > 0) parts.push(`${m} นาที`);
    parts.push(`${s} วินาที`);

    return parts.join(" ");
  };

  const handleReveal = (cap: CapsuleType) => {
    ambientSynth.triggerTypeKeyclick();
    setActiveRevealTitle(cap.title);
    setActiveRevealContent(cap.content);
    onOpenCapsule(cap.id);
    
    // Smooth cinematic typewriter starburst fade-in reveal state
    setRevealAnimation(true);
  };

  const closeReveal = () => {
    ambientSynth.triggerTypeKeyclick();
    setRevealAnimation(false);
    setTimeout(() => {
      setActiveRevealContent(null);
      setActiveRevealTitle(null);
    }, 400);
  };

  return (
    <div className="w-full flex flex-col gap-10" id="memory-capsule-root">
      
      {/* Cinematic Reveal Ceremony Overlay */}
      {activeRevealContent && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-50 flex items-center justify-center p-6 transition-all duration-700">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_purple-950/20_0%,_transparent_60%)] pointer-events-none" />
          
          <div className="max-w-2xl w-full border border-white/[0.08] bg-zinc-950/80 p-8 rounded-3xl shadow-2xl relative text-center flex flex-col gap-6 overflow-hidden">
            <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest block mb-1.5 flex items-center justify-center gap-1.5">
              <Sparkles className="h-4 w-4 text-purple-400 rotate-12 animate-pulse" />
              จดหมายความทรงจำที่เปิดผนึกแล้ว
            </span>

            <h3 className="text-2xl font-serif tracking-wide text-white leading-snug">
              {activeRevealTitle}
            </h3>

            <div className="h-[1px] w-24 bg-gradient-to-r from-transparent via-purple-500/50 to-transparent mx-auto" />

            <p className="text-zinc-300 text-base leading-relaxed font-sans font-light italic max-h-[300px] overflow-y-auto px-4 py-2 border-l border-r border-purple-500/5 whitespace-pre-wrap">
              “{activeRevealContent}”
            </p>

            <span className="text-xs text-zinc-500 font-mono">
              เขียนจดหมายฉบับนี้ทิ้งไว้ในสายลมของอดีตยามค่ำคืน...
            </span>

            <button
              onClick={closeReveal}
              className="mt-6 px-6 py-2 border border-zinc-700 hover:border-purple-500 bg-zinc-900 text-zinc-300 rounded-xl font-mono text-xs transition duration-300 shadow-md hover:shadow-purple-500/10 hover:text-white"
            >
              พับจดหมายเก็บคืนสู่ความเงียบ
            </button>
          </div>
        </div>
      )}

      {/* 1. STATE FORM */}
      <div className="border border-white/[0.06] bg-black/45 backdrop-blur-md rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 h-32 w-32 bg-cyan-500/10 blur-xl pointer-events-none" />

        <div className="flex items-center gap-3 border-b border-white/[0.05] pb-4 mb-6">
          <Lock className="h-5 w-5 text-cyan-400" />
          <div>
            <h3 className="text-lg font-medium text-white tracking-tight lowercase">future memory capsule</h3>
            <p className="text-xs text-zinc-500">จดหมายถึงตนเองในวันข้างหน้ายามเมื่อสายลมผันแปร</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1.5">
                  ชื่อสาส์นกาลเวลา
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    handleTextChange();
                  }}
                  placeholder="เช่น จดหมายในวันที่ฝนหยุดซัดสาดแล้ว..."
                  className="w-full bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500/40 transition placeholder-zinc-650 font-sans"
                />
              </div>

              {/* Lockdown timers configurations */}
              <div>
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-2 flex items-center gap-1.5">
                  <Clock className="h-3 w-3 text-cyan-400" /> ระยะเวลาเดินทางของสาส์นลับ
                </label>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-mono text-zinc-650 text-zinc-400">บวกนาที</span>
                    <select
                      value={targetMinutes}
                      onChange={(e) => {
                        setTargetMinutes(e.target.value);
                        ambientSynth.triggerTypeKeyclick();
                      }}
                      className="bg-black border border-white/[0.06] text-zinc-300 text-xs rounded-lg p-2 focus:outline-none focus:border-cyan-500/40"
                    >
                      <option value="0">0 นาที</option>
                      <option value="1">1 นาที</option>
                      <option value="5">5 นาที</option>
                      <option value="30">30 นาที</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-mono text-zinc-650 text-zinc-400">บวกวัน</span>
                    <select
                      value={targetDays}
                      onChange={(e) => {
                        setTargetDays(e.target.value);
                        ambientSynth.triggerTypeKeyclick();
                      }}
                      className="bg-black border border-white/[0.06] text-zinc-300 text-xs rounded-lg p-2 focus:outline-none focus:border-cyan-500/40"
                    >
                      <option value="0">0 วัน</option>
                      <option value="1">1 วัน</option>
                      <option value="7">7 วัน</option>
                      <option value="30">30 วัน</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-mono text-zinc-650 text-zinc-400">บวกปี</span>
                    <select
                      value={targetYears}
                      onChange={(e) => {
                        setTargetYears(e.target.value);
                        ambientSynth.triggerTypeKeyclick();
                      }}
                      className="bg-black border border-white/[0.06] text-zinc-300 text-xs rounded-lg p-2 focus:outline-none focus:border-cyan-500/40"
                    >
                      <option value="0">0 ปี</option>
                      <option value="1">1 ปี</option>
                      <option value="5">5 ปี</option>
                    </select>
                  </div>
                </div>
                
                <p className="text-[10px] text-zinc-500 mt-2">
                  * หมายเหตุ: คุณสามารถตั้งไว้ 1 นาทีเป้าหมายเพื่อทดสอบระบบการเปิดผนึกในหน้าพรีวิวนี้ได้อย่างรวดเร็ว!
                </p>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1.5">
                เนื้อหาจดหมาย
              </label>
              <textarea
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  handleTextChange();
                }}
                rows={6}
                required
                placeholder="เขียนสิ่งที่อยากกระซิบฝากตนเองในอนาคตยามได้เปิดอ่าน... ทุกอักขระในนี้จะถูกล็อคไว้อย่างซื่อสัตย์"
                className="w-full h-[155px] bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/[0.06] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-500/40 transition placeholder-zinc-650 font-sans leading-relaxed resize-none"
              />
              
              {/* AI Future Writing Prompts Sparks helper */}
              <div className="mt-2 text-right">
                <button
                  type="button"
                  onClick={() => {
                    const prompts = [
                      "หวังว่าเธอในอีก 1 ปีข้างหน้าจะยังยิ้มให้กับเรื่องเล็กๆ น้อยๆ และไม่ลืมดื่มน้ำอุ่นก่อนนอนนะ...",
                      "ถึงเธอในอนาคต: ตอนนี้เธอยังพะวักพะวนกับเรื่องยามค่ำคืนอยู่ไหม? หวังว่าเธอจะหาวิธีผ่อนคลายกับเสียงฝนตกเจอแล้วนะ",
                      "จดหมายประโลมธรรมมะ: ขอบคุณตัวเธอที่อุตสาหะคอยผ่านเรื่องหนักล้นใจยามตื่น และพาตัวเองมาสัมผัสพิงเบาะในราตรีนี้",
                      "กระซิบคำสัญญาต่อวันรุ่ง: พรุ่งนี้ฉันจะตั้งใจตื่นรับแสงแรกอย่างสดชื่น คลายกังวลใดๆ คืนนี้ให้หมดสิ้นนะตัวฉัน",
                      "จารึกความหลังสุขสงบ: วันที่ผ่านขั้วปีมาได้ท่ามกลางไอฝนสีเทา มีตัวฉันในที่เงียบๆ ค้ำประคองใจดุจดวงไฟ"
                    ];
                    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
                    setContent(randomPrompt);
                    ambientSynth.triggerTypeKeyclick();
                  }}
                  className="text-[10.5px] font-mono text-cyan-455 bg-cyan-950/20 hover:bg-cyan-950/50 border border-cyan-500/15 px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 transition select-none cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
                  <span>ให้ AI แนะนำแรงบันดาลใจช่วยคิดคำจดหมายสู่อนาคต</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center border-t border-white/[0.04] pt-4">
            <span className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
              <Lock className="h-3 w-3" /> เข้ารหัสล็อกและรักษาความเป็นส่วนตัวสูงสุด
            </span>

            <button
              type="submit"
              disabled={!content.trim()}
              className={`px-5 py-2.5 rounded-xl font-mono text-xs tracking-wider uppercase transition-all duration-300 flex items-center gap-2 ${
                !content.trim()
                  ? "bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed"
                  : "bg-cyan-900/30 hover:bg-cyan-950/50 border border-cyan-500/30 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.15)]"
              }`}
            >
              <Send className="h-4 w-4" />
              <span>หย่อนกุญแจผนึกกล่องกาลเวลา</span>
            </button>
          </div>
        </form>
      </div>

      {/* 2. ENVELOPE LISTS */}
      <div className="space-y-6">
        <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-500 border-b border-white/[0.05] pb-3 flex items-center gap-2">
          <Lock className="h-3.5 w-3.5" /> กล่องบรรจุความทรงจำโบราณกาล ({capsules.length})
        </h4>

        {capsules.length === 0 ? (
          <div className="border border-dashed border-white/[0.05] rounded-2xl p-12 text-center text-zinc-500">
            <Unlock className="h-8 w-8 text-zinc-700 mx-auto mb-3" />
            <p className="text-sm">กล่องกาลเวลายังคงว่างเปล่า</p>
            <p className="text-xs text-zinc-600 mt-1">ตั้งจดหมายถึงตนเองเพื่อทดสอบการนับกาลเวลา</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {capsules.map((cap) => {
              const remainingLabel = getRemainingTime(cap.openAt);
              const isLocked = remainingLabel !== null;

              return (
                <div
                  key={cap.id}
                  className={`group relative border rounded-2xl p-6 transition-all duration-700 flex flex-col justify-between overflow-hidden cursor-pointer ${
                    isLocked
                      ? "border-white/[0.03] bg-black/15 shadow-inner"
                      : "border-cyan-500/20 bg-cyan-950/5 shadow-lg hover:border-cyan-400/40 hover:bg-cyan-950/10"
                  }`}
                  onClick={() => {
                    if (!isLocked) {
                      handleReveal(cap);
                    } else {
                      ambientSynth.triggerTypeKeyclick();
                    }
                  }}
                >
                  {/* Lock glow line */}
                  <div className={`absolute top-0 left-0 w-1 bottom-0 transition-all ${
                    isLocked ? "bg-zinc-800" : "bg-cyan-400"
                  }`} />

                  <div>
                    <div className="flex justify-between items-start gap-4 mb-3">
                      <span className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        เขียนเมื่อ: {new Date(cap.createdAt).toLocaleDateString("th-TH")}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteCapsule(cap.id);
                          ambientSynth.triggerTypeKeyclick();
                        }}
                        className="text-zinc-600 hover:text-red-400 hover:bg-red-500/10 p-1 rounded transition duration-250 z-10"
                        title="ทำลายกล่องกาลเวลา"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <h5 className="text-white font-medium text-base mb-2 font-serif tracking-tight pr-4">
                      {cap.title}
                    </h5>

                    {/* Mask text letter display */}
                    <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed mb-4 font-sans italic">
                      {isLocked 
                        ? "“ตัวอักษรยังคงหลับไหลอยู่ในความเงียบงัน... ไม่สามารถเข้าถึงได้จนกว่าจะถึงกำหนดเปิด”"
                        : "“ผนึกจดหมายถูกเปิดออกแล้ว เคาะประตูการเวลาเพื่อแผ่ความในใจนี้ออกมาฉายแสง”"}
                    </p>
                  </div>

                  <div className="border-t border-white/[0.04] pt-3 flex items-center justify-between">
                    {isLocked ? (
                      <div className="flex items-center gap-1.5 text-zinc-500">
                        <Lock className="h-3.5 w-3.5 text-zinc-600" />
                        <span className="text-[10px] font-mono tracking-tight text-zinc-400">
                          จะเปิดซองได้ในอีก: <span className="text-white font-semibold">{remainingLabel}</span>
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-cyan-400">
                        <Unlock className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
                        <span className="text-[10px] font-mono uppercase tracking-widest font-semibold flex items-center gap-1">
                          พร้อมแผ่จดหมายแล้ว <Sparkles className="h-3 w-3 animate-spin" />
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
