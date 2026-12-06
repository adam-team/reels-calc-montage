import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import D from './r2.json';
import {chunk, cutStarts, ease, cl, POP, OUT, Word, Map} from './kit';
import {CtaOverlay, CtaText, Label, musicVol, CTA_SFX} from './Reel1b';

// №2 v2 (KZ) — как №1 v2, но начало по образцу 05.12: крупная фраза на груди с проявлением букв,
// неоновый объёмный «%» слева, золотая монета ₸ справа, белая карточка-вопрос со стрелкой.
const R = D as unknown as {words: Word[]; dur: number; segs: number[][]};
// 06.12: эксперт договаривает до конца, призыв «БАҒА» выезжает карточкой с «Менің есімім…»
const SPEECH_END = 41.35;
const CTA0 = 35.75;
export const DUR2B = SPEECH_END;
const INTRO = 4.9;
const P = (f: string) => staticFile(`projects/calc/${f}`);
const IT = 'Inter Tight', MON = 'Montserrat';
const WORDS = R.words.filter((w) => w.t0 < SPEECH_END && w.t0 >= INTRO - 0.1);

const CALC: Map[] = [
  {t0: 9.4, t1: 13.0, s0: 3.4, s1: 6.05}, {t0: 13.0, t1: 17.0, s0: 6.05, s1: 11.49},
  {t0: 22.0, t1: 27.95, s0: 18.4, s1: 22.05}, {t0: 27.95, t1: 31.5, s0: 22.05, s1: 27.4},
];
const STOCK: [number, number, string][] = [[INTRO, 7.1, 'st_6698945.mp4'], [7.1, 9.4, 'st_6540258.mp4'], [18.5, 20.3, 'st_6948585.mp4'], [31.55, 35.6, 'st_6201679.mp4']];
const LABELS: [number, number, string, string][] = [
  [INTRO, 7.1, 'есептейік', '10% налог'],
  [8.35, 9.4, 'көбі ойлайды', '+ 10%'],
  [17.0, 18.5, 'сіз уже', 'минусқа'],
  [18.5, 20.3, 'енді қалай', 'дұрыс?'],
  [31.55, 35.6, 'налогты', 'есепке алып'],
  [35.7, SPEECH_END + 1, 'финансист', 'Сымбат'],
];
const SFX: [number, string, number][] = [
  [1.0, 'woosh-air.wav', 0.08], [2.25, 'shimmer.wav', 0.22], [3.72, 'pop-warm.wav', 0.4],
  ...[4.9, 7.1, 18.5, 31.55].map((t) => [t - 0.3, 'woosh-air.wav', 0.07] as [number, string, number]),
  [9.4, 'tick-soft.wav', 0.16], [22.0, 'tick-soft.wav', 0.16],
  [13.0, 'tick-soft.wav', 0.18], [16.6, 'tick-soft.wav', 0.18], [27.95, 'tick-soft.wav', 0.18], [31.2, 'shimmer.wav', 0.25],
  [17.0, 'pop-warm.wav', 0.4],
  ...CTA_SFX(CTA0),
];

// призыв — перевод на казахский
const CTA_KZ: CtaText = {
  q: 'Бір жылда салыққа қанша жоғалтып жүргеніңізді білгіңіз келе ме?', qSize: 62,
  write: 'Пікірлерге жазыңыз', word: '«БАҒА»',
  tail: 'мен калькулятор жіберемін —', pre: 'ол ', hl: 'дұрыс бағаны', post: ' өзі есептеп береді',
};

// ===== начало по образцу =====
const Reveal: React.FC<{T: number; a: number; text: string; size: number; weight: number; step?: number; upper?: boolean; ls?: number}> = ({T, a, text, size, weight, step = 0.05, upper, ls = 0}) => (
  <div style={{fontFamily: IT, fontWeight: weight, fontSize: size, lineHeight: 0.98, color: '#fff', letterSpacing: ls, textTransform: upper ? 'uppercase' : 'none', whiteSpace: 'nowrap',
    textShadow: '0 4px 30px rgba(0,0,0,.45)'}}>
    {[...text].map((ch, i) => {
      const k = ease(T, a + i * step, a + i * step + 0.28);
      return <span key={i} style={{display: 'inline-block', opacity: k, filter: `blur(${(1 - k) * 14}px)`, transform: `translateY(${(1 - k) * 0.12 * size}px) scale(${1.25 - 0.25 * k})`}}>{ch === ' ' ? ' ' : ch}</span>;
    })}
  </div>
);

