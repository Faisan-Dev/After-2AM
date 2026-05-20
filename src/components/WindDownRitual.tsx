/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  CheckCircle2, 
  Circle, 
  Moon, 
  Sparkles, 
  Smartphone, 
  Coffee, 
  Smile, 
  Compass, 
  Plus, 
  Trash2, 
  Lightbulb,
  Check
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ambientSynth } from "../audio/ambientSynth";

interface RitualItem {
  id: string;
  text: string;
  category: "hydration" | "tech" | "body" | "mind" | "custom";
  completed: boolean;
}

const DEFAULT_RITUALS: RitualItem[] = [
  { id: "ritual-1", text: "ดื่มน้ำอุ่นสักแก้วคลายเหนื่อยล้าก่อนล้มตัวลงนอน", category: "hydration", completed: false },
  { id: "ritual-2", text: "วางโทรศัพท์ไว้อีกเอียง ห่างจากหมอนหนุนนอน", category: "tech", completed: false },
  { id: "ritual-3", text: "ยืดเหยียดผ่อนคลายกล้ามเนื้ออย่างแผ่วเบา สบายตัว", category: "body", completed: false },
  { id: "ritual-4", text: "โอบกอดและขอบคุณร่างกายวิกาลของเจ้าเรื่องหนึ่งยามสลัว", category: "mind", completed: false },
  { id: "ritual-5", text: "ปัดเป่าละมุนความครุ่นคิดในวันทิ้งไป แล้วพรูลมหายใจช้าๆ 5 ครั้ง", category: "mind", completed: false }
];

