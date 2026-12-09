import React, { useEffect, useRef, useState, useCallback } from 'react';
import { mcAudio } from '../../services/MinecraftSoundService';
import { MinecraftBlock3D, type BlockType } from './MinecraftBlock3D';

export interface StationData {
  id: number;
  time: string;
  name: string;
  subtext: string;
  badge?: string;
  blockType: BlockType;
  frameStart: number;
  frameEnd: number;
}

export const TIMELINE_STATIONS: StationData[] = [
  {
    id: 1,
    time: '9:30 AM (5 OCT)',
    name: 'TEAM LOGIN',
    subtext: 'Check-in, credentials verification, workstation setup & team sync.',
    badge: 'STATION 01',
    blockType: 'grass',
    frameStart: 11,
    frameEnd: 24,
  },
  {
    id: 2,
    time: '10:00 AM (5 OCT)',
    name: 'PROBLEM STATEMENT RELEASE',
    subtext: 'Official reveal of hackathon challenge tracks & domain requirements.',
    badge: 'CRITICAL DISPATCH',
    blockType: 'redstone_ore',
    frameStart: 25,
    frameEnd: 38,
  },
  {
    id: 3,
    time: '1:30 PM (5 OCT)',
    name: 'ROUND 1 — FIGMA REVIEW',
    subtext: 'Mentors evaluate wireframes, UX flow, design systems & component architecture.',
    badge: 'MILESTONE CHECK',
    blockType: 'crafting_table',
    frameStart: 39,
    frameEnd: 52,
  },
  {
    id: 4,
    time: '5:00 PM (5 OCT)',
    name: 'ROUND 2 — FIGMA REVIEW',
    subtext: 'High-fidelity prototype sign-off. Design approval required before writing code.',
    badge: 'GATE CHECK',
    blockType: 'obsidian',
    frameStart: 53,
    frameEnd: 66,
  },
  {
    id: 5,
    time: 'AFTER ROUND 2',
    name: 'HTML/CSS DEVELOPMENT',
    subtext: 'Frontend coding commences! Translate Figma mockups into clean, responsive HTML/CSS.',
    badge: 'SPRINT PHASE',
    blockType: 'diamond_ore',
    frameStart: 67,
    frameEnd: 80,
  },
  {
    id: 6,
    time: '9:30 AM (6 OCT)',
    name: 'ROUND 3 — FINAL EVALUATION',
    subtext: 'Mentors test responsive design, interactions, code cleanliness & fidelity to Figma.',
    badge: 'EVALUATION',
    blockType: 'gold_block',
    frameStart: 81,
    frameEnd: 94,
  },
  {
    id: 7,
    time: '12:00 PM (6 OCT)',
    name: 'FINAL SUBMISSION',
    subtext: 'Code freeze & Git repository push. All deployment links locked.',
    badge: 'HARD DEADLINE',
    blockType: 'tnt',
    frameStart: 95,
    frameEnd: 111,
  },
  {
    id: 8,
    time: 'AFTER 2:00 PM (6 OCT)',
    name: 'FINAL TEAM PRESENTATION',
    subtext: 'Live stage presentations to jury, product showcase & awards announcement.',
    badge: 'THE END // VICTORY',
    blockType: 'gold_block',
    frameStart: 112,
    frameEnd: 120,
  },
];

const START_FRAME = 11;
const END_FRAME = 120;
const TOTAL_FRAMES = END_FRAME - START_FRAME + 1; // 110 frames

const getRailwayFrameUrl = (frameNum: number): string => {
  const safeNum = Math.min(END_FRAME, Math.max(START_FRAME, frameNum));
  const padded = String(safeNum).padStart(3, '0');
  return `/RailWay/ezgif-frame-${padded}.png`;
};

