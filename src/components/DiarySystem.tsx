/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  PenTool, 
  MapPin, 
  CloudRain, 
  Tags, 
  Music, 
  Calendar, 
  Smile, 
  Trash2, 
  Save, 
  Sparkles,
  ChevronDown,
  Camera,
  Upload,
  X,
  Image as ImageIcon,
  RefreshCw,
  Bell,
  BellOff,
  Clock,
  Share2,
  Copy,
  Check
} from "lucide-react";
import { DiaryEntry, MoodType } from "../types";
import { ambientSynth } from "../audio/ambientSynth";

interface DiarySystemProps {
  entries: DiaryEntry[];
  onAddEntry: (entry: DiaryEntry) => void;
  onDeleteEntry: (id: string) => void;
  currentMood: MoodType;
  onSetMood: (mood: MoodType) => void;
}

const MOODS: { type: MoodType; emoji: string; label: string; sub: string }[] = [
  { type: "rainy_night", emoji: "🌌", label: "ฝนตกกลางคืน", sub: "ห้วงอารมณ์วันฝนพรำ" },
  { type: "calm", emoji: "🕯️", label: "สงบสบายใจ", sub: "แดนอุ่นแสงเทียนสลัว" },
  { type: "lonely", emoji: "🥀", label: "โดดเดี่ยวใจลอย", sub: "ความเหงาที่แสนบริสุทธิ์" },
  { type: "sad", emoji: "💧", label: "เศร้าอ่อนโยน", sub: "วันฟ้าฝนหยาดน้ำตา" },
  { type: "happy", emoji: "✨", label: "อบอุ่นมีหวัง", sub: "ละอองประกายทองกอดใจ" },
  { type: "nostalgic", emoji: "📻", label: "ถวิลหาอดีต", sub: "ความหลังกลิ่นไอแผ่นเสียง" },
];

const MOOD_ARTWORKS: Record<MoodType, string> = {
  rainy_night: "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=800&q=80",
  calm: "https://images.unsplash.com/photo-1518155648874-94d85e41e6f0?auto=format&fit=crop&w=800&q=80",
  lonely: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80",
  sad: "https://images.unsplash.com/photo-1428908728789-d2de25dbd4e2?auto=format&fit=crop&w=800&q=80",
  happy: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=800&q=80",
  nostalgic: "https://images.unsplash.com/photo-1483412033650-1015ddeb83d1?auto=format&fit=crop&w=800&q=80",
};

const NOCTURNAL_POOL = [
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1518155648874-94d85e41e6f0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1483412033650-1015ddeb83d1?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1513829096999-4978602294fc?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1482005253821-5d6a2c685879?auto=format&fit=crop&w=800&q=80"
];

