"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, DoorOpen, KeyRound, Lightbulb, Moon, Sun, X } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Preloader } from "@/components/Preloader";
import { HeroGothicCanvas } from "@/components/HeroGothicCanvas";
import { NevermoreScene } from "@/components/NevermoreScene";
import { PatternLockModal } from "@/components/PatternLockModal";
import { VaultCodeModal } from "@/components/VaultCodeModal";
import { CHAPTERS, CLUB_ROOMS } from "@/data/fest";

const TYPEWRITER_LINE =
  "Where misfits, nocturnal coders, and fearless builders ignite the extraordinary.";

export default function HomePage() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [lightsOn, setLightsOn] = useState(false);
  const [nearDoor, setNearDoor] = useState<string | null>(null);
  const [matOpen, setMatOpen] = useState(false);
  const [showVaultCodeModal, setShowVaultCodeModal] = useState(false);
  const [inSecretRoom, setInSecretRoom] = useState(false);
  const [lockerUnlocked, setLockerUnlocked] = useState(false);
  const [selectedLockerIndex, setSelectedLockerIndex] = useState<number | null>(null);
  const [showPatternModal, setShowPatternModal] = useState(false);
  const [hasKey, setHasKey] = useState(false);
  const [mysteryOpen, setMysteryOpen] = useState(false);
  const [inMysteryRoom, setInMysteryRoom] = useState(false);
  const [mysteryMsg, setMysteryMsg] = useState<string | null>(null);
  const [firstRoomTour, setFirstRoomTour] = useState(false);
  const [isDayMode, setIsDayMode] = useState(false);
  const autoEnteredFirstRoomRef = useRef(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= TYPEWRITER_LINE.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 28);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const track = trackRef.current;
      if (!track) return;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setScrollProgress(progress);
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const activeChapter =
    CHAPTERS.find(
      (c) => scrollProgress >= c.range[0] && scrollProgress <= c.range[1]
    ) ?? CHAPTERS[0];

  const currentClub = CLUB_ROOMS.find((c) => c.id === activeRoom) ?? null;
  const nearClub = CLUB_ROOMS.find((c) => c.id === nearDoor) ?? null;

  const CLUB_EXIT_PROGRESS: Record<string, number> = {
    "ai-guild": 0.355,
    "robotics-lab": 0.445,
    "cybersec-club": 0.575,
  };

  const restoreScrollProgress = (progress: number) => {
    const track = trackRef.current;
    if (track) {
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      window.scrollTo({ top: progress * maxScroll, behavior: "instant" as ScrollBehavior });
    }
    setScrollProgress(progress);
  };

  const handleExitClubRoom = () => {
    const exitProg = activeRoom ? (CLUB_EXIT_PROGRESS[activeRoom] ?? 0.355) : 0.355;
    restoreScrollProgress(exitProg);
    setActiveRoom(null);
  };

  const handleOpenMysteryDoor = () => {
    if (hasKey) {
      setMysteryOpen(true);
      setMysteryMsg("Mystery Door unlocked! Watch the ravens fly out...");
      setTimeout(() => {
        setInMysteryRoom(true);
      }, 1350);
    } else {
      setMysteryMsg("Mystery Door is locked! Find the Golden Key hidden in the mansion.");
    }
  };

  const heroOpacity = activeRoom || firstRoomTour || inSecretRoom || inMysteryRoom ? 0 : Math.max(0, 1 - scrollProgress * 8);
  const needsSwitch = !activeRoom && !firstRoomTour && !inSecretRoom && !inMysteryRoom && !lightsOn && scrollProgress >= 0.20 && scrollProgress < 0.92;
  const switchMissed = needsSwitch && scrollProgress >= 0.30;
  const inCorridor = !activeRoom && !firstRoomTour && !inSecretRoom && !inMysteryRoom && lightsOn && scrollProgress > 0.14 && scrollProgress < 0.94;
  const inBanquetHall = !activeRoom && !firstRoomTour && !inSecretRoom && !inMysteryRoom && lightsOn && scrollProgress >= 0.85 && scrollProgress < 0.99;

  useEffect(() => {
    if (
      lightsOn &&
      !activeRoom &&
      !firstRoomTour &&
      !inSecretRoom &&
      !inMysteryRoom &&
      !autoEnteredFirstRoomRef.current &&
      scrollProgress >= 0.33 &&
      scrollProgress <= 0.39
    ) {
      autoEnteredFirstRoomRef.current = true;
      setFirstRoomTour(true);
    }
  }, [lightsOn, activeRoom, firstRoomTour, inSecretRoom, inMysteryRoom, scrollProgress]);

  return (
    <div className="relative bg-[#050508] text-[#f4efe6]">
      <Preloader />
      <Navbar />

      {/* 3D Mansion & Interactive Club Rooms */}
      <NevermoreScene
        scrollProgress={scrollProgress}
        activeRoom={activeRoom}
        onSelectRoom={setActiveRoom}
        lightsOn={lightsOn}
        onToggleLights={() => setLightsOn((prev) => !prev)}
        onNearDoor={setNearDoor}
        matOpen={matOpen}
        onClickVaultSwitch={() => {
          if (!matOpen) setShowVaultCodeModal(true);
        }}
        inSecretRoom={inSecretRoom}
        onEnterSecretRoom={setInSecretRoom}
        lockerUnlocked={lockerUnlocked}
        onClickLocker={(idx) => {
          if (!lockerUnlocked) {
            setSelectedLockerIndex(idx);
            setShowPatternModal(true);
          }
        }}
        hasKey={hasKey}
        onPickupKey={() => {
          setHasKey(true);
          setMysteryMsg("Golden Key collected! Head back to the Upper Gallery Mystery Door.");
        }}
        mysteryOpen={mysteryOpen}
        inMysteryRoom={inMysteryRoom}
        onOpenMysteryDoor={handleOpenMysteryDoor}
        onClickTelevision={() => {}}
        onClickPortraitShort={() => {}}
        firstRoomTour={firstRoomTour}
        onFinishFirstRoomTour={() => {
          setFirstRoomTour(false);
          restoreScrollProgress(0.40);
        }}
        isDayMode={isDayMode}
      />

      {/* Day / Night Mode Toggle Button */}
      <button
        type="button"
        onClick={() => setIsDayMode((prev) => !prev)}
        className="fixed top-20 right-6 z-40 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0b0912]/85 backdrop-blur-md border border-white/20 hover:border-amber-400/70 text-xs font-[family-name:var(--font-jetbrains-mono)] uppercase tracking-[0.16em] text-[#f4efe6] shadow-xl transition"
      >
        {isDayMode ? (
          <>
            <Moon className="w-4 h-4 text-purple-300" />
            <span>Night Mode</span>
          </>
        ) : (
          <>
            <Sun className="w-4 h-4 text-amber-300" />
            <span>Day Mode</span>
          </>
        )}
      </button>

      {showPatternModal && (
        <PatternLockModal
          lockerIndex={selectedLockerIndex}
          isCorrectLocker={selectedLockerIndex === 2}
          onSuccess={() => {
            setLockerUnlocked(true);
            setShowPatternModal(false);
          }}
          onClose={() => setShowPatternModal(false)}
        />
      )}

      {showVaultCodeModal && (
        <VaultCodeModal
          onSuccess={() => {
            setMatOpen(true);
            setShowVaultCodeModal(false);
            setMysteryMsg("Secret Vault opened! Descend the stairs under the carpet.");
          }}
          onClose={() => setShowVaultCodeModal(false)}
        />
      )}
      <HeroGothicCanvas scrollProgress={scrollProgress} />

      {/* Hero Split Overlay (Main Gate) */}
      <div
        className="fixed inset-0 z-20 pointer-events-none flex items-center"
        style={{ opacity: heroOpacity }}
      >
        <div className="max-w-[1440px] w-full mx-auto px-6 sm:px-12 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          <div className="lg:col-span-7 pointer-events-auto">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1 rounded-full bg-[#9333ea]/15 border border-[#a855f7]/35 mb-5">
              <span className="w-2 h-2 rounded-full bg-[#e11d48] animate-pulse" />
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.22em] text-[#e9d5ff] uppercase">
                NEVERMORE EDITION • 3 NIGHTS OF TECH &amp; MYSTERY
              </span>
            </div>

            <h1 className="font-[family-name:var(--font-cinzel)] text-5xl sm:text-7xl xl:text-8xl font-black tracking-[0.16em] text-[#f4efe6] drop-shadow-[0_0_32px_rgba(0,0,0,0.9)]">
              IGNITIA
            </h1>

            <p className="mt-5 max-w-xl font-[family-name:var(--font-jetbrains-mono)] text-sm sm:text-base text-white/85 leading-relaxed min-h-[3.2rem]">
              {TYPEWRITER_LINE.slice(0, typedCount)}
              <span className="typewriter-caret inline-block w-2 h-4 ml-1 align-middle bg-[#a855f7]" />
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="gothic-glow inline-flex items-center gap-4 px-7 py-3.5 rounded-full bg-[#0b0912]/90 border border-[#a855f7]/60 text-[#f4efe6] font-[family-name:var(--font-jetbrains-mono)] text-xs tracking-[0.22em] uppercase hover:bg-[#9333ea]/20 transition-all"
              >
                <span>REGISTER NOW</span>
                <span className="w-7 h-7 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white flex items-center justify-center">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>

              <Link
                href="/events"
                className="px-6 py-3.5 rounded-full border border-white/15 bg-white/5 backdrop-blur-sm font-[family-name:var(--font-jetbrains-mono)] text-xs tracking-[0.2em] uppercase text-white/85 hover:text-white hover:border-[#a855f7]/50 transition-all"
              >
                EXPLORE PORTALS
              </Link>
            </div>
          </div>

          {/* Right Chapter Preview Card */}
          <div className="hidden lg:flex lg:col-span-5 justify-end">
            <div className="animate-float-slow max-w-xs overflow-hidden rounded-2xl bg-[#0b0912]/85 backdrop-blur-md border border-[#a855f7]/35 shadow-[0_0_45px_rgba(0,0,0,0.85)]">
              <div className="relative h-40 w-full overflow-hidden">
                <img
                  src={CHAPTERS[0].image}
                  alt={CHAPTERS[0].subtitle}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0912] via-[#0b0912]/30 to-transparent" />
              </div>
              <div className="p-6 pt-3">
                <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.25em] text-[#d4af37]">
                  {CHAPTERS[0].number}
                </div>
                <h2 className="font-[family-name:var(--font-cinzel)] text-2xl font-bold tracking-[0.08em] text-[#f4efe6] mt-1.5">
                  {CHAPTERS[0].subtitle}
                </h2>
                <p className="text-sm text-white/70 mt-2.5 leading-relaxed">
                  {CHAPTERS[0].description}
                </p>
                <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.25em] text-white/60">
                  <span>SCROLL TO ENTER</span>
                  <ChevronDown className="w-4 h-4 text-[#d4af37] animate-bounce" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Darkness Switchboard Prompt (bottom in Foyer, centered if missed) */}
      {needsSwitch && (
        <div
          className={
            switchMissed
              ? "fixed inset-0 z-30 flex items-center justify-center p-4 pointer-events-none"
              : "fixed bottom-24 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-md"
          }
        >
          <div className="pointer-events-auto w-full max-w-md p-5 rounded-2xl bg-[#0b0912]/95 backdrop-blur-lg border border-red-500/50 shadow-[0_0_40px_rgba(239,68,68,0.32)] text-center">
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.26em] text-red-400 uppercase">
              {switchMissed ? "SWITCHBOARD MISSED • LIGHTS OFF" : "POWER OUTAGE IN THE FOYER"}
            </div>
            <p className="text-sm text-white/85 mt-1.5">
              It&apos;s pitch dark inside. Click the <span className="text-amber-300 font-semibold">Switchboard</span> on the left wall to turn on the mansion lights.
            </p>
            <button
              type="button"
              onClick={() => setLightsOn(true)}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-[#050508] font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.18em] hover:brightness-110 transition"
            >
              <Lightbulb className="w-4 h-4" />
              <span>Flip Switchboard On</span>
            </button>
          </div>
        </div>
      )}

      {/* Door Click Instruction Toast for Rooms After the 1st Room */}
      {inCorridor && nearClub && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-md">
          <div className="w-full p-4 rounded-2xl bg-[#0b0912]/92 backdrop-blur-lg border border-white/20 text-left flex items-center justify-between gap-4 shadow-2xl">
            <div>
              <div
                className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.22em] uppercase"
                style={{ color: nearClub.accent }}
              >
                DOOR AHEAD • CLICK THE 3D DOOR TO ENTER
              </div>
              <div className="font-[family-name:var(--font-cinzel)] text-lg font-bold text-[#f4efe6] mt-0.5">
                {nearClub.name}
              </div>
              <div className="text-xs text-white/60">
                Click the 3D door on the wall to enter this room, or keep scrolling to continue.
              </div>
            </div>
            <DoorOpen className="w-6 h-6 shrink-0" style={{ color: nearClub.accent }} />
          </div>
        </div>
      )}

      {/* Mid-Scroll Chapter Story Card + Clickable Club Doors Bar */}
      {inCorridor && (
        <>
          <div className="fixed right-6 sm:right-12 top-24 z-20 pointer-events-none max-w-xs sm:max-w-sm">
            <div
              className="overflow-hidden rounded-2xl bg-[#0b0912]/88 backdrop-blur-lg border transition-colors duration-500 shadow-2xl"
              style={{ borderColor: `${activeChapter.accent}66` }}
            >
              <div className="relative h-32 w-full overflow-hidden">
                <img
                  src={activeChapter.image}
                  alt={activeChapter.subtitle}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0912] via-[#0b0912]/30 to-transparent" />
              </div>
              <div className="p-5 pt-2">
                <div
                  className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.24em] uppercase"
                  style={{ color: activeChapter.accent }}
                >
                  {activeChapter.number} — {activeChapter.name}
                </div>
                <h2 className="font-[family-name:var(--font-cinzel)] text-xl sm:text-2xl font-bold text-[#f4efe6] mt-1">
                  {activeChapter.subtitle}
                </h2>
                <p className="text-xs sm:text-sm text-white/70 mt-2 leading-relaxed">
                  {activeChapter.description}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Club Room Selector (or click 3D doors directly) */}
          <div className="fixed bottom-6 right-6 sm:right-12 z-30 flex flex-col items-end gap-2">
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.22em] text-white/60 uppercase">
              CLICK A 3D DOOR OR ENTER CLUB ROOM
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              {CLUB_ROOMS.map((club) => (
                <button
                  key={club.id}
                  type="button"
                  onClick={() => setActiveRoom(club.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0b0912]/90 backdrop-blur-md border border-white/15 hover:border-[#d4af37] text-xs font-[family-name:var(--font-jetbrains-mono)] text-[#f4efe6] transition-all shadow-lg"
                >
                  <DoorOpen className="w-3.5 h-3.5" style={{ color: club.accent }} />
                  <span>{club.name}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Banquet Hall Secret Vault Lever / Stairs Controls */}
      {inBanquetHall && !hasKey && (
        <div className="fixed bottom-20 left-6 sm:left-12 z-30 flex flex-wrap gap-2">
          {!matOpen ? (
            <button
              type="button"
              onClick={() => setShowVaultCodeModal(true)}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 text-[#050508] font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 transition shadow-2xl"
            >
              Enter Secret Lever Code
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setInSecretRoom(true)}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-[#050508] font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 transition shadow-2xl"
            >
              Descend Secret Stairs
            </button>
          )}
        </div>
      )}

      {/* Subtle status toast when Mystery Door is clicked or Key is collected */}
      {mysteryMsg && !inSecretRoom && !inMysteryRoom && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-30 px-5 py-2.5 rounded-full bg-[#0b0912]/92 border border-amber-400/50 text-amber-200 font-[family-name:var(--font-jetbrains-mono)] text-xs shadow-xl flex items-center gap-3">
          <span>{mysteryMsg}</span>
          <button type="button" onClick={() => setMysteryMsg(null)} className="text-white/60 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Inside Secret Room Under the Mat HUD */}
      {inSecretRoom && (
        <div className="fixed bottom-6 left-6 right-6 sm:left-12 sm:right-12 z-30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#0b0912]/92 backdrop-blur-lg border border-amber-500/45 shadow-2xl">
          <div>
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.24em] text-amber-400 uppercase">
              SECRET VAULT UNDER THE MAT • SCROLL TO EXPLORE
            </div>
            <h2 className="font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#f4efe6] mt-1">
              {hasKey
                ? "Golden Key Collected!"
                : lockerUnlocked
                ? "Locker #03 Unlocked — Pick Up the Key!"
                : "4 Locked Steel Lockers"}
            </h2>
            <p className="text-xs text-white/65 mt-0.5">
              {hasKey
                ? "Return upstairs to the Upper Gallery and click the Mystery Door."
                : lockerUnlocked
                ? "Click the glowing Golden Key inside Locker #03 to pick it up."
                : "Click any of the 4 lockers on the wall and enter the 3×3 pattern to find which one holds the key."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {lockerUnlocked && !hasKey && (
              <button
                type="button"
                onClick={() => {
                  setHasKey(true);
                  setMysteryMsg("Golden Key collected! Head back to the Upper Gallery Mystery Door.");
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-[#050508] font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 transition"
              >
                <KeyRound className="w-4 h-4" />
                <span>Pick Up Golden Key</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                restoreScrollProgress(0.90);
                setInSecretRoom(false);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-white font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.16em] hover:bg-white/20 transition"
            >
              <X className="w-4 h-4" />
              <span>Return to Hall</span>
            </button>
          </div>
        </div>
      )}

      {/* Inside Big Mystery Room HUD */}
      {inMysteryRoom && (
        <div className="fixed bottom-6 left-6 right-6 sm:left-12 sm:right-12 z-30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#0b0912]/92 backdrop-blur-lg border border-purple-500/45 shadow-2xl">
          <div>
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.24em] text-purple-400 uppercase">
              MYSTERY ROOM UNLOCKED • SCROLL TO EXPLORE 360°
            </div>
            <h2 className="font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#f4efe6] mt-1">
              The Grand Mystery Chamber
            </h2>
            <p className="text-xs text-white/65 mt-0.5">
              A spacious 36×36 hall ready for your custom Ignitia exhibits.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              restoreScrollProgress(0.73);
              setInMysteryRoom(false);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.16em] hover:brightness-110 transition"
          >
            <X className="w-4 h-4" />
            <span>Exit Mystery Room</span>
          </button>
        </div>
      )}

      {/* Animated 1st Room Guided Tour HUD */}
      {firstRoomTour && (
        <div className="fixed bottom-6 left-6 right-6 sm:left-12 sm:right-12 z-30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#0b0912]/90 backdrop-blur-lg border border-purple-500/45 shadow-2xl">
          <div>
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.24em] text-purple-300 uppercase">
              AI &amp; CODING GUILD • ANIMATED ROOM TOUR
            </div>
            <h2 className="font-[family-name:var(--font-cinzel)] text-xl sm:text-2xl font-bold text-[#f4efe6] mt-1">
              Exploring First Room
            </h2>
            <p className="text-xs text-white/65 mt-0.5">
              Door opens → taking a round of the room → exiting &amp; closing door. Click any later 3D door to enter!
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setFirstRoomTour(false);
              restoreScrollProgress(0.40);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-white font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.16em] hover:bg-white/20 transition"
          >
            <X className="w-4 h-4" />
            <span>Skip Tour</span>
          </button>
        </div>
      )}

      {/* Inside 360° Club Room HUD */}
      {currentClub && (
        <div className="fixed bottom-6 left-6 right-6 sm:left-12 sm:right-12 z-30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#0b0912]/90 backdrop-blur-lg border border-white/15 shadow-2xl">
          <div>
            <div
              className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] tracking-[0.24em] uppercase"
              style={{ color: currentClub.accent }}
            >
              360° CLUB ROOM • SCROLL TO SURROUND &amp; VIEW EVENTS
            </div>
            <h2 className="font-[family-name:var(--font-cinzel)] text-2xl font-bold text-[#f4efe6] mt-1">
              {currentClub.name}
            </h2>
            <p className="text-xs text-white/65 mt-0.5">{currentClub.tagline}</p>
          </div>

          <button
            type="button"
            onClick={handleExitClubRoom}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#9333ea] to-[#e11d48] text-white font-[family-name:var(--font-jetbrains-mono)] text-xs font-bold uppercase tracking-[0.18em] hover:brightness-110 transition"
          >
            <X className="w-4 h-4" />
            <span>Exit to Hallway</span>
          </button>
        </div>
      )}

      {/* Bottom-Left Persistent Chapter Ticker */}
      {!activeRoom && (
        <div className="fixed bottom-6 left-6 sm:left-12 z-30 pointer-events-none flex items-center gap-4">
          <div
            className="w-2.5 h-2.5 rounded-full transition-colors duration-300"
            style={{
              backgroundColor: activeChapter.accent,
              boxShadow: `0 0 14px ${activeChapter.accent}`,
            }}
          />
          <div>
            <div className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] tracking-[0.26em] text-[#f4efe6]/90 uppercase">
              {activeChapter.name}
            </div>
            <div className="mt-1.5 w-36 h-1 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full transition-all duration-150"
                style={{
                  width: `${Math.round(scrollProgress * 100)}%`,
                  backgroundColor: activeChapter.accent,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Giant Scroll Track Driving the 3D Ride & Mansion Walkthrough (Pure 3D exploration, FAQ moved to /contact) */}
      <div ref={trackRef} className="relative h-[560vh] w-full pointer-events-none" />
    </div>
  );
}
