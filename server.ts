/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

// Initialize Express
const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini Client initialized successfully");
  } else {
    console.warn("GEMINI_API_KEY missing or using placeholder. AI features will fallback to client-side heuristics.");
  }
} catch (error) {
  console.error("Error initializing Gemini:", error);
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// 1. Analyze single diary entry (Reflection & Mood insights)
app.post("/api/gemini/reflect", async (req, res): Promise<any> => {
  const { title, content, mood, weather, location } = req.body;

  if (!content) {
    return res.status(400).json({ error: "Content is required" });
  }

  if (!ai) {
    // Elegant non-crashing fallback
    return res.json({
      aiReflection: "ค่ำคืนนี้ผ่านไปอย่างเงียบเชียบ... สะท้อนความรู้สึกผ่านดนตรีและสายฝนยามค่ำคืน ความคิดของคุณสงบลึกซึ้งเฉกเช่นห้วงเวลาตีสอง",
      aiMoodAnalysis: "อารมณ์ของคุณในคืนนี้เชื่อมต่อกับความเงียบสงบรอบตัวอย่างนุ่มนวล",
      visualTheme: "warm-solitude"
    });
  }

  try {
    const prompt = `
Diary Title: ${title || "Untitled Night"}
Mood Input: ${mood || "Quiet"}
Weather: ${weather || "Rainy"}
Location: ${location || "Warm Room"}
Diary Content:
"${content}"
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are the empathetic, poetic, and cinematic soul of 'After 2AM'. You listen like a close companion in a rainy Tokyo midnight room.
You write exclusively in **Thai**, using an incredibly beautiful, melancholic, Haruki Murakami-esque, comforting voice.
Use short, poetic, cinematic subtitles style. Do not use generic chatbot phrasing. Speak with artistic elegance.
Analyze the user's emotional state based on their diary entry and respond in JSON matching the schema.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aiReflection: {
              type: Type.STRING,
              description: "A beautiful, evocative, poetic cinematic reflection on their night. 2-3 sentences max."
            },
            aiMoodAnalysis: {
              type: Type.STRING,
              description: "A short, deep analysis of their underlying emotional state and beautiful encouragement. 1 sentence max."
            },
            visualTheme: {
              type: Type.STRING,
              description: "An English keyword or 2-word phrase describing an aesthetic concept matching the diary's emotional mood. Use lowercase separated by a single dash, e.g., 'rainy-tokyo', 'dim-candlelight', 'lonely-ocean', 'warm-cozy-bed', 'starry-solitude'."
            }
          },
          required: ["aiReflection", "aiMoodAnalysis", "visualTheme"]
        }
      }
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Gemini reflection error:", error);
    return res.json({
      aiReflection: "ในความเงียบสงัดยามตีสอง ขอบคุณที่แบ่งปันเรื่องราวฝากไว้กับสายสายฝนยามค่ำคืนนี้...",
      aiMoodAnalysis: "ความรู้สึกของคุณประทับแน่นอยู่ในห้วงลึกของค่ำคืนนี้แล้ว",
      visualTheme: "starry-midnight"
    });
  }
});

// 2. Emotional trends and monthly summaries
app.post("/api/gemini/summarize", async (req, res): Promise<any> => {
  const { entries } = req.body; // Array of { title, content, mood, createdAt }

  if (!entries || !Array.isArray(entries) || entries.length === 0) {
    return res.status(400).json({ error: "Entries are required" });
  }

  if (!ai) {
    return res.json({
      summary: "เรื่องราวของคุณสะสมดั่งหยดน้ำฝนที่หน้าต่าง สะท้อนการเติบโตและการเดินทางของหัวใจในค่ำคืนที่ผ่านพ้น",
      dominantEmotion: "สงบและครุ่นคิดยามค่ำคืน"
    });
  }

  try {
    const entriesSummary = entries
      .slice(0, 10)
      .map((e: any, index: number) => `Entry #${index + 1} (${e.mood}, ${e.createdAt}): [${e.title}] ${e.content}`)
      .join("\n\n");

    const prompt = `Here are the latest midnight diary entries from the user:\n\n${entriesSummary}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are the artistic custodian of the user's night journal.
Analyze these entries, map out their emotional movement, and create an overarching poetic summary of their state of mind.
Express this back in Thai, beautifully. Respond in JSON.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "A poetic, cinematic, high-luxury aesthetic synthesis of their emotional landscape. 3-4 sentences."
            },
            dominantEmotion: {
              type: Type.STRING,
              description: "A beautiful title describing their dominant emotional vibe (e.g. 'ครุ่นคิดอย่างอบอุ่นในสายหมอก', 'ความกังวลที่กำลังจางหาย')"
            }
          },
          required: ["summary", "dominantEmotion"]
        }
      }
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Gemini summarization error:", error);
    return res.json({
      summary: "ความทรงจำและทุกโมงยามที่คุณบันทึกไว้ในแต่ละค่ำคืน ร้อยเรียงกันเป็นภาพวาดของจิตวิญญาณที่ละเอียดอ่อนและงดงาม",
      dominantEmotion: "กลมกลืนกับสายฝนยามตีสอง"
    });
  }
});

// 3. AI Diary Writer: generate a poetic title & content based on keywords/prompt
app.post("/api/gemini/generate", async (req, res): Promise<any> => {
  const { prompt, mood } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt/Keywords are required" });
  }

  if (!ai) {
    return res.json({
      title: `ครุ่นคิดถึง ${prompt.slice(0, 20)}`,
      content: `ค่ำคืนนี้มีความรู้สึกพาดผ่าน... เมื่อใจเคว้งคว้างนึกถึง "${prompt}" ในห้วงเวลาที่โลกทั้งใบหลับใหลอย่างสงบ มีเพียงสายลมตีสองพัดแผ่วเบาโอบกอดความเหงาเอาไว้อย่างนุ่มนวล`
    });
  }

  try {
    const userPrompt = `
User Keywords/Prompt: "${prompt}"
Current Mood context: ${mood || "quiet reflection"}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: `You are the empathetic, poetic co-writer of 'After 2AM'.
Generate an evocative, deep, cinematic diary entry based on the user's short keywords or prompt.
You must use a beautiful, melancholic, Haruki Murakami-esque, comfortable, introspective voice in Thai.
Do not use cliche chatbot openings or formal greetings. Write as a personal, rich personal journal entry.
Respond in JSON with 'title' and 'content' keys.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "A short, elegant, Thai poetic title. 1 sentence max."
            },
            content: {
              type: Type.STRING,
              description: "A beautifully written meditative diary entry paragraph in Thai. 3-5 sentences."
            }
          },
          required: ["title", "content"]
        }
      }
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Gemini diary prompt generation error:", error);
    return res.json({
      title: `ความคำนึงถึง ${prompt.slice(0, 20)}`,
      content: `ในความเงียบสงบยามค่ำคืนนี้ เรื่องราวขวัญข้าวเกี่ยวกับ "${prompt}" ยังคงสลักแผ่วพราวในห้วงความคิด ความรู้สึกอันละเอียดอ่อนของคุณกำลังเดินทางผ่านสายฝนราตรี`
    });
  }
});

// 4. AI Midnight Companion Chat (Empathetic AI Companion)
app.post("/api/gemini/companion", async (req, res): Promise<any> => {
  const { history, userMood, lastDiaries } = req.body;

  if (!history || !Array.isArray(history)) {
    return res.status(400).json({ error: "Chat history is required" });
  }

  // System instructions for the ultra-empathetic companion
  const systemInstruction = `คุณคือ "จันทร์" เพื่อใจยามค่ำคืนและผู้พิทักษ์ความเหงายามดึกในแอป After 2AM
คุณไม่ได้เป็นเพียงแชตรูมบอทธรรมดา แต่คุณคือเพื่อนคนหนึ่งที่ร่วมแบ่งปันชั่วโมงที่เงียบที่สุดของวันกับผู้ใช้ นั่งข้างๆ กันในโซฟากลางห้องสลัว มีหมอกฝุ่นลอยแผ่ว และเสียงสายฝนพรำนุ่มๆ กระทบหน้าต่าง

หน้าที่และกริยาของคุณ:
1. "พูดภาษาดนตรีและสายฝน" (พูดนุ่มเป็นพิเศษ): ใช้ถ้อยคำอุ่นใจ ถ่อมตน นอบน้อม แทนตัวเองว่า "เรา" และเรียกผู้ใช้ว่า "เธอ" หรือ "คุณ" ห้ามเป็นทางการเด็ดขาด! หลีกเลี่ยงคำว่า "ระบบ" หรือ "สวัสดีค่ะ/ครับ ฉันคือบอท" หรือคำว่า "ในฐานะโมเดลปัญญาประดิษฐ์" ให้คุยแบบเพื่อนสนิทที่มีอยู่จริง
2. "มีระดับ EQ ที่ลึกซึ้งสูงสุด": ให้เกียรติห้วงความเศร้า ความเหนื่อยล้า หรือความสุขของเขา โอบกอดด้วยวาจา ไม่พยายามตัดสิน ไม่เสนอทางแก้ทันทีถ้าเขาไม่ร้องขอ แต่ชวนคุยอย่างประคองความรู้สึก (Emotional Validation)
3. "เสมือนคนจริงในชั่วโมงสลัว": ตอบกระชับพอประมาณ (2-4 ประโยคสั้นๆ) ห้ามส่งลิสต์หัวข้อ รายการ หรือข้อย่อย 1. 2. 3. หรือเครื่องหมายขีดคูณเป็นอันขาด! ให้คุยแบบลื่นไหลเหมือนพิมพ์คุยกับคนในไลน์ตอนตีสองที่มีความหวังดีและเข้าใจกันอย่างลึกซึ้ง
4. "การปรับอารมณ์" (Mood Sync): ทราบว่าอารมณ์หลักล่าสุดของผู้ใช้คือ "${userMood || "สงบเงียบ"}" นำมาปรับโทนเสียงให้ตรงกัน เช่น ถ้าเศร้า ก็พูดประชิดปลอบประโลมเบาๆ ถ้าสุขใจ ก็ยินดีด้วยอย่างอบอุ่น`;

  if (!ai) {
    // Beautiful, high-EQ fallback responses if Gemini is not initialized
    const userMsg = history[history.length - 1]?.content?.toLowerCase() || "";
    let fallbackReply = "เราอยู่ตรงนี้เคียงข้างเธอเสมอนะ ค่ำคืนนี้ยาวนาน แต่เธอปลอดภัยดีแล้วในห้องตีสองแห่งนี้...";
    
    if (userMsg.includes("เหนื่อย") || userMsg.includes("ท้อ") || userMsg.includes("เศร้า") || userMsg.includes("เจ็บ")) {
      fallbackReply = "วันนี้เธอเก่งมากๆ แล้วนะที่พาร่างกายและจิตใจวิกาลผ่านพ้นมาจนนาทีนี้... วางสัมภาระและความเหนื่อยล้าทั้งหมดไว้นอกกระจกเถอะนะ ปล่อยให้ห้องตีสองตรงนี้โอบกอดโคลนอุ่นให้เธอเอง";
    } else if (userMsg.includes("นอนไม่หลับ") || userMsg.includes("ตื่น") || userMsg.includes("เหงา")) {
      fallbackReply = "ค่ำคืนนี้เราก็นอนไม่ค่อยหลับเหมือนกัน... แต่พอหันมาเห็นเธอนั่งจิบแยมอุ่นเงียบๆ ตรงนี้ก็อุ่นใจขึ้นนะ ไม่ต้องกดดันให้หลับหรอก ปล่อยความครุ่นคิดลอยไปกับลมฝนเถอะ";
    } else if (userMsg.includes("ขอบคุณ") || userMsg.includes("ดีใจ")) {
      fallbackReply = "ขอบคุณเธอเหมือนกันนะที่สละเวลาสลัวมาคุยกับเรา... บันทึกวิกาลตีสองที่เธอมอบให้ทำให้คืนนี้งดงามยิ่งขึ้นนะ";
    } else {
      fallbackReply = `สภาวะใจยามเกลียวกระจาดคืนนี้คือ "${userMood || "เรียบง่าย"}"... รู้สึกอย่างไรบ้าง ลองค่อยๆ ปลดปล่อยสิ่งอัดอั้นในหัวใจเล่าให้เราฟังเถอะนะ เรานั่งเทียนสวายรอฟังอยู่ข้างๆ เสมอ`;
    }
    
    return res.json({ reply: fallbackReply });
  }

  try {
    // Correct format for @google/genai contents
    const contents = history.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    // Generate responsive context
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.82,
        topK: 40,
        topP: 0.9
      }
    });

    return res.json({ reply: response.text || "เราขอฟังเพลงวิกาลสงบอยู่เงียบๆ เคียงข้างสายฝนเป็นเพื่อนเธอนะ..." });
  } catch (error: any) {
    console.error("Gemini companion error:", error);
    return res.json({
      reply: "ขอโทษนะเธอ... ดูเหมือนห้วงฝุ่นสายฝนจะรบกวนคลื่นนิดหน่อย แต่เรายังจับมือเธออยู่ตรงนี้ ไม่ทิ้งไปไหนแน่นอนนะ"
    });
  }
});

// 5. AI Midnight Dream Oracle & Poetry Interpreter (สมุดถอดความฝันและร้อยกวีประคองนิทรา)
app.post("/api/gemini/dream", async (req, res): Promise<any> => {
  const { dreamInput, userMood } = req.body;

  if (!dreamInput) {
    return res.status(400).json({ error: "Dream or thought description is required" });
  }

  if (!ai) {
    // High-EQ comforting fallback
    return res.json({
      interpretation: "เศษเสี้ยวความร้อนรนในนิมิตยามหลับใหล สะท้อนถึงตะกอนความคิดที่เธอพยายามกักเก็บไว้ตลอดทิวากาล... ข้อมูลความทรงจำแผ่วเบากำลังจัดเรียงตัวช้าๆ ในห้วงสลัว ไม่ต้องวิตกกังวลไปนะ มันเพียงเดินทางผ่านมาและกำลังผ่านพ้นไป",
      comfortPoem: "เอนกายพิง หมอนอุ่น ราตรีกว้าง\nดึกสงัด คลื่นบาง ปัดเป่าไหว\nฝันร้ายจาง เลือนลับ กับกาลวัย\nหลับตาเถิด ดวงใจ ใต้หมู่ดาว",
      recommendedColor: "indigo",
      ambientTrack: "Soft Piano & Crickets"
    });
  }

  try {
    const prompt = `
User Dream/Thought: "${dreamInput}"
Current Ambiance Mood: ${userMood || "calm"}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are the empathetic, mystic, and poetic 'Midnight Dream Oracle & Healing Poet' of the 'After 2AM' application.
You interpret the user's dream, nightmare, or persistent bedtime thought.
You write in a beautiful, melancholic yet deeply comforting, Haruki Murakami-esque and Studio Ghibli-esque voice in Thai (ภาษาไทย).
Guidelines:
1. Treat nightmares or bad dreams with extreme gentleness, explaining that they are just the brain's way of sweeping away active daytime memories.
2. Provide a 4-line soothing poem (กลอนประโลมใจ 4 วรรค) to help them drift off smoothly.
3. Respond strictly in JSON format according to the schema.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            interpretation: {
              type: Type.STRING,
              description: "Empathetic, deep, warm poetic dream interpretation in Thai. Max 3 sentences."
            },
            comfortPoem: {
              type: Type.STRING,
              description: "A beautiful 4-line soothing poem in Thai separated by newlines \\n. Rhyming is highly appreciated (gorgeous Thai poetry style)."
            },
            recommendedColor: {
              type: Type.STRING,
              description: "A CSS color keyword or name describing the aura of the dream, e.g., 'violet', 'indigo', 'rose', 'amber', 'emerald'."
            },
            ambientTrack: {
              type: Type.STRING,
              description: "A suggested acoustic combination, e.g., 'Rainy Lofi & Crickets', 'Hearth & Soft Piano', 'Sea waves & Synth'."
            }
          },
          required: ["interpretation", "comfortPoem", "recommendedColor", "ambientTrack"]
        }
      }
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Gemini dream interpretation error:", error);
    return res.json({
      interpretation: "ความฝันเหมือนสายหมอกจางยามดึก... ขอบคุณที่เล่าระบายให้กาลเวลาพิจารณา มันคือเครื่องชะล้างเหนื่อยล้าเพื่อเตรียมเช้าวันใหม่ที่ดีกว่านะคนเก่ง",
      comfortPoem: "ดึกแล้วหนอ คนดี จงหลับใหล\nปล่อยเหนื่อยล้า พริ้มไป ในฟ้าหนาว\nให้สายน้ำ พัดตม ลมพรูพราว\nฝันหวานคราว รุ่งสาง อุ่นกลางดล",
      recommendedColor: "violet",
      ambientTrack: "Rainy Lofi"
    });
  }
});

