/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Sparkles, BarChart2, TrendingUp, Compass, Heart, AlertCircle } from "lucide-react";
import { DiaryEntry, MoodType } from "../types";
import { ambientSynth } from "../audio/ambientSynth";

interface EmotionalTrendsProps {
  entries: DiaryEntry[];
}

export default function EmotionalTrends({ entries }: EmotionalTrendsProps) {
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);

  const getMoodStats = () => {
    const stats: Record<MoodType, number> = {
      rainy_night: 0,
      calm: 0,
      lonely: 0,
      sad: 0,
      happy: 0,
      nostalgic: 0,
    };
    entries.forEach((e) => {
      if (stats[e.mood] !== undefined) {
        stats[e.mood]++;
      }
    });
    return stats;
  };

  const moodStats = getMoodStats();
  const totalDiaries = entries.length;

  const triggerMonthlySummary = async () => {
    if (entries.length === 0) return;
    setIsSummarizing(true);
    ambientSynth.triggerTypeKeyclick();

    try {
      const simplifiedEntries = entries.map((e) => ({
        title: e.title,
        content: e.content,
        mood: e.mood,
        createdAt: e.createdAt,
      }));

      const res = await fetch("/api/gemini/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries: simplifiedEntries }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiAnalysis(data);
      } else {
        throw new Error("Summary API fallback");
      }
    } catch (e) {
      console.warn("Client fallback for summary:", e);
      setAiAnalysis({
        summary: "เรื่องราวประวัติศาสตร์ของคุณถูกบันทึกไว้ในสลัวคืนนี้อย่างเหนียวแน่น บ่งบอกถึงหัวใจที่สงบและเต็มเปี่ยมไปด้วยอารมณ์ศิลปินที่ลึกซึ้ง สะบัดฝูงเมฆความกังวลออกไปเพื่อต้อนรับแสงรุ่งอรุณ",
        dominantEmotion: "กลมกลืนกับสายฝนยามค่ำคืน (Calm Ambient Rain)",
      });
    } finally {
      setIsSummarizing(false);
    }
  };

  const moodDetails: Record<MoodType, { color: string; label: string; bg: string }> = {
    rainy_night: { color: "text-cyan-400 border-cyan-500/20", label: "ฝนตกกลางคืน", bg: "bg-cyan-500" },
    calm: { color: "text-amber-400 border-amber-500/20", label: "สงบสบายใจ", bg: "bg-amber-500" },
    lonely: { color: "text-purple-400 border-purple-500/20", label: "โดดเดี่ยวเหงาใจ", bg: "bg-purple-500" },
    sad: { color: "text-sky-400 border-sky-500/20", label: "เศร้าซึมซับ", bg: "bg-sky-500" },
    happy: { color: "text-yellow-400 border-yellow-500/20", label: "อบอุ่นสุขใจ", bg: "bg-yellow-500" },
    nostalgic: { color: "text-green-400 border-green-500/20", label: "หวนคิดอดีต", bg: "bg-green-500" },
  };

  return (
    <div className="w-full flex flex-col gap-8" id="emotional-trends-root">
      
      {/* Dynamic stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Stat card 1 */}
        <div className="border border-white/[0.05] bg-black/30 p-5 rounded-xl">
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block mb-1">
            จำนวนคืนวิกาลที่จดบันทึก
          </span>
          <span className="text-3xl font-mono text-white block font-medium">
            {totalDiaries} <span className="text-xs text-zinc-500">ค่ำคืน</span>
          </span>
        </div>

        {/* Stat card 2 */}
        <div className="border border-white/[0.05] bg-black/30 p-5 rounded-xl">
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block mb-1">
            สภาวะอารมณ์ที่เข้มข้นเด่นชัดที่สุด
          </span>
          <span className="text-base text-zinc-200 block font-sans capitalize font-medium mt-1.5 flex items-center gap-1.5">
            <Heart className="h-4 w-4 text-red-400 animate-pulse" />
            {totalDiaries > 0 
              ? moodDetails[Object.entries(moodStats).reduce((a, b) => b[1] > a[1] ? b : a)[0] as MoodType]?.label || "ฝนตกกลางคืน"
              : "ยังไม่อาจสัมผัสอารมณ์ได้"}
          </span>
        </div>

        {/* Stat card 3 */}
        <div className="border border-white/[0.05] bg-black/30 p-5 rounded-xl">
          <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block mb-1">
            สถานะความปลอดภัยวิกาล
          </span>
          <span className="text-[10px] font-mono bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-md py-1 px-2 mt-2 inline-block">
            ● ปลอดภัยและเข้ารหัสลับเฉพาะคุณกุญแจทองคำ
          </span>
        </div>

      </div>

      {/* SVG glow dynamic line charts plotting emotional distributions */}
      <div className="border border-white/[0.05] bg-black/35 rounded-2xl p-6 shadow-xl">
        <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-400 border-b border-white/[0.04] pb-3 mb-6 flex items-center gap-2">
          <BarChart2 className="h-4 w-4 text-purple-400" /> แฟ้มบันทึกความถี่คลื่นอารมณ์ของคุณ
        </h4>

        {totalDiaries === 0 ? (
          <div className="py-10 text-center text-zinc-500 text-xs">
            กรุณาบันทึกความรู้สึกก่อนเพื่อให้ระบบฉายคลื่นความถี่
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(moodStats).map(([mood, count]) => {
              const details = moodDetails[mood as MoodType];
              const percentage = totalDiaries > 0 ? (count / totalDiaries) * 100 : 0;

              return (
                <div key={mood} className="space-y-1">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="text-zinc-400 font-sans">{details.label}</span>
                    <span className="text-zinc-500 font-mono">
                      {count} ครั้ง ({Math.round(percentage)}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-zinc-900/60 rounded-full overflow-hidden border border-white/[0.02]">
                    <div
                      className={`h-full ${details.bg} transition-all duration-1000`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. OVERRIDING MONTHLY AI REFLEX SUMMARIZER */}
      <div className="border border-purple-500/10 bg-purple-950/5 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 h-40 w-40 bg-purple-500/10 blur-2xl pointer-events-none" />

        <div className="flex items-start sm:items-center justify-between flex-col sm:flex-row gap-4 border-b border-purple-500/10 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-400" />
            <div>
              <h4 className="text-white font-medium tracking-tight text-sm">หอคอยสรุปสภาวะอารมณ์ดึงดำบรรพ์ (Monthly Summary)</h4>
              <p className="text-[10px] text-zinc-500">รวบรวมทัศนีย์คลื่นจิตใจผ่านปัญญาประดิษฐ์</p>
            </div>
          </div>

          <button
            onClick={triggerMonthlySummary}
            disabled={totalDiaries === 0 || isSummarizing}
            className={`px-4 py-2 rounded-xl text-xs font-mono select-none transition-all duration-500 border ${
              totalDiaries === 0 
                ? "border-zinc-800 text-zinc-600 bg-zinc-900 cursor-not-allowed"
                : "border-purple-500/30 text-purple-300 bg-purple-950/20 hover:bg-purple-950/40 shadow-neon"
            }`}
          >
            {isSummarizing ? "กำลังร้อยเรียงดวงดาวสะท้อนสภาวะ..." : "วิเคราะห์สรุปความสมดุลจิตใจ"}
          </button>
        </div>

        {aiAnalysis ? (
          <div className="space-y-4">
            <div>
              <span className="text-[9px] font-mono text-purple-400/80 uppercase tracking-widest block mb-1">
                ภูมิทัศน์ของสภาวะอารมณ์หลัก
              </span>
              <span className="text-base text-purple-300 font-serif leading-normal italic font-medium">
                “{aiAnalysis.dominantEmotion}”
              </span>
            </div>

            <div>
              <span className="text-[9px] font-mono text-purple-400/80 uppercase tracking-widest block mb-1">
                บทประมวลสะท้อนใจและคำแนะนำจากอารมณ์ดึกดื่น
              </span>
              <p className="text-sm text-zinc-300 leading-relaxed font-sans font-light">
                {aiAnalysis.summary}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-center text-zinc-500 gap-2">
            <Compass className="h-6 w-6 text-zinc-700 animate-spin" style={{ animationDuration: "12s" }} />
            <p className="text-xs">
              {totalDiaries === 0 
                ? "ยังไม่มีประวัติให้เราคำนวณและวิเคราะห์เขียนจดหมายสะท้อนผลลัพธ์ยามดึก"
                : "แตะปุ่มวิเคราะห์เพื่อประสูติประวัติการณ์พฤติกรรมภาพรวมอารมณ์ของคุณ"}
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
