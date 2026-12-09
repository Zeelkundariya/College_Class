import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useMinecraft } from '../../context/MinecraftContext';
import { mcAudio } from '../../services/MinecraftSoundService';

interface HotbarItem {
  key: string;
  name: string;
  lore: string;
  icon: string;
  action: () => void;
}

export const MinecraftHotbar: React.FC = () => {
  const {
    isMinecraftMode,
    toggleMinecraftMode,
    isMuted,
    toggleMute,
    activeHotbarSlot,
    setActiveHotbarSlot,
    triggerAdvancement,
    isPortalRoute,
  } = useMinecraft();

  const navigate = useNavigate();
  const location = useLocation();
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);

  if (isPortalRoute) return null;

  const isDashboard = location.pathname.startsWith('/dashboard');

  const hotbarItems: HotbarItem[] = [
    {
      key: '1',
      name: 'Compass',
      lore: isDashboard ? 'Warp to Team Dashboard Home' : 'Warp to Surface (Top)',
      icon: '🧭',
      action: () => {
        if (isDashboard) {
          navigate('/dashboard');
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
    },
    {
      key: '2',
      name: 'Book & Quill',
      lore: isDashboard ? 'View Problem Statements' : 'Scroll to Hackathon Brief',
      icon: '📜',
      action: () => {
        if (isDashboard) {
          navigate('/dashboard/problem-statements');
        } else {
          document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        }
      },
    },
    {
      key: '3',
      name: 'Crafting Table',
      lore: isDashboard ? 'Open Submission Workbench' : 'Scroll to Workflow',
      icon: '🪓',
      action: () => {
        mcAudio.playAnvil();
        if (isDashboard) {
          navigate('/dashboard/submission');
        } else {
          document.getElementById('workflow')?.scrollIntoView({ behavior: 'smooth' });
        }
      },
    },
    {
      key: '4',
      name: 'Enchanted Shield',
      lore: isDashboard ? 'Review Official Rules' : 'Scroll to Rules & Guardrails',
      icon: '🛡️',
      action: () => {
        if (isDashboard) {
          navigate('/dashboard/rules');
        } else {
          document.getElementById('rules')?.scrollIntoView({ behavior: 'smooth' });
        }
      },
    },
    {
      key: '5',
      name: 'Redstone Repeater',
      lore: isDashboard ? 'Inspect Live Telemetry Feed' : 'Scroll to Timeline Schedule',
      icon: '🔴',
      action: () => {
        if (isDashboard) {
          navigate('/dashboard/live-feed');
        } else {
          document.getElementById('timeline')?.scrollIntoView({ behavior: 'smooth' });
        }
      },
    },
    {
      key: '6',
      name: 'Diamond Trophy',
      lore: 'Go to Registration / Team Entry',
      icon: '🏆',
      action: () => {
        triggerAdvancement('Going for Gold', 'Checked Hackathon Standings!', '💎');
        navigate('/register');
      },
    },
    {
      key: '7',
      name: 'Golden Apple',
      lore: 'Review FAQ & Survival Guide',
      icon: '🍏',
      action: () => {
        document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      key: '8',
      name: isMuted ? 'Muted Note Block' : 'Active Note Block',
      lore: isMuted ? 'Sound is MUTED (Click to Enable 8-Bit Audio)' : 'Sound is ACTIVE (Click to Mute)',
      icon: isMuted ? '🔇' : '🎵',
      action: () => {
        toggleMute();
      },
    },
    {
      key: '9',
      name: 'Diamond Pickaxe',
      lore: isMinecraftMode ? 'Click to Return to Default Clean UI' : 'Click to Enter Minecraft Mode',
      icon: '⛏️',
      action: () => {
        toggleMinecraftMode();
      },
    },
  ];

  // Number keys 1-9 listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing inside input, textarea
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= 9) {
        const index = num - 1;
        setActiveHotbarSlot(index);
        hotbarItems[index].action();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActiveHotbarSlot, hotbarItems]);

  const activeOrHovered = hoveredSlot !== null ? hoveredSlot : activeHotbarSlot;
  const currentItem = hotbarItems[activeOrHovered] || hotbarItems[0];

  return (
    <div className="mc-hotbar-container">
      {/* Minecraft Item Lore Tooltip Above Hotbar */}
      {isMinecraftMode && (
        <div
          style={{
            backgroundColor: '#100010',
            border: '2px solid #28007F',
            borderRadius: '2px',
            boxShadow: '0 0 8px rgba(0, 0, 0, 0.9)',
            padding: '6px 12px',
            textAlign: 'center',
            userSelect: 'none',
            pointerEvents: 'none',
            animation: 'fadeIn 0.15s ease',
          }}
        >
          <div
            style={{
              color: '#55FFFF',
              fontFamily: 'var(--mc-font)',
              fontSize: '10px',
              textShadow: '1.5px 1.5px 0px #000000',
            }}
          >
            {currentItem.name}
          </div>
          <div
            style={{
              color: '#AAAAAA',
              fontFamily: 'var(--mc-font)',
              fontSize: '8px',
              marginTop: '3px',
              textShadow: '1px 1px 0px #000000',
            }}
          >
            {currentItem.lore}
          </div>
        </div>
      )}

      {/* The 9-Slot Hotbar Bar */}
      <div className="mc-hotbar">
        {hotbarItems.map((item, idx) => {
          const isSelected = activeHotbarSlot === idx;
          return (
            <div
              key={item.key}
              className={`mc-hotbar-slot ${isSelected ? 'selected' : ''}`}
              onClick={() => {
                setActiveHotbarSlot(idx);
                item.action();
              }}
              onMouseEnter={() => setHoveredSlot(idx)}
              onMouseLeave={() => setHoveredSlot(null)}
              title={`${item.name} (Press ${item.key})`}
            >
              <span className="mc-hotbar-key">{item.key}</span>
              <span style={{ fontSize: '20px', lineHeight: 1, filter: 'drop-shadow(1px 2px 0 #000)' }}>
                {item.icon}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
