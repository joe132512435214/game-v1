import {renderToStaticMarkup} from 'react-dom/server';
import PhaserWorld from './PhaserWorld';
import {memo,useMemo,useEffect,useRef,useState,type CSSProperties} from 'react';
import {ControlSettings,DEFAULT_UI,type UiPreferences} from '../UiPreferences';
import './game-ui.css';
import {CharacterCreator,CharacterArt,readCharacter,type CharacterAppearance} from '../CharacterSystem';
import {ElliePortrait} from '../ElliePortrait';
import {WORLD_ART} from './assets';
import {BASIC_MACHINE_ART} from './basicMachineArt';
const STARTER_ART=[BASIC_MACHINE_ART.smelter,BASIC_MACHINE_ART.press,BASIC_MACHINE_ART.assembler] as const;
const STARTER_NAMES=['Smelter','Stamping press','Assembler'] as const;
import {WalkingSprite} from './WalkingSprite';
import {cameraFor,FACTORY_INTERIOR,movePlayer,STARTER_WORLD,withinReach,type Player,type Vector} from './engine';

const VIEW={x:768,y:470};
function responsiveView(width:number,height:number):Vector{
 const aspect=width/Math.max(1,height);
 return aspect<1?{x:Math.max(1,Math.round(640*aspect)),y:640}:{x:768,y:Math.max(1,Math.round(768/aspect))};
}
const DOOR_OUT={x:390,y:431};
const DOOR_IN={x:510,y:628};
const ELLIE={x:520,y:510};
type Scene='yard'|'factory';
const machineBays=[{x:405,y:170},{x:575,y:170},{x:745,y:170}];
const Scenery=memo(function Scenery({scene,installedMachines}:{scene:Scene;installedMachines:number[]}){return <>
 <rect width={1024} height={768} fill={scene==='yard'?'#729551':'#797c84'}/>
 {scene==='yard'?<>
 <image href={WORLD_ART.grounds} x="0" y="0" width={1024} height={768} preserveAspectRatio="none"/>
 <text x="861" y="360" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#fff1a1" stroke="#263037" strokeWidth="3" paintOrder="stroke">MINE · NOT BUILT</text>
 <text x="390" y="405" textAnchor="middle" fontSize="13" fill="#fff1a1" stroke="#243039" strokeWidth="3" paintOrder="stroke">ENTRANCE</text>
 <g transform={`translate(${ELLIE.x-15} ${ELLIE.y-58})`} shapeRendering="crispEdges"><ellipse cx="15" cy="56" rx="16" ry="5" fill="#1e2d2b" opacity=".35"/><rect x="5" y="37" width="9" height="17" fill="#29394a"/><rect x="17" y="37" width="9" height="17" fill="#29394a"/><rect x="3" y="51" width="13" height="5" fill="#2c2528"/><rect x="17" y="51" width="13" height="5" fill="#2c2528"/><rect x="3" y="20" width="24" height="22" fill="#dc8637"/><rect x="9" y="21" width="12" height="20" fill="#354856"/><rect x="-3" y="22" width="7" height="20" fill="#d68a43"/><rect x="27" y="22" width="7" height="20" fill="#d68a43"/><rect x="8" y="4" width="16" height="19" fill="#f0b88b"/><rect x="5" y="2" width="6" height="20" fill="#b7532d"/><rect x="21" y="2" width="6" height="20" fill="#b7532d"/><rect x="8" y="-2" width="16" height="8" fill="#d86e32"/><rect x="7" y="3" width="18" height="5" fill="#344554"/><rect x="11" y="12" width="3" height="3" fill="#29333c"/><rect x="19" y="12" width="3" height="3" fill="#29333c"/><text x="15" y="-11" textAnchor="middle" fontSize="13" fontWeight="bold" fill="white" stroke="#243039" strokeWidth="3" paintOrder="stroke">ELLIE</text></g>
 </>:<>
 <g shapeRendering="crispEdges">
 <defs><pattern id="factoryConcrete" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#77736d"/><path d="M0 0H48V48" fill="none" stroke="#625e59" strokeWidth="2"/><path d="M3 3H45M3 3V45" stroke="#88837a" strokeWidth="1"/><path d="M12 18h3m19 16h4m-17 8h2" stroke="#6e6963" strokeWidth="2"/></pattern><pattern id="officeFloor" width="32" height="16" patternUnits="userSpaceOnUse"><rect width="32" height="16" fill="#a18a69"/><path d="M0 0H32M16 0V16" stroke="#79654e" strokeWidth="1"/></pattern></defs>
 <rect x="110" y="90" width="804" height="580" fill="#343139"/>
 <rect x="130" y="110" width="764" height="540" fill="url(#factoryConcrete)"/>
 <rect x="130" y="110" width="160" height="290" fill="url(#officeFloor)"/>
 <path d="M120 660V100H904V660H560M460 660H120M300 110V400" fill="none" stroke="#38343b" strokeWidth="20"/>
 <path d="M120 650V96H904V650M300 110V400" fill="none" stroke="#a49b8e" strokeWidth="5"/>
 <rect x="130" y="125" width="125" height="95" fill="#483b32" stroke="#302c2a" strokeWidth="4"/><rect x="135" y="130" width="115" height="62" fill="#94734e"/><rect x="158" y="139" width="40" height="26" fill="#28343b"/><rect x="162" y="143" width="32" height="18" fill="#769b9e"/>
 <text x="210" y="250" textAnchor="middle" fill="#fff1d0" fontSize="14" fontWeight="bold">OFFICE</text>
 <path d="M330 320H875M330 500H875" stroke="#c5a24f" strokeWidth="3" strokeDasharray="14 8" opacity=".75"/>
 <path d="M510 640V510" stroke="#c5a24f" strokeWidth="3" strokeDasharray="12 10"/>
 </g>
 {machineBays.map((bay,i)=><g key={i} transform={`translate(${bay.x} ${bay.y})`}>
 <rect width="110" height="104" rx="3" fill={installedMachines.includes(i)?'#253b3c':'#25323c'} fillOpacity={installedMachines.includes(i)?.65:.25} stroke={installedMachines.includes(i)?'#dfb75a':'#cba35d'} strokeWidth="3" strokeDasharray={installedMachines.includes(i)?'none':'8 5'}/>
 {installedMachines.includes(i)?<image href={STARTER_ART[i]} x="3" y="2" width="104" height="100" preserveAspectRatio="xMidYMid meet" style={{imageRendering:'pixelated'}}/>:<g><rect x="22" y="40" width="66" height="38" fill="#37464d" stroke="#c9a75c" strokeWidth="2" strokeDasharray="5 4"/><text x="55" y="60" textAnchor="middle" fontSize="10" fill="#f8e8bf">EMPTY BAY</text></g>}

 <text x="55" y="120" textAnchor="middle" fontSize="12" fill="#fff2d5">{STARTER_NAMES[i]} · {installedMachines.includes(i)?'BASIC':'E TO INSTALL'}</text>
 </g>)}
 <rect x="468" y="647" width="84" height="17" fill="#403b36" stroke="#f1c15e" strokeWidth="3"/><text x="510" y="632" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#fff1a1">EXIT</text>
 </>}
</>;});
export default function RebuildApp({startNew=false,active=true,onTitle,preferences=DEFAULT_UI,onPreferencesChange=()=>{}}:{startNew?:boolean;active?:boolean;onTitle?:()=>void;preferences?:UiPreferences;onPreferencesChange?:(v:UiPreferences)=>void}={}){
 const [panel,setPanel]=useState<'pause'|'controls'|'journal'|null>(null);
 const [objectiveOpen,setObjectiveOpen]=useState(true);
 const stageRef=useRef<HTMLElement>(null);
 const [view,setView]=useState(()=>typeof window==='undefined'?VIEW:responsiveView(window.innerWidth,window.innerHeight));
 const [owner,setOwner]=useState<CharacterAppearance|null>(()=>startNew?null:readCharacter());
 const [scene,setScene]=useState<Scene>('yard');
 const [installedMachines,setInstalledMachines]=useState<number[]>([]);
 const purchaseMachine=(index:number)=>{if(installedMachines.includes(index))return;setInstalledMachines(current=>[...current,index]);setObjective('Your machine is installed! Explore the factory or buy another machine.');setDialogue(null);};
 const [player,setPlayer]=useState<Player>({position:{x:430,y:550},facing:'down'});
 const nearMachineBay=scene==='factory'?machineBays.findIndex(b=>withinReach(player.position,{x:b.x+55,y:b.y+95},85)):-1;
 const [dialogue,setDialogue]=useState<string|null>(null);
 const [objective,setObjective]=useState('Speak to Ellie outside the factory');
 const [metEllie,setMetEllie]=useState(false);
 const [transitioning,setTransitioning]=useState(false);
 const [walkFrame,setWalkFrame]=useState(0);
 const playerRef=useRef(player);playerRef.current=player;
 const walkingRef=useRef(false);
 const transitionRef=useRef(transitioning);transitionRef.current=transitioning;
 const [walking,setWalking]=useState(false);
 const walkDistance=useRef(0);
 const keys=useRef(new Set<string>());
 const joystick=useRef<Vector>({x:0,y:0});
 const [thumb,setThumb]=useState<Vector>({x:0,y:0});
 const stickRef=useRef<HTMLDivElement|null>(null);
 const pointer=useRef<number|null>(null);
 const sceneRef=useRef(scene);sceneRef.current=scene;
 const dialogueRef=useRef(dialogue);dialogueRef.current=dialogue;
 const world=scene==='yard'?STARTER_WORLD:FACTORY_INTERIOR;
 const camera=cameraFor(player.position,view,world);
 useEffect(()=>{
  if(!owner||!active||!stageRef.current)return;
  const node=stageRef.current;
  const measure=()=>{const {width,height}=node.getBoundingClientRect();if(width>0&&height>0){const next=responsiveView(width,height);setView(old=>old.x===next.x&&old.y===next.y?old:next);}};
  measure();
  const observer=new ResizeObserver(measure);observer.observe(node);
  return()=>observer.disconnect();
 },[owner,active]);
 const nearEllie=scene==='yard'&&withinReach(player.position,ELLIE,72);
 const nearDoor=withinReach(player.position,scene==='yard'?DOOR_OUT:DOOR_IN,65);
 const interact=()=>{
   if(dialogue){const spokeToEllie=dialogue.startsWith('Welcome to Ore & Order!');setDialogue(null);if(spokeToEllie){setMetEllie(true);setObjective('Head to the marked factory entrance');}return;}
   if(nearMachineBay>=0&&!installedMachines.includes(nearMachineBay)){purchaseMachine(nearMachineBay);return;}
   if(nearEllie){setDialogue("Welcome to Ore & Order! I'm Ellie. Follow the path to the factory door — we'll take a look inside together.");return;}
   if(nearDoor&&!transitioning){if(scene==='yard'&&!metEllie){setDialogue('Ellie is waiting nearby. Speak to her before going inside.');return;}
    setTransitioning(true);keys.current.clear();joystick.current={x:0,y:0};setThumb({x:0,y:0});
    const next=scene==='yard'?'factory':'yard';setScene(next);setPlayer({position:next==='factory'?{x:510,y:585}:{x:390,y:483},facing:next==='factory'?'up':'down'});
    setObjective(next==='factory'?'Explore the empty factory floor':'Explore the factory yard');
    window.setTimeout(()=>setTransitioning(false),450);
   }
 };
 const interactRef=useRef(interact);interactRef.current=interact;
 useEffect(()=>{
  if(!owner||!active||panel)return;
  const down=(e:KeyboardEvent)=>{if(e.altKey||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName||''))return;
   if(e.key==='Escape'){e.preventDefault();if(!e.repeat)setPanel('pause');return;}
   if(dialogueRef.current&&e.key.toLowerCase()!=='e')return;
   const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){keys.current.add(k);e.preventDefault();}
   if(k==='e'&&!e.repeat){interactRef.current();e.preventDefault();}};
  const up=(e:KeyboardEvent)=>keys.current.delete(e.key.toLowerCase());
  const blur=()=>{keys.current.clear();joystick.current={x:0,y:0};pointer.current=null;setThumb({x:0,y:0});};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);
  let frame=0,last=performance.now();
  const tick=(now:number)=>{const dt=Math.min((now-last)/1000,.05);last=now;
   const k=keys.current;
   const x=Number(k.has('d')||k.has('arrowright'))-Number(k.has('a')||k.has('arrowleft'));
   const y=Number(k.has('s')||k.has('arrowdown'))-Number(k.has('w')||k.has('arrowup'));
   const input=x||y?{x,y}:joystick.current;
   let moving=false;
   if(!dialogueRef.current&&!transitionRef.current&&(input.x||input.y)){
    const p=playerRef.current,next=movePlayer(p,input,dt,sceneRef.current==='yard'?STARTER_WORLD:FACTORY_INTERIOR);
    const moved=Math.hypot(next.position.x-p.position.x,next.position.y-p.position.y);
    moving=moved>0.01;
    if(moving||next.facing!==p.facing){playerRef.current=next;setPlayer(next);}
    if(moving){walkDistance.current+=moved;if(walkDistance.current>=16){walkDistance.current%=16;setWalkFrame(f=>(f+1)%4);}}
   }
   if(!moving)walkDistance.current=0;
   if(walkingRef.current!==moving){walkingRef.current=moving;setWalking(moving);}
   frame=requestAnimationFrame(tick);};
  frame=requestAnimationFrame(tick);
  return()=>{keys.current.clear();joystick.current={x:0,y:0};pointer.current=null;cancelAnimationFrame(frame);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);};
 },[owner,active,panel]);
 useEffect(()=>{
  if(panel||dialogue||transitioning||!active){keys.current.clear();joystick.current={x:0,y:0};pointer.current=null;setThumb({x:0,y:0});setWalking(false);walkingRef.current=false;}
 },[panel,dialogue,transitioning,active]);
 useEffect(()=>{
  if(!panel||!active)return;
  const close=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();setPanel(panel==='pause'?null:'pause');}};
  window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);
 },[panel,active]);
 const stickMove=(x:number,y:number)=>{const rect=stickRef.current?.getBoundingClientRect();if(!rect)return;const dx=x-rect.left-rect.width/2,dy=y-rect.top-rect.height/2;const radius=rect.width*.32,d=Math.hypot(dx,dy),scale=d>radius?radius/d:1;const p={x:dx*scale,y:dy*scale};setThumb(p);joystick.current=d<5?{x:0,y:0}:{x:p.x/radius,y:p.y/radius};};
 const stickStop=()=>{pointer.current=null;setThumb({x:0,y:0});joystick.current={x:0,y:0};};
 const background=useMemo(()=>renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="768" viewBox="0 0 1024 768"><Scenery scene={scene} installedMachines={installedMachines}/></svg>),[scene,installedMachines]);
 const character=useMemo(()=>owner?renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><WalkingSprite appearance={owner} direction={player.facing} frame={walkFrame} moving={walking}/></svg>):'',[owner,player.facing,walkFrame,walking]);
 if(!owner)return <main className="oo-creator"><div className="oo-creator-inner">{onTitle&&<button className="oo-button" onClick={onTitle}>‹ Title menu</button>}<CharacterCreator onDone={setOwner}/></div></main>;
 const availableMachine=nearMachineBay>=0&&!installedMachines.includes(nearMachineBay);
 const action=availableMachine?'Install '+STARTER_NAMES[nearMachineBay]:nearEllie?'Talk to Ellie':nearDoor?(scene==='yard'?'Enter factory':'Leave factory'):null;
 const controlsVisible=!panel&&!dialogue&&!transitioning;
 const opacity=Math.min(.85,preferences.joystickOpacity/100+(walking?.20:0));
 const area=scene==='yard'?'Factory yard':'Factory interior';
 return <main ref={stageRef} className="oo-game" aria-label="Ore and Order">
  <div className="oo-world"><PhaserWorld background={background} character={character} position={player.position} camera={camera} view={view}/></div>
  <div className="oo-hud">
   <div className="oo-hud-row">
    <div className="oo-location"><span className="oo-indicator" aria-hidden="true"/> <span>{area}</span></div>
    <div className="oo-built" aria-label={installedMachines.length+' of 3 machines installed'}><strong>{installedMachines.length}/3</strong><span> machines</span></div>
    <button className="oo-pause-icon" type="button" aria-label="Pause menu" onClick={()=>setPanel('pause')} disabled={!!dialogue||transitioning}><span aria-hidden="true">Ⅱ</span></button>
   </div>
   <button type="button" className="oo-objective" aria-expanded={objectiveOpen} onClick={()=>setObjectiveOpen(v=>!v)}><span className="oo-objective-mark" aria-hidden="true">◆</span><span role="status">{objectiveOpen?objective:'Objective'}</span><span className="oo-chevron" aria-hidden="true">{objectiveOpen?'⌃':'⌄'}</span></button>
  </div>
  {controlsVisible&&<div className={'oo-controls oo-stick-'+preferences.joystickSide}>
   {action&&<button type="button" className="oo-action" onClick={interact}>{action}<kbd>E</kbd></button>}
   {preferences.showJoystick&&<div ref={stickRef} className="oo-joystick" aria-label="Mobile movement joystick" role="group" style={{'--stick-opacity':opacity,'--knob-opacity':Math.min(1,opacity+.15)} as CSSProperties}
    onPointerDown={e=>{if(pointer.current!==null)return;e.preventDefault();pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);stickMove(e.clientX,e.clientY);}}
    onPointerMove={e=>{if(pointer.current===e.pointerId)stickMove(e.clientX,e.clientY);}}
    onPointerUp={e=>{if(pointer.current===e.pointerId)stickStop();}} onPointerCancel={e=>{if(pointer.current===e.pointerId)stickStop();}} onLostPointerCapture={e=>{if(pointer.current===e.pointerId)stickStop();}}>
    <div className="oo-joystick-base"/><div className="oo-joystick-thumb" style={{transform:`translate(calc(-50% + ${thumb.x}px),calc(-50% + ${thumb.y}px))`}}/>
   </div>}
  </div>}
  {transitioning&&<div className="oo-transition" role="status">Entering {scene==='factory'?'factory':'yard'}…</div>}
  {dialogue&&<section className="oo-dialogue" role="dialog" aria-label="Dialogue"><div className="oo-dialogue-portrait"><ElliePortrait size={64}/></div><div className="oo-dialogue-text"><strong>Ellie</strong><p>{dialogue}</p><button className="oo-button oo-gold" type="button" onClick={interact}>Continue <span aria-hidden="true">›</span></button></div></section>}
  {panel&&<div className="oo-modal-shade"><section role="dialog" aria-modal="true" aria-label={panel==='pause'?'Paused':panel==='controls'?'Controls':'Factory journal'} className="oo-modal">
   <div className="oo-modal-heading"><h2>{panel==='pause'?'Paused':panel==='controls'?'Controls':'Factory journal'}</h2><button className="oo-close" type="button" aria-label="Close menu" onClick={()=>setPanel(null)} autoFocus>×</button></div>
   {panel==='pause'?<><button className="oo-button oo-gold" onClick={()=>setPanel(null)}>Resume</button><button className="oo-button" onClick={()=>setPanel('journal')}>Factory journal</button><button className="oo-button" onClick={()=>setPanel('controls')}>Controls</button>{onTitle&&<button className="oo-button" onClick={()=>{setPanel(null);onTitle();}}>Title menu</button>}</>:
    panel==='controls'?<><ControlSettings value={preferences} onChange={onPreferencesChange}/><button className="oo-button" onClick={()=>setPanel('pause')}>‹ Back</button></>:
    <><div className="oo-journal-owner"><CharacterArt appearance={owner} size={48}/><div><strong>{owner.name}</strong><p>{area}</p></div></div><div className="oo-journal-entry"><small>Current objective</small><p>{objective}</p></div><div className="oo-journal-entry"><small>Installed machinery</small>{STARTER_NAMES.map((name,i)=><div className="oo-machine-status" key={name}><span>{name}</span><span className={installedMachines.includes(i)?'oo-ready':''}>{installedMachines.includes(i)?'Installed':'Empty bay'}</span></div>)}</div><button className="oo-button" onClick={()=>setPanel('pause')}>‹ Back</button></>}
  </section></div>}
 </main>;
}
