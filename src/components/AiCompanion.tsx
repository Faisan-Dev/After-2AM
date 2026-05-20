/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Send, 
  Trash2, 
  Moon, 
  Heart, 
  Coffee, 
  RotateCcw,
  User,
  HelpCircle,
  MessageSquareHeart,
  Compass,
  BookOpen
} from "lucide-react";
import { DiaryEntry, MoodType } from "../types";
import { ambientSynth } from "../audio/ambientSynth";
import DreamOracle from "./DreamOracle";
import AiSleepStory from "./AiSleepStory";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

interface AiCompanionProps {
  currentMood: MoodType;
  entries: DiaryEntry[];
  onSetMood?: (mood: MoodType) => void;
}

export default function AiCompanion({ currentMood, entries, onSetMood }: AiCompanionProps) {
  const [subTab, setSubTab] = useState<'chat' | 'oracle' | 'story'>('chat');

  // Local storage chat persistence
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("after2am_companion_chat");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (_) {
        return [];
      }
    }
    // Beautiful human initial messages
    return [
      {
        id: "init-1",
        role: "model",
        content: "สวัสดีเธอ... เรายินดีต้อนรับสู่มุมนั่งพักใจดุมดิ่งนะ คืนนี้เป็นอย่างไรบ้างคะ/ครับ มีถ้อยความหรือใจสะอื้นอยากคุยระบายฟากฟ้ากับเราไหม",
        timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
      }
    ];
  });

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const messageEndRef = useRef<HTMLDivElement>(null);

  // Suggested dialogue cues
  const suggestions = [
    { text: "วันนี้ฉันเหนื่อยล้าเหลือเกินจันทร์...", icon: <Heart className="h-3 w-3 text-red-400" /> },
    { text: "คุยเรื่องคาเฟ่เงียบๆ ย่านฝนตกหน่อยสิ", icon: <Coffee className="h-3 w-3 text-amber-300" /> },
    { text: "นอนไม่หลับเลย... ช่วยปลอบทีนะ", icon: <Moon className="h-3 w-3 text-purple-300" /> },
    { text: "ขอเรื่องสั้นอบอุ่นหัวใจสักฉบับได้ไหม", icon: <Sparkles className="h-3 w-3 text-yellow-300" /> }
  ];

  // Auto-scroll chats
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Persist messages
  useEffect(() => {
    localStorage.setItem("after2am_companion_chat", JSON.stringify(messages));
  }, [messages]);

  // Trigger sound effect for typing clicks
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    if (e.target.value.length % 3 === 0) {
      ambientSynth.triggerTypeKeyclick();
    }
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    // Trigger feedback sound
    ambientSynth.triggerTypeKeyclick();

    const timestampStr = new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: textToSend.trim(),
      timestamp: timestampStr
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);
    setErrorMessage("");

    try {
      // Prepare history formatted nicely for the backend API
      const historyPayload = updatedMessages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/gemini/companion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          history: historyPayload,
          userMood: currentMood,
          lastDiaries: entries.slice(0, 3).map(e => ({ title: e.title, mood: e.mood, content: e.content }))
        })
      });

      if (!res.ok) {
        throw new Error("Failed to communicate with the midnight guardian");
      }

      const data = await res.json();
      
      // Post-receive acoustic note click
      setTimeout(() => ambientSynth.triggerTypeKeyclick(), 100);
      
      const modelMessage: ChatMessage = {
        id: `model-${Date.now()}`,
        role: "model",
        content: data.reply || "เรากำลังจัดเตรียมผ้าอุ่นๆ ประคบใจให้อยู่นะเธอ...",
        timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
      };

      setMessages(prev => [...prev, modelMessage]);

      // Dynamic reactive mood-switching heuristics
      // If the user seems to mention wanting to feel and AI suggests matching theme
      const cleanReply = (data.reply || "").toLowerCase();
      if (onSetMood) {
        if (cleanReply.includes("ฝน") && currentMood !== "rainy_night") {
          // Gently shift ambiance if user connects with rain atmosphere
          setTimeout(() => onSetMood("rainy_night"), 3000);
        } else if (cleanReply.includes("อบอุ่น") && currentMood !== "calm") {
          setTimeout(() => onSetMood("calm"), 3000);
        } else if (cleanReply.includes("โหยหา") && currentMood !== "nostalgic") {
          setTimeout(() => onSetMood("nostalgic"), 3000);
        }
      }

    } catch (error) {
      console.error("Companion chat error:", error);
      setErrorMessage("สัญญาณตีสองสะดุดสายหมอกไปนิดนึงจ้ะ โปรดลองคุยอีกครั้งนะเธอนะ");
    } finally {
      setIsLoading(false);
    }
  };

  const clearChatHistory = () => {
    ambientSynth.triggerTypeKeyclick();
    if (window.confirm("เธอต้องการปลดปล่อยและลบแชตของคืนนี้ออกจากห้วงกาลเวลาเพื่อเริ่มใหม่ไหม?")) {
      const initialMessage = [
        {
          id: `init-${Date.now()}`,
          role: "model",
          content: "ดนตรีบำบัดเคลียคลอสายฝนแล้ว... เราลบล้างบันทึกคำขานรอบเก่าออกให้แล้วนะ ค่อยๆ นั่งปล่อยความคิดและเล่าเรื่องใหม่ให้เราฟังได้ตามสบายเลยนะคนดี",
          timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
        }
      ];
      setMessages(initialMessage);
      setErrorMessage("");
    }
  };

  return (
    <div className="w-full flex flex-col gap-6" id="ai-companion-root">
      
      {/* 1. Header Frame Companion Description */}
      <div className="border border-purple-500/10 bg-purple-950/5 backdrop-blur-md rounded-2xl p-5 md:p-6 shadow-xl relative overflow-hidden">
        {/* Decorative ambient glowing center */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 bg-fuchsia-500/5 blur-3xl rounded-full pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start gap-4">
            <div className="relative flex-shrink-0">
              <div className="h-12 w-12 rounded-full border-2 border-purple-400/30 bg-black/60 overflow-hidden text-purple-300 shadow-[0_0_20px_rgba(168,85,247,0.35)]">
                <img 
                  src="/src/assets/images/cute_companion_avatar_1779251300798.png" 
                  alt="คุณจันทร์" 
                  className="w-full h-full object-cover rounded-full"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 border-2 border-zinc-950 animate-pulse" />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-base font-serif font-medium text-white flex items-center gap-2">
                คุณจันทร์ / เพื่อนคุยทางใจยามเที่ยงคืน <span className="text-xs font-mono font-light text-purple-400/80">Jan – The Midnight Companion</span>
              </h3>
              <p className="text-xs text-zinc-400 max-w-lg leading-relaxed font-sans font-light">
                ไม่ใช่บอทแจกแจงวิเคราะห์ทื่อๆ แต่เป็นจิตวิญญาณจำลองแห่ง After 2AM ผู้มีสุนทรียภาพแห่งความเห็นใจ โอบรับความเหนื่อยล้า พึ่งระเบียงสายฝนประครองใจ และตอบเธอเสมือนคนที่คอยฟังเงียบๆ ด้านข้าง
              </p>
            </div>
          </div>

          <button
            onClick={clearChatHistory}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-mono tracking-widest uppercase bg-zinc-900/40 hover:bg-zinc-900/80 text-zinc-500 hover:text-red-400 border border-white/[0.04] transition duration-300 self-start sm:self-auto cursor-pointer"
            title="ลบเพื่อปลดปล่อยคำฝากคืนนี้"
          >
            <RotateCcw className="h-3 w-3" /> ล้างห้วงคำในใจ
          </button>
        </div>
      </div>

      {/* 2. Sub-Tabs Pill Navigation Selector */}
      <div className="flex items-center gap-1 bg-zinc-950/45 p-1 rounded-2xl border border-white/[0.04]">
        <button
          onClick={() => { setSubTab('chat'); ambientSynth.triggerTypeKeyclick(); }}
          className={`flex-grow py-2.5 px-3 rounded-xl text-xs font-mono transition-all text-center flex items-center justify-center gap-2 border select-none cursor-pointer ${
            subTab === 'chat'
              ? "bg-purple-950/40 text-purple-350 border-purple-500/20 font-medium"
              : "border-transparent text-zinc-500 hover:text-zinc-350 hover:bg-white/[0.01]"
          }`}
        >
          <MessageSquareHeart className="h-4 w-4" />
          <span>คุยปรับแก่และคืนความอุ่น</span>
        </button>
        <button
          onClick={() => { setSubTab('oracle'); ambientSynth.triggerTypeKeyclick(); }}
          className={`flex-grow py-2.5 px-3 rounded-xl text-xs font-mono transition-all text-center flex items-center justify-center gap-2 border select-none cursor-pointer ${
            subTab === 'oracle'
              ? "bg-indigo-950/45 text-indigo-350 border-indigo-500/20 font-medium"
              : "border-transparent text-zinc-500 hover:text-zinc-350 hover:bg-white/[0.01]"
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>ทำนายฝันพิจารณาออร่า</span>
        </button>
        <button
          onClick={() => { setSubTab('story'); ambientSynth.triggerTypeKeyclick(); }}
          className={`flex-grow py-2.5 px-3 rounded-xl text-xs font-mono transition-all text-center flex items-center justify-center gap-2 border select-none cursor-pointer ${
            subTab === 'story'
              ? "bg-purple-950/40 text-purple-350 border-purple-500/20 font-medium"
              : "border-transparent text-zinc-500 hover:text-zinc-350 hover:bg-white/[0.01]"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>วรรณกรรมนิทรากล่อมนอน</span>
        </button>
      </div>

      {/* 3. Conditional Content Rendering based on subTab */}
      {subTab === 'chat' && (
        <div className="border border-white/[0.06] bg-black/35 backdrop-blur-md rounded-2xl flex flex-col h-[520px] shadow-2xl relative overflow-hidden animate-[fadeIn_0.5s_ease-out]">
          
          {/* Message View Area */}
          <div className="flex-grow overflow-y-auto p-4 md:p-6 space-y-4 scrollbar-thin scrollbar-thumb-zinc-800">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 max-w-[85%] md:max-w-[75%] ${
                  msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                }`}
              >
                {/* Avatar circle */}
                <div className={`p-1.5 rounded-full border flex-shrink-0 ${
                  msg.role === "user" 
                    ? "bg-zinc-900/50 text-purple-300 border-purple-500/20 shadow-md p-2" 
                    : "bg-purple-950/40 border-purple-500/20 shadow-lg w-8 h-8 overflow-hidden"
                }`}>
                  {msg.role === "user" ? (
                    <User className="h-3.5 w-3.5 text-purple-300" />
                  ) : (
                    <img 
                      src="/src/assets/images/cute_companion_avatar_1779251300798.png" 
                      alt="คุณจันทร์" 
                      className="w-full h-full object-cover rounded-full"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>

                {/* Balloon Text Bubble */}
                <div className="space-y-1">
                  <div className={`px-4 py-3 rounded-2xl text-xs font-sans leading-relaxed shadow-sm ${
                    msg.role === "user"
                      ? "bg-purple-900/30 text-purple-100 border border-purple-500/20 rounded-tr-none font-sans"
                      : "bg-zinc-950/50 text-zinc-200 border border-white/[0.04] rounded-tl-none font-sans font-light"
                  }`}>
                    {msg.content}
                  </div>
                  <span className={`block text-[8px] font-mono text-zinc-600 ${
                    msg.role === "user" ? "text-right" : "text-left"
                  }`}>
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start gap-3 max-w-[75%] mr-auto animate-pulse">
                <div className="w-8 h-8 rounded-full bg-purple-950/30 border border-purple-500/20 overflow-hidden flex-shrink-0 shadow-md">
                  <img 
                    src="/src/assets/images/cute_companion_avatar_1779251300798.png" 
                    alt="คุณจันทร์พิมพ์คำตอบ..." 
                    className="w-full h-full object-cover rounded-full animate-bounce"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="space-y-1">
                  <div className="px-4 py-3 bg-zinc-950/40 border border-white/[0.04] text-zinc-400 rounded-2xl rounded-tl-none text-xs font-mono font-light">
                    <span className="flex items-center gap-1.5 text-[10px]">
                      <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                      พัทลุงใจราตรีกำลังขีดเขียนคำกวีอุ่นตอบ...
                    </span>
                  </div>
                </div>
              </div>
            )}

            {errorMessage && (
              <div className="p-3 bg-red-950/15 border border-red-950/40 text-red-400 rounded-xl text-center text-[10px] font-mono max-w-sm mx-auto">
                ⚠ {errorMessage}
              </div>
            )}
            
            <div ref={messageEndRef} />
          </div>

          {/* Dialogue Prompts */}
          {messages.length < 5 && (
            <div className="px-4 py-2 border-t border-white/[0.03] bg-black/10 flex flex-wrap items-center gap-1.5">
              <span className="text-[9px] font-mono uppercase text-zinc-600 tracking-wider flex items-center gap-1 mr-1.5">
                <HelpCircle className="h-3 w-3" /> ชวนจันทร์คุยใจ:
              </span>
              {suggestions.map((sug, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(sug.text)}
                  disabled={isLoading}
                  className="px-2.5 py-1.5 rounded-xl bg-white/[0.01] hover:bg-white/[0.05] border border-white/[0.04] text-[10px] text-zinc-400 hover:text-zinc-200 transition-all flex items-center gap-1.5 disabled:opacity-40 select-none cursor-pointer"
                >
                  {sug.icon}
                  <span>{sug.text}</span>
                </button>
              ))}
            </div>
          )}

          {/* Typing Bar */}
          <div className="p-4 md:p-5 border-t border-white/[0.05] bg-black/45">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(input);
              }}
              className="flex gap-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={handleInputChange}
                disabled={isLoading}
                placeholder="กระซิบฝากจันทร์ได้ที่นี่... ค่อยๆ ไล่เรียงความรู้สึกพิมพ์ส่งมานะ..."
                className="flex-grow bg-white/[0.02] hover:bg-white/[0.04] focus:bg-white/[0.06] border border-white/[0.05] focus:border-purple-500/40 rounded-xl px-4 py-3 text-xs text-white focus:outline-none placeholder-zinc-700 font-sans transition-all duration-300"
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="px-5 bg-purple-900/40 hover:bg-purple-900/60 disabled:bg-zinc-950/20 disabled:border-zinc-900/50 text-purple-200 disabled:text-zinc-600 border border-purple-500/20 disabled:border-white/[0.04] rounded-xl text-xs font-mono font-medium transition cursor-pointer flex items-center gap-1.5"
              >
                <Send className="h-3.5 w-3.5" /> พิมพ์ขาน
              </button>
            </form>
          </div>
        </div>
      )}

      {subTab === 'oracle' && (
        <div className="animate-[fadeIn_0.5s_ease-out]">
          <DreamOracle currentMood={currentMood} />
        </div>
      )}

      {subTab === 'story' && (
        <div className="animate-[fadeIn_0.5s_ease-out]">
          <AiSleepStory currentMood={currentMood} />
        </div>
      )}

      <div className="flex items-center gap-2 justify-center py-1">
        <span className="h-1 w-1 rounded-full bg-purple-500 animate-pulse" />
        <span className="text-[9px] font-mono text-zinc-600 select-none uppercase tracking-widest">
          สายใยของสุนทรียวิกาล After 2AM อบอุ่นเสมอในห้วงความคิดในกระเป๋าโลคัลเธอ
        </span>
      </div>

    </div>
  );
}
