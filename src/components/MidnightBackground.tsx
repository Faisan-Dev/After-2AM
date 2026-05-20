/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from "react";
import { MoodType } from "../types";

interface MidnightBackgroundProps {
  mood: MoodType;
  isLampOn: boolean;
  lightingMode: "ambient" | "neon" | "cyberpunk" | "offline";
}

export default function MidnightBackground({
  mood,
  isLampOn,
  lightingMode,
}: MidnightBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Dynamic settings based on mood
    const getMoodParams = (currentMood: MoodType) => {
      switch (currentMood) {
        case "sad":
          return {
            rainCount: 200,
            rainSpeed: 14,
            rainLength: 25,
            particleCount: 40,
            particleSpeed: 0.3,
            bgColor: "rgba(8, 12, 28, 0.45)", // Deep Indigo/navy
            glowColor: "rgba(56, 189, 248, 0.25)", // Sky blue
          };
        case "calm":
          return {
            rainCount: 50,
            rainSpeed: 4,
            rainLength: 10,
            particleCount: 80,
            particleSpeed: 0.25,
            bgColor: "rgba(18, 16, 14, 0.45)", // Warm wood brown charcoal
            glowColor: "rgba(251, 191, 36, 0.15)", // Golden amber
          };
        case "lonely":
          return {
            rainCount: 30,
            rainSpeed: 6,
            rainLength: 14,
            particleCount: 50,
            particleSpeed: 0.12,
            bgColor: "rgba(12, 10, 18, 0.5)", // Dark Violet charcoal
            glowColor: "rgba(168, 85, 247, 0.18)", // Dark rich purple
          };
        case "happy":
          return {
            rainCount: 15,
            rainSpeed: 2,
            rainLength: 6,
            particleCount: 120,
            particleSpeed: 0.6,
            bgColor: "rgba(15, 23, 22, 0.45)", // Cozy deep emerald teal accent
            glowColor: "rgba(244, 190, 55, 0.22)", // Sunshine soft glow
          };
        case "nostalgic":
          return {
            rainCount: 40,
            rainSpeed: 5,
            rainLength: 11,
            particleCount: 90,
            particleSpeed: 0.2,
            bgColor: "rgba(12, 20, 18, 0.45)", // Antique Sage forest velvet
            glowColor: "rgba(34, 197, 94, 0.12)", // Retro green amber
          };
        case "rainy_night":
          return {
            rainCount: 280,
            rainSpeed: 18,
            rainLength: 35,
            particleCount: 60,
            particleSpeed: 0.5,
            bgColor: "rgba(5, 8, 15, 0.55)", // Deep obsidian
            glowColor: "rgba(14, 116, 144, 0.3)", // Heavy cyber cyan
          };
        default:
          return {
            rainCount: 60,
            rainSpeed: 8,
            rainLength: 15,
            particleCount: 60,
            particleSpeed: 0.2,
            bgColor: "rgba(10, 10, 12, 0.45)",
            glowColor: "rgba(255, 255, 255, 0.1)",
          };
      }
    };

    let params = getMoodParams(mood);

    // Setup entities
    class RainDrop {
      x = 0;
      y = 0;
      vy = 0;
      vx = 0;
      length = 0;
      opacity = 0;

      constructor() {
        this.reset();
        // Stagger initial positions nicely
        this.y = Math.random() * height;
      }

      reset() {
        this.x = Math.random() * width;
        this.y = -50 - Math.random() * 100;
        this.vy = params.rainSpeed * (0.85 + Math.random() * 0.3);
        this.vx = -1.5 - Math.random() * 1.5; // Slight atmospheric wind push to the left
        this.length = params.rainLength * (0.8 + Math.random() * 0.4);
        this.opacity = 0.2 + Math.random() * 0.45;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.y > height + 20 || this.x < -20) {
          this.reset();
        }
      }

      draw() {
        ctx!.beginPath();
        ctx!.strokeStyle = `rgba(165, 200, 255, ${this.opacity})`;
        ctx!.lineWidth = 1;
        ctx!.moveTo(this.x, this.y);
        ctx!.lineTo(this.x + this.vx * 0.5, this.y + this.length);
        ctx!.stroke();
      }
    }

    class DustParticle {
      x = 0;
      y = 0;
      vx = 0;
      vy = 0;
      radius = 0;
      opacity = 0;
      fadeSpeed = 0;

      constructor() {
        this.reset();
        this.y = Math.random() * height;
      }

      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.radius = 1.0 + Math.random() * 2.2;
        this.vx = (Math.random() - 0.5) * params.particleSpeed;
        this.vy = -(Math.random() * 0.35 + 0.15) * params.particleSpeed; // Gently drift upwards
        this.opacity = 0.15 + Math.random() * 0.5;
        this.fadeSpeed = 0.002 + Math.random() * 0.004;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        // Soft osculating wiggle
        this.vx += (Math.random() - 0.5) * 0.02;

        if (this.y < -10 || this.x < -10 || this.x > width + 10) {
          this.reset();
          this.y = height + 10;
        }
      }

      draw() {
        ctx!.beginPath();
        ctx!.fillStyle = `rgba(240, 240, 255, ${this.opacity})`;
        ctx!.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    let rainArray: RainDrop[] = [];
    let dustArray: DustParticle[] = [];

    const buildArrays = () => {
      params = getMoodParams(mood);
      rainArray = [];
      dustArray = [];
      for (let i = 0; i < params.rainCount; i++) {
        rainArray.push(new RainDrop());
      }
      for (let i = 0; i < params.particleCount; i++) {
        dustArray.push(new DustParticle());
      }
    };

    buildArrays();

    // Track mouse coordinates for dynamic spotlight interactive halo
    let mouseX = width / 2;
    let mouseY = height / 2;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener("mousemove", handleMouseMove);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      buildArrays();
    };
    window.addEventListener("resize", handleResize);

    // Main draw loop
    const render = () => {
      // Draw background color
      ctx.fillStyle = params.bgColor;
      ctx.fillRect(0, 0, width, height);

      // Draw custom background glowing lights (Ambient Studio aesthetic)
      if (isLampOn) {
        // Draw the user-controlled soft lamp/neon lighting
        let radGration = ctx.createRadialGradient(
          mouseX,
          mouseY,
          5,
          mouseX,
          mouseY,
          Math.max(width * 0.45, 600)
        );

        let glow = params.glowColor;
        if (lightingMode === "cyberpunk") {
          // Cyberpunk split colors
          radGration = ctx.createRadialGradient(
            width * 0.8,
            0,
            10,
            width * 0.7,
            height * 0.2,
            Math.max(width * 0.6, 600)
          );
          radGration.addColorStop(0, "rgba(236, 72, 153, 0.22)"); // Neon Pink
          radGration.addColorStop(0.5, "rgba(139, 92, 246, 0.15)"); // Neon Purple
          radGration.addColorStop(1, "rgba(10, 10, 15, 0)");
        } else if (lightingMode === "neon") {
          radGration.addColorStop(0, "rgba(168, 85, 247, 0.20)"); // Royal Purple
          radGration.addColorStop(0.5, "rgba(59, 130, 246, 0.14)"); // Indigo Blue
          radGration.addColorStop(1, "rgba(10, 10, 15, 0)");
        } else if (lightingMode === "offline") {
          // Monotone rainy charcoal
          radGration.addColorStop(0, "rgba(255, 255, 255, 0.06)");
          radGration.addColorStop(1, "rgba(0, 0, 0, 0)");
        } else {
          // Standard cozy ambient
          radGration.addColorStop(0, glow);
          radGration.addColorStop(0.6, "rgba(17, 17, 22, 0.1)");
          radGration.addColorStop(1, "rgba(5, 5, 8, 0)");
        }

        ctx.fillStyle = radGration;
        ctx.fillRect(0, 0, width, height);
      }

      // Draw organic dust particles
      dustArray.forEach((p) => {
        p.update();
        p.draw();
      });

      // Draw cinematic falling rain
      rainArray.forEach((r) => {
        r.update();
        r.draw();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
    };
  }, [mood, isLampOn, lightingMode]);

  return (
    <>
      <canvas
        id="midnight-canvas"
        ref={canvasRef}
        className="fixed inset-0 w-full h-full object-cover pointer-events-none z-0"
      />
      {/* Absolute masterpiece overlay of film grain static noise using custom CSS filtering */}
      <div
        id="grain-layer"
        className="fixed inset-0 pointer-events-none z-[1] select-none opacity-[0.035] bg-[radial-gradient(ellipse_at_center,_transparent_0%,_black_100%)]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
    </>
  );
}
