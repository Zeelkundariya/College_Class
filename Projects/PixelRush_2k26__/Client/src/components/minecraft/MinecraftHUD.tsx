import React from 'react';
import { useMinecraft } from '../../context/MinecraftContext';
import { mcAudio } from '../../services/MinecraftSoundService';

export const MinecraftHUD: React.FC = () => {
  const { isMinecraftMode } = useMinecraft();

  if (!isMinecraftMode) return null;

  const handleXPClick = () => {
    mcAudio.playExp();
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
        width: '100%',
        maxWidth: '440px',
        margin: '0 auto',
        userSelect: 'none',
      }}
    >
      {/* Top Row: 10 Hearts (Left) & 10 Hunger (Right) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          padding: '0 4px',
        }}
      >
        {/* 10 Health Hearts */}
        <div style={{ display: 'flex', gap: '3px' }} title="Team Health: 20/20 HP">
          {Array.from({ length: 10 }).map((_, i) => (
            <svg
              key={i}
              width="15"
              height="15"
              viewBox="0 0 9 9"
              style={{ imageRendering: 'pixelated' }}
            >
              {/* Outer Black Border */}
              <path
                d="M1 2h2v1h1v1h1v-1h1v-1h2v2h-1v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-2h1z"
                fill="#000000"
              />
              {/* Inner Red Fill */}
              <path
                d="M2 2h1v1h-1z M6 2h1v1h-1z M1 3h7v1h-7z M2 4h5v1h-5z M3 5h3v1h-3z M4 6h1v1h-1z"
                fill="#FF1616"
              />
              {/* White Glint Highlight */}
              <rect x="2" y="2" width="1" height="1" fill="#FFFFFF" />
            </svg>
          ))}
        </div>

        {/* 10 Hunger Drumsticks */}
        <div style={{ display: 'flex', gap: '3px' }} title="Stamina: 20/20 Hunger">
          {Array.from({ length: 10 }).map((_, i) => (
            <svg
              key={i}
              width="15"
              height="15"
              viewBox="0 0 9 9"
              style={{ imageRendering: 'pixelated' }}
            >
              {/* Drumstick Meat */}
              <rect x="2" y="1" width="5" height="5" fill="#8B4513" />
              <rect x="3" y="2" width="3" height="3" fill="#CD853F" />
              <rect x="3" y="2" width="1" height="1" fill="#F4A460" />
              {/* Bone Handle */}
              <rect x="1" y="6" width="2" height="2" fill="#FFFFFF" />
              <rect x="0" y="7" width="1" height="1" fill="#DDDDDD" />
              {/* Black Border */}
              <path
                d="M2 0h5v1h1v5h-1v1h-2v1h-1v1h-3v-1h-1v-2h1v-1h1v-2h1v-2h-1v-1z"
                fill="none"
                stroke="#000000"
                strokeWidth="0.8"
              />
            </svg>
          ))}
        </div>
      </div>

      {/* Center Row: Level 26 Text */}
      <div
        onClick={handleXPClick}
        style={{
          color: '#80FF20',
          fontFamily: 'var(--mc-font)',
          fontSize: '12px',
          fontWeight: 'bold',
          textShadow:
            '1.5px 1.5px 0px #000, -1.5px -1.5px 0px #000, 1.5px -1.5px 0px #000, -1.5px 1.5px 0px #000',
          letterSpacing: '1px',
          cursor: 'pointer',
          marginTop: '-2px',
        }}
        title="Hackathon Edition Level 26! Click to pick up XP"
      >
        26
      </div>

      {/* Bottom Row: Green Experience Bar */}
      <div
        onClick={handleXPClick}
        style={{
          width: '100%',
          height: '7px',
          backgroundColor: '#000000',
          border: '1px solid #1a1a1a',
          position: 'relative',
          cursor: 'pointer',
        }}
        title="Hackathon Checkpoint Progress: 85%"
      >
        <div
          style={{
            width: '85%',
            height: '100%',
            background: 'linear-gradient(to bottom, #80FF20 0%, #4FA312 100%)',
            boxShadow: 'inset 0px 1px 0px #B4FF80',
          }}
        />
      </div>
    </div>
  );
};
