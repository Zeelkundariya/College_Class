import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { mcAudio } from '../services/MinecraftSoundService';

export interface AdvancementData {
  id: string;
  title: string;
  subtitle: string;
  icon?: string;
}

interface MinecraftContextType {
  isMinecraftMode: boolean;
  toggleMinecraftMode: () => void;
  isMuted: boolean;
  toggleMute: () => void;
  activeHotbarSlot: number;
  setActiveHotbarSlot: (slot: number) => void;
  advancements: AdvancementData[];
  triggerAdvancement: (title: string, subtitle?: string, icon?: string) => void;
  removeAdvancement: (id: string) => void;
  isPortalRoute: boolean;
}

const MinecraftContext = createContext<MinecraftContextType | undefined>(undefined);

export const MinecraftProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();

  // Check if current route belongs to Admin or Mentor portals
  const isPortalRoute =
    location.pathname.startsWith('/pixelmasters') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/pixelmento') ||
    location.pathname.startsWith('/mentor');

  // Default to true for public hackathon landing page
  const [isMinecraftMode, setIsMinecraftMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('pixelrush_minecraft_mode');
    return saved !== null ? saved === 'true' : true;
  });

  const [isMuted, setIsMuted] = useState<boolean>(() => {
    return localStorage.getItem('pixelrush_mc_muted') === 'true';
  });

  const [activeHotbarSlot, setActiveHotbarSlotState] = useState<number>(0);
  const [advancements, setAdvancements] = useState<AdvancementData[]>([]);

  // Toggle Minecraft mode
  const toggleMinecraftMode = useCallback(() => {
    setIsMinecraftMode((prev) => {
      const next = !prev;
      localStorage.setItem('pixelrush_minecraft_mode', String(next));
      if (next) {
        mcAudio.playLevelUp();
      } else {
        mcAudio.playClick();
      }
      return next;
    });
  }, []);

  // Toggle Mute
  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      mcAudio.setMuted(next);
      localStorage.setItem('pixelrush_mc_muted', String(next));
      if (!next) {
        mcAudio.playPop();
      }
      return next;
    });
  }, []);

  // Update body class for global theming: strictly never apply on portal routes
  useEffect(() => {
    if (isMinecraftMode && !isPortalRoute) {
      document.body.classList.add('minecraft-mode');
    } else {
      document.body.classList.remove('minecraft-mode');
    }
  }, [isMinecraftMode, isPortalRoute]);

  // Sync mute state on mount
  useEffect(() => {
    mcAudio.setMuted(isMuted);
  }, [isMuted]);

  // Select hotbar slot
  const setActiveHotbarSlot = useCallback((slot: number) => {
    setActiveHotbarSlotState(slot);
    mcAudio.playPop();
  }, []);

  // Trigger advancement
  const triggerAdvancement = useCallback((title: string, subtitle: string = 'Challenge Completed!', icon: string = '🏆') => {
    const id = Date.now().toString();
    const newAdvancement: AdvancementData = { id, title, subtitle, icon };
    setAdvancements((prev) => [...prev, newAdvancement]);
    mcAudio.playLevelUp();

    setTimeout(() => {
      setAdvancements((prev) => prev.filter((a) => a.id !== id));
    }, 4500);
  }, []);

  const removeAdvancement = useCallback((id: string) => {
    setAdvancements((prev) => prev.filter((a) => a.id !== id));
  }, []);

  // Initial welcome advancement on first load
  useEffect(() => {
    if (isMinecraftMode) {
      const timer = setTimeout(() => {
        triggerAdvancement('Taking Inventory', 'Welcome to PixelRush: Minecraft Edition!', '⛏️');
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [isMinecraftMode, triggerAdvancement]);

  // Global click sound effect in Minecraft Mode
  useEffect(() => {
    if (!isMinecraftMode) return;

    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.closest('button') ||
        target.closest('a') ||
        target.classList.contains('mc-button') ||
        target.classList.contains('mc-hotbar-slot')
      ) {
        mcAudio.playClick();
      }
    };

    window.addEventListener('click', handleGlobalClick);
    return () => window.removeEventListener('click', handleGlobalClick);
  }, [isMinecraftMode]);

  return (
    <MinecraftContext.Provider
      value={{
        isMinecraftMode,
        toggleMinecraftMode,
        isMuted,
        toggleMute,
        activeHotbarSlot,
        setActiveHotbarSlot,
        advancements,
        triggerAdvancement,
        removeAdvancement,
        isPortalRoute,
      }}
    >
      {children}
    </MinecraftContext.Provider>
  );
};

export const useMinecraft = (): MinecraftContextType => {
  const context = useContext(MinecraftContext);
  if (!context) {
    throw new Error('useMinecraft must be used within a MinecraftProvider');
  }
  return context;
};
