import React from 'react';
import { ScreenEffectsCanvas } from './ScreenEffectsCanvas';

interface BackgroundAtmosphereProps {
  burstTrigger?: number;
}

export const BackgroundAtmosphere: React.FC<BackgroundAtmosphereProps> = ({
  burstTrigger = 0,
}) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      {/* Yumuşak toz pembe derinlik gradyanı */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, #E9CDD3 0%, #D9B6BE 44%, #C495A1 100%)',
        }}
      />

      {/* Kalp kavanoz arkasında yumuşak sıcak pudra & mum ışığı halesi */}
      <div
        className="absolute left-1/2 top-[48%] h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[620px] sm:w-[620px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,246,238,0.48) 0%, rgba(232,184,109,0.2) 45%, rgba(217,182,190,0) 74%)',
        }}
      />

      {/* Alt masa düzlemi gölgesi */}
      <div
        className="absolute inset-x-0 bottom-0 h-[34dvh]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(217,182,190,0) 0%, rgba(188,139,151,0.34) 48%, rgba(164,113,126,0.52) 100%)',
        }}
      />

      {/* Kavanoz altı sıcak gül-altın yansıma */}
      <div
        className="absolute left-1/2 top-[68%] h-28 w-80 -translate-x-1/2 rounded-full blur-2xl sm:top-[70%] sm:w-[440px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(245,214,158,0.38) 0%, rgba(184,107,99,0.2) 48%, transparent 75%)',
        }}
      />

      {/* %3.5 opaklıkta kadifemsi kağıt/film greni dokusu */}
      <div className="grain-overlay absolute inset-0 opacity-[0.036] mix-blend-multiply" />

      {/* Tüm ekranı dolduran interaktif JS ışık küreleri, kalp kıvılcımları ve imleç izi */}
      <ScreenEffectsCanvas burstTrigger={burstTrigger} />
    </div>
  );
};
