import React, { useState } from 'react';
import { useMinecraft } from '../../context/MinecraftContext';
import { mcAudio } from '../../services/MinecraftSoundService';

const SPLASH_QUOTES = [
  'CodingGita Edition!',
  'Now with 100% more Redstone!',
  'Figma to Bedrock in 36 hours!',
  "Don't dig straight down into bugs!",
  'Crafting interfaces since 2026!',
  'Watch out for Creepers in your PRs!',
  'Diamonds found at Y=-58!',
  'Never waste diamonds on a hoe!',
  'Eat Golden Apples, write clean CSS!',
  'Powered by Redstone Repeaters!',
  'Respawn point set!',
  'Pixelated perfection!',
];

export const MinecraftSplashText: React.FC = () => {
  const { isMinecraftMode } = useMinecraft();
  const [index, setIndex] = useState<number>(0);

  if (!isMinecraftMode) return null;

  const handleClick = () => {
    mcAudio.playPop();
    setIndex((prev) => (prev + 1) % SPLASH_QUOTES.length);
  };

  return (
    <div
      className="mc-splash-text"
      onClick={handleClick}
      title="Click to cycle splash quote!"
      style={{
        position: 'absolute',
        right: 'clamp(-22px, -1.8vw, -8px)',
        bottom: 'clamp(-18px, -2vh, -10px)',
        transformOrigin: 'center center',
      }}
    >
      {SPLASH_QUOTES[index]}
    </div>
  );
};
