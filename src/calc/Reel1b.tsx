import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import D from './r1.json';
import {chunk, cutStarts, ease, cl, POP, OUT, Word, Map, musicVol, CTA_SFX} from './kit';
export {musicVol, CTA_SFX};

// №1 v2 — лёгкий монтаж по образцу (05.12.2026): эксперт на весь экран в тёплой обработке,
// сверху маленькая белая подпись + крупное жёлтое слово Oswald с тонким подчёркиванием, аккуратные субтитры Montserrat,
// вставки настоящего калькулятора и стоковых видео Pexels, заголовок только в начале, в конце призыв «ЦЕНА».
const R = D as unknown as {words: Word[]; dur: number; segs: number[][]};
// 06.12: эксперт договаривает до конца, призыв выезжает карточкой поверх неё с «Меня зовут…»
const SPEECH_END = 43.35;
const CTA0 = 37.6;
export const DUR1B = SPEECH_END;
const P = (f: string) => staticFile(`projects/calc/${f}`);
const Y = '#F7C948', CREAM = '#F2EEE6', INK = '#1d1d1f';
const OSW = 'Oswald', MON = 'Montserrat';
const WORDS = R.words.filter((w) => w.t0 < SPEECH_END);

const CALC: Map[] = [
  {t0: 10.9, t1: 13.05, s0: 3.4, s1: 6.05}, {t0: 13.05, t1: 17.6, s0: 6.05, s1: 11.49},
  {t0: 22.6, t1: 27.93, s0: 18.4, s1: 22.05}, {t0: 27.93, t1: 33.3, s0: 22.05, s1: 27.4},
];
const STOCK: [number, number, string][] = [[4.25, 7.25, 'st_6540258.mp4'], [7.25, 10.9, 'st_6698945.mp4'], [19.75, 21.3, 'st_6948585.mp4'], [33.35, 37.6, 'st_6201679.mp4']];
// подписи сверху: [с, по, маленькая, крупная]
const LABELS: [number, number, string, string][] = [
  [4.25, 7.25, 'средний чек', '20 000 ₸'],
  [7.25, 10.9, 'как думают многие', '+ 10%'],
  [17.6, 19.75, 'в итоге', 'минус 200 ₸'],
  [19.75, 22.6, 'а как', 'правильно?'],
  [33.35, 37.6, 'цена с учётом', 'налога'],
  [37.6, SPEECH_END + 1, 'финансист', 'Сымбат'],
];
const SFX: [number, string, number][] = [
  ...[4.25, 7.25, 19.75, 33.35].map((t) => [t - 0.3, 'woosh-air.wav', 0.07] as [number, string, number]),
  [10.9, 'tick-soft.wav', 0.16], [22.6, 'tick-soft.wav', 0.16],
  [13.05, 'tick-soft.wav', 0.18], [16.75, 'tick-soft.wav', 0.18], [27.93, 'tick-soft.wav', 0.18], [32.27, 'shimmer.wav', 0.25],
  [17.6, 'pop-warm.wav', 0.4],
  ...CTA_SFX(CTA0),
];

// подпись в стиле образца
export const Label: React.FC<{T: number; a: number; b: number; small: string; big: string; top?: number; dark?: boolean}> = ({T, a, b, small, big, top = 330, dark}) => {
  const i = ease(T, a, a + 0.3), o = 1 - ease(T, b - 0.2, b);
  const line = ease(T, a + 0.15, a + 0.55);
  return <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: i * o}}>
    <div style={{fontFamily: OSW, fontWeight: 500, fontSize: 40, letterSpacing: 1, color: dark ? INK : '#fff', textTransform: 'uppercase', textShadow: dark ? 'none' : '0 2px 14px rgba(0,0,0,.45)',
      transform: `translateY(${(1 - i) * 16}px)`}}>{small}</div>
    <div style={{fontFamily: OSW, fontWeight: 700, fontSize: 104, lineHeight: 1.05, color: Y, textTransform: 'uppercase', textShadow: dark ? 'none' : '0 3px 22px rgba(0,0,0,.4)',
      transform: `translateY(${(1 - i) * 26}px) scale(${0.94 + 0.06 * i})`}}>{big}</div>
    <div style={{height: 5, width: 300 * line, background: Y, borderRadius: 3, marginTop: 4, boxShadow: dark ? 'none' : '0 2px 10px rgba(0,0,0,.3)'}} />
  </div>;
};

// аккуратные субтитры фразами
const Caps: React.FC<{T: number; top: number; dark?: boolean}> = ({T, top, dark}) => {
  const ch = chunk(WORDS, 3);
  const c = ch.find((g, i) => T >= g[0].t0 - 0.05 && T < Math.min((ch[i + 1]?.[0].t0 ?? 99) - 0.05, g[g.length - 1].t1 + 0.5));
  if (!c) return null;
  return <div style={{position: 'absolute', top, left: 70, right: 70, textAlign: 'center', fontFamily: MON, fontWeight: 600, fontSize: 52, lineHeight: 1.2,
    color: dark ? INK : '#fff', textShadow: dark ? 'none' : '0 2px 3px rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.35)'}}>
    {c.map((w, i) => <span key={i} style={{opacity: T >= w.t0 - 0.03 ? 1 : 0, marginRight: 14}}>{w.w}</span>)}
  </div>;
};

