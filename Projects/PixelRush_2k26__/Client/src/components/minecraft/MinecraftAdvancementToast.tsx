import React from 'react';
import { useMinecraft } from '../../context/MinecraftContext';

export const MinecraftAdvancementToast: React.FC = () => {
  const { isMinecraftMode, advancements, removeAdvancement, isPortalRoute } = useMinecraft();

  if (!isMinecraftMode || isPortalRoute || advancements.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 999999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        pointerEvents: 'none',
      }}
    >
      {advancements.map((adv) => (
        <div
          key={adv.id}
          className="mc-advancement-toast"
          onClick={() => removeAdvancement(adv.id)}
          style={{ pointerEvents: 'auto', cursor: 'pointer' }}
          title="Click to dismiss"
        >
          {/* Pixel Icon Box */}
          <div
            className="mc-slot"
            style={{
              width: '36px',
              height: '36px',
              fontSize: '18px',
              flexShrink: 0,
            }}
          >
            {adv.icon || '🏆'}
          </div>

          {/* Text Container */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="mc-advancement-banner">ADVANCEMENT MADE!</span>
            <span className="mc-advancement-title">{adv.title}</span>
            <span
              style={{
                fontFamily: 'var(--mc-font)',
                fontSize: '8.5px',
                color: '#AAAAAA',
                marginTop: '3px',
                textShadow: '1px 1px 0px #000000',
              }}
            >
              {adv.subtitle}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
