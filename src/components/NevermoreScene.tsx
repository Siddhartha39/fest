"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { CSS3DObject, CSS3DRenderer } from "three/examples/jsm/renderers/CSS3DRenderer.js";
import { CLUB_ROOMS } from "@/data/fest";

interface NevermoreSceneProps {
  scrollProgress: number;
  activeRoom: string | null;
  onSelectRoom: (roomId: string | null) => void;
  lightsOn: boolean;
  onToggleLights: () => void;
  onNearDoor: (clubId: string | null) => void;
  matOpen: boolean;
  onClickVaultSwitch: () => void;
  inSecretRoom: boolean;
  onEnterSecretRoom: (enter: boolean) => void;
  lockerUnlocked: boolean;
  onClickLocker: (lockerIndex: number) => void;
  hasKey: boolean;
  onPickupKey: () => void;
  mysteryOpen: boolean;
  inMysteryRoom: boolean;
  onOpenMysteryDoor: () => void;
  onClickTelevision: () => void;
  onClickPortraitShort: () => void;
  firstRoomTour: boolean;
  onFinishFirstRoomTour: () => void;
  isDayMode: boolean;
}

interface PosterSpec {
  eyebrow: string;
  title: string;
  body: string;
  footer: string;
  accent: string;
}

const HOUSE_POSTERS: PosterSpec[] = [
  {
    eyebrow: "WELCOME TO NEVERMORE",
    title: "IGNITIA '27",
    body: "Step through the wrought-iron gates into three nights of nocturnal code, robotics, and mystery.",
    footer: "MAIN FOYER • EST. 1995",
    accent: "#d4af37",
  },
  {
    eyebrow: "ABOUT IGNITIA'27",
    title: "8,000+ BUILDERS",
    body: "₹10,00,000+ in prizes • 20+ arenas • Keynotes, Startup Pitch, and The Rave'n Pro-Night.",
    footer: "UPPER GALLERY • FEST INFO",
    accent: "#d4af37",
  },
  {
    eyebrow: "THE RAVE'N BALL",
    title: "CLAIM YOUR CREST",
    body: "Generate your Nevermore ID to unlock competitions, club workshops, and All-Access passes.",
    footer: "REGISTER AT IGNITIA'27",
    accent: "#e11d48",
  },
];

function createCeilingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Rich dark walnut/mahogany base
  ctx.fillStyle = "#18100d";
  ctx.fillRect(0, 0, 512, 512);

  // 2x2 Coffered gothic ceiling panels with gold/bronze trim
  const size = 256;
  for (let gx = 0; gx < 2; gx++) {
    for (let gy = 0; gy < 2; gy++) {
      const x = gx * size;
      const y = gy * size;

      // Outer beam border
      ctx.fillStyle = "#261813";
      ctx.fillRect(x + 8, y + 8, size - 16, size - 16);

      // Recessed inner coffer
      const grad = ctx.createRadialGradient(
        x + size / 2,
        y + size / 2,
        12,
        x + size / 2,
        y + size / 2,
        size * 0.45
      );
      grad.addColorStop(0, "#241814");
      grad.addColorStop(1, "#0f0908");
      ctx.fillStyle = grad;
      ctx.fillRect(x + 26, y + 26, size - 52, size - 52);

      // Antique bronze/gold molding trim
      ctx.strokeStyle = "rgba(212, 175, 55, 0.42)";
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 26, y + 26, size - 52, size - 52);

      // Center diamond rosette
      ctx.save();
      ctx.translate(x + size / 2, y + size / 2);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(-22, -22, 44, 44);
      ctx.fillStyle = "rgba(212, 175, 55, 0.22)";
      ctx.fillRect(-10, -10, 20, 20);
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  return tex;
}

function createSlateRoofTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#161f2b";
  ctx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 16; row++) {
    const y = row * 32;
    const offset = (row % 2) * 32;
    for (let col = -1; col < 9; col++) {
      const x = col * 64 + offset;
      ctx.fillStyle = (row + col) % 2 === 0 ? "#1b2636" : "#131b26";
      ctx.fillRect(x + 2, y + 2, 60, 28);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 2, y + 2, 60, 28);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  return tex;
}

function createMoonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(220, 210, 40, 256, 256, 256);
  grad.addColorStop(0, "#f8fafc");
  grad.addColorStop(0.65, "#cbd5e1");
  grad.addColorStop(1, "#64748b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle lunar maria & craters
  const craters = [
    [170, 180, 55, 0.16],
    [300, 150, 42, 0.14],
    [220, 310, 68, 0.18],
    [340, 290, 38, 0.15],
    [140, 290, 28, 0.12],
    [260, 210, 24, 0.11],
    [360, 200, 22, 0.12],
    [195, 115, 30, 0.10],
  ];
  craters.forEach(([cx, cy, r, alpha]) => {
    ctx.fillStyle = `rgba(51, 65, 85, ${alpha})`;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPosterTexture(spec: PosterSpec): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#19131e");
  grad.addColorStop(0.5, "#0d0a10");
  grad.addColorStop(1, "#1b0e14");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 1024);

  ctx.strokeStyle = spec.accent;
  ctx.lineWidth = 7;
  ctx.strokeRect(28, 28, 712, 968);

  ctx.strokeStyle = "rgba(244, 239, 230, 0.3)";
  ctx.lineWidth = 2;
  ctx.strokeRect(46, 46, 676, 932);

  ctx.fillStyle = spec.accent;
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "center";
  ctx.fillText(spec.eyebrow, 384, 150);

  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(180, 185);
  ctx.lineTo(588, 185);
  ctx.stroke();

  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 54px Georgia, serif";
  const titleWords = spec.title.split(" ");
  if (titleWords.length > 2) {
    const mid = Math.ceil(titleWords.length / 2);
    ctx.fillText(titleWords.slice(0, mid).join(" "), 384, 295);
    ctx.fillText(titleWords.slice(mid).join(" "), 384, 370);
  } else {
    ctx.fillText(spec.title, 384, 335);
  }

  ctx.fillStyle = "rgba(244, 239, 230, 0.9)";
  ctx.font = "30px sans-serif";
  const words = spec.body.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > 560) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  lines.forEach((line, i) => ctx.fillText(line, 384, 520 + i * 48));

  ctx.strokeStyle = spec.accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(134, 860, 500, 62);
  ctx.fillStyle = spec.accent;
  ctx.font = "bold 22px monospace";
  ctx.fillText(spec.footer, 384, 899);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createSwitchboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#1c1512";
  ctx.fillRect(0, 0, 512, 640);

  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 10;
  ctx.strokeRect(16, 16, 480, 608);

  ctx.fillStyle = "#d4af37";
  ctx.font = "bold 34px monospace";
  ctx.textAlign = "center";
  ctx.fillText("MAIN POWER", 256, 86);
  ctx.fillText("SWITCHBOARD", 256, 128);

  ctx.strokeStyle = "rgba(212, 175, 55, 0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 165, 416, 360);

  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 24px monospace";
  ctx.fillText("CLICK LEVER", 256, 575);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVaultCodeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#081416";
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = "#2dd4bf";
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 480, 608);

  ctx.fillStyle = "#99f6e4";
  ctx.font = "bold 28px monospace";
  ctx.textAlign = "center";
  ctx.fillText("BANQUET VAULT", 256, 110);
  ctx.fillText("SECRET SWITCH CODE", 256, 154);

  ctx.strokeStyle = "rgba(45, 212, 191, 0.45)";
  ctx.lineWidth = 4;
  ctx.strokeRect(76, 220, 360, 170);

  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 92px monospace";
  ctx.fillText("4729", 256, 336);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 22px monospace";
  ctx.fillText("ENTER AT BANQUET LEVER", 256, 480);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPatternClueTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#100c18";
  ctx.fillRect(0, 0, 512, 640);
  ctx.strokeStyle = "#a855f7";
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, 480, 608);

  ctx.fillStyle = "#e9d5ff";
  ctx.font = "bold 28px monospace";
  ctx.textAlign = "center";
  ctx.fillText("SECRET LOCKER PATTERN", 256, 82);

  // 3x3 Grid coordinates
  const coords = [
    [136, 180], [256, 180], [376, 180],
    [136, 300], [256, 300], [376, 300],
    [136, 420], [256, 420], [376, 420],
  ];

  // Draw pattern path: 0 -> 1 -> 4 -> 7 -> 8 (1 -> 2 -> 5 -> 8 -> 9)
  const path = [0, 1, 4, 7, 8];
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  path.forEach((idx, i) => {
    const [x, y] = coords[idx];
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Draw 9 dots
  coords.forEach(([x, y], idx) => {
    const inPath = path.includes(idx);
    ctx.fillStyle = inPath ? "#fbbf24" : "#475569";
    ctx.beginPath();
    ctx.arc(x, y, inPath ? 18 : 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#050508";
    ctx.font = "bold 16px monospace";
    ctx.fillText(String(idx + 1), x, y + 6);
  });

  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 22px monospace";
  ctx.fillText("1 -> 2 -> 5 -> 8 -> 9", 256, 540);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMysterySignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#160912";
  ctx.fillRect(0, 0, 640, 160);
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 624, 144);
  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 40px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("MYSTERY DOOR", 320, 72);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 22px monospace";
  ctx.fillText("FIND KEY TO OPEN DOOR", 320, 120);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHandlePointerTexture(accent: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 96;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#0e0a12";
  ctx.fillRect(0, 0, 384, 96);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 376, 88);
  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "center";
  ctx.fillText("CLICK HANDLE ->", 192, 56);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDoorSignTexture(title: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#120e16";
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(title.toUpperCase(), 256, 58);
  ctx.fillStyle = accent;
  ctx.font = "bold 18px monospace";
  ctx.fillText("CLICK DOOR TO ENTER ROOM", 256, 94);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSecretHatchTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(0, 0, 1024, 640);

  const grad = ctx.createRadialGradient(512, 320, 40, 512, 320, 540);
  grad.addColorStop(0, "#fde047");
  grad.addColorStop(1, "#d97706");
  ctx.fillStyle = grad;
  ctx.fillRect(18, 18, 988, 604);

  ctx.strokeStyle = "#1c1206";
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, 976, 592);
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, 940, 556);

  ctx.fillStyle = "#1c1206";
  ctx.textAlign = "center";
  ctx.font = "bold 56px Georgia, serif";
  ctx.fillText("CLICK TO ENTER", 512, 275);
  ctx.font = "bold 68px Georgia, serif";
  ctx.fillText("SECRET ROOM", 512, 365);

  ctx.font = "bold 26px monospace";
  ctx.fillStyle = "#451a03";
  ctx.fillText("▼  DESCEND STAIRS TO THE VAULT  ▼", 512, 455);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLockerLabelTexture(num: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#11161f";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 112);
  ctx.fillStyle = "#fde047";
  ctx.font = "bold 52px monospace";
  ctx.textAlign = "center";
  ctx.fillText(`#0${num}`, 128, 82);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBanquetWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Rich crimson-burgundy gothic damask upper wall
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 720);
  wallGrad.addColorStop(0, "#1a0710");
  wallGrad.addColorStop(0.5, "#2d0b19");
  wallGrad.addColorStop(1, "#1e0812");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, 1024, 720);

  // Subtle gilded gothic diamond damask pattern
  ctx.strokeStyle = "rgba(212, 175, 55, 0.14)";
  ctx.lineWidth = 2;
  for (let y = 70; y < 700; y += 96) {
    for (let x = 64; x < 1024; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, y - 34);
      ctx.lineTo(x + 28, y);
      ctx.lineTo(x, y + 34);
      ctx.lineTo(x - 28, y);
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = "rgba(212, 175, 55, 0.12)";
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Ornate gold crown molding at top
  ctx.fillStyle = "#24130a";
  ctx.fillRect(0, 0, 1024, 48);
  ctx.fillStyle = "#d4af37";
  ctx.fillRect(0, 44, 1024, 8);

  // Dark carved mahogany wainscoting at bottom (y = 720..1024)
  ctx.fillStyle = "#1d1009";
  ctx.fillRect(0, 720, 1024, 304);
  ctx.fillStyle = "#d4af37";
  ctx.fillRect(0, 716, 1024, 8);

  // Recessed gold-trimmed gothic panels along wainscoting
  for (let px = 32; px < 1000; px += 192) {
    ctx.fillStyle = "#140b06";
    ctx.fillRect(px, 752, 160, 232);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.45)";
    ctx.lineWidth = 4;
    ctx.strokeRect(px, 752, 160, 232);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.2)";
    ctx.lineWidth = 2;
    ctx.strokeRect(px + 14, 766, 132, 204);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function createVaultSwitchPlateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#110d17";
  ctx.fillRect(0, 0, 256, 384);
  ctx.strokeStyle = "#2dd4bf";
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 236, 364);
  ctx.fillStyle = "#2dd4bf";
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "center";
  ctx.fillText("SECRET VAULT", 128, 62);
  ctx.fillStyle = "#fde047";
  ctx.font = "bold 20px monospace";
  ctx.fillText("CODE LEVER", 128, 96);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px monospace";
  ctx.fillText("CLICK TO ENTER", 128, 342);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClubWallTexture(variant: "arcane" | "robotics" | "cyber"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  if (variant === "arcane") {
    const g = ctx.createLinearGradient(0, 0, 0, 740);
    g.addColorStop(0, "#120c24");
    g.addColorStop(1, "#22133d");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 740);
    ctx.strokeStyle = "rgba(192, 132, 252, 0.22)";
    ctx.lineWidth = 2;
    for (let x = 64; x < 1024; x += 128) {
      for (let y = 96; y < 700; y += 128) {
        ctx.beginPath();
        ctx.arc(x, y, 36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeRect(x - 18, y - 18, 36, 36);
      }
    }
    ctx.fillStyle = "#0e0a1a";
    ctx.fillRect(0, 740, 1024, 284);
    ctx.fillStyle = "#a855f7";
    ctx.fillRect(0, 736, 1024, 6);
  } else if (variant === "robotics") {
    ctx.fillStyle = "#0f1722";
    ctx.fillRect(0, 0, 1024, 1024);
    for (let x = 0; x < 1024; x += 256) {
      for (let y = 0; y < 740; y += 185) {
        ctx.fillStyle = "#162231";
        ctx.fillRect(x + 10, y + 10, 236, 165);
        ctx.strokeStyle = "rgba(45, 212, 191, 0.25)";
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 10, y + 10, 236, 165);
        ctx.fillStyle = "#2dd4bf";
        ctx.fillRect(x + 22, y + 22, 8, 8);
        ctx.fillRect(x + 226, y + 22, 8, 8);
      }
    }
    ctx.fillStyle = "#091018";
    ctx.fillRect(0, 740, 1024, 284);
    ctx.fillStyle = "#14b8a6";
    ctx.fillRect(0, 736, 1024, 6);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, 740);
    g.addColorStop(0, "#14090d");
    g.addColorStop(1, "#260c14");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 740);
    ctx.strokeStyle = "rgba(244, 63, 94, 0.24)";
    ctx.lineWidth = 3;
    for (let x = 48; x < 1024; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 730);
      ctx.lineTo(x, 180);
      ctx.quadraticCurveTo(x + 48, 80, x + 96, 180);
      ctx.lineTo(x + 96, 730);
      ctx.stroke();
    }
    ctx.fillStyle = "#12070a";
    ctx.fillRect(0, 740, 1024, 284);
    ctx.fillStyle = "#e11d48";
    ctx.fillRect(0, 736, 1024, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createMysteryWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, "#090814");
  g.addColorStop(0.7, "#16102b");
  g.addColorStop(1, "#0b0816");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.fillStyle = "rgba(250, 204, 21, 0.35)";
  for (let i = 0; i < 65; i++) {
    const sx = (i * 157) % 1000 + 12;
    const sy = (i * 89) % 680 + 20;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#140e24";
  ctx.fillRect(0, 760, 1024, 264);
  ctx.fillStyle = "#eab308";
  ctx.fillRect(0, 756, 1024, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

function createSecretWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#151921";
  ctx.fillRect(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y += 128) {
    const offset = (y / 128) % 2 === 0 ? 0 : 128;
    for (let x = -128; x < 1024; x += 256) {
      ctx.fillStyle = "#1e2430";
      ctx.fillRect(x + offset + 6, y + 6, 244, 116);
      ctx.strokeStyle = "#0b0e14";
      ctx.lineWidth = 4;
      ctx.strokeRect(x + offset + 6, y + 6, 244, 116);
    }
  }
  ctx.fillStyle = "rgba(245, 158, 11, 0.25)";
  ctx.fillRect(0, 860, 1024, 18);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createTvPromoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 512, 320);
  g.addColorStop(0, "#12091c");
  g.addColorStop(1, "#2a0e2e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = "#e11d48";
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 488, 296);

  ctx.fillStyle = "#e11d48";
  ctx.beginPath();
  ctx.roundRect(206, 86, 100, 68, 16);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(244, 104);
  ctx.lineTo(244, 136);
  ctx.lineTo(274, 120);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("IGNITIA BROADCAST TV", 256, 208);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 20px monospace";
  ctx.fillText("CLICK TV TO WATCH VIDEO", 256, 250);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPortraitShortTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, "#160a24");
  g.addColorStop(0.5, "#2b0d2c");
  g.addColorStop(1, "#0d0914");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 360, 640);

  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 336, 616);

  ctx.fillStyle = "#e11d48";
  ctx.beginPath();
  ctx.arc(180, 270, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(164, 245);
  ctx.lineTo(164, 295);
  ctx.lineTo(208, 270);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#f4efe6";
  ctx.font = "bold 26px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("IGNITIA SHORTS", 180, 385);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 18px monospace";
  ctx.fillText("PORTRAIT 9:16", 180, 425);
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 16px monospace";
  ctx.fillText("CLICK TO PLAY", 180, 540);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPsitNeonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#090412";
  ctx.fillRect(0, 0, 1024, 512);

  // Outer neon glow border
  ctx.save();
  ctx.shadowColor = "#e879f9";
  ctx.shadowBlur = 28;
  ctx.strokeStyle = "#f0abfc";
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, 976, 464);
  ctx.restore();

  // Giant Neon "PSIT" lettering
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#d946ef";
  ctx.shadowBlur = 45;
  ctx.fillStyle = "#fae8ff";
  ctx.font = "900 220px Georgia, serif";
  ctx.fillText("PSIT", 512, 235);
  ctx.strokeStyle = "#e879f9";
  ctx.lineWidth = 4;
  ctx.strokeText("PSIT", 512, 235);
  ctx.restore();

  // Subtitle in cyan neon
  ctx.save();
  ctx.textAlign = "center";
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#a5f3fc";
  ctx.font = "bold 26px monospace";
  ctx.fillText("PRANVEER SINGH INSTITUTE OF TECHNOLOGY", 512, 410);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function NevermoreScene({
  scrollProgress,
  activeRoom,
  onSelectRoom,
  lightsOn,
  onToggleLights,
  onNearDoor,
  matOpen,
  onClickVaultSwitch,
  inSecretRoom,
  onEnterSecretRoom,
  lockerUnlocked,
  onClickLocker,
  hasKey,
  onPickupKey,
  mysteryOpen,
  inMysteryRoom,
  onOpenMysteryDoor,
  onClickTelevision,
  onClickPortraitShort,
  firstRoomTour,
  onFinishFirstRoomTour,
  isDayMode,
}: NevermoreSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetProgressRef = useRef(scrollProgress);
  const activeRoomRef = useRef<string | null>(activeRoom);
  const openingClubRef = useRef<string | null>(null);
  const doorHoldUntilRef = useRef<Record<string, number>>({});
  const onSelectRoomRef = useRef(onSelectRoom);
  const lightsOnRef = useRef(lightsOn);
  const onToggleLightsRef = useRef(onToggleLights);
  const onNearDoorRef = useRef(onNearDoor);
  const matOpenRef = useRef(matOpen);
  const onClickVaultSwitchRef = useRef(onClickVaultSwitch);
  const inSecretRoomRef = useRef(inSecretRoom);
  const onEnterSecretRoomRef = useRef(onEnterSecretRoom);
  const lockerUnlockedRef = useRef(lockerUnlocked);
  const onClickLockerRef = useRef(onClickLocker);
  const hasKeyRef = useRef(hasKey);
  const onPickupKeyRef = useRef(onPickupKey);
  const mysteryOpenRef = useRef(mysteryOpen);
  const inMysteryRoomRef = useRef(inMysteryRoom);
  const onOpenMysteryDoorRef = useRef(onOpenMysteryDoor);
  const onClickTelevisionRef = useRef(onClickTelevision);
  const onClickPortraitShortRef = useRef(onClickPortraitShort);
  const firstRoomTourRef = useRef(firstRoomTour);
  const onFinishFirstRoomTourRef = useRef(onFinishFirstRoomTour);
  const isDayModeRef = useRef(isDayMode);
  const tourStartMsRef = useRef(0);
  const tourFinishedRef = useRef(false);

  const prevRoomRef = useRef<string | null>(null);
  const snapOnExitRef = useRef<(() => void) | null>(null);

  useEffect(() => { targetProgressRef.current = scrollProgress; }, [scrollProgress]);
  useEffect(() => {
    const prev = prevRoomRef.current;
    if (prev && !activeRoom) {
      doorHoldUntilRef.current[prev] = performance.now() + 500;
      openingClubRef.current = null;
      snapOnExitRef.current?.();
    }
    prevRoomRef.current = activeRoom;
    activeRoomRef.current = activeRoom;
  }, [activeRoom]);

  const prevSecretRef = useRef(false);
  useEffect(() => {
    if (prevSecretRef.current && !inSecretRoom) {
      snapOnExitRef.current?.();
    }
    prevSecretRef.current = inSecretRoom;
    inSecretRoomRef.current = inSecretRoom;
  }, [inSecretRoom]);

  const prevMysteryRoomRef = useRef(false);
  useEffect(() => {
    if (prevMysteryRoomRef.current && !inMysteryRoom) {
      snapOnExitRef.current?.();
    }
    prevMysteryRoomRef.current = inMysteryRoom;
    inMysteryRoomRef.current = inMysteryRoom;
  }, [inMysteryRoom]);
  useEffect(() => { onSelectRoomRef.current = onSelectRoom; }, [onSelectRoom]);
  useEffect(() => { lightsOnRef.current = lightsOn; }, [lightsOn]);
  useEffect(() => { onToggleLightsRef.current = onToggleLights; }, [onToggleLights]);
  useEffect(() => { onNearDoorRef.current = onNearDoor; }, [onNearDoor]);
  useEffect(() => { matOpenRef.current = matOpen; }, [matOpen]);
  useEffect(() => { onClickVaultSwitchRef.current = onClickVaultSwitch; }, [onClickVaultSwitch]);
  useEffect(() => { onEnterSecretRoomRef.current = onEnterSecretRoom; }, [onEnterSecretRoom]);
  useEffect(() => { lockerUnlockedRef.current = lockerUnlocked; }, [lockerUnlocked]);
  useEffect(() => { onClickLockerRef.current = onClickLocker; }, [onClickLocker]);
  useEffect(() => { hasKeyRef.current = hasKey; }, [hasKey]);
  useEffect(() => { onPickupKeyRef.current = onPickupKey; }, [onPickupKey]);
  useEffect(() => { mysteryOpenRef.current = mysteryOpen; }, [mysteryOpen]);
  useEffect(() => { onOpenMysteryDoorRef.current = onOpenMysteryDoor; }, [onOpenMysteryDoor]);
  useEffect(() => { onClickTelevisionRef.current = onClickTelevision; }, [onClickTelevision]);
  useEffect(() => { onClickPortraitShortRef.current = onClickPortraitShort; }, [onClickPortraitShort]);
  useEffect(() => {
    if (firstRoomTour && !firstRoomTourRef.current) {
      tourStartMsRef.current = performance.now();
      tourFinishedRef.current = false;
    } else if (!firstRoomTour && firstRoomTourRef.current) {
      snapOnExitRef.current?.();
    }
    firstRoomTourRef.current = firstRoomTour;
  }, [firstRoomTour]);
  useEffect(() => { onFinishFirstRoomTourRef.current = onFinishFirstRoomTour; }, [onFinishFirstRoomTour]);
  useEffect(() => { isDayModeRef.current = isDayMode; }, [isDayMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070b14");
    scene.fog = new THREE.FogExp2("#070b14", 0.008);

    const camera = new THREE.PerspectiveCamera(
      62,
      window.innerWidth / window.innerHeight,
      0.1,
      320
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    const cssScene = new THREE.Scene();
    const cssRenderer = new CSS3DRenderer();
    cssRenderer.setSize(window.innerWidth, window.innerHeight);
    cssRenderer.domElement.style.position = "absolute";
    cssRenderer.domElement.style.top = "0";
    cssRenderer.domElement.style.left = "0";
    cssRenderer.domElement.style.pointerEvents = "none";
    cssRenderer.domElement.style.zIndex = "2";
    cssRenderer.domElement.style.willChange = "transform";
    container.appendChild(cssRenderer.domElement);

    const cssVideoEntries: Array<{
      obj: CSS3DObject;
      el: HTMLDivElement;
      iframe: HTMLIFrameElement;
      src: string;
      wasVisible: boolean;
      isVisible: (clamped: number) => boolean;
    }> = [];

    const addCssYouTubeScreen = (
      videoId: string,
      px: number,
      py: number,
      pz: number,
      rotY: number,
      worldW: number,
      worldH: number,
      pixelW: number,
      pixelH: number,
      isVisible: (clamped: number) => boolean
    ) => {
      const div = document.createElement("div");
      div.style.width = `${pixelW}px`;
      div.style.height = `${pixelH}px`;
      div.style.background = "#050508";
      div.style.overflow = "hidden";
      div.style.display = "none";
      div.style.opacity = "0";
      div.style.transition = "opacity 0.35s ease";
      div.style.pointerEvents = "auto";

      const src = `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&playsinline=1&loop=1&playlist=${videoId}&rel=0`;
      const iframe = document.createElement("iframe");
      iframe.style.width = "100%";
      iframe.style.height = "100%";
      iframe.style.border = "0";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      div.appendChild(iframe);

      const obj = new CSS3DObject(div);
      obj.position.set(px, py, pz);
      obj.rotation.y = rotY;
      obj.scale.set(worldW / pixelW, worldH / pixelH, 1);
      obj.visible = false;
      cssScene.add(obj);
      cssVideoEntries.push({ obj, el: div, iframe, src, wasVisible: false, isVisible });
    };

    const disposables: Array<{ dispose: () => void }> = [];
    const textureLoader = new THREE.TextureLoader();

    const loadTex = (url: string, rx = 1, ry = 1) => {
      const tex = textureLoader.load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      if (rx !== 1 || ry !== 1) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(rx, ry);
      }
      disposables.push(tex);
      return tex;
    };

    const wallTex = loadTex("/images/nevermore/wall-texture.jpg", 4, 1);
    const extStoneTex = loadTex("/images/nevermore/wall-texture.jpg", 3, 2);
    const floorTex = loadTex("/images/nevermore/floor-texture.jpg", 3, 6);
    const dormTex = loadTex("/images/nevermore/stained-glass-dorm.jpg");
    const libTex = loadTex("/images/nevermore/nightshade-library.jpg");
    const ballTex = loadTex("/images/nevermore/raven-ball-hall.jpg");

    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.7,
      metalness: 0.1,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const stoneExteriorMat = new THREE.MeshStandardMaterial({
      map: extStoneTex,
      color: "#94a3b8",
      roughness: 0.8,
      metalness: 0.12,
    });
    const trimStoneMat = new THREE.MeshStandardMaterial({
      color: "#333945",
      roughness: 0.75,
    });
    const ceilTex = createCeilingTexture();
    const slateTex = createSlateRoofTexture();
    const slateRoofMat = new THREE.MeshStandardMaterial({
      map: slateTex,
      roughness: 0.6,
      metalness: 0.25,
    });
    const windowGlowMat = new THREE.MeshBasicMaterial({ color: "#fcd34d" });
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.25,
      metalness: 0.35,
    });
    const grassMat = new THREE.MeshStandardMaterial({
      color: "#102218",
      roughness: 0.95,
    });
    const hedgeMat = new THREE.MeshStandardMaterial({
      color: "#163022",
      roughness: 0.9,
    });
    const ceilMat = new THREE.MeshStandardMaterial({
      map: ceilTex,
      roughness: 0.65,
      metalness: 0.15,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: "#2b1a14",
      roughness: 0.55,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: "#b48a3e",
      metalness: 0.8,
      roughness: 0.28,
    });
    disposables.push(ceilTex, slateTex, brassMat);
    const ironMat = new THREE.MeshStandardMaterial({
      color: "#1a1a22",
      metalness: 0.88,
      roughness: 0.3,
    });
    const flameMat = new THREE.MeshBasicMaterial({ color: "#ffd875" });
    disposables.push(
      wallMat,
      stoneExteriorMat,
      trimStoneMat,
      slateRoofMat,
      windowGlowMat,
      floorMat,
      grassMat,
      hedgeMat,
      ceilMat,
      woodMat,
      ironMat,
      flameMat
    );

    const flames: THREE.Mesh[] = [];
    const clickableDoors: THREE.Object3D[] = [];

    // =========================================================================
    // 1. REALISTIC NIGHT SKY, CRATERED FULL MOON, STARS & SKY LIGHTNING BOLTS
    // =========================================================================
    const moonTex = createMoonTexture();
    const moonGeo = new THREE.SphereGeometry(5.8, 32, 32);
    const moonMat = new THREE.MeshBasicMaterial({ map: moonTex });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    moon.position.set(-24, 34, -36);
    scene.add(moon);

    // Moon atmospheric halo
    const haloGeo = new THREE.RingGeometry(5.9, 9.5, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: "#cbd5e1",
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
    });
    const moonHalo = new THREE.Mesh(haloGeo, haloMat);
    moonHalo.position.copy(moon.position);
    moonHalo.lookAt(0, 3, 44);
    scene.add(moonHalo);
    disposables.push(moonTex, moonGeo, moonMat, haloGeo, haloMat);

    // Night Sky Stars
    const starCount = 600;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 180;
      starPos[i * 3 + 1] = 16 + Math.random() * 55;
      starPos[i * 3 + 2] = -60 + Math.random() * 95;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: "#e2e8f0", size: 0.22, transparent: true, opacity: 0.8 });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);
    disposables.push(starGeo, starMat);

    // Day Mode Sun & Daylight
    const sunMat = new THREE.MeshBasicMaterial({ color: "#fde047" });
    const sunGeo = new THREE.SphereGeometry(5.2, 24, 24);
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.position.set(28, 42, -32);
    sunMesh.visible = false;
    scene.add(sunMesh);
    const daySunLight = new THREE.DirectionalLight("#fffbeb", 0);
    daySunLight.position.set(28, 48, 22);
    scene.add(daySunLight);
    disposables.push(sunMat, sunGeo);

    // Jagged 3D Sky Lightning Bolts
    const boltMat = new THREE.LineBasicMaterial({
      color: "#e0f2fe",
      transparent: true,
      opacity: 0,
    });
    disposables.push(boltMat);

    const buildLightningBolt = (startX: number, startY: number, startZ: number) => {
      const pts: THREE.Vector3[] = [];
      let cx = startX;
      let cy = startY;
      for (let s = 0; s < 8; s++) {
        pts.push(new THREE.Vector3(cx, cy, startZ));
        cx += (Math.random() - 0.5) * 4.5;
        cy -= 4.2;
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      disposables.push(geo);
      const line = new THREE.Line(geo, boltMat);
      scene.add(line);
      return line;
    };
    buildLightningBolt(-14, 48, -28);
    buildLightningBolt(18, 50, -32);

    const lightningLight = new THREE.DirectionalLight("#bae6fd", 0);
    lightningLight.position.set(-10, 38, 25);
    scene.add(lightningLight);

    // =========================================================================
    // 2. REALISTIC CASTLE GROUNDS, ROADWAY & MANICURED SIDE GARDENS
    // =========================================================================
    const grounds = new THREE.Mesh(new THREE.PlaneGeometry(180, 120), grassMat);
    grounds.rotation.x = -Math.PI / 2;
    grounds.position.set(0, -0.04, 22);
    scene.add(grounds);
    disposables.push(grounds.geometry);

    // Cobblestone Roadway
    const road = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 62), floorMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.02, 33);
    scene.add(road);
    disposables.push(road.geometry);

    // Stone Curbs & Side Gardens flanking both sides of the road (x = ±5 to ±15, z = 8..33)
    const curbGeo = new THREE.BoxGeometry(0.45, 0.35, 28);
    const hedgeGeo = new THREE.BoxGeometry(2.2, 1.35, 25);
    const bushGeo = new THREE.DodecahedronGeometry(0.95, 1);
    const flowerGeo = new THREE.SphereGeometry(0.18, 8, 8);
    const roseMat = new THREE.MeshStandardMaterial({
      color: "#be123c",
      emissive: "#881337",
      emissiveIntensity: 0.4,
    });
    const violetFlowerMat = new THREE.MeshStandardMaterial({
      color: "#7e22ce",
      emissive: "#581c87",
      emissiveIntensity: 0.4,
    });
    const lampPostGeo = new THREE.CylinderGeometry(0.08, 0.12, 3.8, 8);
    disposables.push(curbGeo, hedgeGeo, bushGeo, flowerGeo, roseMat, violetFlowerMat, lampPostGeo);

    [-1, 1].forEach((side) => {
      // Stone curb along road
      const curb = new THREE.Mesh(curbGeo, trimStoneMat);
      curb.position.set(side * 4.8, 0.17, 20);
      scene.add(curb);

      // Sculpted garden hedge row
      const hedge = new THREE.Mesh(hedgeGeo, hedgeMat);
      hedge.position.set(side * 7.6, 0.68, 20);
      scene.add(hedge);

      // Decorative spherical bushes & crimson/violet nightshade flower clusters
      for (let gz = 10; gz <= 31; gz += 3.5) {
        const bush = new THREE.Mesh(bushGeo, hedgeMat);
        bush.position.set(side * 10.8, 0.75, gz);
        scene.add(bush);

        for (let f = 0; f < 4; f++) {
          const flower = new THREE.Mesh(
            flowerGeo,
            (f + Math.round(gz)) % 2 === 0 ? roseMat : violetFlowerMat
          );
          flower.position.set(
            side * (6.2 + f * 0.8),
            0.35 + (f % 2) * 0.25,
            gz + (f % 2) * 0.6
          );
          scene.add(flower);
        }
      }

      // Wrought-iron garden lamp posts along the road (no extra PointLights for 60fps smoothness)
      [14, 24].forEach((lz) => {
        const post = new THREE.Mesh(lampPostGeo, ironMat);
        post.position.set(side * 5.2, 1.9, lz);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), flameMat);
        bulb.position.set(side * 5.2, 3.9, lz);
        scene.add(post, bulb);
        flames.push(bulb);
        disposables.push(bulb.geometry);
      });
    });

    // Flanking Pine Forest behind gardens
    const trunkGeo = new THREE.CylinderGeometry(0.3, 0.42, 3.4, 6);
    const pineGeo = new THREE.ConeGeometry(2.4, 8.2, 7);
    const pineMat = new THREE.MeshStandardMaterial({ color: "#0f1e18", roughness: 0.9 });
    disposables.push(trunkGeo, pineGeo, pineMat);
    [
      [-16, 36], [-20, 24], [-18, 12], [-24, 6], [-26, 18],
      [16, 36], [20, 24], [18, 12], [24, 6], [26, 18],
    ].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(trunkGeo, woodMat);
      trunk.position.set(tx, 1.7, tz);
      const foliage = new THREE.Mesh(pineGeo, pineMat);
      foliage.position.set(tx, 6.6, tz);
      scene.add(trunk, foliage);
    });

    // =========================================================================
    // 3. HAUNTED HOGWARTS / HORROR GOTHIC MANOR EXTERIOR (Brighter + Fountains + Statues + Benches)
    // =========================================================================
    // Brighter moonlight directional light so the full castle & turrets pop clearly
    const exteriorMoonLight = new THREE.DirectionalLight("#dbeafe", 2.35);
    exteriorMoonLight.position.set(-18, 28, 36);
    scene.add(exteriorMoonLight);

    // Beautiful Courtyard Objects: Tiered Stone Fountains, Stone Benches & Gargoyle Pedestals
    const waterMat = new THREE.MeshStandardMaterial({
      color: "#0ea5e9",
      emissive: "#0284c7",
      emissiveIntensity: 0.45,
      roughness: 0.1,
      metalness: 0.6,
    });
    disposables.push(waterMat);

    [-11.5, 11.5].forEach((fx) => {
      // Tiered Gothic Stone Fountain on each side of the garden
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.65, 16), trimStoneMat);
      basin.position.set(fx, 0.32, 20);
      const water = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.12, 16), waterMat);
      water.position.set(fx, 0.62, 20);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 1.8, 10), trimStoneMat);
      stem.position.set(fx, 1.4, 20);
      const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.45, 0.45, 14), trimStoneMat);
      topBowl.position.set(fx, 2.35, 20);
      const spireJet = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 8), waterMat);
      spireJet.position.set(fx, 2.95, 20);
      scene.add(basin, water, stem, topBowl, spireJet);
      disposables.push(basin.geometry, water.geometry, stem.geometry, topBowl.geometry, spireJet.geometry);

      // Stone Garden Benches along the walkway
      [15, 27].forEach((bz) => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 2.4), trimStoneMat);
        seat.position.set(fx < 0 ? -5.8 : 5.8, 0.55, bz);
        const legA = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 0.25), trimStoneMat);
        legA.position.set(fx < 0 ? -5.8 : 5.8, 0.25, bz - 0.85);
        const legB = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 0.25), trimStoneMat);
        legB.position.set(fx < 0 ? -5.8 : 5.8, 0.25, bz + 0.85);
        scene.add(seat, legA, legB);
        disposables.push(seat.geometry, legA.geometry, legB.geometry);
      });
    });

    // Carved Stone Owl/Gargoyle Pedestals flanking the Front Portico Steps
    [-4.6, 4.6].forEach((sx) => {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 1.1), trimStoneMat);
      ped.position.set(sx, 0.9, 6.2);
      const statueBody = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), stoneExteriorMat);
      statueBody.position.set(sx, 2.35, 6.2);
      const statueOrb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), flameMat);
      statueOrb.position.set(sx, 3.05, 6.2);
      scene.add(ped, statueBody, statueOrb);
      flames.push(statueOrb);
      disposables.push(ped.geometry, statueBody.geometry, statueOrb.geometry);
    });

    // Grand Central Keep & Steep Witch-Hat Spire (upper section above doorway y = 5.6..21)
    const towerUpper = new THREE.Mesh(new THREE.BoxGeometry(10, 15.4, 10), stoneExteriorMat);
    towerUpper.position.set(0, 13.3, -3);
    // Lower keep side piers flanking the open front doorway (x = ±3.6, y = 0..5.6)
    const towerPierL = new THREE.Mesh(new THREE.BoxGeometry(2.8, 5.6, 1.2), stoneExteriorMat);
    towerPierL.position.set(-3.6, 2.8, 1.5);
    const towerPierR = new THREE.Mesh(new THREE.BoxGeometry(2.8, 5.6, 1.2), stoneExteriorMat);
    towerPierR.position.set(3.6, 2.8, 1.5);
    const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(7.6, 12.5, 4), slateRoofMat);
    towerRoof.rotation.y = Math.PI / 4;
    towerRoof.position.set(0, 27.2, -3);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 4.2, 6), ironMat);
    spire.position.set(0, 35.0, -3);
    scene.add(towerUpper, towerPierL, towerPierR, towerRoof, spire);
    disposables.push(
      towerUpper.geometry,
      towerPierL.geometry,
      towerPierR.geometry,
      towerRoof.geometry,
      spire.geometry
    );

    // Tall Cylindrical Gothic Turrets spanning wide across the laptop screen
    const turretConfigs = [
      { x: -6.2, y: 12, z: 1.2, r: 2.3, h: 24, roofH: 9.5 },
      { x: 6.2, y: 13.5, z: 1.2, r: 2.5, h: 27, roofH: 10.5 },
      { x: -41.0, y: 11.5, z: -1.5, r: 3.3, h: 23, roofH: 9.5 },
      { x: 41.0, y: 12.0, z: -1.5, r: 3.3, h: 24, roofH: 10.0 },
      { x: -18.5, y: 15, z: -8.5, r: 2.3, h: 30, roofH: 11.0 },
      { x: 18.5, y: 14, z: -8.5, r: 2.3, h: 28, roofH: 10.0 },
    ];
    turretConfigs.forEach((t) => {
      const cylGeo = new THREE.CylinderGeometry(t.r, t.r * 1.08, t.h, 12);
      const coneGeo = new THREE.ConeGeometry(t.r * 1.22, t.roofH, 12);
      const cyl = new THREE.Mesh(cylGeo, stoneExteriorMat);
      cyl.position.set(t.x, t.y, t.z);
      const cone = new THREE.Mesh(coneGeo, slateRoofMat);
      cone.position.set(t.x, t.y + t.h / 2 + t.roofH / 2 - 0.3, t.z);
      scene.add(cyl, cone);
      disposables.push(cylGeo, coneGeo);

      // Eerie glowing lancet slit window near turret top
      const slitGeo = new THREE.PlaneGeometry(0.55, 1.8);
      const slit = new THREE.Mesh(slitGeo, windowGlowMat);
      slit.position.set(t.x, t.y + t.h * 0.28, t.z + t.r + 0.05);
      scene.add(slit);
      disposables.push(slitGeo);
    });

    // Gothic Clock Face on Central Keep
    const clockRing = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.8, 24), brassMat);
    clockRing.position.set(0, 17.5, 2.12);
    const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.45, 24), windowGlowMat);
    clockFace.position.set(0, 17.5, 2.08);
    scene.add(clockRing, clockFace);
    disposables.push(clockRing.geometry, clockFace.geometry);

    // Front Stone Portico, Steps & Steep Gable
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.7, 3.6), trimStoneMat);
    porchRoof.position.set(0, 5.6, 3.6);
    const porchPediment = new THREE.Mesh(new THREE.ConeGeometry(5.6, 3.2, 4), slateRoofMat);
    porchPediment.rotation.y = Math.PI / 4;
    porchPediment.position.set(0, 7.5, 3.6);
    scene.add(porchRoof, porchPediment);
    disposables.push(porchRoof.geometry, porchPediment.geometry);

    for (let s = 0; s < 4; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(7.6 - s * 0.4, 0.24, 0.75),
        trimStoneMat
      );
      step.position.set(0, 0.12 + s * 0.22, 5.6 - s * 0.65);
      scene.add(step);
      disposables.push(step.geometry);
    }

    [-3.3, 3.3].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 5.4, 10), trimStoneMat);
      col.position.set(px, 2.7, 4.9);
      const colBulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), flameMat);
      colBulb.position.set(px, 4.8, 5.2);
      scene.add(col, colBulb);
      flames.push(colBulb);
      disposables.push(col.geometry, colBulb.geometry);
    });

    // Grand Gothic Front House Gate / Double Oak & Iron Doors under Portico (z = 2.15)
    const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.5, 0.45), trimStoneMat);
    doorFrameTop.position.set(0, 5.2, 2.15);
    const doorFrameArch = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.14, 8, 24, Math.PI),
      brassMat
    );
    doorFrameArch.position.set(0, 4.9, 2.35);
    scene.add(doorFrameTop, doorFrameArch);
    disposables.push(doorFrameTop.geometry, doorFrameArch.geometry);

    const mansionDoorPivotL = new THREE.Group();
    mansionDoorPivotL.position.set(-2.1, 0.9, 2.15);
    const mansionDoorPivotR = new THREE.Group();
    mansionDoorPivotR.position.set(2.1, 0.9, 2.15);

    const leafGeo = new THREE.BoxGeometry(2.05, 4.25, 0.18);
    const strapGeo = new THREE.BoxGeometry(1.85, 0.14, 0.22);
    const knockerGeo = new THREE.TorusGeometry(0.18, 0.04, 8, 16);
    disposables.push(leafGeo, strapGeo, knockerGeo);

    [
      { pivot: mansionDoorPivotL, dir: 1 },
      { pivot: mansionDoorPivotR, dir: -1 },
    ].forEach(({ pivot, dir }) => {
      const leaf = new THREE.Mesh(leafGeo, woodMat);
      leaf.position.set(dir * 1.025, 2.1, 0);
      const topStrap = new THREE.Mesh(strapGeo, ironMat);
      topStrap.position.set(dir * 1.025, 3.3, 0);
      const botStrap = new THREE.Mesh(strapGeo, ironMat);
      botStrap.position.set(dir * 1.025, 1.1, 0);
      const knocker = new THREE.Mesh(knockerGeo, brassMat);
      knocker.position.set(dir * 1.6, 2.15, 0.12);
      pivot.add(leaf, topStrap, botStrap, knocker);
      scene.add(pivot);
    });

    // Left & Right 3-Story Haunted Manor Wings (x = ±24.35, width 36.0 -> inner faces at x = ±6.35, avoiding z-fighting with Foyer x = ±6.0!)
    [-24.35, 24.35].forEach((wx) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(36.0, 14.2, 12), stoneExteriorMat);
      wing.position.set(wx, 7.1, -4);
      const wingRoof = new THREE.Mesh(new THREE.ConeGeometry(25.5, 9.2, 4), slateRoofMat);
      wingRoof.rotation.y = Math.PI / 4;
      wingRoof.position.set(wx, 18.8, -4);
      const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.5, 5.5, 1.5), trimStoneMat);
      chimney.position.set(wx * 1.08, 20.4, -5.5);
      scene.add(wing, wingRoof, chimney);
      disposables.push(wing.geometry, wingRoof.geometry, chimney.geometry);

      // Stone parapet crenellations
      for (let cx = -16.0; cx <= 16.0; cx += 2.8) {
        const merlon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.6), trimStoneMat);
        merlon.position.set(wx + cx, 14.6, 1.8);
        scene.add(merlon);
        disposables.push(merlon.geometry);
      }

      // Mullioned Gothic Lancet Windows across full wide wings
      [-13.5, -8.0, -2.5, 3.0, 8.5, 14.0].forEach((ox) => {
        [4.6, 9.8].forEach((wy) => {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 3.1, 0.28), trimStoneMat);
          frame.position.set(wx + ox, wy, 2.05);
          const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.5), windowGlowMat);
          win.position.set(wx + ox, wy, 2.21);
          const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.5, 0.08), ironMat);
          vBar.position.set(wx + ox, wy, 2.24);
          const hBar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.08), ironMat);
          hBar.position.set(wx + ox, wy + 0.2, 2.24);
          scene.add(frame, win, vBar, hBar);
          disposables.push(frame.geometry, win.geometry, vBar.geometry, hBar.geometry);
        });
      });
    });

    // =========================================================================
    // ORNATE MAIN GATE, TIERED STONE PILLARS, FENCE & OVERHEAD ARCH (z = 44, x = ±7.0)
    // =========================================================================

    const plinthGeo = new THREE.BoxGeometry(2.3, 1.1, 2.3);
    const shaftGeo = new THREE.BoxGeometry(1.75, 5.4, 1.75);
    const capGeo = new THREE.BoxGeometry(2.15, 0.55, 2.15);
    const finialGeo = new THREE.ConeGeometry(0.85, 1.6, 4);
    const barGeo = new THREE.CylinderGeometry(0.055, 0.055, 5.2, 8);
    const spearGeo = new THREE.ConeGeometry(0.11, 0.38, 6);
    const railGeo = new THREE.BoxGeometry(4.6, 0.12, 0.12);
    disposables.push(plinthGeo, shaftGeo, capGeo, finialGeo, barGeo, spearGeo, railGeo);

    [-7.0, 7.0].forEach((gx) => {
      const plinth = new THREE.Mesh(plinthGeo, trimStoneMat);
      plinth.position.set(gx, 0.55, 44);
      const shaft = new THREE.Mesh(shaftGeo, stoneExteriorMat);
      shaft.position.set(gx, 3.8, 44);
      const cap = new THREE.Mesh(capGeo, trimStoneMat);
      cap.position.set(gx, 6.75, 44);
      const finial = new THREE.Mesh(finialGeo, trimStoneMat);
      finial.rotation.y = Math.PI / 4;
      finial.position.set(gx, 7.8, 44);

      const lanternCage = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.55), ironMat);
      lanternCage.position.set(gx, 5.8, 45.15);
      const lanternGlow = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), flameMat);
      lanternGlow.position.set(gx, 5.8, 45.15);

      scene.add(plinth, shaft, cap, finial, lanternCage, lanternGlow);
      flames.push(lanternGlow);
      disposables.push(lanternCage.geometry, lanternGlow.geometry);

      const sideSign = gx < 0 ? -1 : 1;
      const wallBase = new THREE.Mesh(new THREE.BoxGeometry(12, 1.6, 0.8), stoneExteriorMat);
      wallBase.position.set(gx + sideSign * 7.0, 0.8, 44);
      scene.add(wallBase);
      disposables.push(wallBase.geometry);

      for (let fx = 1.8; fx <= 12.2; fx += 0.95) {
        const fBar = new THREE.Mesh(barGeo, ironMat);
        fBar.scale.y = 0.65;
        fBar.position.set(gx + sideSign * fx, 3.1, 44);
        const fSpear = new THREE.Mesh(spearGeo, brassMat);
        fSpear.position.set(gx + sideSign * fx, 4.95, 44);
        scene.add(fBar, fSpear);
      }
    });

    // Swung-open Ornate Wrought-Iron Gate Wings framing the full castle view
    [-1, 1].forEach((side) => {
      const gateWing = new THREE.Group();
      const topRail = new THREE.Mesh(railGeo, ironMat);
      topRail.position.set(side * 2.3, 4.9, 0);
      const midRail = new THREE.Mesh(railGeo, ironMat);
      midRail.position.set(side * 2.3, 2.7, 0);
      const botRail = new THREE.Mesh(railGeo, ironMat);
      botRail.position.set(side * 2.3, 0.45, 0);
      gateWing.add(topRail, midRail, botRail);

      for (let i = 0; i < 7; i++) {
        const bx = side * (0.45 + i * 0.62);
        const bar = new THREE.Mesh(barGeo, ironMat);
        bar.position.set(bx, 2.6, 0);
        const spear = new THREE.Mesh(spearGeo, brassMat);
        spear.position.set(bx, 5.35, 0);
        gateWing.add(bar, spear);
      }

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 20), brassMat);
      ring.position.set(side * 2.3, 3.6, 0);
      gateWing.add(ring);
      disposables.push(ring.geometry);

      gateWing.position.set(side * 6.0, 0, 44);
      gateWing.rotation.y = side * -1.15;
      scene.add(gateWing);
    });

    // =========================================================================
    // 4. ENCLOSED MANSION INTERIOR (Turns + Chandeliers + Clickable Club Rooms + Stairs)
    // =========================================================================
    const addHallSegment = (
      x: number,
      yBase: number,
      z: number,
      w: number,
      h: number,
      d: number,
      options: {
        openNorth?: boolean;
        openSouth?: boolean;
        openEast?: boolean;
        openWest?: boolean;
        customWallMat?: THREE.Material;
      } = {}
    ) => {
      const segWallMat = options.customWallMat ?? wallMat;
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(x, yBase, z);
      scene.add(floor);
      disposables.push(floor.geometry);

      const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, d), ceilMat);
      ceil.rotation.x = Math.PI / 2;
      ceil.position.set(x, yBase + h, z);
      scene.add(ceil);
      disposables.push(ceil.geometry);

      // 3D Carved Wood Ceiling Beams & Cornices
      const isAlongX = w > d;
      const beamSpan = isAlongX ? d : w;
      const beamCount = Math.max(2, Math.floor((isAlongX ? w : d) / 6));
      for (let b = 0; b <= beamCount; b++) {
        const offset = -((isAlongX ? w : d) / 2) + (b * (isAlongX ? w : d)) / beamCount;
        const beamGeo = isAlongX
          ? new THREE.BoxGeometry(0.38, 0.36, beamSpan)
          : new THREE.BoxGeometry(beamSpan, 0.36, 0.38);
        const beam = new THREE.Mesh(beamGeo, woodMat);
        beam.position.set(
          isAlongX ? x + offset : x,
          yBase + h - 0.18,
          isAlongX ? z : z + offset
        );
        scene.add(beam);
        disposables.push(beamGeo);
      }

      // Central Longitudinal Ridge Beam
      const ridgeGeo = isAlongX
        ? new THREE.BoxGeometry(w, 0.28, 0.42)
        : new THREE.BoxGeometry(0.42, 0.28, d);
      const ridge = new THREE.Mesh(ridgeGeo, woodMat);
      ridge.position.set(x, yBase + h - 0.14, z);
      scene.add(ridge);
      disposables.push(ridgeGeo);

      if (!options.openNorth) {
        const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), segWallMat);
        wall.position.set(x, yBase + h / 2, z - d / 2);
        scene.add(wall);
        disposables.push(wall.geometry);
      }
      if (!options.openSouth) {
        const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), segWallMat);
        wall.rotation.y = Math.PI;
        wall.position.set(x, yBase + h / 2, z + d / 2);
        scene.add(wall);
        disposables.push(wall.geometry);
      }
      if (!options.openEast) {
        const wall = new THREE.Mesh(new THREE.PlaneGeometry(d, h), segWallMat);
        wall.rotation.y = -Math.PI / 2;
        wall.position.set(x + w / 2, yBase + h / 2, z);
        scene.add(wall);
        disposables.push(wall.geometry);
      }
      if (!options.openWest) {
        const wall = new THREE.Mesh(new THREE.PlaneGeometry(d, h), segWallMat);
        wall.rotation.y = Math.PI / 2;
        wall.position.set(x - w / 2, yBase + h / 2, z);
        scene.add(wall);
        disposables.push(wall.geometry);
      }
    };

    const addChandelier = (x: number, ceilingY: number, z: number, intensity = 34) => {
      const group = new THREE.Group();
      const medallionGeo = new THREE.CylinderGeometry(0.75, 0.85, 0.14, 16);
      const rodGeo = new THREE.CylinderGeometry(0.05, 0.05, 1.4, 8);
      const ringGeo = new THREE.TorusGeometry(1.25, 0.06, 8, 24);
      const candleGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.28, 6);
      const flameGeo = new THREE.SphereGeometry(0.08, 8, 8);
      disposables.push(medallionGeo, rodGeo, ringGeo, candleGeo, flameGeo);

      const medallion = new THREE.Mesh(medallionGeo, brassMat);
      medallion.position.y = -0.07;
      const rod = new THREE.Mesh(rodGeo, ironMat);
      rod.position.y = -0.7;
      const ring = new THREE.Mesh(ringGeo, ironMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -1.35;
      group.add(medallion, rod, ring);

      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI * 2) / 8;
        const cx = Math.cos(a) * 1.25;
        const cz = Math.sin(a) * 1.25;
        const candle = new THREE.Mesh(candleGeo, ceilMat);
        candle.position.set(cx, -1.2, cz);
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.set(cx, -1.02, cz);
        group.add(candle, flame);
        flames.push(flame);
      }

      group.position.set(x, ceilingY, z);
      scene.add(group);
    };

    const addWallFrame = (
      x: number,
      y: number,
      z: number,
      rotY: number,
      tex: THREE.Texture,
      w: number,
      h: number
    ) => {
      const group = new THREE.Group();
      const backGeo = new THREE.BoxGeometry(w + 0.25, h + 0.25, 0.1);
      const artGeo = new THREE.PlaneGeometry(w, h);
      const artMat = new THREE.MeshBasicMaterial({ map: tex });
      disposables.push(backGeo, artGeo, artMat);

      const back = new THREE.Mesh(backGeo, woodMat);
      const art = new THREE.Mesh(artGeo, artMat);
      art.position.z = 0.06;
      group.add(back, art);
      group.position.set(x, y, z);
      group.rotation.y = rotY;
      scene.add(group);
    };

    const roomCenters: Record<string, { x: number; y: number; z: number }> = {
      "ai-guild": { x: 16, y: 2.6, z: -37 },
      "robotics-lab": { x: 16, y: 2.6, z: -64 },
      "cybersec-club": { x: 62, y: 2.6, z: -38 },
    };

    const clubDoorPivots: Record<string, THREE.Group> = {};

    const addClickableClubDoor = (
      clubIndex: number,
      x: number,
      z: number,
      rotY: number
    ) => {
      const club = CLUB_ROOMS[clubIndex];
      const doorGroup = new THREE.Group();
      const doorGeo = new THREE.BoxGeometry(2.8, 4.8, 0.22);
      const frameJambGeo = new THREE.BoxGeometry(0.28, 5.1, 0.34);
      const frameTopGeo = new THREE.BoxGeometry(3.4, 0.35, 0.38);
      const panelGeo = new THREE.BoxGeometry(1.9, 1.5, 0.08);
      const backplateGeo = new THREE.BoxGeometry(0.22, 0.65, 0.06);
      const leverGeo = new THREE.BoxGeometry(0.36, 0.07, 0.08);
      disposables.push(doorGeo, frameJambGeo, frameTopGeo, panelGeo, backplateGeo, leverGeo);

      const hingeOffset = 1.4;
      const doorPivot = new THREE.Group();
      doorPivot.position.set(-hingeOffset, 0, 0);

      const doorMesh = new THREE.Mesh(doorGeo, woodMat);
      doorMesh.position.set(hingeOffset, 0, 0);
      doorMesh.userData = { clubId: club.id };
      clickableDoors.push(doorMesh);

      // Ornate Doorway Jambs & Lintel
      const jambL = new THREE.Mesh(frameJambGeo, trimStoneMat);
      jambL.position.set(-1.52, 0.1, 0);
      const jambR = new THREE.Mesh(frameJambGeo, trimStoneMat);
      jambR.position.set(1.52, 0.1, 0);
      const lintel = new THREE.Mesh(frameTopGeo, trimStoneMat);
      lintel.position.set(0, 2.55, 0);

      // Recessed Carved Door Panels (Upper & Lower)
      const panelMat = new THREE.MeshStandardMaterial({
        color: "#1b100c",
        roughness: 0.5,
      });
      disposables.push(panelMat);
      const upperPanel = new THREE.Mesh(panelGeo, panelMat);
      upperPanel.position.set(hingeOffset, 1.05, 0.12);
      upperPanel.userData = { clubId: club.id };
      const lowerPanel = new THREE.Mesh(panelGeo, panelMat);
      lowerPanel.position.set(hingeOffset, -1.0, 0.12);
      lowerPanel.userData = { clubId: club.id };

      // Brass Escutcheon Backplate & Lever Handle
      const backplate = new THREE.Mesh(backplateGeo, brassMat);
      backplate.position.set(hingeOffset + 1.02, -0.1, 0.13);
      backplate.userData = { clubId: club.id };
      const handleLever = new THREE.Mesh(leverGeo, brassMat);
      handleLever.position.set(hingeOffset + 0.88, -0.05, 0.19);
      handleLever.userData = { clubId: club.id };
      clickableDoors.push(backplate, handleLever);

      // Glowing Pointer Sign pointing directly at the door handle
      const ptrTex = createHandlePointerTexture(club.accent);
      const ptrGeo = new THREE.PlaneGeometry(1.55, 0.38);
      const ptrMat = new THREE.MeshBasicMaterial({ map: ptrTex });
      disposables.push(ptrTex, ptrGeo, ptrMat);
      const ptrSign = new THREE.Mesh(ptrGeo, ptrMat);
      ptrSign.position.set(hingeOffset - 0.05, -0.05, 0.16);
      ptrSign.userData = { clubId: club.id };
      clickableDoors.push(ptrSign);

      const signTex = createDoorSignTexture(club.name, club.accent);
      const signGeo = new THREE.PlaneGeometry(3.4, 0.85);
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      disposables.push(signTex, signGeo, signMat);
      const sign = new THREE.Mesh(signGeo, signMat);
      sign.position.set(0, 3.25, 0.16);
      sign.userData = { clubId: club.id };
      clickableDoors.push(sign);

      doorPivot.add(doorMesh, upperPanel, lowerPanel, backplate, handleLever, ptrSign);
      clubDoorPivots[club.id] = doorPivot;

      doorGroup.add(doorPivot, jambL, jambR, lintel, sign);
      doorGroup.position.set(x, 2.4, z);
      doorGroup.rotation.y = rotY;
      scene.add(doorGroup);
    };

    const HALL_H = 10.2;

    // Foyer (x = -6..+6, z = +2..-24)
    addHallSegment(0, 0, -11, 12, HALL_H, 26, { openSouth: true, openEast: true });
    // Close Foyer East wall from z = +2 to z = -12
    const foyerEastWall = new THREE.Mesh(new THREE.PlaneGeometry(14, HALL_H), wallMat);
    foyerEastWall.rotation.y = -Math.PI / 2;
    foyerEastWall.position.set(6, HALL_H / 2, -5);
    scene.add(foyerEastWall);
    disposables.push(foyerEastWall.geometry);

    addChandelier(0, HALL_H, -10, 38);
    const p0Tex = createPosterTexture(HOUSE_POSTERS[0]);
    disposables.push(p0Tex);
    addWallFrame(-5.85, 3.4, -15, Math.PI / 2, p0Tex, 2.5, 3.3);
    addWallFrame(0, 3.8, -23.8, 0, dormTex, 4.8, 3.1);

    // Glowing Neon "PSIT" Sign shared material (Foyer Entry Wall + Mystery Door + Banquet Hall)
    const psitTex = createPsitNeonTexture();
    const psitMat = new THREE.MeshBasicMaterial({ map: psitTex });
    disposables.push(psitTex, psitMat);

    // 1) Entry Empty Corridor Wall (Foyer East Wall)
    const psitFoyerSign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), psitMat);
    psitFoyerSign.rotation.y = -Math.PI / 2;
    psitFoyerSign.position.set(5.82, 4.4, -5);
    const psitFoyerLight = new THREE.PointLight("#e879f9", 16, 20, 1.3);
    psitFoyerLight.position.set(3.8, 4.4, -5);
    scene.add(psitFoyerSign, psitFoyerLight);
    disposables.push(psitFoyerSign.geometry);

    // East Wing (90° Right Turn: x = +6..+48, z = -12..-24)
    addHallSegment(27, 0, -18, 42, HALL_H, 12, { openWest: true, openNorth: true });
    // Split East Wing North Wall around Room 1 Doorway (x = 14.6..17.4, y = 0..4.8) so camera walks through real open doorway!
    const eastNorthWallL = new THREE.Mesh(new THREE.PlaneGeometry(8.6, HALL_H), wallMat);
    eastNorthWallL.position.set(10.3, HALL_H / 2, -24);
    const eastNorthWallR = new THREE.Mesh(new THREE.PlaneGeometry(18.6, HALL_H), wallMat);
    eastNorthWallR.position.set(26.7, HALL_H / 2, -24);
    const eastNorthTransom = new THREE.Mesh(new THREE.PlaneGeometry(2.8, HALL_H - 4.8), wallMat);
    eastNorthTransom.position.set(16, 4.8 + (HALL_H - 4.8) / 2, -24);
    scene.add(eastNorthWallL, eastNorthWallR, eastNorthTransom);
    disposables.push(eastNorthWallL.geometry, eastNorthWallR.geometry, eastNorthTransom.geometry);

    // Connecting doorway tunnel between Corridor (z = -24) and Room 1 (z = -25)
    const dTunnelFloor = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.0), floorMat);
    dTunnelFloor.rotation.x = -Math.PI / 2;
    dTunnelFloor.position.set(16, 0.01, -24.5);
    const dTunnelCeil = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.0), ceilMat);
    dTunnelCeil.rotation.x = Math.PI / 2;
    dTunnelCeil.position.set(16, 4.8, -24.5);
    const dTunnelJambL = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 4.8), trimStoneMat);
    dTunnelJambL.rotation.y = Math.PI / 2;
    dTunnelJambL.position.set(14.6, 2.4, -24.5);
    const dTunnelJambR = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 4.8), trimStoneMat);
    dTunnelJambR.rotation.y = -Math.PI / 2;
    dTunnelJambR.position.set(17.4, 2.4, -24.5);
    scene.add(dTunnelFloor, dTunnelCeil, dTunnelJambL, dTunnelJambR);
    disposables.push(dTunnelFloor.geometry, dTunnelCeil.geometry, dTunnelJambL.geometry, dTunnelJambR.geometry);

    addChandelier(16, HALL_H, -18, 36);
    addChandelier(32, HALL_H, -18, 36);

    // North Wing
    addHallSegment(42, 0, -39, 12, HALL_H, 30, { openSouth: true, openNorth: true });
    addChandelier(42, HALL_H, -38, 36);

    // 3 Clickable Ornate Club Doors
    addClickableClubDoor(0, 16, -23.85, 0);
    addClickableClubDoor(1, 30, -12.15, Math.PI);
    addClickableClubDoor(2, 47.85, -38, -Math.PI / 2);

    // Reusable Furniture Helpers: Side Table + Lamp + Telephone, Bed + Pillows + Blanket, Television
    const lampShadeMat = new THREE.MeshBasicMaterial({ color: "#fde68a" });
    const phoneBodyMat = new THREE.MeshStandardMaterial({ color: "#111115", roughness: 0.35, metalness: 0.4 });
    const velvetClothMat = new THREE.MeshStandardMaterial({ color: "#58111a", roughness: 0.85 });
    const mattressMat = new THREE.MeshStandardMaterial({ color: "#f1efe9", roughness: 0.9 });
    const tvScreenMat = new THREE.MeshBasicMaterial({ color: "#1e293b" });
    const tvGlowMat = new THREE.MeshBasicMaterial({ color: "#38bdf8" });
    disposables.push(lampShadeMat, phoneBodyMat, velvetClothMat, mattressMat, tvScreenMat, tvGlowMat);

    const addSideTableWithLamp = (x: number, z: number, includePhone = false, rotY = 0) => {
      const g = new THREE.Group();
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 1.5), woodMat);
      top.position.y = 1.25;
      g.add(top);
      disposables.push(top.geometry);

      [[-0.58, -0.58], [0.58, -0.58], [-0.58, 0.58], [0.58, 0.58]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 1.22, 8), woodMat);
        leg.position.set(lx, 0.61, lz);
        g.add(leg);
        disposables.push(leg.geometry);
      });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.12, 12), brassMat);
      base.position.set(includePhone ? -0.3 : 0, 1.38, 0);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.5, 8), brassMat);
      stem.position.set(includePhone ? -0.3 : 0, 1.66, 0);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.44, 12), lampShadeMat);
      shade.position.set(includePhone ? -0.3 : 0, 2.02, 0);
      g.add(base, stem, shade);
      disposables.push(base.geometry, stem.geometry, shade.geometry);

      if (includePhone) {
        const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.52), phoneBodyMat);
        pBase.position.set(0.32, 1.44, 0.1);
        const pDial = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 14), brassMat);
        pDial.rotation.x = Math.PI / 3;
        pDial.position.set(0.32, 1.52, 0.34);
        const pHandset = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8), phoneBodyMat);
        pHandset.rotation.z = Math.PI / 2;
        pHandset.position.set(0.32, 1.62, 0.05);
        g.add(pBase, pDial, pHandset);
        disposables.push(pBase.geometry, pDial.geometry, pHandset.geometry);
      }

      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      scene.add(g);
    };

    const addBedWithBedding = (x: number, z: number, rotY: number, blanketHex: string) => {
      const g = new THREE.Group();
      const blanketMat = new THREE.MeshStandardMaterial({ color: blanketHex, roughness: 0.85 });
      disposables.push(blanketMat);

      // Bed frame & headboard/footboard
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 4.4), woodMat);
      frame.position.set(0, 0.55, 0);
      const headboard = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.2, 0.22), woodMat);
      headboard.position.set(0, 1.1, -2.15);
      const footboard = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.1, 0.22), woodMat);
      footboard.position.set(0, 0.55, 2.15);
      // Mattress
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.38, 4.1), mattressMat);
      mattress.position.set(0, 0.94, 0);
      // Draped Blanket covering lower 2/3 of bed
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.42, 2.75), blanketMat);
      blanket.position.set(0, 0.96, 0.65);
      // 2 Plush Pillows
      [-0.75, 0.75].forEach((px) => {
        const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 0.72), mattressMat);
        pillow.position.set(px, 1.24, -1.55);
        g.add(pillow);
        disposables.push(pillow.geometry);
      });

      g.add(frame, headboard, footboard, mattress, blanket);
      disposables.push(frame.geometry, headboard.geometry, footboard.geometry, mattress.geometry, blanket.geometry);
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      scene.add(g);
    };

    const addTelevision = (
      x: number,
      z: number,
      rotY: number,
      customScreenTex?: THREE.Texture,
      roomVideoClubId?: string
    ) => {
      const g = new THREE.Group();
      const stand = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 1.2), woodMat);
      stand.position.set(0, 0.6, 0);
      stand.userData = { isTelevision: true };
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.95, 0.85), phoneBodyMat);
      cabinet.position.set(0, 2.18, 0);
      cabinet.userData = { isTelevision: true };
      const sMat = customScreenTex
        ? new THREE.MeshBasicMaterial({ map: customScreenTex })
        : tvScreenMat;
      if (customScreenTex) disposables.push(sMat);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.58), sMat);
      screen.position.set(0, 2.2, 0.44);
      screen.userData = { isTelevision: true };
      const antL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), brassMat);
      antL.position.set(-0.35, 3.45, 0);
      antL.rotation.z = 0.45;
      const antR = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), brassMat);
      antR.position.set(0.35, 3.45, 0);
      antR.rotation.z = -0.45;

      g.add(stand, cabinet, screen, antL, antR);
      clickableDoors.push(stand, cabinet, screen);
      disposables.push(stand.geometry, cabinet.geometry, screen.geometry, antL.geometry, antR.geometry);
      if (!customScreenTex) {
        const glowBar = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.14), tvGlowMat);
        glowBar.position.set(0, 2.3, 0.45);
        glowBar.userData = { isTelevision: true };
        g.add(glowBar);
        clickableDoors.push(glowBar);
        disposables.push(glowBar.geometry);
      }
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      scene.add(g);

      if (roomVideoClubId) {
        addCssYouTubeScreen(
          "yMAwND65Pyg",
          x + Math.sin(rotY) * 0.46,
          2.2,
          z + Math.cos(rotY) * 0.46,
          rotY,
          2.45,
          1.58,
          720,
          464,
          (c) =>
            activeRoomRef.current === roomVideoClubId ||
            (roomVideoClubId === "ai-guild" && lightsOnRef.current && c >= 0.342 && c <= 0.392)
        );
      }
    };

    // Corridor Side Tables with Table Lamps & Telephones!
    addSideTableWithLamp(22, -13.1, true, Math.PI);
    addSideTableWithLamp(37.2, -33, true, Math.PI / 2);

    const tvPromoTex = createTvPromoTexture();
    disposables.push(tvPromoTex);
    const clubWallVariants: Array<"arcane" | "robotics" | "cyber"> = ["arcane", "robotics", "cyber"];

    // Enclosed 360° Club Rooms (Bigger 24x24 rooms, each with its own unique wall design!)
    CLUB_ROOMS.forEach((club, idx) => {
      const center = roomCenters[club.id];
      const clubWallTex = createClubWallTexture(clubWallVariants[idx % 3]);
      const clubWallMat = new THREE.MeshStandardMaterial({
        map: clubWallTex,
        roughness: 0.78,
        metalness: 0.1,
        side: THREE.FrontSide,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });
      disposables.push(clubWallTex, clubWallMat);

      addHallSegment(center.x, 0, center.z, 24, HALL_H, 24, {
        customWallMat: clubWallMat,
        openSouth: idx === 0,
      });
      if (idx === 0) {
        const r1SouthL = new THREE.Mesh(new THREE.PlaneGeometry(10.6, HALL_H), clubWallMat);
        r1SouthL.rotation.y = Math.PI;
        r1SouthL.position.set(9.3, HALL_H / 2, -25);
        const r1SouthR = new THREE.Mesh(new THREE.PlaneGeometry(10.6, HALL_H), clubWallMat);
        r1SouthR.rotation.y = Math.PI;
        r1SouthR.position.set(22.7, HALL_H / 2, -25);
        const r1SouthTransom = new THREE.Mesh(new THREE.PlaneGeometry(2.8, HALL_H - 4.8), clubWallMat);
        r1SouthTransom.rotation.y = Math.PI;
        r1SouthTransom.position.set(16, 4.8 + (HALL_H - 4.8) / 2, -25);
        scene.add(r1SouthL, r1SouthR, r1SouthTransom);
        disposables.push(r1SouthL.geometry, r1SouthR.geometry, r1SouthTransom.geometry);
      }
      addChandelier(center.x, HALL_H, center.z, 48);

      const wallTransforms = [
        { dx: 0, dz: -11.8, rotY: 0 },
        { dx: 11.8, dz: 0, rotY: -Math.PI / 2 },
        { dx: 0, dz: 11.8, rotY: Math.PI },
        { dx: -11.8, dz: 0, rotY: Math.PI / 2 },
      ];
      club.events.forEach((ev, eIdx) => {
        // Keep Room 1 South doorway completely clear of posters
        if (idx === 0 && eIdx % 4 === 2) return;
        const tex = createPosterTexture({
          eyebrow: club.name.toUpperCase(),
          title: ev.title,
          body: ev.desc,
          footer: `${ev.date} • ${ev.prize}`,
          accent: club.accent,
        });
        disposables.push(tex);
        const wt = wallTransforms[eIdx % 4];
        addWallFrame(center.x + wt.dx, 4.2, center.z + wt.dz, wt.rotY, tex, 3.0, 3.9);
      });

      // Realistic Dorm/Lounge Furniture inside each Bigger Club Room
      const blanketColors = ["#6b21a8", "#0f766e", "#881337"];
      addBedWithBedding(center.x - 7.5, center.z - 7.5, Math.PI / 4, blanketColors[idx % 3]);
      addSideTableWithLamp(center.x - 3.6, center.z - 8.8, idx === 2, 0);

      // Put 3x3 Lock Pattern Clue in AI & Coding Guild, and 4-digit Secret Code ON THE TV SCREEN in Nightshade Robotics!
      if (idx === 0) {
        addTelevision(center.x + 7.5, center.z + 7.2, -Math.PI * 0.75, tvPromoTex, club.id);
        const clueTex = createPatternClueTexture();
        disposables.push(clueTex);
        addWallFrame(center.x + 5.6, 4.2, center.z - 11.8, 0, clueTex, 2.7, 3.4);
      } else if (idx === 1) {
        const codeTex = createVaultCodeTexture();
        disposables.push(codeTex);
        addTelevision(center.x + 7.5, center.z + 7.2, -Math.PI * 0.75, codeTex);
      } else {
        addTelevision(center.x + 7.5, center.z + 7.2, -Math.PI * 0.75, tvPromoTex, club.id);
      }
    });

    // Grand Staircase Upward (y = 0 -> 6.5, tall ceiling 17.5)
    addHallSegment(42, 0, -64, 12, 17.5, 20, { openSouth: true, openNorth: true });
    addChandelier(42, 17.3, -64, 42);
    const stepGeo = new THREE.BoxGeometry(10.8, 0.32, 0.95);
    disposables.push(stepGeo);
    for (let s = 0; s < 22; s++) {
      const step = new THREE.Mesh(stepGeo, floorMat);
      step.position.set(42, 0.16 + s * 0.295, -54.5 - s * 0.9);
      scene.add(step);
    }

    // Upper Floor Gallery (x = 35..49, z = -74..-110, yBase = 6.5, height = 11.0 -> top 17.5)
    addHallSegment(42, 6.5, -92, 14, 11.0, 36, { openSouth: true, openEast: true, openNorth: true });
    const upperEastWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 11.0), wallMat);
    upperEastWall.rotation.y = -Math.PI / 2;
    upperEastWall.position.set(49, 12.0, -86);
    // Upper Gallery North Wall panels leaving x = 39..45 open for the Big Mystery Door!
    const upperNorthW = new THREE.Mesh(new THREE.PlaneGeometry(4, 11.0), wallMat);
    upperNorthW.position.set(37, 12.0, -110);
    const upperNorthE = new THREE.Mesh(new THREE.PlaneGeometry(4, 11.0), wallMat);
    upperNorthE.position.set(47, 12.0, -110);
    const upperNorthTop = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.6), wallMat);
    upperNorthTop.position.set(42, 15.2, -110);
    scene.add(upperEastWall, upperNorthW, upperNorthE, upperNorthTop);
    disposables.push(
      upperEastWall.geometry,
      upperNorthW.geometry,
      upperNorthE.geometry,
      upperNorthTop.geometry
    );

    addChandelier(42, 17.3, -84, 42);
    addChandelier(42, 17.3, -100, 42);

    const p1Tex = createPosterTexture(HOUSE_POSTERS[1]);
    const p2Tex = createPosterTexture(HOUSE_POSTERS[2]);
    disposables.push(p1Tex, p2Tex);
    addWallFrame(35.2, 10.2, -84, Math.PI / 2, p1Tex, 2.6, 3.4);
    addWallFrame(48.8, 10.2, -86, -Math.PI / 2, p2Tex, 2.6, 3.4);

    // =========================================================================
    // BIG MYSTERY DOOR AT UPPER GALLERY NORTH WALL (x = 42, y = 6.5, z = -109.8)
    // =========================================================================
    const mysterySignTex = createMysterySignTexture();
    const mysterySignGeo = new THREE.PlaneGeometry(5.6, 1.4);
    const mysterySignMat = new THREE.MeshBasicMaterial({ map: mysterySignTex });
    disposables.push(mysterySignTex, mysterySignGeo, mysterySignMat);
    const mysterySign = new THREE.Mesh(mysterySignGeo, mysterySignMat);
    mysterySign.position.set(42, 13.85, -109.7);
    mysterySign.userData = { isMysteryDoor: true };
    scene.add(mysterySign);
    clickableDoors.push(mysterySign);

    // 2) Glowing Neon "PSIT" Sign right above the Mystery Door
    const psitMysterySign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.3), psitMat);
    psitMysterySign.position.set(42, 15.95, -109.7);
    scene.add(psitMysterySign);
    disposables.push(psitMysterySign.geometry);

    const mysteryPivotW = new THREE.Group();
    mysteryPivotW.position.set(39.1, 6.5, -109.8);
    const mysteryPivotE = new THREE.Group();
    mysteryPivotE.position.set(44.9, 6.5, -109.8);
    const mLeafGeo = new THREE.BoxGeometry(2.85, 6.3, 0.26);
    const mTrimGeo = new THREE.BoxGeometry(2.1, 5.4, 0.32);
    disposables.push(mLeafGeo, mTrimGeo);

    [
      { pivot: mysteryPivotW, dir: 1 },
      { pivot: mysteryPivotE, dir: -1 },
    ].forEach(({ pivot, dir }) => {
      const leaf = new THREE.Mesh(mLeafGeo, woodMat);
      leaf.position.set(dir * 1.425, 3.15, 0);
      leaf.userData = { isMysteryDoor: true };
      const trim = new THREE.Mesh(mTrimGeo, brassMat);
      trim.position.set(dir * 1.425, 3.15, 0.04);
      trim.userData = { isMysteryDoor: true };
      pivot.add(leaf, trim);
      scene.add(pivot);
      clickableDoors.push(leaf, trim);
    });

    // BIG EMPTY MYSTERY ROOM BEHIND THE MYSTERY DOOR (x = 24..60, z = -146..-110, yBase = 6.5, 36x36)
    const mysteryWallTex = createMysteryWallTexture();
    const mysteryWallMat = new THREE.MeshStandardMaterial({
      map: mysteryWallTex,
      roughness: 0.75,
      metalness: 0.12,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    disposables.push(mysteryWallTex, mysteryWallMat);

    // Seal outer South wall wings (x = 24..35 and x = 49..60) so they never overlap upperNorthW/E (35..39, 45..49)!
    addHallSegment(42, 6.5, -128, 36, 12.0, 36, { openSouth: true, customWallMat: mysteryWallMat });
    const mystSouthW = new THREE.Mesh(new THREE.PlaneGeometry(11, 12.0), mysteryWallMat);
    mystSouthW.rotation.y = Math.PI;
    mystSouthW.position.set(29.5, 12.5, -110);
    const mystSouthE = new THREE.Mesh(new THREE.PlaneGeometry(11, 12.0), mysteryWallMat);
    mystSouthE.rotation.y = Math.PI;
    mystSouthE.position.set(54.5, 12.5, -110);
    scene.add(mystSouthW, mystSouthE);
    disposables.push(mystSouthW.geometry, mystSouthE.geometry);
    addChandelier(42, 18.3, -122, 44);
    addChandelier(42, 18.3, -136, 44);

    // Flock of 9 Realistic Sculpted 3D Ravens / Birds that fly out when the Mystery Door opens!
    const birdMat = new THREE.MeshStandardMaterial({ color: "#0b0a0f", roughness: 0.55 });
    const beakMat = new THREE.MeshStandardMaterial({ color: "#d4af37", roughness: 0.4 });
    disposables.push(birdMat, beakMat);
    const birds: Array<{
      group: THREE.Group;
      wingL: THREE.Group;
      wingR: THREE.Group;
      offsetX: number;
      offsetY: number;
      offsetZ: number;
      speed: number;
    }> = [];

    for (let b = 0; b < 9; b++) {
      const bGroup = new THREE.Group();
      const torsoGeo = new THREE.SphereGeometry(0.16, 8, 8);
      const headGeo = new THREE.SphereGeometry(0.1, 8, 8);
      const beakGeo = new THREE.ConeGeometry(0.04, 0.18, 6);
      const tailGeo = new THREE.ConeGeometry(0.14, 0.42, 4);
      const innerWingGeo = new THREE.BoxGeometry(0.55, 0.035, 0.24);
      const tipWingGeo = new THREE.ConeGeometry(0.12, 0.45, 4);
      disposables.push(torsoGeo, headGeo, beakGeo, tailGeo, innerWingGeo, tipWingGeo);

      const torso = new THREE.Mesh(torsoGeo, birdMat);
      torso.scale.set(0.9, 0.8, 1.8);
      const head = new THREE.Mesh(headGeo, birdMat);
      head.position.set(0, 0.1, 0.28);
      const beak = new THREE.Mesh(beakGeo, beakMat);
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, 0.08, 0.42);
      const tail = new THREE.Mesh(tailGeo, birdMat);
      tail.rotation.x = -Math.PI / 2;
      tail.position.set(0, 0.02, -0.35);

      const wingL = new THREE.Group();
      const wLInner = new THREE.Mesh(innerWingGeo, birdMat);
      wLInner.position.set(-0.28, 0, 0);
      const wLTip = new THREE.Mesh(tipWingGeo, birdMat);
      wLTip.rotation.z = Math.PI / 2;
      wLTip.position.set(-0.72, 0, -0.04);
      wingL.add(wLInner, wLTip);

      const wingR = new THREE.Group();
      const wRInner = new THREE.Mesh(innerWingGeo, birdMat);
      wRInner.position.set(0.28, 0, 0);
      const wRTip = new THREE.Mesh(tipWingGeo, birdMat);
      wRTip.rotation.z = -Math.PI / 2;
      wRTip.position.set(0.72, 0, -0.04);
      wingR.add(wRInner, wRTip);

      bGroup.add(torso, head, beak, tail, wingL, wingR);

      const ox = (b - 4) * 0.65;
      const oy = 8.8 + (b % 3) * 0.95;
      const oz = -112 - (b % 3) * 1.4;
      bGroup.position.set(42 + ox, oy, oz);
      bGroup.visible = false;
      scene.add(bGroup);
      birds.push({ group: bGroup, wingL, wingR, offsetX: ox, offsetY: oy, offsetZ: oz, speed: 12 + (b % 4) * 2.2 });
    }

    // =========================================================================
    // 5. UPPER EAST TURN + ACCURATE DOWNWARD STAIRS -> GRAND BANQUET & PARLOUR HALL
    // =========================================================================
    addHallSegment(56.5, 6.5, -104, 15, 11.0, 12, { openWest: true, openEast: true });

    // Downward Staircase Hall (x = 64..82, descending y = 6.5 -> 0.0)
    addHallSegment(73, 0, -104, 18, 17.5, 12, { openWest: true, openEast: true });
    addChandelier(73, 17.3, -104, 40);
    const downStepGeo = new THREE.BoxGeometry(1.05, 0.38, 10.8);
    disposables.push(downStepGeo);
    for (let s = 0; s < 18; s++) {
      const step = new THREE.Mesh(downStepGeo, floorMat);
      step.position.set(64.5 + s * 1.0, 6.32 - s * 0.36, -104);
      scene.add(step);
    }

    // GRAND BANQUET & PARLOUR HALL (x = 82..118, z = -122..-86, 36x36, height = 12.2)
    const banquetWallTex = createBanquetWallTexture();
    const banquetWallMat = new THREE.MeshStandardMaterial({
      map: banquetWallTex,
      roughness: 0.72,
      metalness: 0.12,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    disposables.push(banquetWallTex, banquetWallMat);

    addHallSegment(100, 0, -104, 36, 12.2, 36, { openWest: true, customWallMat: banquetWallMat });
    const banqWestN = new THREE.Mesh(new THREE.PlaneGeometry(12, 12.2), banquetWallMat);
    banqWestN.rotation.y = Math.PI / 2;
    banqWestN.position.set(82, 6.1, -116);
    const banqWestS = new THREE.Mesh(new THREE.PlaneGeometry(12, 12.2), banquetWallMat);
    banqWestS.rotation.y = Math.PI / 2;
    banqWestS.position.set(82, 6.1, -92);
    // Seal upper gap between Downward Staircase ceiling (y = 17.5) and Banquet Hall ceiling (y = 12.2)
    const banqWestTop = new THREE.Mesh(new THREE.PlaneGeometry(12, 5.5), wallMat);
    banqWestTop.rotation.y = -Math.PI / 2;
    banqWestTop.position.set(82, 12.2 + 2.75, -104);
    scene.add(banqWestN, banqWestS, banqWestTop);
    disposables.push(banqWestN.geometry, banqWestS.geometry, banqWestTop.geometry);

    // 3D Carved Mahogany Pilasters & Gilded Wall Sconces around the Big Hall Walls
    const pilasterGeo = new THREE.BoxGeometry(0.65, 12.0, 0.65);
    const sconceArmGeo = new THREE.BoxGeometry(0.18, 0.18, 0.45);
    const sconceBulbGeo = new THREE.SphereGeometry(0.16, 8, 8);
    const sconceBulbMat = new THREE.MeshBasicMaterial({ color: "#fde68a" });
    disposables.push(pilasterGeo, sconceArmGeo, sconceBulbGeo, sconceBulbMat);
    [
      [90, -121.65, 0],
      [110, -121.65, 0],
      [90, -86.35, Math.PI],
      [110, -86.35, Math.PI],
      [117.65, -114, -Math.PI / 2],
      [117.65, -94, -Math.PI / 2],
    ].forEach(([px, pz, prot]) => {
      const pilaster = new THREE.Mesh(pilasterGeo, woodMat);
      pilaster.position.set(px, 6.0, pz);
      scene.add(pilaster);
      const sconceArm = new THREE.Mesh(sconceArmGeo, brassMat);
      sconceArm.position.set(px + Math.sin(prot) * 0.45, 5.2, pz + Math.cos(prot) * 0.45);
      sconceArm.rotation.y = prot;
      const sconceBulb = new THREE.Mesh(sconceBulbGeo, sconceBulbMat);
      sconceBulb.position.set(px + Math.sin(prot) * 0.58, 5.42, pz + Math.cos(prot) * 0.58);
      scene.add(sconceArm, sconceBulb);
    });

    addChandelier(94, 12.1, -104, 44);
    addChandelier(108, 12.1, -104, 44);

    // Banquet Hall Murals & Heritage Posters
    addWallFrame(117.8, 4.8, -104, -Math.PI / 2, ballTex, 9.0, 5.4);
    addWallFrame(100, 4.5, -86.2, Math.PI, libTex, 6.0, 3.6);
    addWallFrame(100, 4.5, -121.8, 0, p1Tex, 3.2, 4.2);

    // 3) Glowing Neon "PSIT" College Name Sign in the Grand Banquet Hall
    const psitSign = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.2), psitMat);
    psitSign.rotation.y = -Math.PI / 2;
    psitSign.position.set(117.7, 9.3, -104);
    const psitNeonLight = new THREE.PointLight("#e879f9", 24, 28, 1.3);
    psitNeonLight.position.set(115.2, 9.3, -104);
    scene.add(psitSign, psitNeonLight);
    disposables.push(psitSign.geometry);

    // Flat Crimson Carpet Mat (no folding!) + Wall-Mounted Secret Vault Switch Lever
    const rugGroup = new THREE.Group();
    const rugGeo = new THREE.BoxGeometry(10, 0.08, 10);
    const rugMat = new THREE.MeshStandardMaterial({ color: "#580c18", roughness: 0.9 });
    const rug = new THREE.Mesh(rugGeo, rugMat);
    rugGroup.add(rug);
    rugGroup.position.set(100, 0.05, -104);
    scene.add(rugGroup);
    disposables.push(rugGeo, rugMat);

    // 3D Wall-Mounted Secret Vault Code Lever Switch on West Banquet Wall (x = 82.12, z = -94.5)
    const vPlateTex = createVaultSwitchPlateTexture();
    const vPlateMat = new THREE.MeshBasicMaterial({ map: vPlateTex });
    const vBackplate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 1.45), trimStoneMat);
    vBackplate.position.set(82.1, 3.2, -94.5);
    vBackplate.userData = { isVaultSwitch: true };
    const vFace = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.08), vPlateMat);
    vFace.rotation.y = Math.PI / 2;
    vFace.position.set(82.2, 3.2, -94.5);
    vFace.userData = { isVaultSwitch: true };
    const vLever = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 8), brassMat);
    vLever.position.set(82.38, 3.1, -94.5);
    vLever.rotation.z = -0.55;
    vLever.userData = { isVaultSwitch: true };
    const vOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      new THREE.MeshBasicMaterial({ color: "#2dd4bf" })
    );
    vOrb.position.set(82.24, 3.85, -94.5);
    vOrb.userData = { isVaultSwitch: true };
    scene.add(vBackplate, vFace, vLever, vOrb);
    clickableDoors.push(vBackplate, vFace, vLever, vOrb);
    disposables.push(vPlateTex, vPlateMat, vBackplate.geometry, vFace.geometry, vLever.geometry, vOrb.geometry, vOrb.material);

    // Secret Stairs placed cleanly along the SIDE (z = -113.5, x = 88.5..95.5) so the center & locker are 100% open!
    const trapdoorGroup = new THREE.Group();
    const trapFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.12, 4.0),
      new THREE.MeshBasicMaterial({ color: "#fbbf24" })
    );
    trapFrame.position.set(99.5, 0.02, -104);
    trapFrame.userData = { isTrapdoor: true };
    trapdoorGroup.add(trapFrame);
    clickableDoors.push(trapFrame);
    disposables.push(trapFrame.geometry, trapFrame.material);

    const trapLabelTex = createSecretHatchTexture();
    const trapLabelMat = new THREE.MeshBasicMaterial({ map: trapLabelTex });
    const trapLabel = new THREE.Mesh(new THREE.PlaneGeometry(3.85, 2.65), trapLabelMat);
    trapLabel.rotation.x = -Math.PI / 2;
    trapLabel.rotation.z = -Math.PI / 2;
    trapLabel.position.set(99.5, 0.095, -104);
    trapLabel.userData = { isTrapdoor: true };
    trapdoorGroup.add(trapLabel);
    clickableDoors.push(trapLabel);
    disposables.push(trapLabelTex, trapLabelMat, trapLabel.geometry);

    for (let s = 0; s < 14; s++) {
      const sStep = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 3.6), floorMat);
      sStep.position.set(88.5 + s * 0.55, -0.35 - s * 0.54, -114.2);
      sStep.userData = { isTrapdoor: true };
      trapdoorGroup.add(sStep);
      clickableDoors.push(sStep);
      disposables.push(sStep.geometry);
    }
    trapdoorGroup.visible = false;
    scene.add(trapdoorGroup);

    // =========================================================================
    // BIG SECRET ROOM UNDER THE MAT (yBase = -8.4 -> ceiling at y = -0.4, ZERO floor z-fighting!)
    // =========================================================================
    const secretWallTex = createSecretWallTexture();
    const secretWallMat = new THREE.MeshStandardMaterial({
      map: secretWallTex,
      roughness: 0.85,
      metalness: 0.15,
      side: THREE.FrontSide,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    disposables.push(secretWallTex, secretWallMat);
    addHallSegment(100, -8.4, -104, 26, 8.0, 26, { customWallMat: secretWallMat });
    addChandelier(100, -0.6, -104, 42);

    // Crates inside Big Secret Room (along North & South walls, never blocking Locker!)
    const crateGeo = new THREE.BoxGeometry(1.8, 1.8, 1.8);
    disposables.push(crateGeo);
    [
      [92, -7.5, -113],
      [94.2, -7.5, -113.4],
      [105, -7.5, -94],
    ].forEach(([cx, cy, cz]) => {
      const crate = new THREE.Mesh(crateGeo, woodMat);
      crate.position.set(cx, cy, cz);
      scene.add(crate);
    });

    // 4 Steel & Brass Lockers along East Wall (only locker index 2 is correct and holds the Golden Key!)
    const CORRECT_LOCKER_INDEX = 2;
    const lockerZPositions = [-108.5, -105.5, -102.5, -99.5];
    const lockerMat = new THREE.MeshStandardMaterial({ color: "#27303d", metalness: 0.75, roughness: 0.35 });
    disposables.push(lockerMat);
    const lockerDoorPivots: THREE.Group[] = [];

    lockerZPositions.forEach((lz, lIdx) => {
      const lockerBack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.6, 2.2), lockerMat);
      lockerBack.position.set(111.8, -6.1, lz);
      lockerBack.userData = { isLocker: true, lockerIndex: lIdx };
      scene.add(lockerBack);
      clickableDoors.push(lockerBack);
      disposables.push(lockerBack.geometry);

      const doorPivot = new THREE.Group();
      doorPivot.position.set(111.0, -6.1, lz - 1.05);
      const lockerDoor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.4, 2.1), lockerMat);
      lockerDoor.position.set(0, 0, 1.05);
      lockerDoor.userData = { isLocker: true, lockerIndex: lIdx };
      const lockerPad = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.75, 0.55), brassMat);
      lockerPad.position.set(-0.1, 0.1, 1.75);
      lockerPad.userData = { isLocker: true, lockerIndex: lIdx };

      const labelTex = createLockerLabelTexture(lIdx + 1);
      const labelMat = new THREE.MeshBasicMaterial({ map: labelTex });
      const labelPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.48), labelMat);
      labelPlate.rotation.y = -Math.PI / 2;
      labelPlate.position.set(-0.09, 1.35, 1.05);
      labelPlate.userData = { isLocker: true, lockerIndex: lIdx };

      doorPivot.add(lockerDoor, lockerPad, labelPlate);
      scene.add(doorPivot);
      lockerDoorPivots.push(doorPivot);
      clickableDoors.push(lockerDoor, lockerPad, labelPlate);
      disposables.push(lockerDoor.geometry, lockerPad.geometry, labelTex, labelMat, labelPlate.geometry);
    });

    // 3D Golden Mystery Key INSIDE the Correct Locker (revealed when lockerUnlocked is true!)
    const keyGroup = new THREE.Group();
    const keyBow = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 16), brassMat);
    keyBow.position.set(0, 0, -0.45);
    keyBow.userData = { isKey: true };
    const keyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 8), brassMat);
    keyShaft.rotation.x = Math.PI / 2;
    keyShaft.position.set(0, 0, 0.15);
    keyShaft.userData = { isKey: true };
    const keyTooth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.24), brassMat);
    keyTooth.position.set(0, -0.15, 0.45);
    keyTooth.userData = { isKey: true };
    keyGroup.add(keyBow, keyShaft, keyTooth);
    keyGroup.position.set(111.3, -6.0, lockerZPositions[CORRECT_LOCKER_INDEX]);
    scene.add(keyGroup);
    clickableDoors.push(keyBow, keyShaft, keyTooth);
    disposables.push(keyBow.geometry, keyShaft.geometry, keyTooth.geometry);

    // Realistic Dining Table with Draped Velvet Tablecloth & 4-Legged Velvet Chairs
    const addDiningSet = (tx: number, tz: number) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.18, 3.2), woodMat);
      top.position.set(tx, 1.32, tz);
      // Draped Crimson Velvet Tablecloth + Overhang Skirts
      const clothTop = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.08, 3.4), velvetClothMat);
      clothTop.position.set(tx, 1.43, tz);
      const skirtN = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.48, 0.06), velvetClothMat);
      skirtN.position.set(tx, 1.18, tz - 1.7);
      const skirtS = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.48, 0.06), velvetClothMat);
      skirtS.position.set(tx, 1.18, tz + 1.7);
      const skirtW = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 3.4), velvetClothMat);
      skirtW.position.set(tx - 4.35, 1.18, tz);
      const skirtE = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 3.4), velvetClothMat);
      skirtE.position.set(tx + 4.35, 1.18, tz);
      scene.add(top, clothTop, skirtN, skirtS, skirtW, skirtE);
      disposables.push(top.geometry, clothTop.geometry, skirtN.geometry, skirtS.geometry, skirtW.geometry, skirtE.geometry);

      [-3.6, 3.6].forEach((lx) => {
        [-1.2, 1.2].forEach((lz) => {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.28, 0.22), woodMat);
          leg.position.set(tx + lx, 0.64, tz + lz);
          scene.add(leg);
          disposables.push(leg.geometry);
        });
      });

      // 6 Realistic 4-Legged Velvet Dining Chairs
      [-2.8, 0, 2.8].forEach((cx) => {
        [-2.25, 2.25].forEach((cz) => {
          const chair = new THREE.Group();
          [[-0.36, -0.36], [0.36, -0.36], [-0.36, 0.36], [0.36, 0.36]].forEach(([clx, clz]) => {
            const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.84, 6), woodMat);
            cLeg.position.set(clx, 0.42, clz);
            chair.add(cLeg);
            disposables.push(cLeg.geometry);
          });
          const seatFrame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.86), woodMat);
          seatFrame.position.y = 0.84;
          const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.08, 0.78), velvetClothMat);
          cushion.position.y = 0.92;
          const backSideZ = cz > 0 ? 0.38 : -0.38;
          const stileL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.25, 0.09), woodMat);
          stileL.position.set(-0.36, 1.48, backSideZ);
          const stileR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.25, 0.09), woodMat);
          stileR.position.set(0.36, 1.48, backSideZ);
          const backPad = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.08), velvetClothMat);
          backPad.position.set(0, 1.62, backSideZ);
          const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.11), woodMat);
          topRail.position.set(0, 2.08, backSideZ);
          chair.add(seatFrame, cushion, stileL, stileR, backPad, topRail);
          disposables.push(seatFrame.geometry, cushion.geometry, stileL.geometry, stileR.geometry, backPad.geometry, topRail.geometry);
          chair.position.set(tx + cx, 0, tz + cz);
          scene.add(chair);
        });
      });

      // 2 Glowing Table Lamps + Gold Plates on the Tablecloth
      [-2.4, 2.4].forEach((lx) => {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.14, 12), brassMat);
        base.position.set(tx + lx, 1.54, tz);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.55, 8), brassMat);
        stem.position.set(tx + lx, 1.84, tz);
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.48, 12), lampShadeMat);
        shade.position.set(tx + lx, 2.24, tz);
        scene.add(base, stem, shade);
        disposables.push(base.geometry, stem.geometry, shade.geometry);
      });
    };

    addDiningSet(99, -97);
    addDiningSet(99, -111);

    // Side Tables with Lamps in Banquet Hall Corners
    addSideTableWithLamp(86, -90, false, 0);
    addSideTableWithLamp(86, -118, false, 0);

    // Side Console Table with Vintage Rotary Telephone & Lamp (x = 113, z = -104)
    const consoleTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.2, 4.4), woodMat);
    consoleTop.position.set(113, 1.4, -104);
    const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.3, 3.8), woodMat);
    consoleBase.position.set(113, 0.65, -104);
    scene.add(consoleTop, consoleBase);
    disposables.push(consoleTop.geometry, consoleBase.geometry);

    // Vintage Rotary Telephone on Console Table
    const phoneBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.65), phoneBodyMat);
    phoneBase.position.set(112.8, 1.64, -103.5);
    const phoneDial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16), brassMat);
    phoneDial.rotation.z = Math.PI / 3;
    phoneDial.position.set(112.52, 1.72, -103.5);
    const handset = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.72, 10), phoneBodyMat);
    handset.rotation.x = Math.PI / 2;
    handset.position.set(112.85, 1.86, -103.5);
    scene.add(phoneBase, phoneDial, handset);
    disposables.push(phoneBase.geometry, phoneDial.geometry, handset.geometry);

    // Console Table Lamp
    const cLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.16, 12), brassMat);
    cLampBase.position.set(113.1, 1.58, -105.2);
    const cLampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.6, 8), brassMat);
    cLampStem.position.set(113.1, 1.9, -105.2);
    const cLampShade = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.5, 12), lampShadeMat);
    cLampShade.position.set(113.1, 2.32, -105.2);
    scene.add(cLampBase, cLampStem, cLampShade);
    disposables.push(cLampBase.geometry, cLampStem.geometry, cLampShade.geometry);

    // =========================================================================
    // VINTAGE HORROR SWITCHBOARD AT FOYER ENTRANCE (-5.80, 2.55, -5)
    // =========================================================================
    const switchGroup = new THREE.Group();
    const switchTex = createSwitchboardTexture();
    const switchBoxGeo = new THREE.BoxGeometry(0.24, 2.2, 1.6);
    const switchFaceGeo = new THREE.PlaneGeometry(1.5, 2.05);
    const switchFaceMat = new THREE.MeshBasicMaterial({ map: switchTex });
    const switchLeverGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.72, 10);
    const switchLedGeo = new THREE.SphereGeometry(0.14, 12, 12);
    const switchLedMat = new THREE.MeshBasicMaterial({ color: "#ef4444" });
    disposables.push(
      switchTex,
      switchBoxGeo,
      switchFaceGeo,
      switchFaceMat,
      switchLeverGeo,
      switchLedGeo,
      switchLedMat
    );

    const switchBox = new THREE.Mesh(switchBoxGeo, ironMat);
    switchBox.userData = { isSwitch: true };
    const switchFace = new THREE.Mesh(switchFaceGeo, switchFaceMat);
    switchFace.rotation.y = Math.PI / 2;
    switchFace.position.set(0.14, 0, 0);
    switchFace.userData = { isSwitch: true };
    const switchLever = new THREE.Mesh(switchLeverGeo, brassMat);
    switchLever.position.set(0.28, -0.05, 0);
    switchLever.rotation.z = -0.68; // Down = OFF
    switchLever.userData = { isSwitch: true };
    const switchLed = new THREE.Mesh(switchLedGeo, switchLedMat);
    switchLed.position.set(0.18, 0.86, 0.58);
    switchLed.userData = { isSwitch: true };

    switchGroup.add(switchBox, switchFace, switchLever, switchLed);
    switchGroup.position.set(-5.8, 2.55, -6);
    scene.add(switchGroup);
    clickableDoors.push(switchBox, switchFace, switchLever, switchLed);

    // =========================================================================
    // CAMERA PATH (Full Castle View at 0% -> Courtyard -> Entrance -> Foyer -> Rooms -> Stairs)
    // =========================================================================
    const cameraCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 6.2, 54),     // Outside Main Gate: GIANT CASTLE TOUCHING BOTH EDGES
      new THREE.Vector3(0, 3.6, 26),     // Walking up garden-lined road
      new THREE.Vector3(0.4, 2.6, -2),   // Smoothly entering Foyer doorway
      new THREE.Vector3(0.8, 2.55, -6),  // Center of Foyer across from Switchboard
      new THREE.Vector3(0.4, 2.5, -14),  // Moving forward into Foyer
      new THREE.Vector3(4, 2.5, -18),    // Turning right into East Wing
      new THREE.Vector3(24, 2.5, -18),   // Passing AI & Robotics Club Doors
      new THREE.Vector3(42, 2.5, -22),   // Turning left into North Wing
      new THREE.Vector3(42, 2.5, -48),   // Passing CyberSec Club Door
      new THREE.Vector3(42, 5.8, -64),   // Climbing the Grand Staircase
      new THREE.Vector3(42, 9.2, -78),   // Upper Floor Landing
      new THREE.Vector3(42, 9.2, -102),  // Upper Gallery Turning East
      new THREE.Vector3(62, 9.2, -104),  // Top of Downward Stairs
      new THREE.Vector3(70, 7.1, -104),  // Descending Downward Stairs (Upper)
      new THREE.Vector3(77, 4.5, -104),  // Descending Downward Stairs (Lower)
      new THREE.Vector3(85, 2.9, -104),  // Entering Grand Banquet & Parlour Hall
    ]);

    const hemi = new THREE.HemisphereLight("#e2e8f0", "#291d18", 1.35);
    scene.add(hemi);
    const ambient = new THREE.AmbientLight("#f5f0eb", 0.92);
    scene.add(ambient);

    const camLight = new THREE.PointLight("#ffe4b5", 52, 55, 1.05);
    scene.add(camLight);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onClick = (e: MouseEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableDoors, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.isTelevision) {
          onClickTelevisionRef.current();
          return;
        }
        if (data.isPortraitShort) {
          onClickPortraitShortRef.current();
          return;
        }
        if (activeRoomRef.current) return;
        if (data.isSwitch) {
          onToggleLightsRef.current();
        } else if (data.isVaultSwitch) {
          onClickVaultSwitchRef.current();
        } else if (data.isTrapdoor) {
          if (matOpenRef.current) {
            onEnterSecretRoomRef.current(true);
          } else {
            onClickVaultSwitchRef.current();
          }
        } else if (data.isLocker) {
          onClickLockerRef.current(data.lockerIndex ?? 0);
        } else if (data.isKey) {
          onPickupKeyRef.current();
        } else if (data.isMysteryDoor) {
          onOpenMysteryDoorRef.current();
        } else if (data.clubId) {
          const clickedClubId = String(data.clubId);
          openingClubRef.current = clickedClubId;
          setTimeout(() => {
            onSelectRoomRef.current(clickedClubId);
          }, 420);
        }
      }
    };
    window.addEventListener("click", onClick);

    const mouse = { x: 0, y: 0 };
    const onMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouseMove);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      cssRenderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    let currentProgress = 0;
    let lastNearDoor: string | null = null;
    let secretDescentT = 0;
    let mysteryAnimT = 0;
    const smoothCamPos = new THREE.Vector3(0, 6.2, 54);
    const smoothLookAt = new THREE.Vector3(0, 11.5, -3);
    const targetLookAt = new THREE.Vector3(0, 11.5, -3);
    const switchPos = new THREE.Vector3(-5.8, 2.55, -6);

    snapOnExitRef.current = () => {
      currentProgress = targetProgressRef.current;
      const c = Math.max(0, Math.min(0.992, currentProgress));
      const p = cameraCurve.getPointAt(c);
      const l = cameraCurve.getPointAt(Math.min(1, c + 0.035));
      smoothCamPos.copy(p);
      smoothLookAt.copy(l);
    };

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();
      currentProgress += (targetProgressRef.current - currentProgress) * 0.045;
      const clamped = Math.max(0, Math.min(0.992, currentProgress));
      const isLit = lightsOnRef.current;

      // Smoothly animate switchboard lever & LED color
      const targetLeverRot = isLit ? 0.65 : -0.68;
      switchLever.rotation.z += (targetLeverRot - switchLever.rotation.z) * 0.12;
      switchLedMat.color.set(isLit ? "#22c55e" : "#ef4444");

      // Animate Vault Switch Lever, Carpet Mat, Locker Door, Key & Mystery Door + Flying Birds
      const vLeverTarget = matOpenRef.current ? 0.65 : -0.55;
      vLever.rotation.z += (vLeverTarget - vLever.rotation.z) * 0.1;
      const targetRugZ = matOpenRef.current ? -94.0 : -104;
      rugGroup.position.z += (targetRugZ - rugGroup.position.z) * 0.08;
      trapdoorGroup.visible = matOpenRef.current;

      const lockerDoorTarget = lockerUnlockedRef.current ? -1.45 : 0;
      const targetPivot = lockerDoorPivots[CORRECT_LOCKER_INDEX];
      if (targetPivot) {
        targetPivot.rotation.y += (lockerDoorTarget - targetPivot.rotation.y) * 0.1;
      }
      keyGroup.visible = lockerUnlockedRef.current && !hasKeyRef.current;
      keyGroup.rotation.y = elapsed * 1.4;

      const mTargetRot = mysteryOpenRef.current ? 1.42 : 0;
      mysteryPivotW.rotation.y += (-mTargetRot - mysteryPivotW.rotation.y) * 0.06;
      mysteryPivotE.rotation.y += (mTargetRot - mysteryPivotE.rotation.y) * 0.06;

      // Smoothly animate every Club Room Door opening & closing!
      const nowMs = performance.now();
      const inFirstRoomScroll = isLit && !activeRoomRef.current && !inSecretRoomRef.current && !inMysteryRoomRef.current && clamped >= 0.31 && clamped <= 0.42;
      const firstRoomU = inFirstRoomScroll ? (clamped - 0.31) / 0.11 : 0;
      const firstRoomDoorRatio = !inFirstRoomScroll
        ? 0
        : firstRoomU < 0.15
        ? firstRoomU / 0.15
        : firstRoomU <= 0.87
        ? 1
        : Math.max(0, 1 - (firstRoomU - 0.87) / 0.13);

      Object.entries(clubDoorPivots).forEach(([cid, pivot]) => {
        if (cid === "ai-guild" && inFirstRoomScroll) {
          pivot.rotation.y += (-1.45 * firstRoomDoorRatio - pivot.rotation.y) * 0.16;
          return;
        }
        const isOpen =
          activeRoomRef.current === cid ||
          openingClubRef.current === cid ||
          (doorHoldUntilRef.current[cid] ?? 0) > nowMs;
        const targetRot = isOpen ? -1.45 : 0;
        pivot.rotation.y += (targetRot - pivot.rotation.y) * 0.12;
      });

      // Flying Birds animation when Mystery Door opens!
      if (mysteryOpenRef.current) {
        mysteryAnimT = Math.min(1, mysteryAnimT + 0.012);
        birds.forEach((b, idx) => {
          b.group.visible = mysteryAnimT < 0.95;
          b.group.position.set(
            42 + b.offsetX + Math.sin(elapsed * 3 + idx) * 1.2,
            b.offsetY + mysteryAnimT * 2.5 + Math.sin(elapsed * 5 + idx) * 0.4,
            b.offsetZ + mysteryAnimT * b.speed * 2.2
          );
          const flap = Math.sin(elapsed * 18 + idx * 1.3) * 0.65;
          b.wingL.rotation.z = flap;
          b.wingR.rotation.z = -flap;
        });
      } else {
        mysteryAnimT = 0;
        birds.forEach((b) => { b.group.visible = false; });
      }

      const roomId = activeRoomRef.current;
      if (inMysteryRoomRef.current) {
        // Smooth glide through Mystery Door into the 36x36 Big Mystery Room!
        const angle = clamped * Math.PI * 2;
        const targetPos = new THREE.Vector3(42 + Math.sin(angle) * 6.0, 9.6, -128 + Math.cos(angle) * 6.0);
        const targetLook = new THREE.Vector3(42 - Math.sin(angle) * 8.0, 9.4 - mouse.y * 0.4, -128 - Math.cos(angle) * 8.0);
        smoothCamPos.lerp(targetPos, 0.06);
        smoothLookAt.lerp(targetLook, 0.06);
        camera.position.copy(smoothCamPos);
        camera.lookAt(smoothLookAt);
        camLight.position.set(42, 12, -128);
        hemi.intensity = 1.35;
        ambient.intensity = 0.92;
        camLight.intensity = 52;
      } else if (inSecretRoomRef.current) {
        // Realistic smooth stair descent along side wall into open center of Big Secret Room!
        secretDescentT = Math.min(1, secretDescentT + 0.018);
        if (secretDescentT < 1) {
          const sx = 89 + secretDescentT * 10;
          const sy = 1.8 - secretDescentT * 6.8;
          const sz = -114.2 + secretDescentT * 10.2;
          camera.position.set(sx, sy, sz);
          camera.lookAt(111.5, -5.6, -104);
        } else {
          const angle = clamped * Math.PI * 2;
          const tPos = new THREE.Vector3(100 + Math.sin(angle) * 4.5, -5.0, -104 + Math.cos(angle) * 4.5);
          const tLook = new THREE.Vector3(100 - Math.sin(angle) * 6.0, -5.5 - mouse.y * 0.3, -104 - Math.cos(angle) * 6.0);
          smoothCamPos.lerp(tPos, 0.08);
          smoothLookAt.lerp(tLook, 0.08);
          camera.position.copy(smoothCamPos);
          camera.lookAt(smoothLookAt);
        }
        camLight.position.set(100, -1.5, -104);
        hemi.intensity = 1.25;
        ambient.intensity = 0.85;
        camLight.intensity = 45;
      } else if (roomId && roomCenters[roomId]) {
        secretDescentT = 0;
        const c = roomCenters[roomId];
        const angle = clamped * Math.PI * 2;
        camera.position.set(c.x + Math.sin(angle) * 2.8, c.y + 0.5, c.z + Math.cos(angle) * 2.8);
        camera.lookAt(
          c.x - Math.sin(angle) * 5.0,
          c.y + 0.1 - mouse.y * 0.3,
          c.z - Math.cos(angle) * 5.0
        );
        camLight.position.set(c.x, c.y + 2, c.z);
        hemi.intensity = 1.35;
        ambient.intensity = 0.92;
        camLight.intensity = 52;
      } else {
        secretDescentT = 0;
        const camPos = cameraCurve.getPointAt(clamped);
        const defaultLook = cameraCurve.getPointAt(Math.min(1, clamped + 0.035));

        if (clamped < 0.06) {
          targetLookAt.set(0, 11.5, -3);
        } else if (clamped >= 0.87) {
          // Surround and explore the Grand Banquet & Parlour Hall 360°!
          const orbitT = (clamped - 0.87) / 0.125;
          const orbitAngle = orbitT * Math.PI * 2;
          camPos.set(
            100 + Math.sin(orbitAngle) * 6.5,
            3.3,
            -104 + Math.cos(orbitAngle) * 6.5
          );
          targetLookAt.set(
            100 - Math.sin(orbitAngle) * 8.0,
            2.4,
            -104 - Math.cos(orbitAngle) * 8.0
          );
        } else {
          targetLookAt.copy(defaultLook);
        }

        // Smooth darkness & smooth sine-eased rotation toward Switchboard once inside Foyer (0.20..0.31)
        const insideHouse = clamped >= 0.20;
        let nearClub: string | null = null;

        if (insideHouse && !isLit) {
          hemi.intensity += (0.12 - hemi.intensity) * 0.08;
          ambient.intensity += (0.10 - ambient.intensity) * 0.08;
          camLight.intensity += (24 - camLight.intensity) * 0.08;
          camLight.position.lerp(new THREE.Vector3(-1.5, 2.7, -6), 0.08);

          if (clamped >= 0.20 && clamped <= 0.31) {
            const blend = Math.sin(
              Math.min(1, Math.max(0, (clamped - 0.20) / 0.11)) * Math.PI
            );
            targetLookAt.lerp(switchPos, Math.min(1, blend * 1.25));
          }
        } else {
          hemi.intensity += (1.35 - hemi.intensity) * 0.08;
          ambient.intensity += (0.92 - ambient.intensity) * 0.08;
          const targetCamIntensity = 52 + Math.sin(elapsed * 8) * 2.5;
          camLight.intensity += (targetCamIntensity - camLight.intensity) * 0.12;

          // Scroll-driven realistic walkthrough of Room 1 (AI & Coding Guild): door opens -> enter -> 360° round on scroll -> exit -> door closes!
          if (inFirstRoomScroll) {
            const u = firstRoomU;
            if (u < 0.15) {
              const p = u / 0.15;
              camPos.set(16, 2.55, -18.5 - p * 2.2);
              targetLookAt.set(16, 2.6, -28);
            } else if (u < 0.30) {
              const p = (u - 0.15) / 0.15;
              camPos.set(16, 2.55 + p * 0.55, -20.7 - p * 11.8);
              targetLookAt.set(16, 2.7, -28 - p * 12.0);
            } else if (u < 0.72) {
              const p = (u - 0.30) / 0.42;
              const theta = p * Math.PI * 2;
              camPos.set(16 + Math.sin(theta) * 4.5, 3.1, -37 + Math.cos(theta) * 4.5);
              targetLookAt.set(16 - Math.sin(theta) * 7.5, 2.8, -37 - Math.cos(theta) * 7.5);
            } else if (u < 0.87) {
              const p = (u - 0.72) / 0.15;
              camPos.set(16, 3.1 - p * 0.55, -32.5 + p * 14.0);
              targetLookAt.set(16 + p * 6.0, 2.6, -24 + p * 6.0);
            } else {
              const p = (u - 0.87) / 0.13;
              camPos.set(16 + p * 4.0, 2.55, -18.5);
              targetLookAt.set(24, 2.55, -18);
            }
          } else if (clamped >= 0.43 && clamped <= 0.49) {
            targetLookAt.set(30, 2.6, -12.15);
            nearClub = "robotics-lab";
          } else if (clamped >= 0.54 && clamped <= 0.61) {
            targetLookAt.set(47.85, 2.6, -38);
            nearClub = "cybersec-club";
          }
        }

        if (nearClub !== lastNearDoor) {
          lastNearDoor = nearClub;
          onNearDoorRef.current(nearClub);
        }

        smoothCamPos.lerp(camPos, inFirstRoomScroll ? 0.15 : 0.09);
        smoothLookAt.lerp(targetLookAt, inFirstRoomScroll ? 0.12 : 0.065);
        camera.position.set(
          smoothCamPos.x + mouse.x * 0.2,
          smoothCamPos.y - mouse.y * 0.12,
          smoothCamPos.z
        );
        camera.lookAt(smoothLookAt);
        if (!insideHouse || isLit) {
          camLight.position.copy(camera.position);
        }

        // Swing open the Castle Front Double Doors smoothly (0.08 -> 0.18)
        const doorOpen = Math.max(0, Math.min(1, (clamped - 0.08) / 0.10));
        mansionDoorPivotL.rotation.y = doorOpen * -1.45;
        mansionDoorPivotR.rotation.y = doorOpen * 1.45;
      }

      // Day / Night Mode Sky, Sun, Moon & Lightning
      const dayMode = isDayModeRef.current;
      const targetBg = dayMode ? new THREE.Color("#87ceeb") : new THREE.Color("#070b14");
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(targetBg, 0.08);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(dayMode ? new THREE.Color("#bae6fd") : new THREE.Color("#070b14"), 0.08);
        scene.fog.density += ((dayMode ? 0.004 : 0.008) - scene.fog.density) * 0.08;
      }
      moon.visible = !dayMode;
      moonHalo.visible = !dayMode;
      starPoints.visible = !dayMode;
      sunMesh.visible = dayMode;
      daySunLight.intensity += ((dayMode ? 2.1 : 0) - daySunLight.intensity) * 0.08;
      if (dayMode && !roomId && !inSecretRoomRef.current && !inMysteryRoomRef.current && !firstRoomTourRef.current) {
        hemi.intensity += (1.95 - hemi.intensity) * 0.08;
        ambient.intensity += (1.15 - ambient.intensity) * 0.08;
      }

      // Sky lightning flash animation outside (Night Mode only)
      const cycle = elapsed % 5.5;
      const isFlashing = !dayMode && cycle > 5.15 && cycle < 5.38;
      boltMat.opacity = isFlashing ? 0.95 : 0;
      lightningLight.intensity = isFlashing ? 4.5 : 0;

      flames.forEach((f, idx) => {
        f.scale.setScalar(0.88 + Math.sin(elapsed * 10 + idx) * 0.16);
      });

      let anyCssVisible = false;
      cssVideoEntries.forEach((entry) => {
        const show = entry.isVisible(clamped);
        if (show) anyCssVisible = true;
        if (show !== entry.wasVisible) {
          entry.wasVisible = show;
          entry.obj.visible = show;
          if (show) {
            entry.iframe.src = entry.src;
            entry.el.style.display = "block";
            entry.el.style.opacity = "1";
          } else {
            entry.el.style.opacity = "0";
            entry.el.style.display = "none";
            entry.iframe.src = "";
          }
        }
      });

      renderer.render(scene, camera);
      if (anyCssVisible) {
        cssRenderer.render(cssScene, camera);
      }
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("click", onClick);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      if (cssRenderer.domElement.parentNode === container) {
        container.removeChild(cssRenderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
