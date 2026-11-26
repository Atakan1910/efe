import React from 'react';

const DUST_MOTES = [
  { left: '14%', top: '26%', size: 2, delay: '0s', duration: '12s' },
  { left: '24%', top: '68%', size: 2.5, delay: '2.2s', duration: '14s' },
  { left: '78%', top: '22%', size: 2, delay: '1.1s', duration: '11s' },
  { left: '84%', top: '62%', size: 2.5, delay: '3.4s', duration: '15s' },
  { left: '36%', top: '18%', size: 1.5, delay: '4.5s', duration: '13s' },
  { left: '66%', top: '74%', size: 2, delay: '0.8s', duration: '12.5s' },
];

export const BackgroundAtmosphere: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      {/* Gece kadifesi derinlik gradyanı */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, #16141A 0%, #101016 42%, #0B0C10 100%)',
        }}
      />

      {/* Kavanoz arkasında çok yumuşak mum ışığı ve ay ışığı halesi */}
      <div
        className="absolute left-1/2 top-[48%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[520px] sm:w-[520px]"
        style={{
          background:
            'radial-gradient(circle, rgba(232,184,109,0.085) 0%, rgba(137,168,194,0.045) 45%, rgba(11,12,16,0) 74%)',
        }}
      />

      {/* Loş çalışma masası yüzeyi ve derinlik ufku */}
      <div
        className="absolute inset-x-0 bottom-0 h-[32dvh]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(11,12,16,0) 0%, rgba(17,15,20,0.62) 44%, rgba(8,8,11,0.92) 100%)',
        }}
      />

      {/* Masa üstünde kavanozun altına düşen sıcak cam yansıması */}
      <div
        className="absolute left-1/2 top-[67%] h-24 w-72 -translate-x-1/2 rounded-full blur-2xl sm:top-[69%] sm:w-96"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(232,184,109,0.11) 0%, rgba(137,168,194,0.05) 48%, transparent 75%)',
        }}
      />

      {/* Çok hafif gece toz zerrecikleri */}
      {DUST_MOTES.map((mote, index) => (
        <span
          key={index}
          className="ambient-mote absolute rounded-full bg-[#F5D69E]"
          style={{
            left: mote.left,
            top: mote.top,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            animationDelay: mote.delay,
            animationDuration: mote.duration,
            opacity: 0.12,
          }}
        />
      ))}

      {/* %3.5 opaklıkta film greni dokusu */}
      <div className="grain-overlay absolute inset-0 opacity-[0.036] mix-blend-overlay" />
    </div>
  );
};
