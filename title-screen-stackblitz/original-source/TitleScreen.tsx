import { useMemo } from 'react';
import { Menu } from './Menu';

export function TitleScreen({ onNewGame, onSettings, leaving, menuActive }: { onNewGame: () => void; onSettings: () => void; leaving: boolean; menuActive: boolean }) {
  const ash = useMemo(() => Array.from({ length: 6 }, (_, i) => ({
    left: `${(i * 37 + 11) % 100}%`, delay: `${(i * 1.7) % 12}s`, dur: `${11 + (i % 5) * 2.3}s`, op: 0.4 + (i % 3) * 0.2,
  })), []);

  return (
    <div data-testid="screen-title" className={`absolute inset-0 overflow-hidden bg-[#140c0a] transition-opacity duration-[1400ms] ${leaving ? 'opacity-0' : 'opacity-100'}`}>
      <img src={`${import.meta.env.BASE_URL}title-bg.png`} alt="Greymoor beneath a red evening sky"
        className="absolute inset-0 w-full h-full object-cover pixelated"
        style={{ filter: 'saturate(0.7) sepia(0.12)' }} />
      <div className="absolute inset-0 bg-gradient-to-t from-[#120a08]/90 via-[#120a08]/15 to-[#2a0e0a]/10" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#120a08]/75 via-[#120a08]/20 to-transparent" />
      {ash.map((a, i) => (
        <span key={i} className="ash" style={{ left: a.left, animationDelay: a.delay, animationDuration: a.dur, opacity: a.op }} />
      ))}
      <div className="vignette" />

      <div className="relative z-10 h-full flex flex-col justify-between px-6 sm:px-14 py-10 sm:py-14">
        <div className="rise" style={{ animationDelay: '.3s' }}>
          <p className="font-pixel text-[10px] tracking-[0.45em] uppercase text-[#a8584a]">The Border March, Year 412</p>
        </div>

        <div className="max-w-2xl">
          <h1 data-testid="text-title" className="font-fell text-[#efdcb4] leading-[0.82] rise [text-shadow:0_4px_0_#2a120e,0_0_40px_rgba(120,30,20,.55)]" style={{ animationDelay: '.6s' }}>
            <span className="block text-[clamp(1.1rem,2.4vw,1.6rem)] tracking-[0.5em] text-[#b98d62] mb-3">Ashes</span>
            <span className="block text-[clamp(1rem,2vw,1.3rem)] tracking-[0.35em] text-[#8f6a4c] mb-1 italic">of the</span>
            <span className="block text-[clamp(3.6rem,11vw,8.5rem)] tracking-[0.04em]">Crown</span>
          </h1>
          <div className="h-px w-56 bg-gradient-to-r from-[#8a3a30] to-transparent my-6 rise" style={{ animationDelay: '.9s' }} />
          <p className="font-serif italic text-[#a8927a] max-w-sm text-[15px] leading-relaxed rise" style={{ animationDelay: '1.1s' }}>
            The war has not reached Greymoor yet. Only its soldiers have.
          </p>
          <div className="mt-8 rise" style={{ animationDelay: '1.4s' }}>
            <Menu active={menuActive && !leaving} items={[
              { id: 'new-game', label: 'New Game', action: onNewGame },
              { id: 'continue', label: 'Continue', hint: 'No chronicle recorded', disabled: true, action: () => undefined },
              { id: 'settings', label: 'Settings', action: onSettings },
            ]} />
          </div>
        </div>

        <div className="flex items-end justify-between font-pixel text-[9px] uppercase tracking-widest text-[#6e5a48] rise" style={{ animationDelay: '1.8s' }}>
          <span>Arrows / Enter to choose</span>
          <span className="flick hidden sm:inline">Press Enter</span>
          <span>Working title</span>
        </div>
      </div>
    </div>
  );
}
