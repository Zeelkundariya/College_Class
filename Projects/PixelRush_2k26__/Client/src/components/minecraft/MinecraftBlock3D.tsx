import React, { useState, useRef } from 'react';
import { mcAudio } from '../../services/MinecraftSoundService';
import { useMinecraft } from '../../context/MinecraftContext';

export type BlockType =
  | 'grass'
  | 'diamond_ore'
  | 'redstone_ore'
  | 'crafting_table'
  | 'tnt'
  | 'obsidian'
  | 'gold_block';

interface MinecraftBlock3DProps {
  type?: BlockType;
  size?: number; // In px, default 64
  interactive?: boolean;
  autoRotate?: boolean;
  label?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export const MinecraftBlock3D: React.FC<MinecraftBlock3DProps> = ({
  type = 'grass',
  size = 64,
  interactive = true,
  autoRotate = true,
  label,
  onClick,
  style,
}) => {
  const { triggerAdvancement } = useMinecraft();
  const [crackStage, setCrackStage] = useState<number>(0);
  const [isBroken, setIsBroken] = useState<boolean>(false);
  const [rotation, setRotation] = useState<{ x: number; y: number }>({ x: -22, y: 35 });
  const isHoveredRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const half = size / 2;

  // Handle punch / click-to-mine
  const handlePunch = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!interactive || isBroken) return;

    mcAudio.playHit();