export default function WindDownRitual() {
  const [items, setItems] = useState<RitualItem[]>(() => {
    const saved = localStorage.getItem("after2am_winddown_rituals");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (_) {
        return DEFAULT_RITUALS;
      }
    }
    return DEFAULT_RITUALS;
  });

  const [customText, setCustomText] = useState("");
  const [showInspirationalTip, setShowInspirationalTip] = useState(true);

  // Synchronize on state modifications
  useEffect(() => {
    localStorage.setItem("after2am_winddown_rituals", JSON.stringify(items));
  }, [items]);

  const toggleItem = (id: string) => {
    ambientSynth.triggerTypeKeyclick();
    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;

    ambientSynth.triggerTypeKeyclick();
    const newItem: RitualItem = {
      id: `custom-ritual-${Date.now()}`,
      text: customText.trim(),
      category: "custom",
      completed: false
    };

    setItems(prev => [...prev, newItem]);
    setCustomText("");
  };

  const removeItem = (id: string) => {
    ambientSynth.triggerTypeKeyclick();
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const resetAllItems = () => {
    ambientSynth.triggerTypeKeyclick();
    if (window.confirm("คุณต้องการล้างความสมบูรณ์แล้วเริ่มทำเช็กลิสต์ยามดึกในคืนใหม่อีกครั้งไหม?")) {
      setItems(prev => prev.map(item => ({ ...item, completed: false })));
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "hydration": return <Coffee className="h-4 w-4 text-emerald-400" />;
      case "tech": return <Smartphone className="h-4 w-4 text-rose-400" />;
      case "body": return <Smile className="h-4 w-4 text-blue-400" />;
      case "mind": return <Compass className="h-4 w-4 text-amber-400" />;
      default: return <Sparkles className="h-4 w-4 text-purple-400" />;
    }
  };

  const total = items.length;
  const completedCount = items.filter(i => i.completed).length;
  const percentage = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  // Delightful midnight tips matching current status
  const getComfortingQuote = () => {
    if (percentage === 0) {
      return "ก้าวแรกของความเงียบเหงา ค่อยๆ เริ่มสร้างความอบอุ่นให้ร่างกายและหัวใจทีละนิดนะเธอ...";
    }
    if (percentage < 40) {
      return "เยี่ยมเลย ดื่มน้ำอุ่นสักนิดหรือคลายสัมภาระในหัวมือลงบ้างเพื่อเตรียมหมอนอุ่นๆ รับแผ่นหลังนะ";
    }
    if (percentage < 85) {
      return "รื่นรมย์ทีเดียวเชฟเวียร์อารมณ์ค่ำนี้เริ่มคลี่คลุมนอนแล้ว ใกล้พร้อมสำหรับห้วงนิทราแสนผ่อนคลายแล้วนะ";
    }
    return "สมบูรณ์แบบมากเลยคนดี! ทหารความครุ่นคิดสงบลงหมดแล้ว ได้เวลาเอนหลัง ดึกแล้ว พักผ่อนและฝันหวานยามเช้าอันเป็นสุขนะคนเก่ง 😴💤";
  };

  return (
    <div className="w-full border border-white/[0.06] bg-black/45 backdrop-blur-md rounded-2xl p-6 shadow-xl relative overflow-hidden" id="winddown-ritual-root">
      
      {/* Dynamic ambient backgrounds representing completion progress */}
      <div 
        className="absolute top-0 right-0 h-64 w-64 rounded-full pointer-events-none blur-3xl transition-all duration-1000"
        style={{
          background: percentage === 100 
            ? "radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)"
            : percentage > 40 
            ? "radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(234,179,8,0.03) 0%, transparent 70%)"
        }}
      />

      <div className="flex flex-col lg:flex-row items-stretch gap-8 relative z-10">
        
        {/* LEFT COMPONENT: The Sleep-Ready Progress Moon Ring Interface */}
        <div className="flex flex-col items-center justify-center lg:border-r lg:border-white/[0.05] lg:pr-8 min-w-[200px] text-center">
          <div className="relative mb-4 flex items-center justify-center w-28 h-28">
            {/* SVG Ring background and completion indicator */}
            <svg className="absolute w-full h-full transform -rotate-90">
              <circle
                cx="56"
                cy="56"
                r="48"
                className="stroke-zinc-800/40 fill-transparent"
                strokeWidth="4"
              />
              <motion.circle
                cx="56"
                cy="56"
                r="48"
                className="stroke-purple-500 fill-transparent"
                strokeWidth="4"
                strokeDasharray={2 * Math.PI * 48}
                animate={{
                  strokeDashoffset: (2 * Math.PI * 48) * (1 - percentage / 100),
                }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                strokeLinecap="round"
                style={{
                  filter: "drop-shadow(0 0 8px rgba(168, 85, 247, 0.4))"
                }}
              />
            </svg>

            {/* Middle visual icon representing completion status */}
            <div className="flex flex-col items-center justify-center relative z-10">
              {percentage === 100 ? (
                <motion.div
                  initial={{ scale: 0.5, rotate: -45 }}
                  animate={{ scale: 1.0, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  className="space-y-1"
                >
                  <span className="text-3xl block">😴</span>
                  <span className="text-[9px] font-mono select-none text-purple-400 font-semibold tracking-wider">SLEEP READY</span>
                </motion.div>
              ) : (
                <div className="space-y-0.5">
                  <span className="text-3xl block transition-transform duration-500 hover:scale-110 select-none">
                    {percentage > 70 ? "🛌" : percentage > 35 ? "🍵" : "💡"}
                  </span>
                  <span className="text-xl font-mono text-white tracking-tight font-medium select-none">{percentage}%</span>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-1.5 w-full">
            <h4 className="text-sm font-serif font-medium text-white select-none">คืนแห่งความตระเตรียมจิตใจ</h4>
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-zinc-500 font-mono select-none">
              <span>จัดเตรียมแล้ว {completedCount}/{total} รายการ</span>
              {percentage === 100 && (
                <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COMPONENT: Actionable Checklist Manager */}
        <div className="flex-grow flex flex-col justify-between space-y-5">
          
          <div className="space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/[0.04] pb-2.5">
              <div>
                <h3 className="text-base font-medium text-white tracking-tight flex items-center gap-2">
                  <Moon className="h-4.5 w-4.5 text-purple-400 animate-pulse" />
                  Daily Wind-Down Ritual Checklist <span className="text-[10px] font-mono text-zinc-500 font-light lowercase">/ บันทึกรลัดเกลาจิตใจก่อนดิ่งนิทรา</span>
                </h3>
                <p className="text-xs text-zinc-400 font-light mt-0.5 select-none">
                  พื้นที่ตรวจสอบพฤติกรรมการผ่อนคลายร่างกายแสนอบอุ่น ไม่กดดัน ไม่มีประเด็นเปรียบเทียบกับใคร
                </p>
              </div>

              {completedCount > 0 && (
                <button
                  onClick={resetAllItems}
                  className="text-[10px] font-mono px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700 transition"
                >
                  เริ่มใหม่คืนนี้
                </button>
              )}
            </div>

            {/* Bullet Ritual Items wrapper */}
            <div className="space-y-2">
              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className={`group/item flex items-center justify-between p-3 rounded-xl border transition-all duration-300 ${
                      item.completed
                        ? "bg-purple-950/5 border-purple-500/10 text-zinc-500"
                        : "bg-white/[0.01] hover:bg-white/[0.03] border-white/[0.03] hover:border-white/[0.07] text-zinc-200"
                    }`}
                  >
                    <div 
                      onClick={() => toggleItem(item.id)}
                      className="flex items-start gap-3 flex-grow cursor-pointer select-none py-0.5"
                    >
                      <button 
                        type="button" 
                        className="flex-shrink-0 mt-0.5"
                        aria-label={item.completed ? "Uncheck" : "Check"}
                      >
                        {item.completed ? (
                          <CheckCircle2 className="h-4.5 w-4.5 text-purple-400 fill-purple-950/20" />
                        ) : (
                          <Circle className="h-4.5 w-4.5 text-zinc-650 group-hover/item:text-purple-400/60 transition-colors" />
                        )}
                      </button>

                      <div className="flex items-center gap-2">
                        <span className="flex-shrink-0">{getCategoryIcon(item.category)}</span>
                        <span className={`text-xs font-sans leading-relaxed ${item.completed ? "line-through text-zinc-500 font-light" : "font-light"}`}>
                          {item.text}
                        </span>
                      </div>
                    </div>

                    {/* Show delete for custom user items */}
                    {item.category === "custom" && (
                      <button
                        onClick={() => removeItem(item.id)}
                        className="opacity-0 group-hover/item:opacity-100 p-1 rounded hover:bg-zinc-800/50 text-zinc-500 hover:text-red-450 transition-all cursor-pointer z-10"
                        title="ลบรายการตั้งเองนี้"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Prompt to add a new customizable item */}
          <div className="pt-2 border-t border-dashed border-white/[0.04]">
            <form onSubmit={addItem} className="flex gap-2.5">
              <input
                type="text"
                value={customText}
                onChange={(e) => {
                  setCustomText(e.target.value);
                  if (e.target.value.length % 4 === 0) {
                    ambientSynth.triggerTypeKeyclick();
                  }
                }}
                maxLength={90}
                placeholder="สอดแทรกรายการขัดเหลาหัวใจของเธอเองยามตีสอง เช่น 'ปิดเสียงโน้ตบุ๊ก'..."
                className="flex-grow bg-white/[0.01] hover:bg-white/[0.03] focus:bg-white/[0.05] border border-white/[0.05] focus:border-purple-500/30 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder-zinc-700"
              />
              <button
                type="submit"
                disabled={!customText.trim()}
                className="px-4 py-2 bg-purple-950/30 disabled:bg-zinc-950/10 border border-purple-500/20 disabled:border-zinc-800 text-purple-300 disabled:text-zinc-650 rounded-xl text-xs font-mono font-medium hover:bg-purple-900/40 transition flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-4 w-4" /> เพิ่มตั้งใจ
              </button>
            </form>
          </div>

          {/* Bottom High-EQ Inspiration Card */}
          {showInspirationalTip && (
            <div className="p-3.5 bg-purple-950/5 border border-purple-500/10 rounded-xl relative overflow-hidden flex items-start gap-2.5">
              <Lightbulb className="h-4.5 w-4.5 text-yellow-400 mt-0.5 flex-shrink-0" />
              <div className="space-y-1 pr-6">
                <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 font-medium block">
                  ประคองใจยามค่ำราตรี
                </span>
                <p className="text-xs text-purple-200/95 font-sans font-light leading-relaxed">
                  {getComfortingQuote()}
                </p>
              </div>
              <button
                onClick={() => {
                  ambientSynth.triggerTypeKeyclick();
                  setShowInspirationalTip(false);
                }}
                className="absolute top-2.5 right-2 text-zinc-600 hover:text-zinc-400 transition"
                title="ปิดเกร็ดความรู้"
              >
                ✕
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
