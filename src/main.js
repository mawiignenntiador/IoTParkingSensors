import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {createClient} from '@supabase/supabase-js'
import {supabaseUrl,supabaseKey} from './config'
const $=id=>document.getElementById(id)
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,250)
const r=new T.WebGLRenderer({antialias:true})
$('map').prepend(r.domElement)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
scene.add(new T.HemisphereLight(0xffffff,0xc2d3f0,2.15))
const sun=new T.DirectionalLight(0xfff7e6,2.08)
sun.position.set(-32,48,-22);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,far:150})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.023
scene.add(sun)
let seed=233,rand=()=> (seed=seed*16807%2147483647)/2147483647
const mats=new Map(),world=new T.Group()
function part(g,c,x,y,z,parent=world){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.88}))
 const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m
}
function box(c,x,y,z,w,h,d,b=0,p){
 return part(b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d),c,x,y,z,p)
}
const white=0xfffef6,grass=0xa4d889,road=0xa5afbe,curb=0xe5e8e6
box(0xdde2e3,0,-.52,0,180,.5,180)
for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 let x=i*42,z=j*36
 box(grass,x,-.27,z,31,.46,25,.22)
 if(i||j){
 for(let k of [-1,1]){
 let a=x+k*6.6,b=z+rand()*4-2,h=3+rand()*6,w=9+rand()*3,d=10+rand()*7
 box(0xe8e8e3,a,h/2,b,w,h,d,.14)
 box(0xf8f9fa,a,h,b,w+.15,.28,d+.15,.1)
 box(0xd7dfe7,a,h+.16,b,w-1,.08,d-1)
 for(let l=0;l<3;l++)box(0xeceff2,a-3+l*1.3,h+.42,b-2,1,.5,1.7,.1)
 for(let l=1;l<h-1;l+=1.75)box(0xc5d1dd,a,l,b,w+.03,.63,d+.03)
 }
 for(let k=-13;k<=13;k+=4)tree(x+k,z-Math.sign(j||1)*10)
 }
}
for(let s of [-1,1]){
 box(road,s*21,-.4,0,8,.32,150)
 box(road,0,-.41,s*18,150,.32,8)
 for(let i=-60;i<=60;i+=3){
 if(Math.abs(Math.abs(i)-18)>6)box(white,s*21,-.23,i,.12,.015,1.5)
 if(Math.abs(Math.abs(i)-21)>6)box(white,i,-.24,s*18,1.5,.015,.12)
 }
 for(let t of [-1,1])for(let i=-4;i<=4;i++){
 box(white,s*15.9,-.23,t*18+i*.78,1.55,.02,.4)
 box(white,s*21+i*.78,-.22,t*12.9,.4,.02,1.55)
 }
}
function tree(x,z){
 const h=1.9+rand()*1.7
 box(0x846348,x,h*.32,z,.26,h*.72,.26)
 const m=part(new T.DodecahedronGeometry(1,1),[0x61af68,0x80c562,0x52ac80,0x98cb64][Math.floor(rand()*4)],x,h*.8,z)
 m.scale.set(h*.41,h*.52,h*.41);m.rotation.y=rand()*5
}
box(curb,0,-.04,0,25,.32,19.8,.15)
box(0x687688,0,.034,0,24.2,.2,19,.09)
for(let s of [-1,1]){
 box(0x687688,s*14,.025,0,5.96,.22,5.65)
 for(let k=-3;k<=3;k++)box(white,k*3.25,.146,s*6.17,.114,.018,5.95)
 box(white,0,.147,s*9.14,19.6,.02,.1)
 for(let x=-14;x<=14;x+=3.6)tree(x,s*11.1)
 for(let t of [-1,1]){
 tree(s*14,t*5);tree(s*14,t*8.1)
 box(curb,s*11,.16,t*6.3,1.55,.33,5.8,.16)
 box(grass,s*11,.31,t*6.3,1.31,.12,5.5,.06)
 for(let k=0;k<5;k++)part(new T.IcosahedronGeometry(.52,1),0x66b772,s*11,.49,t*(4.5+k*.86))
 let x=s*10.96,z=t*4.1
 box(0x475368,x,2.25,z,.105,4.1,.105)
 box(0x475368,x-s*.44,4.29,z,1,.1,.12)
 box(0x394353,x-s*.95,4.26,z,.7,.14,.38,.06)
 }
 for(let i of [-6,6]){
 box(white,i,.155,s*1.04,1.9,.02,.14)
 for(let t of [-1,1])box(white,i+s*.72,.158,s*1.04+t*.22,.77,.02,.14).rotation.y=t*s*.68
 }
}
// Batch the fixed scenery by material.
for(const mat of mats.values()){
 const pieces=world.children.filter(m=>m.material===mat).map(m=>{
 m.updateMatrix();let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry
 g.deleteAttribute('uv');return g.applyMatrix4(m.matrix)
 })
 const m=new T.Mesh(mergeGeometries(pieces),mat);m.castShadow=m.receiveShadow=true;scene.add(m)
}
world.clear()
const slots=Array.from({length:12},(_,i)=>{
 const x=(i%6-2.5)*3.25,z=i<6?-6.16:6.16,car=new T.Group()
 scene.add(car);car.position.set(x,.15,z);car.rotation.y=i<6?0:Math.PI
 const c=[0xeceff3,0x3479cb,0xe65746,0x37475b,0xfafafa,0x91a4b6,0x284d88,0xf3f5fa,0x465260,0xe3ae53,0xe9ebef,0x307b99][i]
 const body=(color,a,b,d,w,h,l,rad=.04)=>box(color,a,b,d,w,h,l,rad,car)
 body(0x263143,0,.41,0,1.94,.46,4.37,.21)
 body(c,0,.75,0,2.04,.87,4.55,.29)
 body(0x27394c,0,1.18,-.18,1.84,.93,3.02,.43)
 body(c,0,1.61,-.25,1.66,.18,1.83,.09)
 for(let s of [-1,1]){
 for(let t of [-1,1]){
 body(0x212a36,s*.93,.38,t*1.44,.28,.73,.78,.13)
 body(t>0?0xfffce3:0xe52f26,s*.64,.81,t*2.254,.5,.19,.06)
 }
 body(c,s*.916,1.29,-.12,.06,.55,.115)
 body(c,s*1.034,1.12,.78,.27,.16,.23)
 }
 body(0x283142,0,.56,2.278,.94,.23,.045)
 const pad=box(0x64d3ac,x,.15,z,2.97,.019,5.69,0,scene)
 box(white,x,.242,z+Math.sign(z)*2.37,1.93,.19,.25,.05,scene)
 const tag=document.createElement('button');tag.textContent=String(i+1).padStart(2,'0');$('tags').append(tag)
 tag.onclick=()=>focusSpot(i)
 return {x,z,car,pad,tag}
})
let goal={x:0,z:0,angle:-.39,tilt:.89,zoom:1},now={...goal},selected=-1,pending=false
const clamp=(v,n,m)=>Math.min(m,Math.max(n,v))
function draw(){
 if(pending)return
 pending=true;requestAnimationFrame(()=>{
 pending=false
 for(let k in goal){
 const d=goal[k]-now[k]
 if(Math.abs(d)>.001){now[k]+=d*.19;draw()}else now[k]=goal[k]
 }
 const {x,z,angle:a,tilt:t,zoom}=now,w=innerWidth,h=innerHeight
 const mobile=w<650,scale=Math.min(w/(mobile?32:41),h/(mobile?39:30))*zoom
 const shift=(mobile?-52:-19)/scale
 const cx=x-Math.sin(a)*shift,cz=z-Math.cos(a)*shift
 Object.assign(cam,{left:-w/2/scale,right:w/2/scale,top:h/2/scale,bottom:-h/2/scale})
 cam.position.set(cx+90*Math.sin(a)*Math.cos(t),90*Math.sin(t),cz+90*Math.cos(a)*Math.cos(t))
 cam.lookAt(cx,0,cz);cam.updateProjectionMatrix()
 r.render(scene,cam)
 $('north').lastChild.style.transform='rotate('+(-a)+'rad)'
 slots.forEach(({tag,x,z,car},i)=>{
 const v=new T.Vector3(x,car.visible?1.78:.2,z).project(cam)
 tag.style.left=(1+v.x)*w/2+'px';tag.style.top=(1-v.y)*h/2+'px'
 tag.classList.toggle('active',selected===i)
 })
 })
}
function resize(){r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(innerWidth,innerHeight);draw()}
window.onresize=resize;resize()
function zoomBy(f){goal.zoom=clamp(goal.zoom*f,.78,3.5);$('hint')?.remove();draw()}
$('plus').onclick=()=>zoomBy(1.3);$('minus').onclick=()=>zoomBy(1/1.3)
$('map').onwheel=e=>{e.preventDefault();zoomBy(Math.exp(clamp(-e.deltaY*.002,-.3,.3)))}
$('flat').onclick=()=>{const flat=goal.tilt<1.5;goal.tilt=flat?1.5707:.89;goal.angle=flat?0:-.39;$('flat').textContent=flat?'3D':'2D';draw()}
$('north').onclick=()=>{goal.angle=0;draw()}
$('center').onclick=()=>{selected=-1;Object.assign(goal,{x:0,z:0,zoom:1,angle:goal.tilt>1.5?0:-.39});draw()}
const canvas=r.domElement,fingers=new Map()
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)}
canvas.onpointerup=canvas.onpointercancel=e=>fingers.delete(e.pointerId)
canvas.onpointermove=e=>{
 const old=fingers.get(e.pointerId);if(!old)return
 fingers.set(e.pointerId,e)
 if(fingers.size===2){
 const other=[...fingers.values()].find(p=>p!==e)
 const dist=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY)
 zoomBy(dist(e)/Math.max(1,dist(old)));return
 }
 const unit=cam.right*2/innerWidth,dx=(old.clientX-e.clientX)*unit,dz=(old.clientY-e.clientY)*unit/Math.sin(now.tilt),a=now.angle
 goal.x=clamp(goal.x+dx*Math.cos(a)+dz*Math.sin(a),-15,15)
 goal.z=clamp(goal.z+dz*Math.cos(a)-dx*Math.sin(a),-12,12);draw()
}
function listing(on){
 $('list').hidden=!on;document.body.classList.toggle('listing',on);$('rows').classList.toggle('on',on);$('view').classList.toggle('on',!on)
 $('map').inert=on
}
$('view').onclick=()=>listing(false);$('rows').onclick=()=>listing(true)
function focusSpot(i){
 listing(false);selected=i;goal.x=slots[i].x;goal.z=slots[i].z;goal.zoom=2.1;draw()
}
const names={empty:'Available',occupied:'Occupied',unknown:'Unknown'}
function update(values,mode){
 const totals={empty:0,occupied:0,unknown:0}
 $('list').innerHTML='<div class=row><strong>Main Lot</strong>'+mode+'</div>'
 slots.forEach(({car,pad,tag},i)=>{
 const v=values[i];totals[v]++;car.visible=v==='occupied';pad.visible=v==='empty';tag.className=v
 tag.title='Space '+tag.textContent+' · '+names[v];tag.setAttribute('aria-label',tag.title)
 const item=document.createElement('button')
 item.innerHTML='<span>Space '+tag.textContent+'</span><span><i class="'+v+'"></i>'+names[v]+'</span>'
 item.onclick=tag.onclick;$('list').append(item)
 })
 $('feed').innerHTML='<i></i>'+mode;$('feed').className=mode==='Live'?'live':''
 $('count').innerHTML='<b>'+(totals.unknown===12?'–':totals.empty)+'</b> / 12 available'
 $('bar').innerHTML=Object.keys(names).map(k=>('<div class="'+k+'"></div>').repeat(totals[k])).join('')
 $('legend').innerHTML=Object.keys(names).filter(k=>k!=='unknown'||totals[k]).map(k=>'<span><i class="'+k+'"></i>'+totals[k]+' '+names[k]+'</span>').join('')
 $('info').textContent=mode==='Live'?'Showing the latest stored sensor values from Supabase. Unknown spaces have no recognized reading.':mode==='Demo data'?'The sensor database could not be reached. These are sample spaces. Parkview retries automatically.':mode==='Offline'?'Connection lost. Availability is unknown until the next successful refresh.':'Connecting to the parking sensors…'
 draw()
}
$('feed').onclick=()=>document.querySelector('dialog').showModal()
$('close').onclick=()=>document.querySelector('dialog').close()
const db=createClient(supabaseUrl,supabaseKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
const unknown=slots.map(()=>'unknown')
update(unknown,'Connecting')
let live=false,busy=false,again=false,subscribed=false,previous=''
async function refresh(){
 if(busy){again=true;return}
 busy=true
 let values=unknown,mode='Offline'
 try{
 const {data,error}=await db.from('parking_spots').select('id,status').gte('id',1).lte('id',12).abortSignal(AbortSignal.timeout(3500))
 if(error)throw error
 values=slots.map((_,i)=>{
 const v=data.find(row=>Number(row.id)===i+1)?.status
 return v==='occupied'||v==='empty'?v:'unknown'
 })
 live=true;mode='Live'
 if(!subscribed){
 subscribed=true
 db.channel('parkview').on('postgres_changes',{event:'*',schema:'public',table:'parking_spots'},refresh).subscribe(s=>{if(s==='SUBSCRIBED')refresh()})
 }
 }catch{
 if(!live){mode='Demo data';values=slots.map((_,i)=>[1,4,5,6,9].includes(i)?'empty':'occupied')}
 }
 const signature=mode+values.join()
 if(previous!==signature){update(values,mode);previous=signature}
 busy=false;if(again){again=false;refresh()}
}
refresh();setInterval(refresh,15000)