const Stack: React.FC<{T: number; a: number; b: number; s1: string; big: string; s2: string; bigSize?: number}> = ({T, a, b, s1, big, s2, bigSize = 200}) => {
  const out = 1 - ease(T, b - 0.18, b);
  return <div style={{position: 'absolute', top: 1170, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: out, filter: `blur(${(1 - out) * 10}px)`}}>
    <Reveal T={T} a={a} text={s1} size={52} weight={500} step={0.025} />
    <div style={{marginTop: -4}}><Reveal T={T} a={a + 0.25} text={big} size={bigSize} weight={800} step={0.06} upper ls={-bigSize * 0.045} /></div>
    <div style={{marginTop: 4}}><Reveal T={T} a={a + 0.6} text={s2} size={50} weight={500} step={0.025} upper /></div>
  </div>;
};

const Percent: React.FC<{T: number}> = ({T}) => {
  const k = ease(T, 1.25, 1.95, OUT), out = 1 - ease(T, INTRO - 0.3, INTRO);
  const ext = Array.from({length: 22}, (_, i) => `${i + 1}px ${i + 1}px 0 hsl(355, 80%, ${30 - i * 0.6}%)`).join(', ');
  return <div style={{position: 'absolute', left: -40 - (1 - k) * 600, top: 330 + Math.sin(T * 1.6) * 10, opacity: Math.min(k * 1.5, 1) * out, perspective: 900}}>
    <div style={{fontFamily: IT, fontWeight: 900, fontSize: 480, lineHeight: 1, color: '#ff3347',
      transform: `rotateY(${28 - 8 * k + Math.sin(T * 1.2) * 4}deg) rotateZ(${-10 + (1 - k) * -30}deg)`,
      textShadow: `${ext}, 0 0 50px rgba(255,40,70,.75), 0 0 120px rgba(255,30,60,.45)`}}>%</div>
  </div>;
};