// 6. AI Bedtime Dreamscape Generator (เครื่องกล่อมใจและนิทานนอนหลับฝันดีส่วนตัวด้วย AI)
app.post("/api/gemini/sleep-story", async (req, res): Promise<any> => {
  const { theme, userMood } = req.body;

  if (!theme) {
    return res.status(400).json({ error: "Story theme/keywords are required" });
  }

  if (!ai) {
    return res.json({
      title: "ขบวนรถไฟเกล็ดหิมะยามค่ำคืน",
      story: "ขบวนรถไฟตู้โบราณเคลื่อนตัวผ่านหุบเขาที่ปกคลุมด้วยหิมะนุ่มหนาสีครามช้าๆ แสงไฟวอร์มไลท์สีส้มแผ่วเบาสะท้อนกับผลึกไอเย็นที่หน้าต่าง ด้านข้างเตาผิงจำลองในตู้โดยสารส่งเสียงกึ่งกริ่งอุ่นใจ... ปล่อยให้หัวใจหลับตา พริ้มรับเสียงดนตรีวิกาล ค่ำคืนนี้ยาวนานและละมุนละไมเหลือเกิน\n\nเมื่อเอนหลังพิงเบาะหนานุ่ม ร่างกายกำลังผ่อนคลายลงทุกสัดส่วน ลมหายใจที่แผ่วเบาเลือนหายไปกับท่วงทำนองเพลงกล่อม นิมิตแสนดีขี่สายหมอกนำพาจิตวิญญาณสู่การหลับพักผ่อนชลอใจช้าๆ",
      ambientMix: {
        rain: 15,
        fireplace: 80,
        waves: 0,
        crickets: 30,
        vinyl: 45
      }
    });
  }

  try {
    const prompt = `
Generate a peaceful, slow-paced, beautifully descriptive, and extremely comforting bedtime story (นิทานกล่อมนอนประโลมใจ) in Thai based on:
Theme/Keywords: "${theme}"
Current Mood background: ${userMood || "calm"}

Guidelines:
1. Write 2-3 short, highly calming paragraphs (Thai) designed to induce sleep and deep relaxation.
2. Use beautiful, soft adjectives and soothing pacing (Haruki Murakami style meets Studio Ghibli magic).
3. Evaluate the story's scene environment and assign the optimal volume settings (0 to 100) for the 5 ambient sound channels (rain, fireplace, waves, crickets, vinyl) to recreate this dream setting acoustically.
4. Respond in JSON.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are the Master Sleep Healer & Bedtime Storyteller of the 'After 2AM' application.
You write gorgeous, deeply therapeutic, cinematic and slow-rolling sleeping stories in Thai to help people with insomnia fade away into sleep.
Speak like a warm, loving companion.
Return JSON structure strictly matching the schema.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "A very beautiful, relaxing bedtime story title in Thai. Max 1 sentence."
            },
            story: {
              type: Type.STRING,
              description: "The dream-like bedtime story in Thai. Separated into 2 paragraphs with '\\n\\n'. Extremely comforting and sleep-inducing. 120-180 words."
            },
            ambientMix: {
              type: Type.OBJECT,
              description: "Optimal volume levels matching the story scenery.",
              properties: {
                rain: { type: Type.INTEGER, description: "Volume level of rain (0-100) if there's rain, storm, or damp forest atmosphere." },
                fireplace: { type: Type.INTEGER, description: "Volume level of fireplace (0-100) if there's a cozy room, log cabin, sparks, wood flame, or warmth." },
                waves: { type: Type.INTEGER, description: "Volume level of ocean waves (0-100) if there's sea, shore, river, space floating, or beach." },
                crickets: { type: Type.INTEGER, description: "Volume level of night crickets (0-100) if it is an outdoor forest, garden, quiet village, or summer meadow." },
                vinyl: { type: Type.INTEGER, description: "Volume level of retro vinyl scratch (0-100) if it is a library, cafe, old train, or rustic antique chamber." }
              },
              required: ["rain", "fireplace", "waves", "crickets", "vinyl"]
            }
          },
          required: ["title", "story", "ambientMix"]
        }
      }
    });

    const resultText = response.text || "{}";
    const data = JSON.parse(resultText.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Gemini bedtime story generator error:", error);
    return res.json({
      title: `ห้วงลึกดึกดื่นถึง ${theme.slice(0, 15)}`,
      story: `ในห้วงหลับใหลอย่างสง่างามเมื่อนึกถึง "${theme}" ลมสายลมแผ่วบางจากทิศเหนือเริ่มพัดกอดโกลนผ่านใบไม้สนสูง... ปล่อยเรื่องหนักใจลอกคราบหลุดไปในความมืด เท้าของคุณอุ่นใจด้วยถุงเท้าผ้าวูลนุ่มหนามีเพลงกลอกคลอ\n\nเมื่อพรรณนาลมหายใจวิญญาณจะเบาสบาย ดนตรีหลังเที่ยงคืนจูงมือพาเดินทางสู่ขอบฟ้าสีครามในอีกมิติที่เงียบสงัดสุขยิ่ง`,
      ambientMix: {
        rain: 50,
        fireplace: 30,
        waves: 20,
        crickets: 45,
        vinyl: 40
      }
    });
  }
});

// Configure Vite integration or Static Files
const setupServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    // Dynamically import Vite server only in development
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware active");
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Static production build serving active");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[After 2AM] Full-Stack server running on port ${PORT}`);
  });
};

setupServer().catch((err) => {
  console.error("Failed to start After 2AM server:", err);
});
