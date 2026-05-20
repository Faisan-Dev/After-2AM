/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  VolumeX, 
  Volume2, 
  Sunset
} from "lucide-react";
import { DiaryEntry, MemoryCapsule, MoodType, RoomState } from "./types";
import { 
  getStoredDiaries, 
  getStoredCapsules, 
  getStoredRoomState 
} from "./store/diaryStore";
import { ambientSynth } from "./audio/ambientSynth";

// Components
import MidnightBackground from "./components/MidnightBackground";
import InteractiveRoom from "./components/InteractiveRoom";
import DiarySystem from "./components/DiarySystem";
import FutureCapsules from "./components/MemoryCapsule";
import EmotionalTrends from "./components/EmotionalTrends";
import AiCompanion from "./components/AiCompanion";

export default function App() {
  // Core states
  const [diaries, setDiaries] = useState<DiaryEntry[]>(getStoredDiaries());
  const [capsules, setCapsules] = useState<MemoryCapsule[]>(getStoredCapsules());
  const [roomState, setRoomState] = useState<RoomState>(getStoredRoomState());
  const [mood, setMood] = useState<MoodType>("calm");
  const [isAudioMuted, setIsAudioMuted] = useState(false);

  // Experience state: Door screen to pass browser Autoplay constraints
  const [isEntered, setIsEntered] = useState(false);
  const [activeTab, setActiveTab] = useState<"room" | "diary" | "capsule" | "insights" | "companion">("room");

  // Save states modifications automatically
  useEffect(() => {
    localStorage.setItem("after2am_diaries", JSON.stringify(diaries));
  }, [diaries]);

  useEffect(() => {
    localStorage.setItem("after2am_capsules", JSON.stringify(capsules));
  }, [capsules]);

  useEffect(() => {
    localStorage.setItem("after2am_room_state", JSON.stringify(roomState));
  }, [roomState]);

  // Handle master mute controls
  const handleMasterMuteToggle = () => {
    const nextMuteState = !isAudioMuted;
    setIsAudioMuted(nextMuteState);
    if (nextMuteState) {
      ambientSynth.setVolume(0);
    } else {
      ambientSynth.setVolume(70);
    }
    ambientSynth.triggerTypeKeyclick();
  };

  const enterSanctuary = () => {
    setIsEntered(true);
    // Boot the procedurally synthesized ambient chord sequencing, rain, and tape rumble
    ambientSynth.init();
    ambientSynth.setMood(mood);
    ambientSynth.setVolume(70);
  };

  const handleMoodTransition = (nextMood: MoodType) => {
    setMood(nextMood);
    ambientSynth.setMood(nextMood);
  };

  const handleAddEntry = (newEntry: DiaryEntry) => {
    setDiaries((prev) => [newEntry, ...prev]);
  };

  const handleDeleteEntry = (id: string) => {
    setDiaries((prev) => prev.filter((d) => d.id !== id));
  };

  const handleAddCapsule = (newCap: MemoryCapsule) => {
    setCapsules((prev) => [newCap, ...prev]);
  };

  const handleDeleteCapsule = (id: string) => {
    setCapsules((prev) => prev.filter((c) => c.id !== id));
  };

  const handleOpenCapsule = (id: string) => {
    setCapsules((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isOpened: true } : c))
    );
  };

  return (
    <div className="relative min-h-screen text-zinc-100 font-sans tracking-tight overflow-x-hidden selection:bg-purple-500/20 selection:text-purple-300">
      
      {/* 1. Cinematic Background Layer */}
      <MidnightBackground 
        mood={mood} 
        isLampOn={roomState.isLampOn} 
        lightingMode={roomState.activeLightingMode} 
      />

      {/* 2. Entrance Gate screen */}
      {!isEntered ? (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-zinc-950 transition-all duration-1000"
          id="entry-gate-overlay"
        >
          {/* Dust halo background */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(147,51,234,0.06)_0%,_transparent_70%)] pointer-events-none" />
          
          <div className="max-w-md w-full text-center flex flex-col items-center gap-6 relative z-10 animate-[fadeIn_1.5s_ease-out]">
            
            {/* Cute Cartoon Line illustration */}
            <div className="relative w-44 h-44 rounded-full overflow-hidden border-2 border-purple-500/20 shadow-[0_0_30px_rgba(168,85,247,0.2)] bg-purple-950/10 p-0.5 animate-[pulse_6s_ease-in-out_infinite]">
              <div className="absolute inset-0 bg-purple-500/5 hover:bg-transparent transition duration-500 rounded-full" />
              <img 
                src="/src/assets/images/cozy_gate_illustration_1779251278584.png" 
                alt="Cozy Midnight Room Cartoon Illustration" 
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="space-y-3">
              <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-500 block">
                พื้นที่ปลอดภัยทางใจ / คลื่นเก็บความรู้สึกยามวิกาล
              </span>
              <h1 className="text-4.5xl font-serif tracking-widest font-normal text-white lowercase">
                after 2am
              </h1>
              <p className="text-xs text-zinc-400 font-sans max-w-sm mx-auto leading-relaxed italic">
                “ห้องส่วนตัวหลังเที่ยงคืนในวันที่ฝนตกพรำ... ดื่มด่ำไปกับเสียงวิทยุสังเคราะห์ สายลมสงบ และการจดจารึกห้วงเวลาแห่งความรู้สึกที่แท้จริง”
              </p>
            </div>

            <div className="h-[1px] w-16 bg-zinc-800" />

            <button
              onClick={enterSanctuary}
              className="group relative px-8 py-3.5 border border-white/[0.08] bg-white/[0.01] hover:bg-white/[0.03] hover:border-purple-400/50 rounded-2xl font-mono text-xs tracking-widest uppercase transition-all duration-700 hover:shadow-[0_0_20px_rgba(168,85,247,0.1)] text-zinc-300 hover:text-white cursor-pointer"
            >
              ก้าวเข้าสู่ห้วงค่ำคืน / เปิดประตูห้องตีสอง
            </button>

            <span className="text-[9px] font-mono text-zinc-500">
              * โปรดเปิดลำโพงหรือสวมหูฟังเพื่อสัมผัสสุนทรียภาพแห่งสภาวะเสียงฝนและท่วงทำนองสังเคราะห์แบบเรียลไทม์
            </span>
          </div>
        </div>
      ) : (
        /* 3. Main Dashboard Workspace Layout */
        <div className="relative z-10 max-w-5xl mx-auto px-4 py-8 md:py-12 flex flex-col min-h-screen">
          
          {/* Upper Header frame */}
          <header className="flex flex-col sm:flex-row justify-between items-center pb-6 border-b border-white/[0.04] mb-8 gap-4">
            <div className="flex items-center gap-3">
              <Sunset className="h-5 w-5 text-purple-400" />
              <div>
                <h2 className="text-xl font-serif font-normal tracking-wider lowercase text-white">after 2am.</h2>
                <span className="text-[9px] font-mono uppercase tracking-widest text-zinc-500 block">แดนสงบใจดิจิทัลยามค่ำคืน</span>
              </div>
            </div>

            {/* Main Tabs controller */}
            <nav className="flex items-center gap-1 bg-black/20 p-1 rounded-xl border border-white/[0.04]">
              <button
                onClick={() => {
                  setActiveTab("room");
                  ambientSynth.triggerTypeKeyclick();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition ${
                  activeTab === "room" 
                    ? "bg-white/[0.04] text-white font-medium border border-white/[0.05]" 
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                 ห้องแห่งความเงียบสงบ
              </button>
              <button
                onClick={() => {
                  setActiveTab("diary");
                  ambientSynth.triggerTypeKeyclick();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition ${
                  activeTab === "diary" 
                    ? "bg-white/[0.04] text-white font-medium border border-white/[0.05]" 
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                บันทึกความรู้สึก
              </button>
              <button
                onClick={() => {
                  setActiveTab("capsule");
                  ambientSynth.triggerTypeKeyclick();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition ${
                  activeTab === "capsule" 
                    ? "bg-white/[0.04] text-white font-medium border border-white/[0.05]" 
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                กล่องกาลเวลา
              </button>
              <button
                onClick={() => {
                  setActiveTab("insights");
                  ambientSynth.triggerTypeKeyclick();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition ${
                  activeTab === "insights" 
                    ? "bg-white/[0.04] text-white font-medium border border-white/[0.05]" 
                    : "text-zinc-500 hover:text-zinc-300"
                }`}
              >
                สถิติและคลื่นอารมณ์
              </button>
              <button
                onClick={() => {
                  setActiveTab("companion");
                  ambientSynth.triggerTypeKeyclick();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition relative ${
                  activeTab === "companion" 
                    ? "bg-purple-950/40 text-purple-300 font-medium border border-purple-500/30" 
                    : "text-zinc-500 hover:text-zinc-350"
                }`}
              >
                <span>เพื่อนคุยตอนเที่ยงคืน</span>
                <span className="absolute -top-[2px] -right-[2px] block h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse shadow-[0_0_8px_rgba(192,132,252,1)]" />
              </button>
            </nav>

            {/* Mute toggle option controller */}
            <button
              onClick={handleMasterMuteToggle}
              className={`p-2 rounded-xl border transition ${
                isAudioMuted 
                  ? "border-red-500/20 bg-red-950/20 text-red-400 hover:bg-red-950/35" 
                  : "border-white/[0.05] bg-white/[0.01] text-zinc-400 hover:bg-white/[0.04]"
              }`}
              title={isAudioMuted ? "เปิดเสียง" : "ปิดเสียง"}
            >
              {isAudioMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </header>

          {/* 4. Active Body Viewport Panel */}
          <main className="flex-grow flex flex-col justify-items-stretch mb-12">
            
            {/* Sanctuary desk layout tab */}
            {activeTab === "room" && (
              <div className="animate-[fadeIn_0.7s_ease-out]">
                <InteractiveRoom 
                  roomState={roomState} 
                  setRoomState={setRoomState} 
                  currentMood={mood}
                  onSetMood={handleMoodTransition}
                />
              </div>
            )}

            {/* Logs entries list and editor form */}
            {activeTab === "diary" && (
              <div className="animate-[fadeIn_0.7s_ease-out]">
                <DiarySystem 
                  entries={diaries} 
                  onAddEntry={handleAddEntry} 
                  onDeleteEntry={handleDeleteEntry}
                  currentMood={mood}
                  onSetMood={handleMoodTransition}
                />
              </div>
            )}

            {/* Multi-capsule letters schedule board */}
            {activeTab === "capsule" && (
              <div className="animate-[fadeIn_0.7s_ease-out]">
                <FutureCapsules 
                  capsules={capsules} 
                  onAddCapsule={handleAddCapsule} 
                  onOpenCapsule={handleOpenCapsule}
                  onDeleteCapsule={handleDeleteCapsule}
                />
              </div>
            )}

            {/* Monthly and statistical trend analyzer */}
            {activeTab === "insights" && (
              <div className="animate-[fadeIn_0.7s_ease-out]">
                <EmotionalTrends entries={diaries} />
              </div>
            )}

            {/* AI Companion conversation room */}
            {activeTab === "companion" && (
              <div className="animate-[fadeIn_0.7s_ease-out]">
                <AiCompanion 
                  currentMood={mood} 
                  entries={diaries} 
                  onSetMood={handleMoodTransition}
                />
              </div>
            )}

          </main>

          {/* Bottom Footer footer */}
          <footer className="border-t border-white/[0.04] pt-4 mt-auto flex flex-col sm:flex-row justify-between items-center text-[10px] font-mono text-zinc-650 gap-2">
            <span className="text-[10px]">
              after 2am — รังสรรค์ด้วยความใส่ใจและสุนทรียภาพแห่งความจริงใจ
            </span>
            <span>
              บันทึกประจำวันและรหัสความคิดของคุณจะถูกเข้ารหัสและรักษากล่องข้อมูลไว้ในพื้นที่เครื่องแบบเรียลไทม์
            </span>
          </footer>

        </div>
      )}

    </div>
  );
}