export const RailwayTimelineCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const [loadedCount, setLoadedCount] = useState<number>(0);
  const [isPreloaded, setIsPreloaded] = useState<boolean>(false);
  const [activeStationIndex, setActiveStationIndex] = useState<number>(0);
  const currentFrameRef = useRef<number>(START_FRAME);
  const rafIdRef = useRef<number | null>(null);

  // Preload railway frames 11 to 120
  useEffect(() => {
    let isCancelled = false;
    const images: HTMLImageElement[] = [];
    let count = 0;

    const onLoaded = () => {
      if (isCancelled) return;
      count += 1;
      setLoadedCount(count);
      if (count >= TOTAL_FRAMES) {
        setIsPreloaded(true);
      }
    };

    for (let frame = START_FRAME; frame <= END_FRAME; frame++) {
      const img = new Image();
      img.src = getRailwayFrameUrl(frame);
      img.onload = onLoaded;
      img.onerror = onLoaded;
      images.push(img);
    }

    imagesRef.current = images;

    // Safety timeout
    const timeoutId = setTimeout(() => {
      if (!isCancelled && count < TOTAL_FRAMES) {
        setIsPreloaded(true);
      }
    }, 9000);

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, []);

  // Aspect-ratio preserving canvas draw
  const renderRailwayFrame = useCallback((frameNumber: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const arrayIndex = Math.min(TOTAL_FRAMES - 1, Math.max(0, frameNumber - START_FRAME));
    const img = imagesRef.current[arrayIndex];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const displayWidth = canvas.clientWidth;
    const displayHeight = canvas.clientHeight;

    if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
      canvas.width = displayWidth * dpr;
      canvas.height = displayHeight * dpr;
    }

    const cWidth = canvas.width;
    const cHeight = canvas.height;
    const canvasRatio = cWidth / cHeight;
    const imgRatio = img.naturalWidth / img.naturalHeight;

    let sWidth = img.naturalWidth;
    let sHeight = img.naturalHeight;
    let sx = 0;
    let sy = 0;

    if (canvasRatio > imgRatio) {
      sHeight = img.naturalWidth / canvasRatio;
      sy = (img.naturalHeight - sHeight) / 2;
    } else {
      sWidth = img.naturalHeight * canvasRatio;
      sx = (img.naturalWidth - sWidth) / 2;
    }

    ctx.clearRect(0, 0, cWidth, cHeight);
    ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, cWidth, cHeight);
  }, []);

  // Initial draw
  useEffect(() => {
    if (isPreloaded) {
      renderRailwayFrame(START_FRAME);
    }
  }, [isPreloaded, renderRailwayFrame]);

  // Scroll listener computing progress along the railway track
  useEffect(() => {
    if (!isPreloaded) return;

    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const top = rect.top;
      const height = rect.height;
      const viewportHeight = window.innerHeight;

      // Progress along sticky track (0 to 1)
      const progress = Math.min(1, Math.max(0, (0 - top) / (height - viewportHeight)));
      const frameNum = Math.min(
        END_FRAME,
        Math.max(START_FRAME, Math.floor(progress * (TOTAL_FRAMES - 1)) + START_FRAME)
      );

      // Determine active station based on current frame
      const stationIdx = TIMELINE_STATIONS.findIndex(
        (s) => frameNum >= s.frameStart && frameNum <= s.frameEnd
      );
      if (stationIdx !== -1 && stationIdx !== activeStationIndex) {
        setActiveStationIndex(stationIdx);
      }

      if (frameNum !== currentFrameRef.current) {
        currentFrameRef.current = frameNum;
        if (rafIdRef.current === null) {
          rafIdRef.current = requestAnimationFrame(() => {
            renderRailwayFrame(currentFrameRef.current);
            rafIdRef.current = null;
          });
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [isPreloaded, activeStationIndex, renderRailwayFrame]);

  // Jump to station click handler
  const handleJumpToStation = (idx: number) => {
    if (!containerRef.current) return;
    mcAudio.playPop();
    const station = TIMELINE_STATIONS[idx];
    const progress = (station.frameStart - START_FRAME) / (TOTAL_FRAMES - 1);
    const rect = containerRef.current.getBoundingClientRect();
    const scrollStart = window.scrollY + rect.top;
    const targetScroll = scrollStart + progress * (rect.height - window.innerHeight);

    window.scrollTo({ top: targetScroll, behavior: 'smooth' });
  };

  const activeStation = TIMELINE_STATIONS[activeStationIndex] || TIMELINE_STATIONS[0];

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        height: '500vh', // Extended track length for a slower, smoother scroll so stations can be clearly viewed
        width: '100%',
        backgroundColor: '#0a0806',
      }}
      aria-label="Minecraft Railway Interactive Timeline"
    >
      {/* Sticky Fullscreen Railway Viewport */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          left: 0,
          width: '100%',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          alignItems: 'center',
          overflow: 'hidden',
          padding: 'clamp(24px, 4vh, 48px) clamp(16px, 3vw, 40px)',
          boxSizing: 'border-box',
        }}
      >
        {/* Canvas Railway Journey Background */}
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            display: 'block',
            zIndex: 1,
            filter: 'brightness(0.92) contrast(1.04)',
          }}
        />

        {/* Preload Status Indicator */}
        {!isPreloaded && (
          <div
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              zIndex: 25,
              background: 'rgba(0, 0, 0, 0.85)',
              border: '2px solid #553311',
              padding: '6px 12px',
              fontFamily: 'var(--mc-font)',
              fontSize: '9px',
              color: '#FFAA00',
              textShadow: '1px 1px 0 #000',
            }}
          >
            BUFFERING TRACK: {loadedCount}/{TOTAL_FRAMES}
          </div>
        )}

        {/* Ambient Dark Gradient Overlays - High clarity at top for billboard visibility; completely disabled at Station 8 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              activeStation.id === 8
                ? 'none'
                : `
                    linear-gradient(to bottom, rgba(0, 0, 0, 0.35) 0%, transparent 22%, transparent 60%, rgba(0, 0, 0, 0.85) 100%),
                    radial-gradient(circle at 50% 50%, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.6) 100%)
                  `,
            zIndex: 2,
            pointerEvents: 'none',
            transition: 'background 0.3s ease',
          }}
        />

        {/* Center-Bottom: Active Station Minecraft Signboard (Stations 1 to 7; hidden at Station 8 so the final presentation arrival scene is 100% visible) */}
        {activeStation.id < 8 && (
          <div
            style={{
              position: 'absolute',
              bottom: 'clamp(14px, 2.5vh, 28px)',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 10,
              width: 'calc(100% - 32px)',
              maxWidth: '740px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              pointerEvents: 'auto',
            }}
          >
            {/* Minecraft Hanging Oak Signboard */}
            <div
            className="mc-signboard"
            style={{
              width: '100%',
              backgroundColor: '#86572e',
              border: '4px solid #000000',
              boxShadow: `
                inset 4px 4px 0px #b27e4e,
                inset -4px -4px 0px #4d3118,
                0px 10px 30px rgba(0, 0, 0, 0.95)
              `,
              padding: 'clamp(12px, 2vh, 20px) clamp(16px, 3vw, 28px)',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              position: 'relative',
              animation: 'mcSignSway 4s ease-in-out infinite alternate',
            }}
          >
            {/* Hanging Chains */}
            <div
              style={{
                position: 'absolute',
                top: '-16px',
                left: '24px',
                width: '6px',
                height: '18px',
                background: 'repeating-linear-gradient(to bottom, #777 0px, #777 4px, #333 4px, #333 8px)',
                border: '1px solid #000',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: '-16px',
                right: '24px',
                width: '6px',
                height: '18px',
                background: 'repeating-linear-gradient(to bottom, #777 0px, #777 4px, #333 4px, #333 8px)',
                border: '1px solid #000',
              }}
            />

            {/* Top Row: Time & Station Number Badge */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
                borderBottom: '2px dashed #4d3118',
                paddingBottom: '8px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontFamily: 'var(--mc-font)',
                  fontSize: 'clamp(10.5px, 1.6vw, 14px)',
                  color: '#FFFF55',
                  textShadow: '2px 2px 0px #3F3F00, 3px 3px 0px #000000',
                  letterSpacing: '1px',
                }}
              >
                <span>⏰</span>
                <span>{activeStation.time}</span>
              </div>

              <div
                style={{
                  fontFamily: 'var(--mc-font)',
                  fontSize: '9px',
                  backgroundColor: '#1f130b',
                  color: '#55FFFF',
                  border: '2px solid #000000',
                  padding: '3px 8px',
                  textShadow: '1px 1px 0px #000000',
                  letterSpacing: '0.8px',
                }}
              >
                {activeStation.badge}
              </div>
            </div>

            {/* Main Station Name & Interactive 3D Block Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1, minWidth: '220px' }}>
                <h3
                  style={{
                    fontFamily: 'var(--mc-font)',
                    fontSize: 'clamp(14px, 2.2vw, 20px)',
                    color: '#FFFFFF',
                    textShadow: '2px 2px 0px #000000',
                    margin: '0 0 6px 0',
                    lineHeight: 1.3,
                    letterSpacing: '0.5px',
                  }}
                >
                  {activeStation.name}
                </h3>

                <p
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: 'clamp(12px, 1.4vw, 14px)',
                    color: '#FFF5EB',
                    lineHeight: 1.5,
                    margin: 0,
                    textShadow: '0 1px 3px rgba(0, 0, 0, 0.9)',
                  }}
                >
                  {activeStation.subtext}
                </p>
              </div>

              {/* 3D Interactive Block Pedestal */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '6px 10px',
                  backgroundColor: 'rgba(0, 0, 0, 0.4)',
                  border: '2px solid #3d2412',
                }}
              >
                <MinecraftBlock3D
                  type={activeStation.blockType}
                  size={46}
                  interactive={true}
                  autoRotate={true}
                />
                <span
                  style={{
                    fontFamily: 'var(--mc-font)',
                    fontSize: '7.5px',
                    color: '#FFAA00',
                    textShadow: '1px 1px 0px #000000',
                  }}
                >
                  [MINE ME]
                </span>
              </div>
            </div>

            {/* Bottom Controls Row: Previous & Next Station Quick Steps */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '6px',
                borderTop: '2px dashed #4d3118',
              }}
            >
              <button
                className="mc-button"
                onClick={() => handleJumpToStation(Math.max(0, activeStationIndex - 1))}
                disabled={activeStationIndex === 0}
                style={{
                  fontSize: '8.5px',
                  padding: '5px 10px',
                  opacity: activeStationIndex === 0 ? 0.4 : 1,
                  cursor: activeStationIndex === 0 ? 'not-allowed' : 'pointer',
                }}
              >
                ◄ PREVIOUS STOP
              </button>

              <div
                style={{
                  fontFamily: 'var(--mc-font)',
                  fontSize: '8.5px',
                  color: '#FFFF55',
                  textShadow: '1px 1px 0px #000',
                }}
              >
                STATION {activeStationIndex + 1} OF {TIMELINE_STATIONS.length}
              </div>

              <button
                className="mc-button mc-button-green"
                onClick={() =>
                  handleJumpToStation(Math.min(TIMELINE_STATIONS.length - 1, activeStationIndex + 1))
                }
                disabled={activeStationIndex === TIMELINE_STATIONS.length - 1}
                style={{
                  fontSize: '8.5px',
                  padding: '5px 10px',
                  opacity: activeStationIndex === TIMELINE_STATIONS.length - 1 ? 0.4 : 1,
                  cursor: activeStationIndex === TIMELINE_STATIONS.length - 1 ? 'not-allowed' : 'pointer',
                }}
              >
                NEXT STOP ►
              </button>
            </div>
          </div>
        </div>
        )}

        {/* Station 8: Clean Continue Button at the bottom so visitors can easily proceed to the rest of the website without blocking the final arch */}
        {activeStation.id === 8 && (
          <div
            style={{
              position: 'absolute',
              bottom: 'clamp(20px, 4vh, 40px)',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 15,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              animation: 'bounceSlow 2.5s ease-in-out infinite',
              pointerEvents: 'auto',
            }}
          >
            <button
              onClick={() => {
                const el = document.getElementById('presentation') || document.getElementById('rules-cards');
                if (el) {
                  const rect = el.getBoundingClientRect();
                  const targetScroll = rect.top + window.scrollY - 60;
                  window.scrollTo({ top: targetScroll, behavior: 'smooth' });
                }
              }}
              className="mc-button mc-button-green"
              style={{
                fontSize: '11px',
                padding: '12px 24px',
                cursor: 'pointer',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.9), 0 0 16px rgba(85, 255, 85, 0.4)',
                letterSpacing: '0.06em',
              }}
            >
              CONTINUE TO RESULTS & RULES ▼
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes mcSignSway {
          0% {
            transform: rotate(-0.5deg);
          }
          100% {
            transform: rotate(0.5deg);
          }
        }
        @keyframes bounceSlow {
          0%, 100% {
            transform: translateX(-50%) translateY(0);
          }
          50% {
            transform: translateX(-50%) translateY(-6px);
          }
        }
      `}</style>
    </div>
  );
};