export default function DiarySystem({
  entries,
  onAddEntry,
  onDeleteEntry,
  currentMood,
  onSetMood,
}: DiarySystemProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [entryMood, setEntryMood] = useState<MoodType>("rainy_night");
  const [tagsInput, setTagsInput] = useState("");
  const [location, setLocation] = useState("");
  const [weather, setWeather] = useState("");
  const [musicUrl, setMusicUrl] = useState("");

  // Visual/Image Attachment States
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoSourceMode, setPhotoSourceMode] = useState<'upload' | 'ai'>("upload");
  const [customTheme, setCustomTheme] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [photoError, setPhotoError] = useState("");

  const [isAiReflecting, setIsAiReflecting] = useState(false);

  // Custom typography states for atmospheric note-taking
  const [diaryFont, setDiaryFont] = useState<'sans' | 'serif' | 'mono' | 'handwritten'>(() => {
    return (localStorage.getItem("after2am_diary_font") as any) || "handwritten";
  });

  useEffect(() => {
    localStorage.setItem("after2am_diary_font", diaryFont);
  }, [diaryFont]);

  // AI Co-Writer states
  const [aiKeywords, setAiKeywords] = useState("");
  const [isGeneratingAiEntry, setIsGeneratingAiEntry] = useState(false);
  const [aiWriterError, setAiWriterError] = useState("");

  // Share interaction states
  const [copiedEntryId, setCopiedEntryId] = useState<string | null>(null);
  const [activeShareMenuId, setActiveShareMenuId] = useState<string | null>(null);

  const handleGenerateAiEntry = async () => {
    if (!aiKeywords.trim()) {
      setAiWriterError("โปรดระบุคีย์เวิร์ดหรือประโยคสั้นๆ ก่อนให้ AI สรรสร้าง");
      return;
    }
    setAiWriterError("");
    setIsGeneratingAiEntry(true);
    ambientSynth.triggerTypeKeyclick();

    try {
      const res = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: aiKeywords.trim(),
          mood: entryMood
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.title) setTitle(data.title);
        if (data.content) setContent(data.content);
        ambientSynth.triggerTypeKeyclick();
        setAiKeywords("");
      } else {
        throw new Error("Generation failed");
      }
    } catch (error) {
      console.error(error);
      setAiWriterError("ไม่สามารถติดต่อเซิร์ฟเวอร์เพื่อเขียนสุนทรียวิกาลได้ โปรดลองอีกครั้ง");
    } finally {
      setIsGeneratingAiEntry(false);
    }
  };

  // Daily Diary Reminder States
  const [reminderEnabled, setReminderEnabled] = useState(() => localStorage.getItem("after2am_reminder_enabled") === "true");
  const [reminderTime, setReminderTime] = useState(() => localStorage.getItem("after2am_reminder_time") || "02:00");
  const [simulatedAlert, setSimulatedAlert] = useState<string | null>(null);
  const [notifiedForToday, setNotifiedForToday] = useState("");

  useEffect(() => {
    localStorage.setItem("after2am_reminder_enabled", String(reminderEnabled));
  }, [reminderEnabled]);

  useEffect(() => {
    localStorage.setItem("after2am_reminder_time", reminderTime);
  }, [reminderTime]);

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) return;
    try {
      const permission = await Notification.permission;
      if (permission === "default") {
        const result = await Notification.requestPermission();
        if (result === "granted") {
          new Notification("After 2AM", {
            body: "สลักสิทธิ์แจ้งเตือนเครื่องเตือนความจำยามวิกาลเรียบร้อยแล้ว",
          });
        }
      }
    } catch (e) {
      console.warn("Notification request deferred:", e);
    }
  };

  useEffect(() => {
    if (!reminderEnabled) return;

    const checkReminder = () => {
      const now = new Date();
      
      // Get hour and minutes in 24-hour "HH:MM" format
      const hour = String(now.getHours()).padStart(2, "0");
      const min = String(now.getMinutes()).padStart(2, "0");
      const currentHourMin = `${hour}:${min}`;

      const todayDateStr = now.toDateString(); // e.g. "Wed May 20 2026"

      if (currentHourMin === reminderTime && notifiedForToday !== todayDateStr) {
        setNotifiedForToday(todayDateStr);
        
        // Trigger rich acoustic chime
        ambientSynth.triggerTypeKeyclick();
        setTimeout(() => ambientSynth.triggerTypeKeyclick(), 140);
        setTimeout(() => ambientSynth.triggerTypeKeyclick(), 280);

        // Native notification
        if ("Notification" in window && Notification.permission === "granted") {
          try {
            new Notification("After 2AM: ถึงเวลาจารึกใจรังหรรษ์", {
              body: "ถึงเวลานั่งเขียนไดอารี่ประจำวันแล้ว... มาพักรับเสียงเปียโนและฝนพรำนุ่มๆ กันนะ",
              icon: "https://images.unsplash.com/photo-1518155648874-94d85e41e6f0?auto=format&fit=crop&w=128&h=128"
            });
          } catch (_) {}
        }

        // In-app visual ambient overlay
        setSimulatedAlert("ถึงเงามหาสมุทรวิกาลเวลา... ได้เวลาร่วมพินิจทบทวนชีวิตและเขียนไดอารี่ในค่ำคืนนี้แล้ว");
      }
    };

    const interval = setInterval(checkReminder, 12000); // check check every 12 seconds
    return () => clearInterval(interval);
  }, [reminderEnabled, reminderTime, notifiedForToday]);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    if (e.target.value.length % 2 === 0) {
      ambientSynth.triggerTypeKeyclick();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setPhotoError("ขนาดไฟล์ใหญ่เกินไป โปรดอัปโหลดไฟล์ขนาดไม่เกิน 5MB");
        return;
      }
      setPhotoError("");
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
        ambientSynth.triggerTypeKeyclick();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      if (file.size > 5 * 1024 * 1024) {
        setPhotoError("ขนาดไฟล์ใหญ่เกินไป โปรดอัปโหลดไฟล์ขนาดไม่เกิน 5MB");
        return;
      }
      setPhotoError("");
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
        ambientSynth.triggerTypeKeyclick();
      };
      reader.readAsDataURL(file);
    } else {
      setPhotoError("โปรดอัปโหลดไฟล์รูปภาพที่ถูกต้องเท่านั้น");
    }
  };

  const handleRandomNocturne = () => {
    const randomIndex = Math.floor(Math.random() * NOCTURNAL_POOL.length);
    setPhotoUrl(NOCTURNAL_POOL[randomIndex]);
    ambientSynth.triggerTypeKeyclick();
  };

  const handleApplyCustomTheme = () => {
    if (customTheme.trim()) {
      const hyphenated = customTheme.trim().toLowerCase().replace(/\s+/g, "-");
      setPhotoUrl(`https://picsum.photos/seed/${hyphenated}/800/600`);
      ambientSynth.triggerTypeKeyclick();
    }
  };

  const handleShareNative = async (entry: DiaryEntry) => {
    ambientSynth.triggerTypeKeyclick();
    const shareText = `✍️ บันทึกความคำนึงยามวิกาล "After 2AM"\n\nหัวข้อ: ${entry.title}\n"${entry.content.slice(0, 100)}${entry.content.length > 100 ? "..." : ""}"\n\nเขียนโดยสุนทรียวิกาลผ่าน After 2AM`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: entry.title,
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        console.warn("Native share cancelled or failed:", err);
      }
    } else {
      handleCopyToClipboard(entry);
    }
  };

  const handleCopyToClipboard = (entry: DiaryEntry) => {
    ambientSynth.triggerTypeKeyclick();
    const shareText = `✍️ บันทึกความคำนึงยามวิกาล "After 2AM"\n\nหัวข้อ: ${entry.title}\n"${entry.content}"\n\nเขียนโดยสุนทรียวิกาลผ่าน After 2AM`;
    navigator.clipboard.writeText(shareText).then(() => {
      setCopiedEntryId(entry.id);
      setTimeout(() => {
        setCopiedEntryId(null);
      }, 2000);
    }).catch(err => {
      console.error("Clipboard copy failed:", err);
    });
  };

  const cleanSpotifyEmbed = (url: string) => {
    if (!url) return "";
    if (url.includes("spotify.com") && !url.includes("/embed/")) {
      return url.replace("spotify.com/", "spotify.com/embed/");
    }
    if (url.includes("youtu.be/")) {
      const parts = url.split("youtu.be/");
      return `https://www.youtube.com/embed/${parts[parts.length - 1]}`;
    }
    if (url.includes("youtube.com/watch?v=")) {
      const parts = url.split("v=");
      return `https://www.youtube.com/embed/${parts[parts.length - 1].split("&")[0]}`;
    }
    return url;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsAiReflecting(true);
    ambientSynth.triggerTypeKeyclick();

    let reflection = "";
    let analysis = "";
    let generatedThemeSeed = "";

    try {
      const res = await fetch("/api/gemini/reflect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title || "ค่ำคืนนิรนาม",
          content,
          mood: entryMood,
          weather,
          location,
        }),
      });

      if (res.ok) {
        const aiData = await res.json();
        reflection = aiData.aiReflection || "";
        analysis = aiData.aiMoodAnalysis || "";
        generatedThemeSeed = aiData.visualTheme || "";
      } else {
        throw new Error("fallback");
      }
    } catch (err) {
      reflection = "ในความเงียบสงบยามค่ำคืน ความคำนึงแผ่พาดกระจายกอดประโลมจิตวิญญาณคุณ สายฝนที่พร่างพรูประหนึ่งเสียงปรบมือชื่นชมในความอดทนมาตลอดทั้งวัน";
      analysis = "ค่ำคืนนี้จิตใจของคุณยังคงอบอุ่นและได้รับการโอบอุ้มอย่างละเมียดละไม";
      generatedThemeSeed = "warm-solitude";
    } finally {
      setIsAiReflecting(false);
    }

    // Determine finalized image URL to save
    let finalPhotoUrl = photoUrl;
    if (!finalPhotoUrl) {
      if (photoSourceMode === "ai") {
        const seed = generatedThemeSeed || "starry-midnight";
        finalPhotoUrl = `https://picsum.photos/seed/${seed}/800/600`;
      } else {
        // Fallback baseline for non-actions
        finalPhotoUrl = MOOD_ARTWORKS[entryMood];
      }
    }

    const newDiary: DiaryEntry = {
      id: "entry_" + Date.now(),
      title: title || "โมงยามแห่งความนิ่งงัน",
      content,
      createdAt: new Date().toISOString(),
      mood: entryMood,
      tags: tagsInput ? tagsInput.split(",").map((t) => t.trim()).filter((t) => t) : ["ห้วงหลังเที่ยงคืน"],
      location: location || "ลอนดอน รูม",
      weather: weather || "ฝนหยดพรำ",
      musicUrl: cleanSpotifyEmbed(musicUrl),
      photoUrl: finalPhotoUrl,
      aiReflection: reflection,
      aiMoodAnalysis: analysis,
    };

    onAddEntry(newDiary);
    onSetMood(entryMood);

    // Reset inputs
    setTitle("");
    setContent("");
    setTagsInput("");
    setLocation("");
    setWeather("");
    setMusicUrl("");
    setPhotoUrl("");
    setCustomTheme("");
    setPhotoError("");
  };

  const formatNightTime = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="w-full flex flex-col gap-10" id="diary-system-root">
      
      {/* simulated midnight alert popup */}
      {simulatedAlert && (
        <div className="fixed inset-x-4 top-24 z-50 md:max-w-md md:mx-auto bg-black/95 border border-purple-500/40 p-5 rounded-2xl shadow-[0_0_40px_rgba(168,85,247,0.3)] animate-[slideDown_0.5s_ease-out] text-slate-100 flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-purple-950/50 text-purple-400">
            <Bell className="h-5 w-5 animate-bounce text-purple-400" />
          </div>
          <div className="flex-grow space-y-1">
            <h4 className="font-mono text-[10px] uppercase tracking-wider text-purple-300 font-semibold flex items-center gap-1.5">
              🔔 ได้เวลาปลดเปลื้องใจวิกาล (Reminders)
            </h4>
            <p className="text-xs font-sans text-zinc-300 leading-relaxed font-light">{simulatedAlert}</p>
            <div className="flex gap-2 pt-1.5">
              <button
                type="button"
                onClick={() => {
                  setSimulatedAlert(null);
                  ambientSynth.triggerTypeKeyclick();
                  const el = document.getElementById("diary-system-root");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-3 py-1.5 rounded-lg bg-purple-900/40 text-[10px] font-mono text-purple-200 border border-purple-500/30 hover:bg-purple-900/60 transition"
              >
                เขียนบันทึกตอนนี้เลย
              </button>
              <button
                type="button"
                onClick={() => {
                  setSimulatedAlert(null);
                  ambientSynth.triggerTypeKeyclick();
                }}
                className="px-3 py-1.5 rounded-lg bg-white/[0.04] text-[10px] font-mono text-zinc-400 hover:text-zinc-200 transition border border-white/[0.04]"
              >
                ละทิ้งไว้ก่อน
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Daily Midnight Writing Reminder configuration bar */}
      <div className="border border-white/[0.06] bg-black/30 backdrop-blur-sm rounded-2xl p-4 md:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-md">
        <div className="flex items-start gap-2.5">
          <div className="p-2.5 rounded-xl bg-purple-950/20 text-purple-400 border border-purple-500/10">
            {reminderEnabled ? (
              <Bell className="h-4.5 w-4.5 text-purple-400 animate-pulse" />
            ) : (
              <BellOff className="h-4.5 w-4.5 text-zinc-600" />
            )}
          </div>
          <div>
            <h4 className="text-sm font-medium text-white tracking-tight flex items-center gap-2">
              จดบันทึกให้สม่ำเสมอในทุกค่ำคืน
              <span className={`inline-block h-2 w-2 rounded-full ${reminderEnabled ? "bg-purple-500 animate-pulse" : "bg-zinc-700"}`} />
            </h4>
            <p className="text-xs text-zinc-500 max-w-lg mt-0.5 leading-relaxed font-sans font-light">
              ให้ After 2AM ส่งคลื่นประโลมเตือนความจำทางใจ เพื่อกระตุ้นให้ระบายสิ่งที่อัดอั้นราริมน้ำในเวลาเดิมของทุกๆ วัน
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {reminderEnabled && (
            <div className="flex items-center gap-2 bg-black/40 border border-white/[0.05] px-3 py-1.5 rounded-xl">
              <Clock className="h-3.5 w-3.5 text-purple-400" />
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">เลือกเวลา:</span>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => {
                  setReminderTime(e.target.value);
                  ambientSynth.triggerTypeKeyclick();
                }}
                className="bg-transparent border-none text-purple-300 text-xs font-mono focus:outline-none focus:ring-0 cursor-pointer p-0 w-14"
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              const nextVal = !reminderEnabled;
              setReminderEnabled(nextVal);
              ambientSynth.triggerTypeKeyclick();
              if (nextVal) {
                requestNotificationPermission();
              }
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono transition border ${
              reminderEnabled 
                ? "bg-purple-950/30 text-purple-400 border-purple-500/25 hover:bg-purple-950/50" 
                : "bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700"
            }`}
          >
            {reminderEnabled ? "ปิดการเตือนความจำ" : "เปิดการแจ้งเตือนเตือนใจ"}
          </button>
        </div>
      </div>

      {/* 1. WRITING FORM */}
      <div className="border border-white/[0.06] bg-black/45 backdrop-blur-md rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 h-28 w-28 bg-purple-500/10 blur-xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.05] pb-4 mb-6">
          <div className="flex items-center gap-3">
            <PenTool className="h-5 w-5 text-purple-400" />
            <div>
              <h3 className="text-lg font-medium text-white tracking-tight lowercase">after midnight log</h3>
              <p className="text-xs text-zinc-500">เขียนบันทึกความทรงจำช่วงกลางดึกสะกดสลัว</p>
            </div>
          </div>

          {/* Typography Choice Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 bg-zinc-950/60 p-1 rounded-xl border border-white/[0.04] self-start sm:self-auto">
            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest px-2.5 hidden md:inline">แป้นพิมพ์ลายกระดาษ:</span>
            <button
              type="button"
              onClick={() => {
                setDiaryFont("handwritten");
                ambientSynth.triggerTypeKeyclick();
              }}
              className={`px-2.5 py-1 rounded-lg text-[9px] font-mono transition-all cursor-pointer ${
                diaryFont === "handwritten"
                  ? "bg-purple-950/60 text-purple-300 border border-purple-500/20 font-medium"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              ✍️ ลายมืออุ่น
            </button>
            <button
              type="button"
              onClick={() => {
                setDiaryFont("serif");
                ambientSynth.triggerTypeKeyclick();
              }}
              className={`px-2.5 py-1 rounded-lg text-[9px] font-mono transition-all cursor-pointer ${
                diaryFont === "serif"
                  ? "bg-purple-950/60 text-purple-300 border border-purple-500/20 font-medium"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              📖 วรรณกรรมราตรี
            </button>
            <button
              type="button"
              onClick={() => {
                setDiaryFont("mono");
                ambientSynth.triggerTypeKeyclick();
              }}
              className={`px-2.5 py-1 rounded-lg text-[9px] font-mono transition-all cursor-pointer ${
                diaryFont === "mono"
                  ? "bg-purple-950/60 text-purple-300 border border-purple-500/20 font-medium"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              💻 พิมพ์เคาะเทค
            </button>
            <button
              type="button"
              onClick={() => {
                setDiaryFont("sans");
                ambientSynth.triggerTypeKeyclick();
              }}
              className={`px-2.5 py-1 rounded-lg text-[9px] font-mono transition-all cursor-pointer ${
                diaryFont === "sans"
                  ? "bg-purple-950/60 text-purple-300 border border-purple-500/20 font-medium"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              📱 ดีฟอลต์เรียบ
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Header metadata row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1.5 flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-red-400" /> ห้วงสถานที่เขียน
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="โต๊ะเขียนหนังสือ, เตียงนอน..."
                className="w-full bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/[0.06] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/40 transition placeholder-zinc-650"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1.5 flex items-center gap-1.5">
                <CloudRain className="h-3 w-3 text-blue-400" /> บรรยากาศรอบกาย
              </label>
              <input
                type="text"
                value={weather}
                onChange={(e) => setWeather(e.target.value)}
                placeholder="ฝนตกหยดเบา, ลมอุ่นเฉอะแฉะ..."
                className="w-full bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/[0.06] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/40 transition placeholder-zinc-650"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1.5 flex items-center gap-1.5">
                <Smile className="h-3 w-3 text-yellow-400" /> สภาวะอารมณ์ของคุณ
              </label>
              <div className="relative">
                <select
                  value={entryMood}
                  onChange={(e) => {
                    setEntryMood(e.target.value as MoodType);
                    ambientSynth.triggerTypeKeyclick();
                  }}
                  className="w-full bg-black/50 hover:bg-white/[0.05] border border-white/[0.06] rounded-xl px-4 py-2.5 text-sm text-zinc-300 focus:outline-none focus:border-purple-500/40 transition appearance-none cursor-pointer"
                >
                  {MOODS.map((m) => (
                    <option key={m.type} value={m.type} className="bg-zinc-950 text-zinc-300">
                      {m.emoji} {m.label} ({m.sub})
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                  <ChevronDown className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>

          {/* AI Midnight Co-Writer Field */}
          <div className="border border-purple-500/10 bg-purple-950/5 rounded-2xl p-4 md:p-5 space-y-3.5 animate-[fadeIn_0.5s_ease-out]">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-mono text-purple-300 uppercase tracking-widest block flex items-center gap-1.5 font-medium">
                <Sparkles className="h-3.5 w-3.5 text-purple-400 animate-pulse" /> ผู้ช่วยจารึกความฝันกลางวิกาล (AI Midnight Co-Writer)
              </label>
            </div>
            <p className="text-xs text-zinc-400 font-sans leading-relaxed">
              ระบุคีย์เวิร์ดอารมณ์สั้นๆ หรือห้วงสภาวะจิตใจในคืนนี้ แล้วให้สมองกลความฝันช่วยเรียบเรียงชื่อหัวเรื่องและจารึกบทกวีสลัวส่วนตัว:
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={aiKeywords}
                onChange={(e) => setAiKeywords(e.target.value)}
                placeholder="เช่น 'นึกถึงคาเฟ่ย่านชิบูย่าในวันฝนปรอย', 'เหนื่อยใจแต่เสียงเพลงแจ๊สอุ่นยังประคองไว้'..."
                className="flex-grow bg-black/40 border border-white/[0.07] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500/40 placeholder-zinc-700 font-sans"
              />
              <button
                type="button"
                onClick={handleGenerateAiEntry}
                disabled={isGeneratingAiEntry}
                className="py-2.5 px-4 bg-purple-900/40 hover:bg-purple-900/60 border border-purple-500/30 text-purple-200 rounded-xl text-xs font-mono transition-colors disabled:opacity-55 flex items-center justify-center gap-1.5"
              >
                {isGeneratingAiEntry ? (
                  <>
                    <RefreshCw className="h-3 w-3 animate-spin text-purple-405" /> กำลังจารึกค่ำคืน...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-purple-400" /> สลักด้วยเวทมนตร์ AI
                  </>
                )}
              </button>
            </div>
            {aiWriterError && (
              <p className="text-[10px] font-mono text-amber-400/90">⚠ {aiWriterError}</p>
            )}
          </div>

          <div>
            <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1.5">
              หัวข้อบทกวียามค่ำคืน
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="หัวข้อแผ่วเบาแทนห้วงความคิดคืนนี้..."
              className={`w-full bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/[0.06] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/40 transition-all duration-300 placeholder-zinc-650 ${
                diaryFont === "handwritten" ? "font-handwritten text-base tracking-wide" :
                diaryFont === "serif" ? "font-serif text-base tracking-wide" :
                diaryFont === "mono" ? "font-mono text-sm" : "font-sans text-sm"
              }`}
            />
          </div>

          <div>
            <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1.5">
              กระดาษบันทึกจารึกใจ
            </label>
            <textarea
              value={content}
              onChange={handleContentChange}
              rows={5}
              required
              placeholder="ปลดปล่อยถ้อยความ ความเงียบงัน หรือเสียงสะอื้นที่ไม่มีใครได้ยินในตอนเที่ยงคืน... ทุกตัวอักษรจะมีเสียงสะท้อนแป้นเคาะคอยฟัง..."
              className={`w-full bg-white/[0.03] hover:bg-white/[0.05] focus:bg-white/[0.07] border border-white/[0.06] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500/40 transition-all duration-300 placeholder-zinc-650 leading-relaxed resize-none ${
                diaryFont === "handwritten" ? "font-handwritten text-base tracking-wide" :
                diaryFont === "serif" ? "font-serif text-base" :
                diaryFont === "mono" ? "font-mono text-xs" : "font-sans text-sm"
              }`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/[0.04] pt-4">
            <div>
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1 flex items-center gap-1.5">
                <Music className="h-3 w-3 text-green-400" /> เพลงประกอบห้วงอารมณ์ (ระบุลิงก์ Spotify หรือ YouTube ในคืนนี้)
              </label>
              <input
                type="url"
                value={musicUrl}
                onChange={(e) => setMusicUrl(e.target.value)}
                placeholder="ระบุ URL ของเพลงประกอบเช่น https://open.spotify.com/track/..."
                className="w-full bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.05] rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500/40 transition placeholder-zinc-650"
              />
              <div className="flex gap-2 mt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMusicUrl("https://open.spotify.com/track/4S96qKIn07lskH8Bof8sXy");
                    ambientSynth.triggerTypeKeyclick();
                  }}
                  className="px-2 py-1 rounded border border-white/[0.03] bg-white/[0.01] text-[9px] font-mono text-zinc-400 hover:text-white hover:bg-white/[0.04] transition"
                >
                  📻 สุ่มเพลงโลไฟละมุน
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMusicUrl("https://www.youtube.com/watch?v=5qap5aO4i9A");
                    ambientSynth.triggerTypeKeyclick();
                  }}
                  className="px-2 py-1 rounded border border-white/[0.03] bg-white/[0.01] text-[9px] font-mono text-zinc-400 hover:text-white hover:bg-white/[0.04] transition"
                >
                  🌧️ เปียโนนุ่มสายฝนพรำ
                </button>
              </div>

              {musicUrl && (
                <div className="mt-3 rounded-xl border border-white/[0.05] overflow-hidden bg-black/60 p-2 text-[10px] space-y-1.5">
                  <div className="flex justify-between items-center text-[9px] px-1 font-mono text-zinc-500">
                    <span>ตลับรับสตรีมเพลงนอกที่กำลังแนบ</span>
                    <span className="text-green-400 animate-pulse">● READY PREVIEW</span>
                  </div>
                  <div className="rounded-lg overflow-hidden border border-white/[0.03]">
                    <iframe
                      src={cleanSpotifyEmbed(musicUrl)}
                      className="w-full h-[80px]"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                    />
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1.5 flex items-center gap-1.5">
                <Tags className="h-3 w-3 text-teal-400" /> แท็กถ้อยความจำลอง
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="แยกคำหลักด้วยเครื่องหมายจุลภาค เช่น เหงา, ลมอุ่น, นอนไม่หลับ"
                className="w-full bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.05] rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-purple-500/40 transition placeholder-zinc-650"
              />
            </div>
          </div>

          {/* PHOTO ATTACHMENT SECTION */}
          <div className="border-t border-white/[0.04] pt-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block flex items-center gap-1.5">
                <Camera className="h-3.5 w-3.5 text-purple-400 animate-pulse" /> ภาพสุนทรียวิกาลประกอบบันทึก (Memory Visual Canvas)
              </label>
              <div className="flex bg-black/45 p-0.5 rounded-lg border border-white/[0.04] self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    setPhotoSourceMode("upload");
                    setPhotoUrl("");
                    setPhotoError("");
                    ambientSynth.triggerTypeKeyclick();
                  }}
                  className={`px-3 py-1 rounded text-[9px] font-mono transition uppercase ${
                    photoSourceMode === "upload"
                      ? "bg-purple-950/40 text-purple-300 border border-purple-500/20"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  อัปโหลดรูปภาพ
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhotoSourceMode("ai");
                    setPhotoUrl(MOOD_ARTWORKS[entryMood]);
                    setPhotoError("");
                    ambientSynth.triggerTypeKeyclick();
                  }}
                  className={`px-3 py-1 rounded text-[9px] font-mono transition uppercase ${
                    photoSourceMode === "ai"
                      ? "bg-purple-950/40 text-purple-300 border border-purple-500/20"
                      : "text-zinc-500 hover:text-zinc-350"
                  }`}
                >
                  ใช้ภาพสุนทรียวิกาล AI
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Settings / Controls */}
              <div className="md:col-span-7 flex flex-col justify-center">
                {photoSourceMode === "upload" ? (
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`border border-dashed rounded-xl p-5 text-center transition-all duration-300 ${
                      isDragging
                        ? "border-purple-400 bg-purple-950/10"
                        : "border-white/[0.06] bg-white/[0.01] hover:bg-white/[0.03] hover:border-white/[0.1]"
                    }`}
                  >
                    <Upload className="h-5 w-5 text-zinc-500 mx-auto mb-2.5" />
                    <p className="text-xs text-zinc-300 font-sans font-light">
                      ลากรูปภาพมาวางที่นี่ หรือ
                    </p>
                    <label className="text-[11px] font-mono text-purple-400 hover:text-purple-300 underline cursor-pointer mt-1 inline-block">
                      เลือกไฟล์จากเครื่อง
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[9px] font-mono text-zinc-650 mt-2">
                      รองรับไฟล์ JPG, PNG, WEBP (ไม่เกิน 5MB)
                    </p>
                    {photoError && (
                      <p className="text-[10px] font-mono text-red-400/90 mt-2">
                        ⚠ {photoError}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="border border-white/[0.05] bg-white/[0.01] rounded-xl p-5 space-y-3.5">
                    <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                      ภาพสะท้อนจิตใต้สำนึกจะปรับเปลี่ยนไปตามสภาวะความรู้สึกโดยอัตโนมัติยามกดส่ง หรือระบุรหัสเมล็ดความฝันด้านล่างเพื่อสุ่มสรรสร้างภาพแบบพาสเทลสลัว:
                    </p>
                    
                    <button
                      type="button"
                      onClick={handleRandomNocturne}
                      className="w-full py-2 px-3 border border-white/[0.05] bg-white/[0.02] hover:bg-white/[0.05] rounded-xl text-[10px] font-mono text-zinc-300 transition flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw className="h-3 w-3 text-purple-400" /> สุ่มภาพทัศนียภาพสุนทรียวิกาล
                    </button>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block">
                        กำหนดเมล็ดคำเจเนอเรต (Aesthetic Seed Word)
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={customTheme}
                          onChange={(e) => setCustomTheme(e.target.value)}
                          placeholder="เช่น lonely-moonlight, misty-lake, rainy-coffee..."
                          className="flex-grow bg-white/[0.02] border border-white/[0.05] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500/30 placeholder-zinc-700"
                        />
                        <button
                          type="button"
                          onClick={handleApplyCustomTheme}
                          className="py-1.5 px-3 bg-purple-900/20 border border-purple-500/20 text-purple-300 rounded-lg text-xs font-mono transition"
                        >
                          สลักเมล็ด
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Preview Box */}
              <div className="md:col-span-5 h-[140px] md:h-full min-h-[140px] border border-white/[0.05] bg-black/60 rounded-xl relative overflow-hidden flex items-center justify-center">
                {photoUrl ? (
                  <>
                    <img
                      src={photoUrl}
                      alt="Aesthetic preview"
                      className="absolute inset-0 w-full h-full object-cover opacity-75"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                    
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoUrl("");
                        ambientSynth.triggerTypeKeyclick();
                      }}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-zinc-400 hover:text-white border border-white/10 transition z-10"
                      title="ลบรูปภาพประกอบ"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>

                    <div className="absolute bottom-2.5 left-3 right-3 text-[10px] font-mono text-zinc-300 truncate tracking-wide flex items-center gap-1.5">
                      <ImageIcon className="h-3 w-3 text-purple-400" /> 
                      {photoSourceMode === "upload" ? "คลังรูปภาพของคุณ" : "ภาพจิตวิทยา AI แฝงอารมณ์"}
                    </div>
                  </>
                ) : (
                  <div className="text-center p-4">
                    <ImageIcon className="h-6 w-6 text-zinc-700 mx-auto mb-1.5" />
                    <span className="text-[10px] font-mono text-zinc-600 block">ยังไม่ได้แนบสุนทรียวิกาล</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isAiReflecting || !content.trim()}
              className={`w-full sm:w-auto px-6 py-3 rounded-xl font-mono text-xs tracking-wider uppercase transition-all duration-300 flex items-center justify-center gap-2 ${
                isAiReflecting || !content.trim()
                  ? "bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed"
                  : "bg-purple-900/30 hover:bg-purple-950/50 border border-purple-500/30 text-purple-300 shadow-[0_0_15px_rgba(168,85,247,0.15)]"
              }`}
            >
              {isAiReflecting ? (
                <>
                  <Sparkles className="h-4 w-4 animate-spin text-purple-400" />
                  <span>กำลังฝากส่งความคิดถึงไปยังกลุ่มระลอกขอบฟ้า...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>จารึกความหลังตอนตีสอง</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* 2. Timeline Projector */}
      <div className="space-y-6" id="memory-timeline-section">
        <div className="flex items-baseline justify-between border-b border-white/[0.05] pb-3">
          <h4 className="text-xs font-mono uppercase tracking-widest text-zinc-500">
            เครื่องฉายเรื่องราวสลัวคืน & ไทม์ไลน์บันทึก ({entries.length} ค่ำคืน)
          </h4>
          <span className="text-[10px] font-mono text-zinc-600">
            เลื่อนด้านล่างเพื่อย้อนพินิจสัจธรรมของอารมณ์คุณ
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="border border-dashed border-white/[0.05] rounded-2xl p-12 text-center text-zinc-500">
            <Calendar className="h-8 w-8 text-zinc-700 mx-auto mb-3" />
            <p className="text-sm">ค่ำคืนนี้หน้ากระดาษบันทึกยังคงไร้ร่องรอยน้ำหมึก...</p>
            <p className="text-xs text-zinc-600 mt-1">จดความรู้สึกของคุณลงบันทึกแรกของค่ำคืนนี้กัน</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="group relative border border-white/[0.06] bg-black/30 hover:bg-black/45 rounded-2xl p-6 transition-all duration-700 hover:border-zinc-500/20 shadow-xl overflow-hidden"
              >
                {/* Mood accent glow strip */}
                <div className={`absolute top-0 left-0 w-1 bottom-0 transition-all ${
                  entry.mood === "rainy_night" ? "bg-cyan-500" :
                  entry.mood === "sad" ? "bg-sky-500" :
                  entry.mood === "lonely" ? "bg-purple-500" :
                  entry.mood === "calm" ? "bg-amber-500" :
                  entry.mood === "happy" ? "bg-yellow-500" :
                  "bg-green-500"
                }`} />

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 border-b border-white/[0.04] pb-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-zinc-500">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3 w-3" />
                      {formatNightTime(entry.createdAt)}
                    </span>
                    {entry.location && (
                      <span className="flex items-center gap-1 border-l border-white/10 pl-2">
                        <MapPin className="h-3 w-3 text-red-400" />
                        {entry.location}
                      </span>
                    )}
                    {entry.weather && (
                      <span className="flex items-center gap-1 border-l border-white/10 pl-2">
                        <CloudRain className="h-3 w-3 text-blue-400" />
                        {entry.weather}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <span className="text-xs bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-md text-zinc-300 font-sans flex items-center gap-1.5">
                      {MOODS.find((m) => m.type === entry.mood)?.emoji || "🌌"}{" "}
                      {MOODS.find((m) => m.type === entry.mood)?.label || "ฝนตก"}
                    </span>
                    <button
                      onClick={() => {
                        onDeleteEntry(entry.id);
                        ambientSynth.triggerTypeKeyclick();
                      }}
                      className="text-zinc-650 hover:text-red-400 hover:bg-red-500/10 p-1.5 rounded transition duration-300 cursor-pointer"
                      title="ลบบันทึกคืนนี้"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="prose prose-invert max-w-none">
                  <h5 className={`text-white font-medium leading-snug tracking-tight mb-2 ${
                    diaryFont === "handwritten" ? "font-handwritten text-xl" :
                    diaryFont === "serif" ? "font-serif text-xl" :
                    diaryFont === "mono" ? "font-mono text-base" : "font-sans text-lg"
                  }`}>
                    {entry.title}
                  </h5>
                  <p className={`text-zinc-300 whitespace-pre-wrap mb-4 ${
                    diaryFont === "handwritten" ? "font-handwritten text-lg tracking-wide leading-relaxed" :
                    diaryFont === "serif" ? "font-serif text-base leading-relaxed" :
                    diaryFont === "mono" ? "font-mono text-xs leading-relaxed" : "font-sans text-sm leading-relaxed"
                  }`}>
                    {entry.content}
                  </p>
                </div>

                {/* Visual attachment displaying */}
                {entry.photoUrl && (
                  <div className="mb-4 rounded-xl overflow-hidden border border-white/[0.05] relative max-h-[220px] bg-zinc-950/40 shadow-inner">
                    <img
                      src={entry.photoUrl}
                      alt={entry.title || "Diary visual"}
                      className="w-full h-[140px] sm:h-[180px] object-cover opacity-80 hover:opacity-100 transition-opacity duration-500"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}

                {/* Sub tags lists */}
                {entry.tags && entry.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {entry.tags.map((tg, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-mono text-zinc-500 border border-white/[0.04] bg-white/[0.01] px-2 py-0.5 rounded"
                      >
                        #{tg}
                      </span>
                    ))}
                  </div>
                )}

                {/* Media frame embeds */}
                {entry.musicUrl && (
                  <div className="mb-4 rounded-xl overflow-hidden border border-white/[0.05] bg-black/35 shadow-inner">
                    <iframe
                      src={entry.musicUrl}
                      width="100%"
                      height={entry.musicUrl.includes("spotify.com") ? "80" : "180"}
                      frameBorder="0"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      className="opacity-75 hover:opacity-100 transition-all duration-500"
                    />
                  </div>
                )}

                {/* Visual action sharing ribbon */}
                <div className="mt-4 pt-3.5 border-t border-white/[0.04] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono">
                  <span className="text-zinc-500 text-[10px] uppercase tracking-widest flex items-center gap-1.5 font-medium">
                    <Share2 className="h-3 w-3 text-purple-400" /> แบ่งปันคืนสะกดนี้:
                  </span>
                  
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {/* Native Share button if supported */}
                    {typeof navigator !== 'undefined' && navigator.share && (
                      <button
                        onClick={() => handleShareNative(entry)}
                        className="px-2.5 py-1 rounded-lg bg-purple-950/20 hover:bg-purple-950/40 text-purple-300 border border-purple-500/10 hover:border-purple-500/35 transition text-[10px] flex items-center gap-1.5 cursor-pointer"
                        title="แชร์ด้วยระบบเครื่องประมวลผลตัวเอง"
                      >
                        <Share2 className="h-3 w-3" /> แชร์ด่วน
                      </button>
                    )}

                    {/* Copy text button */}
                    <button
                      onClick={() => handleCopyToClipboard(entry)}
                      className={`px-2.5 py-1 rounded-lg border transition text-[10px] flex items-center gap-1.5 cursor-pointer ${
                        copiedEntryId === entry.id
                          ? "bg-green-950/20 text-green-400 border-green-500/30"
                          : "bg-white/[0.02] hover:bg-white/[0.06] text-zinc-400 border-white/[0.04] hover:text-zinc-200"
                      }`}
                      title="คัดลอกบทสนทนาใจลงคลิปบอร์ด"
                    >
                      {copiedEntryId === entry.id ? (
                        <>
                          <Check className="h-3 w-3 text-green-400 animate-pulse" /> คัดลอกแล้ว!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> คัดลอกบันทึก
                        </>
                      )}
                    </button>

                    {/* Twitter / X */}
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                        `✍️ บันทึกความคำนึงยามวิกาล "After 2AM"\n\nหัวข้อ: ${entry.title}\n"${entry.content.slice(0, 100)}${entry.content.length > 100 ? "..." : ""}"\n- เขียนผ่าน After 2AM`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => ambientSynth.triggerTypeKeyclick()}
                      className="px-2.5 py-1 bg-white/[0.01] hover:bg-black/80 hover:text-white border border-white/[0.04] text-[10px] rounded-lg text-zinc-400 hover:border-zinc-800 transition flex items-center gap-1 cursor-pointer"
                    >
                      🕊️ Twitter
                    </a>

                    {/* Facebook */}
                    <a
                      href={`https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(
                        `✍️ บันทึกความคำนึงยามวิกาล "After 2AM" - ${entry.title}\n\n"${entry.content}"`
                      )}&u=${encodeURIComponent(window.location.href)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => ambientSynth.triggerTypeKeyclick()}
                      className="px-2.5 py-1 bg-white/[0.01] hover:bg-blue-900/40 hover:text-blue-200 border border-white/[0.04] text-[10px] rounded-lg text-zinc-400 hover:border-zinc-800 transition flex items-center gap-1 cursor-pointer"
                    >
                      📘 Facebook
                    </a>

                    {/* LINE */}
                    <a
                      href={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(
                        window.location.href
                      )}&text=${encodeURIComponent(`✍️ บันทึกความคำนึง "After 2AM" | ${entry.title}\n\n"${entry.content}"`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => ambientSynth.triggerTypeKeyclick()}
                      className="px-2.5 py-1 bg-white/[0.01] hover:bg-green-900/40 hover:text-green-300 border border-white/[0.04] text-[10px] rounded-lg text-zinc-400 hover:border-zinc-800 transition flex items-center gap-1 cursor-pointer"
                    >
                      🟢 LINE
                    </a>
                  </div>
                </div>

                {/* Artificial Intelligence comforting reflection segment */}
                {(entry.aiReflection || entry.aiMoodAnalysis) && (
                  <div className="mt-4 border-t border-dashed border-purple-500/10 pt-4 bg-purple-950/5 p-4 rounded-xl relative">
                    <div className="absolute top-4 right-4 text-purple-400/20">
                      <Sparkles className="h-8 w-8 animate-pulse" />
                    </div>
                    
                    <span className="text-[9px] font-mono text-purple-400/80 uppercase tracking-widest block mb-1.5 flex items-center gap-1">
                      <Sparkles className="h-3 w-3 animate-spin text-purple-400" /> เสียงสะท้อนใจยามค่ำคืน (AI Reflection)
                    </span>
                    
                    {entry.aiReflection && (
                      <p className="text-xs text-purple-300 leading-relaxed font-sans italic mb-2">
                        “{entry.aiReflection}”
                      </p>
                    )}
                    
                    {entry.aiMoodAnalysis && (
                      <div className="inline-block mt-1 text-[10px] font-mono bg-purple-900/20 border border-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full">
                        {entry.aiMoodAnalysis}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
