import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMinecraft } from '../../context/MinecraftContext';
import { MinecraftHUD } from './MinecraftHUD';
import { MinecraftSplashText } from './MinecraftSplashText';
import { mcAudio } from '../../services/MinecraftSoundService';

export const MinecraftTitleHero: React.FC = () => {
  const navigate = useNavigate();
  const { toggleMinecraftMode, isMuted, toggleMute, triggerAdvancement } = useMinecraft();

  const handleEnterOverworld = () => {
    mcAudio.playPop();
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
      aboutSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleWorkbench = () => {
    mcAudio.playAnvil();
    const workbench = document.getElementById('minecraft-workbench');
    if (workbench) {
      workbench.scrollIntoView({ behavior: 'smooth' });
    } else {
      const workflow = document.getElementById('workflow');
      if (workflow) workflow.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleRules = () => {
    mcAudio.playClick();
    const rules = document.getElementById('rules') || document.getElementById('rules-cards');
    if (rules) rules.scrollIntoView({ behavior: 'smooth' });
  };

  const handleMultiplayer = () => {
    triggerAdvancement('Multiplayer Arena', 'Entered Live Competition Lobby!', '⚔️');
    navigate('/login');
  };

  return (
    <div
      id="scroll-hero-wrapper"
      style={{
        position: 'relative',
        height: '100vh',
        width: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '24px 16px',
        boxSizing: 'border-box',
        userSelect: 'none',
      }}
      aria-label="Minecraft Title Screen Hero"
    >
      {/* 1. Cinematic Panoramic Minecraft Background with Slow Drift */}
      <div
        style={{
          position: 'absolute',
          inset: '-20px',
          backgroundImage: "url('/minecraft_panorama.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          animation: 'mcPanoramaDrift 24s ease-in-out infinite alternate',
          zIndex: 1,
          filter: 'brightness(0.92) contrast(1.05)',
        }}
      />

      {/* 2. Authentic Dark Vignette Overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 0.2) 0%, rgba(0, 0, 0, 0.78) 100%)',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      />

      {/* 3. Top Section: 3D Minecraft Title & Bouncing Splash */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 'clamp(36px, 7vh, 72px)',
          marginBottom: 'clamp(8px, 2vh, 24px)',
          width: '100%',
        }}
      >
        <div
          style={{
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <h1
            style={{
              fontFamily: 'var(--mc-font-pixel, var(--mc-font))',
              fontSize: 'clamp(34px, 7.8vw, 104px)',
              fontWeight: 900,
              color: '#FFFFFF',
              letterSpacing: 'clamp(3px, 0.6vw, 7px)',
              paddingLeft: 'clamp(3px, 0.6vw, 7px)',
              margin: 0,
              textAlign: 'center',
              whiteSpace: 'nowrap',
              lineHeight: 1.1,
              textShadow: [
                '-2px -2px 0 #2b2b2b',
                '2px -2px 0 #2b2b2b',
                '-2px 2px 0 #2b2b2b',
                '0 3px 0 #8c8c8c',
                '2px 3px 0 #8c8c8c',
                '3px 3px 0 #757575',
                '0 6px 0 #575757',
                '2px 6px 0 #575757',
                '4px 6px 0 #4a4a4a',
                '6px 6px 0 #3d3d3d',
                '0 9px 0 #2e2e2e',
                '2px 9px 0 #2e2e2e',
                '4px 9px 0 #242424',
                '6px 9px 0 #1c1c1c',
                '8px 9px 0 #141414',
                '0 12px 0 #0a0a0a',
                '2px 12px 0 #0a0a0a',
                '4px 12px 0 #050505',
                '6px 12px 0 #000000',
                '8px 12px 0 #000000',
                '10px 12px 0 #000000',
                '0 18px 36px rgba(0, 0, 0, 0.95)',
                '0 4px 50px rgba(0, 0, 0, 0.85)',
              ].join(', '),
              filter: 'drop-shadow(0 6px 16px rgba(0, 0, 0, 0.9))',
            }}
          >
            PIXELRUSH
          </h1>
          {/* Bouncing Yellow Splash Text positioned on the logo corner */}
          <MinecraftSplashText />
        </div>
      </div>

      {/* 4. Center Section: Main Menu Buttons & Player HUD */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '12px',
          width: '100%',
          maxWidth: '440px',
        }}
      >
        {/* Player HUD: Hearts, Hunger, and XP Bar */}
        <div style={{ width: '100%', marginBottom: '4px' }}>
          <MinecraftHUD />
        </div>

        {/* Primary Play Button */}
        <button
          className="mc-button mc-button-green"
          onClick={handleEnterOverworld}
          style={{
            width: '100%',
            padding: '14px 20px',
            fontSize: '11.5px',
            fontWeight: 'bold',
            letterSpacing: '1px',
          }}
        >
          SINGLEPLAYER // ENTER OVERWORLD
        </button>

        {/* 2x2 Button Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
            width: '100%',
          }}
        >
          <button
            className="mc-button"
            onClick={handleMultiplayer}
            style={{ padding: '12px 10px', fontSize: '10.5px' }}
          >
            MULTIPLAYER ARENA
          </button>
          <button
            className="mc-button"
            onClick={handleWorkbench}
            style={{ padding: '12px 10px', fontSize: '10.5px' }}
          >
            CRAFTING BENCH
          </button>
          <button
            className="mc-button"
            onClick={handleRules}
            style={{ padding: '12px 10px', fontSize: '10.5px' }}
          >
            REGULATIONS
          </button>
          <button
            className="mc-button"
            onClick={() => navigate('/register')}
            style={{ padding: '12px 10px', fontSize: '10.5px' }}
          >
            REGISTRATION
          </button>
        </div>

        {/* Options & Mute Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
            width: '100%',
          }}
        >
          <button
            className="mc-button"
            onClick={toggleMute}
            style={{ padding: '10px', fontSize: '9.5px' }}
          >
            {isMuted ? 'AUDIO: MUTED' : 'AUDIO: ACTIVE'}
          </button>
          <button
            className="mc-button"
            onClick={toggleMinecraftMode}
            style={{ padding: '10px', fontSize: '9.5px' }}
          >
            CLEAN UI MODE
          </button>
        </div>
      </div>

      {/* 5. Bottom Metadata Bar (Faithful Minecraft Java Edition Style) */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          maxWidth: '1200px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          padding: '0 8px 10px 8px',
          fontFamily: 'var(--mc-font)',
          fontSize: '9px',
          color: '#CCCCCC',
          textShadow: '1px 1px 0px #000000',
          boxSizing: 'border-box',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div>PixelRush 1.26.0 (CodingGita Modded / Java Edition)</div>

        <div
          onClick={handleEnterOverworld}
          style={{
            color: '#FFFF55',
            cursor: 'pointer',
            animation: 'pixelBlink 2s infinite',
            textAlign: 'center',
          }}
        >
          ▼ SCROLL DOWN TO EXPLORE OVERWORLD ▼
        </div>

        <div>Copyright Mojang AB & CodingGita. Do not distribute!</div>
      </div>

      {/* Panorama Animation Styles */}
      <style>{`
        @keyframes mcPanoramaDrift {
          0% {
            transform: scale(1.05) translate(0px, 0px);
          }
          50% {
            transform: scale(1.08) translate(-20px, -10px);
          }
          100% {
            transform: scale(1.05) translate(0px, 0px);
          }
        }
      `}</style>
    </div>
  );
};