    if (crackStage < 4) {
      setCrackStage((prev) => prev + 1);
    } else {
      // Final break
      mcAudio.playAnvil();
      setIsBroken(true);
      setCrackStage(0);

      const blockTitles: Record<BlockType, string> = {
        grass: 'Getting Started',
        diamond_ore: 'DIAMONDS!',
        redstone_ore: 'Redstone Logic Engine',
        crafting_table: 'Benchmaster',
        tnt: 'High Velocity Deploy',
        obsidian: 'Gate Clearance',
        gold_block: 'Valedictory Gold',
      };

      triggerAdvancement(
        blockTitles[type] || 'Mined Block!',
        `Mined a 3D ${type.replace('_', ' ').toUpperCase()} block!`,
        '⛏️'
      );

      if (onClick) onClick();

      // Respawn block after 2.5s
      setTimeout(() => {
        setIsBroken(false);
      }, 2500);
    }
  };

  // Mouse hover 3D tilt tracking
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive || autoRotate) return;
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setRotation({
      x: -20 - (y / rect.height) * 35,
      y: 35 + (x / rect.width) * 45,
    });
  };

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    if (!autoRotate) {
      setRotation({ x: -22, y: 35 });
    }
  };

  // Face textures using authentic Minecraft pixel patterns via pure CSS data-URIs
  const getFaceStyle = (face: 'top' | 'bottom' | 'side' | 'front' | 'back' | 'left' | 'right'): React.CSSProperties => {
    const base: React.CSSProperties = {
      position: 'absolute',
      width: `${size}px`,
      height: `${size}px`,
      imageRendering: 'pixelated',
      backfaceVisibility: 'hidden',
      border: '1px solid rgba(0, 0, 0, 0.35)',
      boxSizing: 'border-box',
    };

    switch (type) {
      case 'grass':
        if (face === 'top') {
          return {
            ...base,
            backgroundColor: '#5b8c32',
            backgroundImage: `
              radial-gradient(circle at 30% 40%, #70a83b 20%, transparent 22%),
              radial-gradient(circle at 70% 65%, #466f24 25%, transparent 27%),
              radial-gradient(circle at 45% 80%, #7eb843 15%, transparent 17%),
              repeating-linear-gradient(45deg, #53812d 0px, #53812d 4px, #5e9134 4px, #5e9134 8px)
            `,
          };
        }
        if (face === 'bottom') {
          return {
            ...base,
            backgroundColor: '#573d26',
            backgroundImage: 'repeating-linear-gradient(90deg, #47301c 0px, #47301c 4px, #694b30 4px, #694b30 8px)',
          };
        }
        // Sides: Dirt with grass top edge
        return {
          ...base,
          backgroundColor: '#573d26',
          backgroundImage: `
            linear-gradient(to bottom, #5b8c32 0%, #5b8c32 24%, #466f24 24%, #466f24 28%, transparent 28%),
            repeating-linear-gradient(90deg, #47301c 0px, #47301c 6px, #694b30 6px, #694b30 12px)
          `,
        };

      case 'diamond_ore':
        return {
          ...base,
          backgroundColor: '#737373',
          backgroundImage: `
            radial-gradient(circle at 30% 30%, #55FFFF 14%, #00AAAA 18%, transparent 20%),
            radial-gradient(circle at 70% 65%, #55FFFF 12%, #00AAAA 16%, transparent 18%),
            radial-gradient(circle at 65% 25%, #55FFFF 10%, #00AAAA 14%, transparent 16%),
            radial-gradient(circle at 35% 75%, #55FFFF 12%, #00AAAA 16%, transparent 18%),
            repeating-linear-gradient(45deg, #606060 0px, #606060 4px, #757575 4px, #757575 8px)
          `,
          boxShadow: 'inset 0 0 10px rgba(85, 255, 255, 0.4)',
        };

      case 'redstone_ore':
        return {
          ...base,
          backgroundColor: '#6b6b6b',
          backgroundImage: `
            radial-gradient(circle at 30% 30%, #FF3333 16%, #990000 20%, transparent 22%),
            radial-gradient(circle at 70% 65%, #FF2222 14%, #880000 18%, transparent 20%),
            radial-gradient(circle at 65% 25%, #FF5555 12%, #AA0000 16%, transparent 18%),
            radial-gradient(circle at 35% 75%, #FF2222 14%, #880000 18%, transparent 20%),
            repeating-linear-gradient(45deg, #5a5a5a 0px, #5a5a5a 4px, #707070 4px, #707070 8px)
          `,
          boxShadow: 'inset 0 0 12px rgba(255, 50, 50, 0.5)',
        };

      case 'crafting_table':
        if (face === 'top') {
          return {
            ...base,
            backgroundColor: '#a47345',
            backgroundImage: `
              linear-gradient(to right, #2b1d12 2px, transparent 2px),
              linear-gradient(to bottom, #2b1d12 2px, transparent 2px),
              repeating-linear-gradient(45deg, #936338 0px, #936338 4px, #b27e4e 4px, #b27e4e 8px)
            `,
            backgroundSize: `${size / 3}px ${size / 3}px, ${size / 3}px ${size / 3}px, 100% 100%`,
          };
        }
        if (face === 'bottom') {
          return {
            ...base,
            backgroundColor: '#604124',
          };
        }
        return {
          ...base,
          backgroundColor: '#86572e',
          backgroundImage: `
            linear-gradient(to bottom, #301f11 3px, transparent 3px),
            linear-gradient(to right, #301f11 3px, transparent 3px),
            linear-gradient(to left, #301f11 3px, transparent 3px),
            repeating-linear-gradient(45deg, #784c26 0px, #784c26 6px, #956236 6px, #956236 12px)
          `,
        };

      case 'tnt':
        if (face === 'top' || face === 'bottom') {
          return {
            ...base,
            backgroundColor: '#8f2323',
            backgroundImage: `
              radial-gradient(circle at 50% 50%, #2b2b2b 20%, transparent 22%),
              repeating-linear-gradient(45deg, #7d1c1c 0px, #7d1c1c 4px, #a32b2b 4px, #a32b2b 8px)
            `,
          };
        }
        return {
          ...base,
          backgroundColor: '#cc3333',
          backgroundImage: `
            linear-gradient(to bottom, #b32424 0%, #b32424 28%, #FFFFFF 28%, #FFFFFF 72%, #b32424 72%, #b32424 100%)
          `,
        };

      case 'obsidian':
        return {
          ...base,
          backgroundColor: '#15101e',
          backgroundImage: `
            radial-gradient(circle at 25% 35%, #3c2357 18%, transparent 20%),
            radial-gradient(circle at 75% 65%, #56337c 15%, transparent 17%),
            radial-gradient(circle at 60% 25%, #2a1540 22%, transparent 24%),
            repeating-linear-gradient(135deg, #191224 0px, #191224 4px, #20162e 4px, #20162e 8px)
          `,
          boxShadow: 'inset 0 0 10px rgba(110, 45, 180, 0.4)',
        };

      case 'gold_block':
        return {
          ...base,
          backgroundColor: '#fcd038',
          backgroundImage: `
            linear-gradient(135deg, rgba(255, 255, 255, 0.4) 0%, transparent 40%),
            linear-gradient(to bottom, #d4a51e 2px, transparent 2px),
            linear-gradient(to right, #d4a51e 2px, transparent 2px),
            repeating-linear-gradient(45deg, #e5b724 0px, #e5b724 5px, #fcd038 5px, #fcd038 10px)
          `,
          boxShadow: 'inset 0 0 12px rgba(255, 220, 50, 0.7)',
        };

      default:
        return base;
    }
  };

  // Cracking animation overlay
  const crackOpacity = crackStage > 0 ? crackStage * 0.22 : 0;

  return (
    <div
      ref={containerRef}
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
        perspective: '900px',
        cursor: interactive ? 'pointer' : 'default',
        userSelect: 'none',
        ...style,
      }}
      onClick={handlePunch}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      title={label || `${type.replace('_', ' ').toUpperCase()} (Click to mine!)`}
    >
      {/* 3D Cube Container */}
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          position: 'relative',
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transition: isHoveredRef.current && !autoRotate ? 'none' : 'transform 0.25s ease',
          animation: autoRotate ? 'mcBlockSpin 14s linear infinite' : undefined,
          opacity: isBroken ? 0 : 1,
          filter: isBroken ? 'scale(0.8) blur(4px)' : 'none',
        }}
      >
        {/* Front Face */}
        <div
          style={{
            ...getFaceStyle('front'),
            transform: `rotateY(0deg) translateZ(${half}px)`,
          }}
        >
          {type === 'tnt' && (
            <div
              style={{
                position: 'absolute',
                top: '32%',
                left: 0,
                right: 0,
                textAlign: 'center',
                fontFamily: 'var(--mc-font)',
                fontSize: `${size * 0.22}px`,
                fontWeight: 900,
                color: '#000000',
                letterSpacing: '1px',
              }}
            >
              TNT
            </div>
          )}
          {crackOpacity > 0 && <div className="mc-crack-overlay" style={{ opacity: crackOpacity }} />}
        </div>

        {/* Back Face */}
        <div
          style={{
            ...getFaceStyle('back'),
            transform: `rotateY(180deg) translateZ(${half}px)`,
          }}
        >
          {type === 'tnt' && (
            <div
              style={{
                position: 'absolute',
                top: '32%',
                left: 0,
                right: 0,
                textAlign: 'center',
                fontFamily: 'var(--mc-font)',
                fontSize: `${size * 0.22}px`,
                fontWeight: 900,
                color: '#000000',
                letterSpacing: '1px',
              }}
            >
              TNT
            </div>
          )}
          {crackOpacity > 0 && <div className="mc-crack-overlay" style={{ opacity: crackOpacity }} />}
        </div>

        {/* Top Face */}
        <div
          style={{
            ...getFaceStyle('top'),
            transform: `rotateX(90deg) translateZ(${half}px)`,
            filter: 'brightness(1.12)',
          }}
        >
          {crackOpacity > 0 && <div className="mc-crack-overlay" style={{ opacity: crackOpacity }} />}
        </div>

        {/* Bottom Face */}
        <div
          style={{
            ...getFaceStyle('bottom'),
            transform: `rotateX(-90deg) translateZ(${half}px)`,
            filter: 'brightness(0.65)',
          }}
        />

        {/* Right Face */}
        <div
          style={{
            ...getFaceStyle('right'),
            transform: `rotateY(90deg) translateZ(${half}px)`,
            filter: 'brightness(0.85)',
          }}
        >
          {type === 'tnt' && (
            <div
              style={{
                position: 'absolute',
                top: '32%',
                left: 0,
                right: 0,
                textAlign: 'center',
                fontFamily: 'var(--mc-font)',
                fontSize: `${size * 0.22}px`,
                fontWeight: 900,
                color: '#000000',
                letterSpacing: '1px',
              }}
            >
              TNT
            </div>
          )}
          {crackOpacity > 0 && <div className="mc-crack-overlay" style={{ opacity: crackOpacity }} />}
        </div>

        {/* Left Face */}
        <div
          style={{
            ...getFaceStyle('left'),
            transform: `rotateY(-90deg) translateZ(${half}px)`,
            filter: 'brightness(0.75)',
          }}
        >
          {type === 'tnt' && (
            <div
              style={{
                position: 'absolute',
                top: '32%',
                left: 0,
                right: 0,
                textAlign: 'center',
                fontFamily: 'var(--mc-font)',
                fontSize: `${size * 0.22}px`,
                fontWeight: 900,
                color: '#000000',
                letterSpacing: '1px',
              }}
            >
              TNT
            </div>
          )}
          {crackOpacity > 0 && <div className="mc-crack-overlay" style={{ opacity: crackOpacity }} />}
        </div>
      </div>

      {/* Label Badge */}
      {label && (
        <div
          style={{
            fontFamily: 'var(--mc-font)',
            fontSize: '9.5px',
            color: '#FFFF55',
            textShadow: '1px 1px 0px #000000',
            letterSpacing: '0.5px',
            textAlign: 'center',
            background: 'rgba(0, 0, 0, 0.75)',
            border: '1px solid #373737',
            padding: '2px 8px',
            borderRadius: '2px',
          }}
        >
          {label}
        </div>
      )}

      {/* Embedded Cracking & Spin Styles */}
      <style>{`
        @keyframes mcBlockSpin {
          0% {
            transform: rotateX(-22deg) rotateY(0deg);
          }
          100% {
            transform: rotateX(-22deg) rotateY(360deg);
          }
        }
        .mc-crack-overlay {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background-image: repeating-linear-gradient(
            45deg,
            rgba(0, 0, 0, 0.85) 0px,
            rgba(0, 0, 0, 0.85) 2px,
            transparent 2px,
            transparent 8px
          ),
          repeating-linear-gradient(
            -45deg,
            rgba(255, 255, 255, 0.5) 0px,
            rgba(255, 255, 255, 0.5) 1px,
            transparent 1px,
            transparent 6px
          );
          transition: opacity 0.1s ease;
        }
      `}</style>
    </div>
  );
};
