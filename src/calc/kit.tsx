import React from 'react';
import {Easing, interpolate} from 'remotion';

// Общие детали трёх рилсов «налог 10% через калькулятор» (04.12.2026).
export const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const OUT = Easing.bezier(0.16, 1, 0.3, 1), POP = Easing.bezier(0.34, 1.56, 0.64, 1);
export const ease = (t: number, a: number, b: number, e = OUT) => interpolate(t, [a, b], [0, 1], {...cl, easing: e});
export const YEL = '#FFD23F', ORG = '#FF9F0A', RED = '#FF3B30', GRN = '#30D158';
export const IT = 'Inter Tight', EMO = 'Apple Color Emoji';

export type Word = {w: string; t0: number; t1: number; k?: boolean};

// iOS-калькулятор, нарисованный кодом
const KEYS = [['⌫', '+/−', '%', '÷'], ['7', '8', '9', '×'], ['4', '5', '6', '−'], ['1', '2', '3', '+'], ['▦', '0', ',', '=']];
export const Calc: React.FC<{expr?: string; value: string; press?: string; w?: number; valueColor?: string}> = ({expr = '', value, press, w = 620, valueColor = '#fff'}) => {
  const s = w / 620;
  const len = value.replace(/\s/g, '').length;
  const fs = (len > 9 ? 92 : len > 7 ? 112 : 140) * s;
  return (
    <div style={{width: w, padding: 26 * s, borderRadius: 70 * s, background: '#000', boxShadow: `0 40px 90px rgba(0,0,0,.55), 0 0 0 ${5 * s}px #1c1c1e, 0 0 0 ${9 * s}px #3a3a3c`}}>
      <div style={{height: 330 * s, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'flex-end', padding: `0 ${14 * s}px ${18 * s}px`}}>
        <div style={{fontFamily: IT, fontWeight: 500, fontSize: 38 * s, color: '#8e8e93', minHeight: 48 * s, whiteSpace: 'nowrap'}}>{expr}</div>
        <div style={{fontFamily: IT, fontWeight: 300, fontSize: fs, color: valueColor, lineHeight: 1.05, whiteSpace: 'nowrap', letterSpacing: -2 * s}}>{value}</div>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 * s}}>
        {KEYS.flat().map((k) => {
          const op = '÷×−+='.includes(k), top = ['⌫', '+/−', '%'].includes(k);
          const on = press === k;
          const bg = op ? (on ? '#FCC78A' : ORG) : top ? (on ? '#d4d4d2' : '#5c5c5e') : on ? '#737373' : '#2a2a2c';
          return <div key={k} style={{height: 118 * s, borderRadius: 60 * s, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: IT, fontWeight: op ? 500 : 500, fontSize: (op ? 62 : top ? 40 : 52) * s, color: '#fff', transform: `scale(${on ? 0.94 : 1})`}}>{k}</div>;
        })}
      </div>
    </div>
  );
};

// Счётчик с пробелами-тысячами
export const fmt = (n: number, dec = 0) => {
  const [i, d] = n.toFixed(dec).split('.');
  return i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (d ? ',' + d : '');
};

// Сегменты склейки → время начала каждого куска в итоговом ролике (для «наездов» на стыках)
export const cutStarts = (segs: number[][]) => {
  const out: number[] = []; let acc = 0;
  for (const [s, e] of segs) { out.push(acc); acc += e - s; }
  return out;
};

// Слова → фразы по 1–3 слова (рвём по знакам препинания)
export const chunk = (words: Word[], max = 3) => {
  const res: Word[][] = []; let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= max || /[.,?!:]$/.test(w.w)) { res.push(cur); cur = []; }
  }
  if (cur.length) res.push(cur);
  return res;
};
const clean = (s: string) => s.replace(/[.,?!:]+$/, '');
export const isKey = (w: string, extra: RegExp) => /\d/.test(w) || extra.test(w.toLowerCase());

// Субтитры: фраза целиком, текущее слово подпрыгивает, ключевые слова — цветом
export const Subs: React.FC<{T: number; words: Word[]; top: number; keyRe: RegExp; size?: number; max?: number; color?: string; keyColor?: string; box?: boolean; upper?: boolean; left?: number}> = (
  {left = 50, T, words, top, keyRe, size = 78, max = 3, color = '#fff', keyColor = YEL, box = false, upper = false}) => {
  const ch = chunk(words, max);
  const c = ch.find((g, i) => T >= g[0].t0 - 0.05 && T < (ch[i + 1]?.[0].t0 ?? g[g.length - 1].t1 + 0.6) - 0.05 && T < g[g.length - 1].t1 + 0.6);
  if (!c) return null;
  const a = ease(T, c[0].t0 - 0.05, c[0].t0 + 0.12, POP);
  return (
    <div style={{position: 'absolute', top, left, right: 50, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px',
      transform: `scale(${0.85 + 0.15 * a})`, opacity: a}}>
      {c.map((w, i) => {
        const on = T >= w.t0 - 0.03, k = isKey(w.w, keyRe);
        const pop = ease(T, w.t0 - 0.03, w.t0 + 0.1, POP);
        const txt = upper ? clean(w.w).toUpperCase() : clean(w.w);
        return <span key={i} style={{fontFamily: IT, fontWeight: 900, fontSize: size * (k ? 1.12 : 1), lineHeight: 1.15, letterSpacing: -1,
          color: k ? (box ? '#111' : keyColor) : color, opacity: on ? 1 : 0.45,
          background: k && box ? keyColor : 'transparent', borderRadius: 14, padding: k && box ? '0 14px' : 0,
          transform: `translateY(${(1 - pop) * 14}px) scale(${on ? 1 : 0.96})`, display: 'inline-block',
          textShadow: box && k ? 'none' : '0 4px 0 rgba(0,0,0,.55), 0 0 24px rgba(0,0,0,.55), 0 0 4px rgba(0,0,0,.9)'}}>{txt}</span>;
      })}
    </div>
  );
};

// Видео-вставка с подгонкой скорости: в момент out (сек ролика) показываем src (сек исходника)
export type Map = {t0: number; t1: number; s0: number; s1: number};

// музыка: тихо под голосом, чуть громче к концу, плавное затухание
export const musicVol = (fps: number, cta0: number, dur: number) => (x: number) =>
  interpolate(x / fps, [0, 0.6, cta0, cta0 + 0.5, dur - 1.0, dur], [0, 0.1, 0.1, 0.12, 0.12, 0], cl);
// звуки призыва: карточка выезжает + щелчок на кодовом слове
export const CTA_SFX = (t: number): [number, string, number][] => [[t, 'pop-warm.wav', 0.45], [t + 0.75, 'tick-soft.wav', 0.2]];

