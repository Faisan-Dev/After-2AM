/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { DiaryEntry, MemoryCapsule, MoodType, RoomState } from "../types";

// Default initial elegant, atmospheric diary entries in Thai to welcome the user
const DEFAULT_DIARIES: DiaryEntry[] = [
  {
    id: "default-1",
    title: "เศษฝนและกาแฟอุ่นตอนตีสองครึ่ง",
    content: "ฝนเริ่มตกหนักขึ้นหลังจากเข้าสู่อีกวันหนึ่งอย่างเป็นทางการ ท้องถนนด้านนอกเงียบสนิท แผ่ซ่านความเย็นมาถึงขอบหน้าต่างกระจกเบลอๆ สวนทางกับแก้วกาแฟอุ่นๆ ในมือที่ยังส่งไอ ควันสีจางลอยเอื่อยพาดผ่านแสงโคมไฟสลัว อยากพิมพ์ความรู้สึกนี้ทิ้งไว้ให้ดาวดึงส์ฟัง เผื่อเช้าวันพรุ่งนี้ใจจะได้เบารวมกับหยดน้ำในอากาศเสร็จเสียที...",
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
    mood: "rainy_night",
    tags: ["ฝนตก", "ความเงียบ", "ตีสองครึ่ง"],
    location: "โต๊ะหนังสือริมหน้าต่าง",
    weather: "ฝนโปรยสะท้อนไฟถนน",
    aiReflection: "ควันกาแฟเจือจางในความมืด คือหลักฐานของการมีอยู่ของคุณในเวลาที่ทั้งเมืองกำลังหลับใหล... ขอให้จิตใจเบาบางเฉกเช่นละอองน้ำนอกกระจกนั้น",
    aiMoodAnalysis: "อารมณ์ของคุณซึมซาบไปด้วยความสุขสงบที่แสนละเอียดอ่อนดั่งสายฝนโปรย"
  },
  {
    id: "default-2",
    title: "ท่วงทำนองในคืนเหงาไร้ชื่อ",
    content: "คืนนี้วิทยุเครื่องเก่ายังคงเปิดทิ้งไว้ ท่วงทำนองแจ๊สบรรจงบรรเลงช้าๆ คล้ายพยายามกอดกุมหัวใจที่โดดเดี่ยวดวงนี้ บางทีความเป็นจริงที่เป็นเราก็ช่างเว้าแหว่ง แต่พอล้อมรอบด้วยแสงไฟนีออนพาสเทลบางเบา มันก็ดูสวยงามดีเหมือนกันแฮะ ขอบคุณความเหงาที่สอนให้ใจดวงนี้ยินดีกับเสียงดนตรีเงียบงัน...",
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
    mood: "lonely",
    tags: ["เหงาแต่อุ่น", "เพลงแจ๊ส", "ยามวิกาล"],
    location: "โซฟามุมห้อง",
    weather: "เมฆหมอกหนาตาทั่วฟ้า",
    aiReflection: "ในยามที่โลกจริงดับไฟ เสียงวิทยุเครื่องเก่านั่นกลายเป็นสะพานเชื่อมเราเข้ากับศิลปะที่แท้จริง ตัวตนที่เว้าแหว่งคือความประณีตที่งดงามที่สุด",
    aiMoodAnalysis: "คุณกำลังเรียนรู้ที่จะเต้นรำไปกับความเหงาอย่างลึกซึ้งและภาคภูมิใจ"
  }
];

const DEFAULT_CAPSULES: MemoryCapsule[] = [
  {
    id: "capsule-1",
    title: "จดหมายถึงฉันในคืนที่พายุผ่านพ้น",
    content: "สวัสดีตัวฉันในอนาคตนะ... ตอนเขียนสาส์นฉบับนี้อยู่คือวันฝนตกหนัก ความรู้สึกของตัวเธอในตอนนั้นเป็นอย่างไรบ้าง? กังวลเรื่องงานอยู่หรือเปล่า? อยากบอกว่า คืนที่กังวลปางตายในตอนนี้น่ะ เดี๋ยวมันก็เช้าแล้วนะ สู้ต่อไปกับแสงรวีของเช้าวันใหม่ล่ะ!",
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    openAt: new Date(Date.now() + 30000).toISOString(), // Opens in 30 seconds for immediate awesome interactive demo!
    isOpened: false
  },
  {
    id: "capsule-2",
    title: "ภาพดวงอาทิตย์ของปีหน้า",
    content: "บันทึกในเวลาที่ใจเข้มแข็งที่สุด เพื่อให้เธอได้กลับมาอ่านเมื่อหมดแรง ขอให้จำไว้ว่าสายฝนตอนเที่ยงคืนมีไว้เพื่อทำความสะอาดดอกไม้ในวันพรุ่งนี้เสมอ รักตัวเราเองให้มากๆ นะ",
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString(),
    openAt: new Date(Date.now() + 86400000 * 7).toISOString(), // 7 days later
    isOpened: false
  }
];

export const getStoredDiaries = (): DiaryEntry[] => {
  if (typeof window === "undefined") return DEFAULT_DIARIES;
  const data = localStorage.getItem("after2am_diaries");
  return data ? JSON.parse(data) : DEFAULT_DIARIES;
};

export const getStoredCapsules = (): MemoryCapsule[] => {
  if (typeof window === "undefined") return DEFAULT_CAPSULES;
  const data = localStorage.getItem("after2am_capsules");
  return data ? JSON.parse(data) : DEFAULT_CAPSULES;
};

export const getStoredRoomState = (): RoomState => {
  const defaultState: RoomState = {
    isRainMuted: false,
    isVinylActive: true,
    isLampOn: true,
    activeLightingMode: "ambient",
    selectedMusicTrack: "lofi_midnight"
  };
  if (typeof window === "undefined") return defaultState;
  const data = localStorage.getItem("after2am_room_state");
  return data ? JSON.parse(data) : defaultState;
};
