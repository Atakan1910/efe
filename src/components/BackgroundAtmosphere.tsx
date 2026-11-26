import React from 'react';

const DUST_MOTES = [
  { left: '14%', top: '26%', size: 2.5, delay: '0s', duration: '12s' },
  { left: '24%', top: '68%', size: 3, delay: '2.2s', duration: '14s' },
  { left: '78%', top: '22%', size: 2.5, delay: '1.1s', duration: '11s' },
  { left: '84%', top: '62%', size: 3, delay: '3.4s', duration: '15s' },
  { left: '36%', top: '18%', size: 2, delay: '4.5s', duration: '13s' },
  { left: '66%', top: '74%', size: 2.5, delay: '0.8s', duration: '12.5s' },
];

export const BackgroundAtmosphere: React.FC = () => {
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
            'radial-gradient(circle at 50% 45%, #E7CBD2 0%, #D9B6BE 44%, #C79AA5 100%)',
        }}
      />

      {/* Kalp kavanoz arkasında yumuşak sıcak pudra & mum ışığı halesi */}
      <div
        className="absolute left-1/2 top-[48%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[540px] sm:w-[540px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,246,238,0.42) 0%, rgba(232,184,109,0.16) 45%, rgba(217,182,190,0) 74%)',
        }}
      />

      {/* Alt masa düzlemi gölgesi */}
      <div
        className="absolute inset-x-0 bottom-0 h-[32dvh]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(217,182,190,0) 0%, rgba(188,139,151,0.34) 48%, rgba(164,113,126,0.52) 100%)',
        }}
      />

      {/* Kavanoz altı sıcak gül-altın yansıma */}
      <div
        className="absolute left-1/2 top-[67%] h-24 w-72 -translate-x-1/2 rounded-full blur-2xl sm:top-[69%] sm:w-96"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(245,214,158,0.35) 0%, rgba(184,107,99,0.18) 48%, transparent 75%)',
        }}
      />

      {/* İnce pudra ışığı zerrecikleri */}
      {DUST_MOTES.map((mote, index) => (
        <span
          key={index}
          className="ambient-mote absolute rounded-full bg-[#FFF7EE]"
          style={{
            left: mote.left,
            top: mote.top,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            animationDelay: mote.delay,
            animationDuration: mote.duration,
            opacity: 0.28,
          }}
        />
      ))}

      {/* %3.5 opaklıkta kadifemsi kağıt/film greni dokusu */}
      <div className="grain-overlay absolute inset-0 opacity-[0.036] mix-blend-multiply" />
    </div>
  );
};
