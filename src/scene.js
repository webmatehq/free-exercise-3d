import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {gear,pad} from './gear.js';
import {Body,V} from './body.js';
import {EX} from './exercises.js';
const COL={bg:'#e9ebee',skin:'#aab0b8',primary:'#e8442c',secondary:'#f2a25c'};
const MK=new URLSearchParams(location.search).get('look')!='classic';
if(MK){Object.assign(COL,{bg:'#ececea',skin:'#a7abaf',primary:'#ff2b1c',secondary:'#ff7a5c',glow:1});const {M}=await import('./gear.js');for(const m of Object.values(M)){m.color.set('#9a9ea3');m.metalness=.15;m.roughness=.6}}
const W=1080,H=1080;
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H);document.body.style.margin=0;document.body.append(r.domElement);
r.shadowMap.enabled=true;r.shadowMap.type=THREE.VSMShadowMap;r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.0;
const sc=new THREE.Scene();sc.background=new THREE.Color(COL.bg);
const pm=new THREE.PMREMGenerator(r);sc.environment=pm.fromScene(new RoomEnvironment(),.04).texture;sc.environmentIntensity=.55;
const key=new THREE.DirectionalLight(0xffffff,2.1);key.position.set(2.2,4.2,3);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-2,right:2,top:2.2,bottom:-2,near:.5,far:12});key.shadow.radius=7;key.shadow.blurSamples=24;key.shadow.bias=-.0004;key.shadow.normalBias=.012;sc.add(key);
const rim=new THREE.DirectionalLight(0xffffff,1.1);rim.position.set(-3,2.5,-3);sc.add(rim);
const fl=new THREE.Mesh(new THREE.CircleGeometry(12,64),new THREE.ShadowMaterial({opacity:MK?.13:.24}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
const cam=new THREE.PerspectiveCamera(26,W/H,.1,50);
const body=new Body(await(await fetch(MK?'/src/body.json':'/src/body-classic.json')).json(),COL);sc.add(body.group);
let cur=null,stage=new THREE.Group();sc.add(stage);
window.load=n=>{stage.clear();body.floor=null;body.pads=null;cur=EX[n];cur.props={};for(const k of cur.gear||[]){const g=gear[k.split(':')[0]](cur.opts?.[k]);cur.props[k]=g;stage.add(g)}
  const ps=(typeof cur.pads=='function'?cur.pads(body):cur.pads||[]).map(pad);ps.forEach(g=>stage.add(g));if(cur.extra)stage.add(...cur.extra(body));
  body.pads=ps.filter((g,i)=>1).map(g=>g.clamp);body.highlight(cur.primary,cur.secondary);return cur.duration};
window.list=()=>Object.entries(EX).filter(([k])=>k!='rest').map(([k,e])=>({key:k,slug:e.name,fedb:e.fedb,es:e.es,en:e.en,primary:e.primary,secondary:e.secondary,duration:e.duration,still:e.still}));
window.draw=(t,view)=>{const info=cur.pose(body,t,cur.props);body.update();const c=view?{...cur.camera,...view}:cur.camera;cam.fov=c.fov||26;cam.updateProjectionMatrix();const a=c.az*Math.PI/180,e=c.el*Math.PI/180,g=V(...c.at);cam.position.set(g.x+c.d*Math.sin(a)*Math.cos(e),g.y+c.d*Math.sin(e),g.z+c.d*Math.cos(a)*Math.cos(e));cam.lookAt(g);r.render(sc,cam);
  return JSON.parse(JSON.stringify({...info,minY:body.bbox.min.y,minZ:body.bbox.min.z,maxZ:body.bbox.max.z},(k,v)=>typeof v=='number'?+v.toFixed(3):v))};
window.K={body,THREE,cam,sc,cur:()=>cur};window.ready=true;