export const Reel1b: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const T = f / fps;
  const fr = (s: number) => Math.round(s * fps);
  const starts = cutStarts(R.segs);
  const segI = starts.filter((s) => T >= s).length - 1;
  const zoom = (segI % 2 ? 1.07 : 1.0) * (1 + 0.006 * (T - starts[segI]));
  const calc = CALC.some((m) => T >= m.t0 && T < m.t1);
  const stock = STOCK.some(([a, b]) => T >= a && T < b);
  const cta = T >= CTA0;
  const music = musicVol(fps, CTA0, DUR1B);
  // хук
  const h1 = ease(T, 0.1, 0.45), h2 = ease(T, 0.35, 0.75, POP), h3 = ease(T, 0.9, 1.3), hOut = 1 - ease(T, 3.7, 4.1);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={P('beat.mp3')} volume={music} />
      {SFX.map(([t, s, v], i) => <Sequence key={i} from={fr(t)}><Audio src={staticFile(`sfx/${s}`)} volume={v} /></Sequence>)}

      {/* эксперт: цвет + мягкое свечение кожи + виньетка */}
      <Sequence durationInFrames={fr(SPEECH_END)}>
        <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '50% 38%'}}>
          <OffthreadVideo src={P('a3678_v2.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.07) saturate(1.12) brightness(1.04)'}} />
          <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.22}}>
            <OffthreadVideo src={P('a3678_v2.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(14px) brightness(.9)'}} />
          </AbsoluteFill>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,186,120,.10), rgba(255,140,80,.06))', mixBlendMode: 'soft-light'}} />
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{background: 'radial-gradient(75% 60% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,.42) 100%)'}} />

      {STOCK.map(([a, b, s], i) => (
        <Sequence key={i} from={fr(a)} durationInFrames={fr(b) - fr(a)}>
          <AbsoluteFill style={{transform: `scale(${1.04 + 0.03 * ((T - a) / (b - a))})`}}>
            <OffthreadVideo src={P(s)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.05) saturate(1.05)'}} />
          </AbsoluteFill>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.35), rgba(0,0,0,0) 35%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45))'}} />
        </Sequence>
      ))}
      {CALC.map((m, i) => (
        <Sequence key={i} from={fr(m.t0)} durationInFrames={fr(m.t1) - fr(m.t0)}>
          <AbsoluteFill style={{background: '#000'}}>
            <OffthreadVideo src={P('calc_p.mp4')} muted startFrom={fr(m.s0)} playbackRate={(m.s1 - m.s0) / (m.t1 - m.t0)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          </AbsoluteFill>
        </Sequence>
      ))}
      {calc && <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 70%, rgba(0,0,0,.85) 82%)'}} />}

      {/* хук только в начале */}
      {T < 4.1 && <div style={{position: 'absolute', top: 330, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: hOut}}>
        <div style={{fontFamily: OSW, fontWeight: 500, fontSize: 46, letterSpacing: 2, color: '#fff', textShadow: '0 2px 14px rgba(0,0,0,.5)', opacity: h1, transform: `translateY(${(1 - h1) * 20}px)`}}>КАК ДОБАВИТЬ К ЦЕНЕ</div>
        <div style={{fontFamily: OSW, fontWeight: 700, fontSize: 150, lineHeight: 1.0, color: Y, textShadow: '0 4px 26px rgba(0,0,0,.45)', opacity: Math.min(1, h2 * 1.3), transform: `scale(${0.8 + 0.2 * h2})`}}>10% НАЛОГА</div>
        <div style={{height: 6, width: 560 * h3, background: Y, borderRadius: 3, margin: '6px 0 14px'}} />
        <div style={{fontFamily: OSW, fontWeight: 500, fontSize: 46, letterSpacing: 2, color: '#fff', textShadow: '0 2px 14px rgba(0,0,0,.5)', opacity: h3}}>И НЕ УЙТИ В МИНУС</div>
      </div>}
      {LABELS.map(([a, b, s, bg], i) => T >= a && T < b ? <Label key={i} T={T} a={a} b={b} small={s} big={bg} /> : null)}

      {!cta && <Caps T={T} top={calc ? 1620 : 1270} />}

      {/* призыв — карточка поверх эксперта, пока она договаривает */}
      {cta && <CtaOverlay T={T - CTA0} />}
    </AbsoluteFill>
  );
};

