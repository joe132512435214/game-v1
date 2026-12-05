import Phaser from 'phaser';
import {useEffect,useRef} from 'react';
import type {Vector} from './engine';

type Props={background:string;character:string;position:Vector;camera:Vector;view:Vector};
export default function PhaserWorld(props:Props){
 const host=useRef<HTMLDivElement>(null);
 const latest=useRef(props);latest.current=props;
 useEffect(()=>{
  if(!host.current)return;
  let disposed=false;
  class WorldScene extends Phaser.Scene{
   private ground?:Phaser.GameObjects.Image;
   private actor?:Phaser.GameObjects.Image;
   private previousGround='';
   private previousActor='';
   private versions={ground:0,actor:0};
   private async loadArt(kind:'ground'|'actor',markup:string){
    const version=++this.versions[kind];
    // SVG images cannot load external resources when used as textures.
    const doc=new DOMParser().parseFromString(markup,'image/svg+xml');
    await Promise.all(Array.from(doc.querySelectorAll('image')).map(async node=>{
     const href=node.getAttribute('href');if(!href||href.startsWith('data:'))return;
     try{const response=await fetch(href);if(!response.ok)throw Error('Missing texture '+href);
      const blob=await response.blob();
      const data=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(blob);});
      node.setAttribute('href',data);
     }catch(error){console.error(error);node.remove();}
    }));
    if(disposed||version!==this.versions[kind])return;
    markup=new XMLSerializer().serializeToString(doc);
    const img=new Image();
    img.onload=()=>{
     if(disposed||version!==this.versions[kind])return;
     const key=kind+'-'+version;
     this.textures.addImage(key,img);
     const old=kind==='ground'?this.ground:this.actor;
     const oldKey=old?.texture.key;
     const sprite=this.add.image(0,0,key).setOrigin(0).setDepth(kind==='ground'?0:10);
     if(kind==='ground')this.ground=sprite;else this.actor=sprite;
     old?.destroy();if(oldKey)this.textures.remove(oldKey);
    };
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup);
   }
   create(){this.cameras.main.setBounds(0,0,1024,768);}
   update(){
    const p=latest.current;
    if(this.scale.gameSize.width!==p.view.x||this.scale.gameSize.height!==p.view.y){this.scale.setGameSize(p.view.x,p.view.y);this.cameras.main.setSize(p.view.x,p.view.y);}
    if(p.background!==this.previousGround){this.previousGround=p.background;this.loadArt('ground',p.background);}
    if(p.character!==this.previousActor){this.previousActor=p.character;this.loadArt('actor',p.character);}
    this.actor?.setPosition(p.position.x-16,p.position.y-40);
    this.cameras.main.setScroll(p.camera.x,p.camera.y);
   }
  }
  const game=new Phaser.Game({type:Phaser.AUTO,parent:host.current,width:latest.current.view.x,height:latest.current.view.y,pixelArt:true,roundPixels:true,backgroundColor:'#343139',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:WorldScene,audio:{noAudio:true}});
  return()=>{disposed=true;game.destroy(true);};
 },[]);
 return <div ref={host} style={{width:'100%',height:'100%',overflow:'hidden'}} aria-label="GPU-rendered factory world"/>;
}
