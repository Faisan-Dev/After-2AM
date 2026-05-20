/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type MoodType = 'sad' | 'calm' | 'lonely' | 'happy' | 'nostalgic' | 'rainy_night';

export interface DiaryEntry {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  mood: MoodType;
  musicUrl?: string; // Spotify or YouTube link (e.g. embed)
  tags: string[];
  location?: string;
  weather?: string;
  photoUrl?: string;
  aiReflection?: string;
  aiMoodAnalysis?: string;
}

export interface MemoryCapsule {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  openAt: string; // ISO date string when it can be opened
  isOpened: boolean;
}

export interface MoodConfig {
  type: MoodType;
  name: string;
  thaiName: string;
  description: string;
  primaryBg: string; // Tailwind class
  glowColor: string; // Hex color for glow
  ambientSoundUrl: string; // URL or name of pre-configured loop
  ambientSoundTitle: string;
  ambientLoopName: string;
  rainIntensity: number; // 0 to 1
  particleSpeed: number;
}

export interface RoomState {
  isRainMuted: boolean;
  isVinylActive: boolean;
  isLampOn: boolean;
  activeLightingMode: 'ambient' | 'neon' | 'cyberpunk' | 'offline';
  selectedMusicTrack: 'rainy_jazz' | 'lofi_midnight' | 'dreamy_piano' | 'cyber_ambient' | 'custom_external';
  customRadioUrl?: string;
}
