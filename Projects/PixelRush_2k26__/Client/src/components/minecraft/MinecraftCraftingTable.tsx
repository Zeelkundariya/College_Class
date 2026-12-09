import React, { useState } from 'react';
import { useMinecraft } from '../../context/MinecraftContext';
import { mcAudio } from '../../services/MinecraftSoundService';

export const MinecraftCraftingTable: React.FC = () => {
  const { isMinecraftMode, triggerAdvancement } = useMinecraft();
  const [crafted, setCrafted] = useState<boolean>(false);

  if (!isMinecraftMode) return null;

  const handleCraft = () => {
    mcAudio.playAnvil();
    setCrafted(true);
    triggerAdvancement('Suit Up!', 'Crafted Final Hackathon Web Application!', '⚔️');
    setTimeout(() => setCrafted(false), 4000);
  };

  return (
    <div
      className="mc-panel"
      style={{
        maxWidth: '560px',
        margin: '32px auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px',
      }}
    >
      <div
        style={{
          fontFamily: 'var(--mc-font)',
          fontSize: '13px',
          color: '#2E2E2E',
          textShadow: '1px 1px 0px #FFFFFF',
          letterSpacing: '1px',
        }}
      >
        WORKBENCH // 3x3 CRAFTING GRID
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '24px',
          width: '100%',
        }}
      >
        {/* 3x3 Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 44px)',
            gridTemplateRows: 'repeat(3, 44px)',
            gap: '4px',
            backgroundColor: '#8B8B8B',
            padding: '6px',
            borderTop: '2px solid #373737',
            borderLeft: '2px solid #373737',
            borderBottom: '2px solid #FFFFFF',
            borderRight: '2px solid #FFFFFF',
          }}
        >
          {/* (0,0): Figma */}
          <div className="mc-slot active" title="Figma UI/UX Mockup">
            <span style={{ fontSize: '20px' }}>📐</span>
          </div>
          {/* (0,1): HTML/CSS */}
          <div className="mc-slot active" title="Clean Code & Semantics">
            <span style={{ fontSize: '20px' }}>💻</span>
          </div>
          {/* (0,2): Git */}
          <div className="mc-slot active" title="Git Commit Log">
            <span style={{ fontSize: '20px' }}>📦</span>
          </div>
          {/* (1,0): Empty */}
          <div className="mc-slot" />
          {/* (1,1): Redstone */}
          <div className="mc-slot active" title="Interactive React Logic">
            <span style={{ fontSize: '20px' }}>🔴</span>
          </div>
          {/* (1,2): Empty */}
          <div className="mc-slot" />
          {/* (2,0): Empty */}
          <div className="mc-slot" />
          {/* (2,1): Deployed URL */}
          <div className="mc-slot active" title="Live Vercel Link">
            <span style={{ fontSize: '20px' }}>🌐</span>
          </div>
          {/* (2,2): Empty */}
          <div className="mc-slot" />
        </div>

        {/* Big Pixel Arrow */}
        <div
          style={{
            fontFamily: 'var(--mc-font)',
            fontSize: '26px',
            color: '#373737',
            textShadow: '1px 1px 0px #FFFFFF',
            userSelect: 'none',
          }}
        >
          ➔
        </div>

        {/* Output Result Slot */}
        <div
          className="mc-slot"
          onClick={handleCraft}
          title="Click to Craft Final Deliverable!"
          style={{
            width: '64px',
            height: '64px',
            cursor: 'pointer',
            backgroundColor: crafted ? '#A2FFA2' : '#8B8B8B',
            border: crafted ? '2px solid #55FF55' : undefined,
            transition: 'background-color 0.2s ease',
          }}
        >
          <span
            style={{
              fontSize: '32px',
              animation: crafted ? 'bounce 0.5s infinite' : 'none',
              filter: crafted ? 'drop-shadow(0 0 10px #55FF55)' : 'none',
            }}
          >
            ⚔️
          </span>
        </div>
      </div>

      <button className="mc-button mc-button-green" onClick={handleCraft}>
        {crafted ? '✨ DELIVERABLE CRAFTED! ✨' : '⛏️ CRAFT DELIVERABLE'}
      </button>
    </div>
  );
};
