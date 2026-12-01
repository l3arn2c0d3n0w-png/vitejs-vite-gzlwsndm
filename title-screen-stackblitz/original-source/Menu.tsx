import { useEffect, useRef, useState } from 'react';
import { audio } from '@/game/audio';

export interface MenuItem { id: string; label: string; hint?: string; disabled?: boolean; action: () => void }

/** Keyboard + pointer menu with a JRPG-style blade cursor. */
export function Menu({ items, active = true, className = '' }: { items: MenuItem[]; active?: boolean; className?: string }) {
  const [sel, setSel] = useState(() => Math.max(0, items.findIndex((i) => !i.disabled)));
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const selRef = useRef(sel);
  selRef.current = sel;

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      const list = itemsRef.current;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 's' || e.key === 'w') {
        e.preventDefault();
        const dir = e.key === 'ArrowDown' || e.key === 's' ? 1 : -1;
        let n = selRef.current;
        for (let i = 0; i < list.length; i++) {
          n = (n + dir + list.length) % list.length;
          if (!list[n].disabled) break;
        }
        setSel(n); audio.ui('move');
      } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'z') {
        e.preventDefault();
        const it = list[selRef.current];
        if (it && !it.disabled) { audio.ui('select'); it.action(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  return (
    <div className={`flex flex-col ${className}`} role="menu">
      {items.map((it, i) => (
        <button key={it.id} data-testid={`button-${it.id}`} role="menuitem" disabled={it.disabled}
          onMouseEnter={() => { if (!it.disabled && sel !== i) { setSel(i); audio.ui('move'); } }}
          onClick={() => { if (!it.disabled) { audio.start(); audio.ui('select'); it.action(); } }}
          className={`group relative text-left pl-8 pr-4 py-1.5 transition-all duration-200 ${it.disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
          <span className={`absolute left-0 top-1/2 -translate-y-1/2 transition-all duration-200 ${sel === i && !it.disabled ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'}`}>
            <svg width="20" height="10" viewBox="0 0 20 10" className="pixelated" shapeRendering="crispEdges">
              <rect x="0" y="4" width="3" height="2" fill="#6b2925" /><rect x="3" y="2" width="2" height="6" fill="#b8925a" />
              <rect x="5" y="4" width="12" height="2" fill="#d8d2c4" /><rect x="5" y="4" width="12" height="1" fill="#f1ece0" /><rect x="17" y="4" width="2" height="1" fill="#d8d2c4" />
            </svg>
          </span>
          <span className={`font-fell text-[1.6rem] leading-none tracking-wide transition-all duration-200 inline-block ${it.disabled
            ? 'text-[#5d4c3e]'
            : sel === i ? 'text-[#f3e2bd] translate-x-1 [text-shadow:0_0_18px_rgba(216,137,74,.45),0_2px_0_#2a120e]' : 'text-[#b9a07c] [text-shadow:0_2px_0_#1a0f0c]'}`}>
            {it.label}
          </span>
          {it.hint && <span className="block font-pixel text-[9px] uppercase tracking-widest text-[#6e5a48] mt-1">{it.hint}</span>}
        </button>
      ))}
    </div>
  );
}
