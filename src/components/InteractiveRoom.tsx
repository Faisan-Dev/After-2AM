/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  CloudRain, 
  Sun, 
  Sparkles
} from "lucide-react";
import { RoomState, MoodType } from "../types";
import { ambientSynth } from "../audio/ambientSynth";
import WindDownRitual from "./WindDownRitual";
import DreamOracle from "./DreamOracle";

interface InteractiveRoomProps {
  roomState: RoomState;
  setRoomState: React.Dispatch<React.SetStateAction<RoomState>>;
  currentMood: MoodType;
  onSetMood: (mood: MoodType) => void;
}

export default function InteractiveRoom({
  roomState,
  setRoomState,
  currentMood,
  onSetMood,
}: InteractiveRoomProps) {
  const [currentTime, setCurrentTime] = useState("");

  // Maintain precise clock ticking standard (matching the requested after-midnight vibe)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("th-TH", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Update Synth options on click/changes
  useEffect(() => {
    ambientSynth.resume();
    ambientSynth.toggleRain(roomState.isRainMuted);
  }, [roomState.isRainMuted, currentMood]);

  useEffect(() => {
    ambientSynth.toggleVinyl(roomState.isVinylActive);
  }, [roomState.isVinylActive]);

  useEffect(() => {
    ambientSynth.toggleLamp(roomState.isLampOn);
  }, [roomState.isLampOn]);

  const handleLightingToggle = () => {
    const modes: Array<"ambient" | "neon" | "cyberpunk" | "offline"> = [
      "ambient",
      "neon",
      "cyberpunk",
      "offline",
    ];
    const currentIndex = modes.indexOf(roomState.activeLightingMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    setRoomState((prev) => ({ ...prev, activeLightingMode: nextMode }));
    ambientSynth.triggerTypeKeyclick();
  };

  const isAfterMidnight = () => {
    const hours = new Date().getHours();
    return hours >= 0 && hours < 6;
  };

  return (
    <div className="w-full flex flex-col gap-6" id="interactive-room-section">
      {/* 2AM Atmosphere header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/[0.06] pb-4 gap-4">
        <div>
          <span className="text-xs font-mono text-zinc-500 uppercase tracking-widest block mb-1">
            นาฬิกายามค่ำคืน & สถานะห้องทำงาน
          </span>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-mono tracking-tight font-medium text-white">{currentTime || "02:00:00"}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono text-zinc-400">
              {isAfterMidnight() ? "ช่วงดึกหลังเที่ยงคืน: กำลังทำงาน" : "ช่วงเวลากลางวัน: สแตนด์บาย"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 border border-white/[0.05] bg-black/20 p-2 rounded-lg backdrop-blur-md">
          <Sparkles className="h-4 w-4 text-purple-400 animate-pulse" />
          <span className="text-xs font-mono text-zinc-300">
            {currentMood === "rainy_night" && "หน้าต่างสะท้อนหยดน้ำฝนสว่างไสว..."}
            {currentMood === "sad" && "เพลงคีย์ไมเนอร์โอบอุ้มหัวใจคุณอยู่..."}
            {currentMood === "lonely" && "เงียบสงบในความเหงาที่แสนบริสุทธิ์..."}
            {currentMood === "calm" && "แสงโคมไฟสเปตราสลัววาดภาพความฝัน..."}
            {currentMood === "happy" && "ค่ำคืนนี้กลับผ่อนคลายและงดงามลึกซึ้ง..."}
            {currentMood === "nostalgic" && "เสียงคลื่นแผ่นเสียงพาความหลังย้อนกลับมา..."}
          </span>
        </div>
      </div>

      {/* Grid Layout of the Interactive Room */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        
        {/* Playable Rain Window Panel */}
        <div 
          onClick={() => {
            setRoomState((prev) => ({ ...prev, isRainMuted: !prev.isRainMuted }));
            ambientSynth.triggerTypeKeyclick();
          }}
          className="group relative md:col-span-7 border border-white/[0.06] bg-black/35 hover:bg-black/45 rounded-2xl p-6 flex flex-col justify-between transition-all duration-700 hover:border-blue-500/20 shadow-lg justify-items-stretch cursor-pointer overflow-hidden min-h-[190px]"
          id="window-panel"
        >
          {/* Faux Glass condensation overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none group-hover:opacity-80 transition-opacity" />
          
          <div className="flex justify-between items-start z-10">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block mb-1">
                สัมผัสผิวกระจก
              </span>
              <h3 className="text-lg font-medium text-white tracking-tight flex items-center gap-2">
                <CloudRain className={`h-5 w-5 ${roomState.isRainMuted ? "text-zinc-500" : "text-blue-400 animate-bounce"}`} />
                หน้าต่างห้องตีสอง
              </h3>
            </div>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${roomState.isRainMuted ? "border-zinc-700 text-zinc-500 bg-zinc-900" : "border-blue-500/30 text-blue-400 bg-blue-950/20 animate-pulse"}`}>
              {roomState.isRainMuted ? "ปิดเสียงฝน" : "เปิดเสียงฝนสังเคราะห์"}
            </span>
          </div>

          {/* Running rainwater dropper vectors */}
          <div className="absolute top-0 right-10 left-10 bottom-0 pointer-events-none opacity-40">
            <div className="absolute w-[1px] h-10 bg-blue-400/30 top-4 left-1/4 animate-[bounce_5s_infinite_linear]" style={{ animationDelay: "1s" }} />
            <div className="absolute w-[1px] h-14 bg-blue-400/20 top-12 left-1/2 animate-[bounce_7s_infinite_linear]" style={{ animationDelay: "2s" }} />
            <div className="absolute w-[1px] h-11 bg-blue-400/30 top-2 left-2/3 animate-[bounce_4s_infinite_linear]" style={{ animationDelay: "0.5s" }} />
          </div>

          <div className="mt-8 z-10 flex flex-col justify-end">
            <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
              แตะแผ่นกระจกหน้าต่างเพื่อปิด/เปิดเสียงฝนสังเคราะห์จาก Web Audio 
              {roomState.isRainMuted ? " (ขณะนี้เสียงเงียบสงบ)" : " (พายุฝนฤดูหนาวกำลังตกนอกหน้าต่างฝน)"}
            </p>
          </div>
        </div>

        {/* Vintage Desk Lamp Switch Panel */}
        <div 
          onClick={handleLightingToggle}
          className="group relative md:col-span-5 border border-white/[0.06] bg-black/35 hover:bg-black/45 rounded-2xl p-6 flex flex-col justify-between transition-all duration-700 hover:border-yellow-500/20 cursor-pointer overflow-hidden min-h-[190px]"
          id="lamp-panel"
        >
          {/* Dynamic lighting bloom overlays representing different mood states */}
          <div className={`absolute inset-0 opacity-40 transition-all duration-700 pointer-events-none ${
            !roomState.isLampOn ? "bg-transparent" :
            roomState.activeLightingMode === "cyberpunk" ? "bg-pink-500/10 blur-xl" :
            roomState.activeLightingMode === "neon" ? "bg-purple-500/10 blur-xl" :
            roomState.activeLightingMode === "offline" ? "bg-white/5 blur-xl" :
            "bg-amber-400/10 blur-xl"
          }`} />

          <div className="flex justify-between items-start z-10">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block mb-1">
                เปิด/ปิดหลอดไฟ
              </span>
              <h3 className="text-lg font-medium text-white tracking-tight flex items-center gap-2">
                <Sun className={`h-5 w-5 ${roomState.isLampOn ? "text-yellow-400 rotate-45" : "text-zinc-600"} transition-all duration-700`} />
                โคมไฟสลัว
              </h3>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setRoomState(prev => ({ ...prev, isLampOn: !prev.isLampOn }));
                ambientSynth.triggerTypeKeyclick();
              }}
              className="text-[10px] font-mono bg-zinc-900 border border-zinc-700 text-zinc-200 px-2 py-0.5 rounded hover:bg-zinc-800 transition z-20"
            >
              {roomState.isLampOn ? "ปิดโคมไฟ" : "เปิดโคมไฟ"}
            </button>
          </div>

          <div className="mt-4 z-10 space-y-2">
            <span className="text-[10px] font-mono text-zinc-500 block">เลือกมู้ดแสงห้อง (Lighting Theme)</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-zinc-950/60 rounded-xl border border-white/[0.04]">
              {(['ambient', 'neon', 'cyberpunk', 'offline'] as const).map((mode) => {
                const isSelected = roomState.activeLightingMode === mode;
                let emoji = "🌅";
                let label = "Ambient";
                let activeColor = "bg-amber-950/40 text-amber-300 border-amber-500/20";
                
                if (mode === "neon") {
                  emoji = "🔮";
                  label = "Neon";
                  activeColor = "bg-purple-950/40 text-purple-300 border-purple-500/20";
                } else if (mode === "cyberpunk") {
                  emoji = "⚡";
                  label = "Cyber";
                  activeColor = "bg-pink-950/40 text-pink-300 border-pink-500/20";
                } else if (mode === "offline") {
                  emoji = "🌑";
                  label = "Offline";
                  activeColor = "bg-zinc-900 text-zinc-300 border-white/10";
                }
                
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation(); // prevent panel click triggering cycle
                      setRoomState((prev) => ({ ...prev, activeLightingMode: mode, isLampOn: true }));
                      ambientSynth.triggerTypeKeyclick();
                    }}
                    className={`py-2 px-1 rounded-lg text-[10px] font-mono tracking-tight transition-all text-center flex flex-col items-center justify-center gap-0.5 border cursor-pointer select-none ${
                      isSelected
                        ? `${activeColor} font-medium`
                        : "border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.02]"
                    }`}
                  >
                    <span className="text-xs">{emoji}</span>
                    <span className="text-[9px] uppercase tracking-wider">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="z-10">
            <p className="text-[10px] text-zinc-500">
              {roomState.activeLightingMode === "ambient" && "🌅 แสงห้องอุ่นละมุน สีอำพันพิงระเบียง"}
              {roomState.activeLightingMode === "neon" && "🔮 นีออนฝน ตกกระทบเป็นประกายแสงสีม่วงน้ำเงิน"}
              {roomState.activeLightingMode === "cyberpunk" && "⚡ สีสันแห่งอนาคต ชมพูม่วงสะท้อนฝนครื้นเครง"}
              {roomState.activeLightingMode === "offline" && "🌑 โหมดขัดเกลาจิตใจ ดับประกายแสง สู่สีเทาดำสลัวเงียบ"}
            </p>
          </div>
        </div>

        {/* Daily Wind-Down Ritual Checklist Bedtime Module */}
        <div className="md:col-span-12 animate-[fadeIn_0.8s_ease-out]">
          <WindDownRitual />
        </div>

        {/* AI Midnight Dream Oracle & Poetry Interpreter Section */}
        <div className="md:col-span-12 animate-[fadeIn_1s_ease-out]">
          <DreamOracle currentMood={currentMood} />
        </div>

      </div>
    </div>
  );
}
