'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import type { BookMotion } from './BookScene';
import type { Chapter, LetterData } from '@/lib/contracts';
import { useCountdown } from '@/hooks/useCountdown';
import { useAmbientAudio } from '@/hooks/useAmbientAudio';
import { SoundIcon, Sprig } from './Ornament';

const BookScene = dynamic(() => import('./BookScene'), { ssr: false, loading: () => <div className="book-loading" aria-hidden="true">❦</div> });
const chapterNames = ['Los páramos', 'Entre páginas', 'Una carta', 'El amanecer'];
const chapterKeys: Chapter[] = ['prologue', 'book', 'envelope', 'letter'];

function Countdown({ seconds }: { seconds: number | null }) {
  const values = seconds === null ? ['—','—','—'] : [Math.floor(seconds/3600), Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0'));
  return <div className="countdown" role="timer" aria-label={seconds===null?'Consultando la hora':`Faltan ${values[0]} horas, ${values[1]} minutos y ${values[2]} segundos`}>
    {values.map((v,i)=><div className="countdown-part" key={i}><span>{v}</span><small>{['HORAS','MINUTOS','SEGUNDOS'][i]}</small></div>)}
  </div>;
}

export default function Experience({ preview = false }: { preview?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const letterTitle = useRef<HTMLHeadingElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const motion = useRef<BookMotion>({ opening: 0, focus: 0, disappear: 0 });
  const running = useRef(false);
  const mounted = useRef(true);
  const [chapter,setChapter]=useState<Chapter>('prologue');
  const [playing,setPlaying]=useState(false);
  const [reading,setReading]=useState(false);
  const [letter,setLetter]=useState<LetterData|null>(null);
  const [loading,setLoading]=useState(false);
  const [requestError,setRequestError]=useState('');
  const [reduced,setReduced]=useState(false);
  const [previewWaiting,setPreviewWaiting]=useState(false);
  const countdown=useCountdown();
  const audio=useAmbientAudio();
  const canStart=preview?!previewWaiting:countdown.unlocked;
  const chapterIndex=chapterKeys.indexOf(chapter);

  useEffect(()=>{
    mounted.current=true;
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReduced(media.matches);
    update(); media.addEventListener('change',update);
    return()=>{ mounted.current=false; media.removeEventListener('change',update); timeline.current?.kill(); };
  },[]);

  useEffect(()=>{
    const pause=()=>{
      if(document.hidden) timeline.current?.pause();
      else if(running.current) timeline.current?.resume();
    };
    document.addEventListener('visibilitychange',pause);
    return()=>document.removeEventListener('visibilitychange',pause);
  },[]);

  useEffect(()=>{
    if(reading) letterTitle.current?.focus({preventScroll:true});
  },[reading]);

  function finish() {
    running.current=false;
    setPlaying(false); setReading(true); setChapter('letter');
  }

  function animate() {
    if(!root.current) return;
    const select=gsap.utils.selector(root.current);
    const t=gsap.timeline({defaults:{ease:'power2.inOut'},onComplete:finish});
    timeline.current=t;
    if(reduced) {
      t.to(select('.invitation, .intro, .book-stage'),{opacity:0,duration:.25},0)
       .to(select('.landscape-dawn'),{opacity:1,duration:.5},0)
       .to(select('.reading-shade'),{opacity:1,duration:.5},0)
       .to(select('.letter-sheet'),{opacity:1,y:0,scale:1,duration:.4},.25);
      return;
    }
    t.to(select('.invitation'),{opacity:0,y:12,duration:.5},0)
     .to(select('.intro'),{opacity:.45,y:-10,duration:1},0)
     .to(motion.current,{focus:1,duration:1.2},0)
     .call(()=>setChapter('book'),[],.3)
     .to(motion.current,{opening:1,duration:2.3,ease:'power2.inOut'},1.1)
     .fromTo(select('.envelope'),{opacity:0,y:75,scale:.32},{opacity:1,y:15,scale:.48,duration:1},3.1)
     .call(()=>setChapter('envelope'),[],3.7)
     .to(select('.envelope'),{y:-20,scale:1,rotate:-3,duration:2},3.8)
     .to(motion.current,{disappear:1,duration:1.8},4)
     .to(select('.book-stage'),{opacity:.15,duration:1.5},4.5)
     .to(select('.wax-left'),{x:-19,y:9,rotation:-23,opacity:0,duration:1},5.9)
     .to(select('.wax-right'),{x:22,y:18,rotation:32,opacity:0,duration:1},5.95)
     .to(select('.envelope-flap'),{rotateX:180,duration:1.1},6.9)
     .to(select('.envelope-slip'),{y:-145,duration:1.3},7.7)
     .to(select('.envelope'),{opacity:0,y:35,duration:1.2},8.7)
     .to(select('.intro, .book-stage'),{opacity:0,duration:1},8.7)
     .call(()=>setChapter('letter'),[],9)
     .to(select('.letter-sheet'),{opacity:1,y:0,scale:1,duration:1.6},9)
     .to(select('.landscape-dawn'),{opacity:1,duration:4.6},9.4)
     .to(select('.reading-shade'),{opacity:1,duration:3},9.4);
  }

  async function begin() {
    if(running.current || loading || !canStart) return;
    running.current=true; setLoading(true); setRequestError('');
    void audio.start();
    try {
      const response=await fetch(preview?'/api/preview/letter':'/api/letter',{cache:'no-store',signal:AbortSignal.timeout(10000)});
      if(!response.ok) throw new Error(response.status===403?'Aún falta un instante. La historia comienza a medianoche.':'No pudimos abrir la carta. Puedes volver a intentarlo.');
      const data:LetterData=await response.json();
      if(!mounted.current) return;
      setLetter(data); setPlaying(true); setLoading(false);
      // React commits the accessible letter before the presentation begins.
      requestAnimationFrame(()=>{if(mounted.current) animate();});
    } catch(error) {
      if(!mounted.current) return;
      running.current=false; setLoading(false);
      setRequestError(error instanceof Error?error.message:'No se pudo abrir la carta.');
      void countdown.refresh();
    }
  }

  function replay() {
    timeline.current?.kill(); timeline.current=null;
    if(root.current) {
      gsap.set(root.current.querySelectorAll('.invitation, .intro, .book-stage, .envelope, .wax-left, .wax-right, .envelope-flap, .envelope-slip, .letter-sheet, .landscape-dawn, .reading-shade'),{clearProps:'all'});
    }
    motion.current.opening=0; motion.current.focus=0; motion.current.disappear=0;
    running.current=false; setPlaying(false); setReading(false); setChapter('prologue'); setRequestError('');
    window.setTimeout(()=>root.current?.querySelector<HTMLButtonElement>('.start-button')?.focus(),0);
  }

  return <main ref={root} className={`experience ${reading?'is-reading':''} ${playing?'is-playing':''} ${reduced?'reduced-motion':''}`} data-chapter={chapter}>
    <div className="landscape" aria-hidden="true">
      <div className="landscape-night"/><div className="landscape-dawn"/>
      <div className="night-shade"/><div className="fog fog-one"/><div className="fog fog-two"/>
      <div className="reading-shade"/>
      <div className="motes">{Array.from({length:18},(_,i)=><i key={i} style={{'--x':`${(i*37+11)%100}%`,'--y':`${(i*19+30)%84+10}%`,'--delay':`${-i*1.7}s`,'--duration':`${7+i%6}s`} as CSSProperties}/>)}</div>
      <div className="grain"/>
    </div>
    <div className="frame" aria-hidden="true"><i/><i/><i/><i/></div>
    <header className="masthead"><a className="brand" href="/" aria-label="Entre páginas, inicio"><Sprig/><span>ENTRE PÁGINAS</span></a><span className="edition">UNA EDICIÓN PARA TI <span>·</span> 2026</span></header>
    {preview?<div className="preview-tools"><span>Vista previa</span><span className="preview-dot"/><button onClick={()=>{replay();setPreviewWaiting(v=>!v);}}>{previewWaiting?'Probar la historia':'Ver la espera'}</button></div>:null}

    <div className="intro" aria-hidden={reading}>
      <p className="eyebrow date-line"><span/>29 DE NOVIEMBRE · MMXXVI<span/></p>
      <h1>Una carta entre páginas</h1>
      <p className="subtitle">Las mejores historias aún están por escribirse.</p>
    </div>

    <div className="book-stage" aria-hidden="true"><div className="book-aura"/>{!reading?<BookScene motion={motion} reduced={reduced} opening={chapter!=='prologue'}/>:null}<div className="book-shadow"/></div>

    <div className="envelope" aria-hidden="true">
      <div className="envelope-back"/><div className="envelope-slip"><Sprig/><span>Hay palabras que merecen<br/>ser guardadas.</span></div>
      <div className="envelope-front"/><div className="envelope-flap"/>
      <div className="envelope-address">Para una gran amiga.</div>
      <div className="wax-seal"><div className="wax-left">❦</div><div className="wax-right">❦</div></div>
    </div>

    <div className="invitation" aria-hidden={playing||reading} inert={playing||reading}>
      {!canStart?<Countdown seconds={preview&&previewWaiting?countdown.seconds??0:countdown.seconds}/>:<div className="unlocked-note"><span/>EL MOMENTO HA LLEGADO<span/></div>}
      <p className="invitation-caption">{canStart?'Hay algo entre estas páginas que te está esperando.':'Toda historia tiene un comienzo.'}</p>
      <button className="start-button" onClick={()=>void begin()} disabled={!canStart||loading}><span>{loading?'Abriendo tu historia…':canStart?'Comenzar la historia':'La historia comienza a medianoche'}</span><span className="button-arrow" aria-hidden="true">⟶</span></button>
      <p className="interaction-note">{canStart?'Un pequeño viaje, escrito para ti.':'Una pequeña espera para algo especial.'}</p>
      {requestError?<p className="status-error" role="alert">{requestError}</p>:null}
      {!preview&&countdown.error?<button className="sync-retry" onClick={()=>void countdown.refresh()}>No se pudo confirmar la hora. Reintentar</button>:null}
    </div>

    {playing?<p className="narrative" role="status">{chapter==='book'?'Entre las páginas de un libro…':chapter==='envelope'?'…se esconde algo escrito para ti.':chapter==='letter'?'Hoy comienza un nuevo capítulo.':''}</p>:null}

    <section className="letter-sheet" aria-labelledby="letter-title" aria-hidden={!reading} inert={!reading}>
      <div className="letter-scroll">
        <div className="letter-ornament"><span/><Sprig/><span/></div>
        <p className="eyebrow letter-overline">29 DE NOVIEMBRE DE 2026</p>
        <h2 id="letter-title" ref={letterTitle} tabIndex={-1}>{letter?.title}</h2>
        <p className="letter-greeting">Feliz cumpleaños, {letter?.recipient}.</p>
        <div className="letter-body">{letter?.paragraphs.map((p,i)=><p key={i}>{p}</p>)}</div>
        <p className="letter-signature">{letter?.signature}</p>
        <div className="letter-end" aria-hidden="true">❧</div>
        <p className="letter-colophon">QUE LA VIDA TE REGALE HISTORIAS BONITAS.</p>
      </div>
    </section>

    {reading?<button className="replay-button" onClick={replay}><span aria-hidden="true">↶</span> Volver al comienzo</button>:null}

    <aside className="chapter-rail" aria-label={`Capítulo ${chapterIndex+1} de 4`}>
      {chapterNames.map((name,i)=><div key={name} className={i===chapterIndex?'active':''}><span>0{i+1}</span><i/></div>)}
    </aside>
    <footer className="footer">
      <button className="sound-button" onClick={audio.toggle} aria-pressed={audio.enabled} aria-label={audio.enabled?'Silenciar sonido':'Activar sonido'}><SoundIcon muted={!audio.enabled}/><span>SONIDO {audio.enabled?'ACTIVADO':'DESACTIVADO'}</span></button>
      <div className="chapter-progress" aria-label={chapterNames[chapterIndex]}>{chapterNames.map((name,i)=><span key={name} className={i<=chapterIndex?'active':''}/>)}</div>
      <p className="chapter-label">{['PRÓLOGO','CAPÍTULO I','CAPÍTULO II','EPÍLOGO'][chapterIndex]} <span>·</span> {chapterNames[chapterIndex].toUpperCase()}</p>
    </footer>
  </main>;
}
