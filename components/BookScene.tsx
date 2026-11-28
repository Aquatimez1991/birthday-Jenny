'use client';

import { Component, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { CanvasTexture, Group, SRGBColorSpace } from 'three';

export type BookMotion = { opening: number; focus: number; disappear: number };

function coverTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768; canvas.height = 1100;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#243b30'; c.fillRect(0, 0, 768, 1100);
  let seed = 29;
  const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let n = 0; n < 52000; n++) {
    c.fillStyle = `rgba(${random() > .5 ? '216,207,164' : '0,0,0'},${random() * .075})`;
    c.fillRect(random() * 768, random() * 1100, random() * 3 + .5, random() * 2 + .5);
  }
  const light = c.createLinearGradient(0, 0, 768, 0);
  light.addColorStop(0, '#061e1688'); light.addColorStop(.06, '#67816b22'); light.addColorStop(.15, '#00000000'); light.addColorStop(1, '#00000022');
  c.fillStyle = light; c.fillRect(0, 0, 768, 1100);
  c.strokeStyle = '#b49c63'; c.lineWidth = 3; c.strokeRect(33, 32, 702, 1036);
  c.lineWidth = 1; c.strokeRect(46, 46, 676, 1008);
  c.strokeRect(58, 59, 652, 982);
  [[63,64],[705,64],[63,1035],[705,1035]].forEach(([x,y],i)=> {
    c.save(); c.translate(x,y); c.rotate(i===1?Math.PI/2:i===2?-Math.PI/2:i===3?Math.PI:0);
    c.beginPath(); c.moveTo(0,35); c.quadraticCurveTo(28,28,35,0); c.moveTo(0,18); c.quadraticCurveTo(13,13,18,0); c.stroke(); c.restore();
  });
  c.textAlign = 'center'; c.fillStyle = '#d3bd82';
  c.font = '500 20px "Cormorant Garamond"'; c.letterSpacing = '5px'; c.fillText('EDICIÓN ESPECIAL', 384, 233);
  c.letterSpacing = '0px'; c.fillStyle = '#e5ddc3'; c.font = '500 94px "Cormorant Garamond"';
  c.fillText('Entre',384,414); c.fillText('páginas',384,508);
  c.strokeStyle = '#bfa66b'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(386,760); c.bezierCurveTo(355,700,411,655,382,599); c.stroke();
  for(let i=0;i<5;i++) {
    const x=384+(i%2 ? -4:4),y=629+i*22,side=i%2?-1:1;
    c.beginPath(); c.moveTo(x,y+22); c.quadraticCurveTo(x+side*44,y+8,x+side*27,y-10); c.quadraticCurveTo(x+side*3,y-4,x,y+22); c.stroke();
  }
  c.fillStyle = '#c8b884'; c.font = '500 19px "Cormorant Garamond"'; c.letterSpacing = '5px'; c.fillText('PARA TI · 2026',384,900);
  const texture=new CanvasTexture(canvas); texture.colorSpace=SRGBColorSpace; texture.anisotropy=8;
  return texture;
}

function pageTexture(withText = true) {
  const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=768;
  const c=canvas.getContext('2d')!;
  c.fillStyle='#e5d6b8'; c.fillRect(0,0,512,768);
  const shadow=c.createLinearGradient(0,0,512,0); shadow.addColorStop(0,'#6d583f66'); shadow.addColorStop(.15,'#ffffff00'); shadow.addColorStop(1,'#7e614714');
  c.fillStyle=shadow; c.fillRect(0,0,512,768);
  c.strokeStyle='#bda77b'; c.strokeRect(30,35,452,698);
  c.fillStyle='#66533a'; c.textAlign='center';
  if(withText) {
  c.font='18px "Cormorant Garamond"'; c.fillText('CAPÍTULO I',256,170);
  c.font='italic 37px "Cormorant Garamond"'; c.fillText('El principio de',256,281); c.fillText('algo bonito.',256,329);
  c.font='28px serif'; c.fillText('❦',256,411);
  c.font='14px "Cormorant Garamond"'; c.fillText('—  1  —',256,690);
  } else { c.font='45px serif'; c.fillStyle='#a38a5d'; c.fillText('❦',256,393); }
  const texture=new CanvasTexture(canvas); texture.colorSpace=SRGBColorSpace; return texture;
}