const Coin: React.FC<{T: number}> = ({T}) => {
  const k = ease(T, 2.2, 2.9, OUT), out = 1 - ease(T, INTRO - 0.3, INTRO);
  const spin = Math.cos((T - 2.2) * 1.4); // поворот монеты
  const w = 250;
  return <div style={{position: 'absolute', right: 40 - (1 - k) * 420, top: 400 + Math.sin(T * 1.9 + 1) * 12, opacity: k * out, transform: `rotate(${12 - 18 * (1 - k)}deg)`}}>
    <div style={{width: w, height: w, borderRadius: '50%', transform: `scaleX(${0.55 + 0.45 * Math.abs(spin)})`,
      background: 'radial-gradient(circle at 35% 30%, #fff3b8 0%, #f6cf55 28%, #d9a224 60%, #a7720e 100%)',
      boxShadow: 'inset 0 0 0 10px #c48d17, inset 0 0 0 14px #f8d978, 8px 10px 0 #7d5208, 0 18px 50px rgba(0,0,0,.55), 0 0 40px rgba(255,200,80,.35)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: IT, fontWeight: 900, fontSize: 150, color: '#9a6609', textShadow: '2px 2px 0 #ffe9a0, -1px -1px 0 #7a4f06'}}>₸</div>
    </div>
  </div>;
};

const AskCard: React.FC<{T: number; a: number; b: number}> = ({T, a, b}) => {
  const k = ease(T, a, a + 0.35, POP), out = 1 - ease(T, b - 0.2, b), arr = ease(T, a + 0.35, a + 0.8);
  return <div style={{position: 'absolute', top: 1250, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: Math.min(1, k * 1.4) * out}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 34, background: '#fff', borderRadius: 26, padding: '22px 22px 22px 40px', boxShadow: '0 20px 60px rgba(0,0,0,.35)',
      transform: `scale(${0.85 + 0.15 * k}) translateY(${(1 - k) * 30}px)`}}>
      <div style={{fontFamily: IT, fontWeight: 600, fontSize: 46, lineHeight: 1.1, color: '#111'}}>Қалай есептеген<br />дұрыс?</div>
      <div style={{width: 104, height: 104, borderRadius: 20, background: '#2a2522', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${-35 * (1 - arr)}deg)`}}>
        <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </div>
    </div>
  </div>;
};

const Caps: React.FC<{T: number; top: number}> = ({T, top}) => {
  const ch = chunk(WORDS, 3);
  const c = ch.find((g, i) => T >= g[0].t0 - 0.05 && T < Math.min((ch[i + 1]?.[0].t0 ?? 99) - 0.05, g[g.length - 1].t1 + 0.5));
  if (!c) return null;
  return <div style={{position: 'absolute', top, left: 70, right: 70, textAlign: 'center', fontFamily: MON, fontWeight: 600, fontSize: 52, lineHeight: 1.2,
    color: '#fff', textShadow: '0 2px 3px rgba(0,0,0,.55), 0 0 22px rgba(0,0,0,.35)'}}>
    {c.map((w, i) => <span key={i} style={{opacity: T >= w.t0 - 0.03 ? 1 : 0, marginRight: 14}}>{w.w}</span>)}
  </div>;
};

export const Reel2b: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const T = f / fps;
  const fr = (s: number) => Math.round(s * fps);
  const starts = cutStarts(R.segs);
  const segI = Math.max(0, starts.filter((s) => T >= s).length - 1);
  const zoom = T < INTRO ? 1.0 + 0.012 * T : (segI % 2 ? 1.07 : 1.0) * (1 + 0.006 * (T - starts[segI]));
  const calc = CALC.some((m) => T >= m.t0 && T < m.t1);
  const cta = T >= CTA0;
  const music = musicVol(fps, CTA0, DUR2B);
  const dim = 1 - ease(T, INTRO - 0.4, INTRO);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={P('beat.mp3')} volume={music} />
      {SFX.map(([t, s, v], i) => <Sequence key={i} from={fr(t)}><Audio src={staticFile(`sfx/${s}`)} volume={v} /></Sequence>)}

      <Sequence durationInFrames={fr(SPEECH_END)}>
        <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: '50% 45%'}}>
          <OffthreadVideo src={P('a3680_v2.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.07) saturate(1.12) brightness(1.04)'}} />
          <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.22}}>
            <OffthreadVideo src={P('a3680_v2.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(14px) brightness(.9)'}} />
          </AbsoluteFill>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,186,120,.10), rgba(255,140,80,.06))', mixBlendMode: 'soft-light'}} />
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{background: 'radial-gradient(75% 60% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,.42) 100%)'}} />
      {/* начало: чуть темнее, чтобы светились % и монета */}
      {dim > 0 && <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,6,8,.35), rgba(10,6,8,.12) 40%, rgba(0,0,0,.35))', opacity: dim}} />}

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

      {T < INTRO && <>
        <Percent T={T} />
        <Coin T={T} />
        {T < 2.2 && <Stack T={T} a={0.05} b={2.2} s1="кәсіппен айналыссаңыз" big="налог" s2="төлейсіз" />}
        {T >= 2.15 && T < 3.8 && <Stack T={T} a={2.15} b={3.8} s1="тауардың құнын" big="минусқа" s2="кетпес үшін" bigSize={176} />}
        {T >= 3.7 && <AskCard T={T} a={3.72} b={INTRO} />}
        <div style={{position: 'absolute', top: 1640, left: 150, right: 150, fontFamily: IT, fontWeight: 500, fontSize: 24, lineHeight: 1.3, color: 'rgba(255,255,255,.72)', textAlign: 'justify',
          opacity: ease(T, 0.4, 0.9) * dim}}>Сіз 10% налог төлейді деп есептейік. Тауардың құнын қалай есептейміз? Көбі ойлайды, тауардың құны 20 мың болса, оған қосылған 10% — 22 мың деп.</div>
      </>}
      {LABELS.map(([a, b, s, bg], i) => T >= a && T < b ? <Label key={i} T={T} a={a} b={b} small={s} big={bg} /> : null)}

      {!cta && T >= INTRO && <Caps T={T} top={calc ? 1620 : 1270} />}

      {cta && <CtaOverlay T={T - CTA0} tx={CTA_KZ} />}
    </AbsoluteFill>
  );
};