export type CtaText = {q: string; write: string; word: string; tail: string; pre: string; hl: string; post?: string; qSize?: number};
export const CTA_RU: CtaText = {q: 'Хотите узнать, сколько вы теряете на налогах за год?', write: 'Напишите в комментариях', word: '«ЦЕНА»', tail: 'и я пришлю калькулятор —', pre: 'он сам посчитает ', hl: 'правильную цену'};
export const CtaCard: React.FC<{T: number; tx?: CtaText}> = ({T, tx = CTA_RU}) => {
  const a1 = ease(T, 0.15, 0.55), a2 = ease(T, 1.2, 1.6, POP), a3 = ease(T, 2.4, 2.8), draw = ease(T, 0.3, 1.6, OUT);
  return <>
    <div style={{position: 'absolute', top: 210, left: 80, right: 80, textAlign: 'center', fontFamily: OSW, fontWeight: 600, fontSize: tx.qSize ?? 70, lineHeight: 1.12, color: INK, textTransform: 'uppercase',
      opacity: a1, transform: `translateY(${(1 - a1) * 24}px)`}}>{tx.q}</div>
    {/* линейный калькулятор */}
    <svg width={340} height={440} viewBox="0 0 340 440" style={{position: 'absolute', left: 370, top: 560}}>
      <g fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1400} strokeDashoffset={1400 * (1 - draw)}>
        <rect x={20} y={10} width={300} height={420} rx={34} />
        <rect x={55} y={50} width={230} height={90} rx={14} />
        {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={55 + c * 82} y={170 + r * 62} width={62} height={44} rx={12} />))}
      </g>
      <text x={268} y={112} textAnchor="end" fontFamily={OSW} fontWeight={700} fontSize={52} fill={Y} opacity={draw}>₸ ?</text>
    </svg>
    <div style={{position: 'absolute', top: 1060, left: 0, right: 0, textAlign: 'center', opacity: a2}}>
      <div style={{fontFamily: MON, fontWeight: 600, fontSize: 50, color: INK}}>{tx.write}</div>
      <div style={{display: 'inline-block', marginTop: 22, fontFamily: OSW, fontWeight: 700, fontSize: 150, lineHeight: 1, color: INK, background: Y, padding: '14px 56px 22px', borderRadius: 26,
        transform: `scale(${0.7 + 0.3 * a2}) rotate(${-2 * a2}deg)`, boxShadow: '0 18px 40px rgba(0,0,0,.12)'}}>{tx.word}</div>
    </div>
    <div style={{position: 'absolute', top: 1470, left: 90, right: 90, textAlign: 'center', fontFamily: MON, fontWeight: 600, fontSize: 46, lineHeight: 1.3, color: INK, opacity: a3, transform: `translateY(${(1 - a3) * 20}px)`}}>
      {tx.tail}<br />{tx.pre}<span style={{background: Y, padding: '0 10px', borderRadius: 8, whiteSpace: 'nowrap'}}>{tx.hl}</span>{tx.post ?? ''}</div>
  </>;
};

// призыв поверх эксперта (06.12): светлая карточка в нижней половине, над интерфейсом Instagram
export const CtaOverlay: React.FC<{T: number; tx?: CtaText; top?: number}> = ({T, tx = CTA_RU, top = 1100}) => {
  const a = ease(T, 0, 0.45, OUT), b = ease(T, 0.7, 1.05, POP), c = ease(T, 1.4, 1.8);
  const pulse = 1 + 0.025 * Math.sin(Math.max(0, T - 1.2) * 4);
  return <div style={{position: 'absolute', left: 56, right: 56, top, background: 'rgba(242,238,230,.97)', borderRadius: 38, padding: '34px 40px 36px',
    boxShadow: '0 26px 70px rgba(0,0,0,.45)', textAlign: 'center', opacity: Math.min(1, a * 1.3), transform: `translateY(${(1 - a) * 140}px)`}}>
    <div style={{fontFamily: OSW, fontWeight: 600, fontSize: tx.qSize ? Math.round(tx.qSize * 0.7) : 50, lineHeight: 1.12, color: INK, textTransform: 'uppercase'}}>{tx.q}</div>
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, marginTop: 24, opacity: Math.min(1, b * 1.4)}}>
      <div style={{fontFamily: MON, fontWeight: 600, fontSize: 36, lineHeight: 1.15, color: INK, textAlign: 'right', maxWidth: 360}}>{tx.write}</div>
      <div style={{fontFamily: OSW, fontWeight: 700, fontSize: 104, lineHeight: 1, color: INK, background: Y, padding: '8px 34px 14px', borderRadius: 22,
        transform: `scale(${(0.7 + 0.3 * b) * pulse}) rotate(${-2 * b}deg)`, boxShadow: '0 12px 30px rgba(0,0,0,.15)'}}>{tx.word}</div>
    </div>
    <div style={{marginTop: 24, fontFamily: MON, fontWeight: 600, fontSize: 34, lineHeight: 1.3, color: INK, opacity: c, transform: `translateY(${(1 - c) * 14}px)`}}>
      {tx.tail} {tx.pre}<span style={{background: Y, padding: '0 8px', borderRadius: 8, whiteSpace: 'nowrap'}}>{tx.hl}</span>{tx.post ?? ''}</div>
  </div>;
};