function Book({ motion, reduced }: { motion: RefObject<BookMotion>; reduced: boolean }) {
  const group=useRef<Group>(null);
  const cover=useRef<Group>(null);
  const leaves=useRef<Group[]>([]);
  const viewport=useThree(state=>state.viewport);
  const [front, page, endpaper]=useMemo(()=>[coverTexture(),pageTexture(),pageTexture(false)],[]);
  useEffect(()=>()=>{ front.dispose(); page.dispose(); endpaper.dispose(); },[front,page,endpaper]);
  useFrame(({ clock })=> {
    if(!group.current || !cover.current) return;
    const {opening,focus,disappear}=motion.current;
    const t=clock.getElapsedTime();
    group.current.rotation.set(.08-focus*.08, -.22+focus*.22, -.10+focus*.10);
    // Leave room for the cover as it swings toward the camera, not only for its flat width.
    const fit=Math.min(1,viewport.width/6);
    group.current.position.set(opening*.65*fit, (reduced?0:Math.sin(t*.65)*.035)-disappear*1.1, focus*.15);
    group.current.scale.setScalar((1+focus*.06-disappear*.25)*(1-opening*(1-fit)));
    cover.current.rotation.y=-opening*2.65;
    leaves.current.forEach((leaf,i)=> { if(leaf) leaf.rotation.y=-Math.max(0,Math.min(1,(opening-.32-i*.10)*2.8))*2.48; });
  });
  return <group ref={group}>
    <mesh position={[0,0,-.13]}><boxGeometry args={[1.86,2.68,.065]}/><meshStandardMaterial color="#24382a" roughness={.84}/></mesh>
    <mesh position={[-.92,0,.015]}><boxGeometry args={[.1,2.68,.30]}/><meshStandardMaterial color="#203729" roughness={.8}/></mesh>
    <mesh position={[.025,0,0]}><boxGeometry args={[1.73,2.54,.20]}/><meshStandardMaterial color="#d2c3a2" roughness={1}/></mesh>
    {Array.from({length:15},(_,i)=><mesh key={i} position={[.026,0,-.09+i*.013]}><boxGeometry args={[1.743,2.55,.002]}/><meshStandardMaterial color={i%3?'#b8a78c':'#e7d9bb'}/></mesh>)}
    <mesh position={[.025,0,.106]}><planeGeometry args={[1.73,2.54]}/><meshStandardMaterial map={page} roughness={1}/></mesh>
    {[0,1,2].map(i=><group key={i} position={[-.84,0,.11+i*.006]} ref={el=>{ if(el) leaves.current[i]=el; }}>
      <mesh position={[.865,0,.001]}><planeGeometry args={[1.73,2.54,12,1]}/><meshStandardMaterial map={endpaper} roughness={1}/></mesh>
      <mesh position={[.865,0,-.001]} rotation={[0,Math.PI,0]}><planeGeometry args={[1.73,2.54,12,1]}/><meshStandardMaterial map={endpaper} roughness={1}/></mesh>
    </group>)}
    <group ref={cover} position={[-.93,0,.15]}>
      <mesh position={[.93,0,0]}>
        <boxGeometry args={[1.86,2.68,.065]}/>
        <meshStandardMaterial attach="material-0" color="#b9a06b" roughness={.7}/>
        <meshStandardMaterial attach="material-1" color="#1b2e22" roughness={.9}/>
        <meshStandardMaterial attach="material-2" color="#4b5336" roughness={.8}/>
        <meshStandardMaterial attach="material-3" color="#4b5336" roughness={.8}/>
        <meshStandardMaterial attach="material-4" map={front} roughness={.75} metalness={.12}/>
        <meshStandardMaterial attach="material-5" map={endpaper} roughness={1}/>
      </mesh>
    </group>
  </group>;
}

export function FlatBook({ opening = false }: { opening?: boolean }) {
  return <div className={`flat-book ${opening?'flat-book--open':''}`} aria-hidden="true">
    <div className="flat-book-pages"/><div className="flat-book-cover"><div className="cover-inner"><span>EDICIÓN ESPECIAL</span><strong>Entre<br/>páginas</strong><span className="cover-flower">❦</span><small>PARA TI · 2026</small></div></div>
  </div>;
}

class GraphicsBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export default function BookScene({ motion, reduced, opening }: { motion: RefObject<BookMotion>; reduced: boolean; opening: boolean }) {
  const [ready,setReady]=useState(false);
  const [lost,setLost]=useState(false);
  useEffect(()=>{ let alive=true; void document.fonts.ready.then(()=>{if(alive)setReady(true);}); return()=>{alive=false;}; },[]);
  if(!ready || lost || typeof WebGLRenderingContext==='undefined') return <FlatBook opening={opening}/>;
  return <GraphicsBoundary fallback={<FlatBook opening={opening}/>}>
    <Canvas dpr={[1,1.6]} frameloop={reduced?'demand':'always'} camera={{position:[0,0,5.6],fov:36}} gl={{alpha:true,antialias:true,powerPreference:'low-power'}}
      onCreated={({gl})=>{gl.domElement.addEventListener('webglcontextlost',()=>setLost(true),{once:true});}}
      fallback={<FlatBook opening={opening}/>} aria-hidden="true">
      <ambientLight intensity={1.7}/><directionalLight position={[-3,5,5]} intensity={2.5} color="#fff0c9"/>
      <directionalLight position={[3,1,2]} intensity={.6} color="#9fb8c0"/>
      <Book motion={motion} reduced={reduced}/>
    </Canvas>
  </GraphicsBoundary>;
}
