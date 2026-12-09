import React from 'react';
import { RailwayTimelineCanvas } from './minecraft/RailwayTimelineCanvas';

export const EventTimeline: React.FC = () => {
  return (
    <section
      id="timeline"
      style={{
        position: 'relative',
        width: '100%',
        backgroundColor: '#0a0806',
        borderTop: '4px solid #000000',
        borderBottom: '4px solid #000000',
      }}
      aria-label="Minecraft Railway Event Timeline"
    >
      <RailwayTimelineCanvas />
    </section>
  );
};
