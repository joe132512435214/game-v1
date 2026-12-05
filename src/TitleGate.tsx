import { useEffect, useRef, useState } from 'react';
import RebuildApp from './rebuild/RebuildApp';
import { readCharacter } from './CharacterSystem';
import {ControlSettings,useUiPreferences} from './UiPreferences';
import './rebuild/game-ui.css';

const MOTION_KEY = 'ore-order-title-reduced-motion';
function getMotionPreference() {
  try { return localStorage.getItem(MOTION_KEY) === 'true'; } catch { return false; }
}
export default function TitleGate() {
  const [screen, setScreen] = useState<'title'|'game'>('title');
  const [panel, setPanel] = useState<'settings'|'new'|null>(null);
  const [session, setSession] = useState<{ key: number; startNew: boolean }|null>(null);
  const [reduceMotion, setReduceMotion] = useState(getMotionPreference);
  const frame = useRef<HTMLIFrameElement>(null);
  const [preferences,setPreferences]=useUiPreferences();
  const syncMotion = () => frame.current?.contentWindow?.postMessage({type:'ore-title-motion',value:reduceMotion}, '*');
  useEffect(() => {
    try { localStorage.setItem(MOTION_KEY,String(reduceMotion)); } catch { /* optional preference */ }
    syncMotion();
  }, [reduceMotion]);
  const continueGame = () => {
    setSession(prev => prev ?? {key:0,startNew:false});
    setPanel(null);
    setScreen('game');
  };
  const startNewGame = () => {
    setSession(prev => ({key:(prev?.key ?? 0)+1,startNew:true}));
    setPanel(null);
    setScreen('game');
  };
  useEffect(() => {
    if(screen !== 'title' || panel) return;
    const onMessage = (event: MessageEvent) => {
      if(event.source !== frame.current?.contentWindow || event.data?.type !== 'ore-title-action') return;
      switch(event.data.action) {
        case 'continue': continueGame(); break;
        case 'new': if(session || readCharacter()) setPanel('new'); else startNewGame(); break;
        case 'settings': setPanel('settings'); break;
      }
    };
    window.addEventListener('message',onMessage);
    return () => window.removeEventListener('message',onMessage);
  }, [screen,panel,session]);
  return <>
    {session && <div hidden={screen !== 'game'}><RebuildApp key={session.key} startNew={session.startNew} active={screen==='game'} preferences={preferences} onPreferencesChange={setPreferences} onTitle={() => setScreen('title')}/></div>}
    {screen === 'title' && <div style={{position:'fixed',inset:0,zIndex:1000,overflow:'hidden',background:'#1d2628'}}>
      <iframe ref={frame} title="Ore and Order start screen" src={import.meta.env.BASE_URL+'title-screen-v4.html'} sandbox="allow-scripts" onLoad={syncMotion} style={{width:'100%',height:'100%',border:0,display:'block'}}/>
      {panel && <div role="dialog" aria-modal="true" aria-label={panel==='settings'?'Settings':'Start a new game'} style={{position:'absolute',inset:0,background:'#111b20c9',display:'grid',placeItems:'center',padding:20}}>
        <section className="oo-modal">
          <h2 style={{margin:0}}>{panel==='settings'?'Settings':'New game?'}</h2>
          {panel==='settings'?<><ControlSettings value={preferences} onChange={setPreferences}/><label className="oo-checkbox"><input type="checkbox" checked={reduceMotion} onChange={e=>setReduceMotion(e.target.checked)}/> Reduce title-screen animation</label></>:<><p style={{margin:0}}>Starting a new game resets this session. Your saved character is only replaced when you confirm a new character.</p><button className="oo-button oo-gold" onClick={startNewGame}>Start new game</button></>}
          <button autoFocus className="oo-button" onClick={()=>setPanel(null)}>{panel==='settings'?'Back':'Cancel'}</button>
        </section>
      </div>}
    </div>}
  </>;
}
