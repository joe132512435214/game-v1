import {useEffect,useState} from 'react';
export type UiPreferences={joystickSide:'left'|'right';joystickOpacity:number;showJoystick:boolean};
export const DEFAULT_UI:UiPreferences={joystickSide:'right',joystickOpacity:25,showJoystick:true};
const KEY='ore-order-ui-preferences-v1';
export function readUiPreferences():UiPreferences{
 try{
  const value=JSON.parse(localStorage.getItem(KEY)||'{}');
  return {joystickSide:value?.joystickSide==='left'?'left':'right',joystickOpacity:typeof value?.joystickOpacity==='number'&&Number.isFinite(value.joystickOpacity)?Math.min(80,Math.max(15,value.joystickOpacity)):25,showJoystick:value?.showJoystick!==false};
 }catch{return DEFAULT_UI;}
}
export function useUiPreferences(){
 const [preferences,setPreferences]=useState(readUiPreferences);
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(preferences));}catch{/* Optional setting. */}},[preferences]);
 return [preferences,setPreferences] as const;
}
export function ControlSettings({value,onChange}:{value:UiPreferences;onChange:(v:UiPreferences)=>void}){
 return <div className="oo-control-settings">
  <fieldset><legend>Joystick position</legend><div className="oo-segment">
  {(['left','right'] as const).map(side=><button type="button" key={side} aria-pressed={value.joystickSide===side} onClick={()=>onChange({...value,joystickSide:side})}>{side==='left'?'Left':'Right'}</button>)}
  </div></fieldset>
  <label className="oo-range-label"><span>Joystick transparency <strong>{100-value.joystickOpacity}%</strong></span><input aria-label="Joystick transparency" type="range" min={20} max={85} step={5} value={100-value.joystickOpacity} onChange={e=>onChange({...value,joystickOpacity:100-Number(e.target.value)})}/></label>
  <div className="oo-joystick-sample" aria-hidden="true"><span style={{opacity:value.joystickOpacity/100}}/><i style={{opacity:Math.min(1,value.joystickOpacity/100+.15)}}/></div>
  <label className="oo-checkbox"><input type="checkbox" checked={value.showJoystick} onChange={e=>onChange({...value,showJoystick:e.target.checked})}/> Show touch joystick</label>
  <small>Action buttons always appear opposite the joystick when you are close enough to interact. Keep the joystick enabled on touch-only devices.</small>
 </div>;
}
