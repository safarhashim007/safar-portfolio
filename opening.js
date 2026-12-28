import {thermalPalette} from './trail.js'
import gsap from 'gsap'
import {SplitText} from 'gsap/SplitText'

const reveal={yPercent:110,scaleY:.35,transformOrigin:'50% 100%',stagger:i=>i<5?i*.083:.1+(i-5)*.08,duration:.91,ease:'power4.out'}
export function replay(title,fit){
  const split=SplitText.create(title,{type:'chars',smartWrap:true})
  fit()
  return gsap.timeline({onComplete:()=>{split.revert();fit()}})
    .from(split.chars,reveal)
    .from('.sub',{y:10,opacity:0,duration:.48},.44)
}
// Measure distance to the silhouette in two passes. This gives the curls
// a hot contour that follows the actual print, even at thumbnail size.
export function thermalPrint(canvas,img){
  const ctx=canvas.getContext('2d')
  if(!ctx || !img.naturalWidth)return
  const {width:w,height:h}=canvas
  const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*1.04
  const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale
  ctx.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih)
  const frame=ctx.getImageData(0,0,w,h)
  const rgba=frame.data,colors=new Uint32Array(rgba.buffer)
  const dist=new Float32Array(w*h)
  const ink=i=>rgba[4*i]<120
  for(let i=0;i<dist.length;i++){
    const x=i%w
    dist[i]=((x && ink(i)!==ink(i-1)) || (i>=w && ink(i)!==ink(i-w)))?0:500
  }
  for(const dir of [1,-1]){
    for(let i=dir>0?w+1:dist.length-w-2;i>=w+1 && i<dist.length-w-1;i+=dir){
      if(i%w===0 || i%w===w-1)continue
      const j=i-dir*w
      dist[i]=Math.min(dist[i],dist[i-dir]+1,dist[j]+1,dist[j-1]+1.414,dist[j+1]+1.414)
    }
  }
  const palette=thermalPalette()
  for(let i=0;i<dist.length;i++){
    const x=i%w*450/w,y=Math.floor(i/w)*450/w
    const grain=(rgba[i*4+1]%7)*.004
    const d=dist[i]*450/w
    const warmth=ink(i) ? .36+.62*Math.exp(-d/43):.015+.28*Math.exp(-d/23)
    const ripple=.08*Math.sin(.043*x+.024*y)*Math.sin(.048*y)
    const t=warmth*(1+ripple-(y%4<1 ? .065 : 0))+grain
    colors[i]=palette[Math.min(255,Math.floor(255*t))]
    rgba[4*i+3]=255
  }
  ctx.putImageData(frame,0,0)
}

export function openCover(title,fit){
  const loader=document.querySelector('#loader')
  const motion=matchMedia('(prefers-reduced-motion:no-preference)')
  if(!motion.matches || location.hash || scrollY>0)return
  const preview=import.meta.env.DEV || new URLSearchParams(location.search).get('intro')==='1'
  let first=true
  if(!preview){
    try{first=!localStorage.getItem('safar-thermal-intro')}catch{}
  }
  const split=SplitText.create(title,{type:'chars',smartWrap:true})
  fit()
  const tl=gsap.timeline({defaults:{ease:'power4.out'},onComplete:finish})
  const controls=['keydown','wheel','touchmove']
  const print=loader.querySelector('.scan-print')
  const img=print.querySelector('img'),canvas=print.querySelector('canvas')
  function draw(){
    if(!loader.hidden)thermalPrint(canvas,img)
  }
  function finish(){
    if(first && !preview && !loader.hidden){
      try{localStorage.setItem('safar-thermal-intro','1')}catch{}
    }
    loader.hidden=true
    loader.onclick=null
    img.removeEventListener('load',draw)
    document.body.classList.remove('opening')
    for(const event of controls)window.removeEventListener(event,skip)
    motion.removeEventListener('change',skip)
    split.revert()
    fit()
  }
  function skip(){tl.progress(1)}
  if(first){
    document.body.classList.add('opening')
    loader.hidden=false
    loader.onclick=skip
    if(img.complete)draw()
    else img.addEventListener('load',draw,{once:true})
    const scan=loader.querySelector('.scan')
    const meter=loader.querySelector('.percent')
    const counter={value:0}
    const embers=split.chars.map(char=>{
      const ink=document.createElement('span')
      ink.setAttribute('aria-hidden','true')
      ink.textContent=char.textContent
      ink.className='ember'
      char.append(ink)
      return ink
    })
    const toHero=()=>{
      const target=document.querySelector('.photo').getBoundingClientRect()
      return {x:target.left+target.width/2-innerWidth/2,
        y:target.top+target.height/2-innerHeight/2,scale:target.width/scan.offsetWidth}
    }
    gsap.set(scan,{xPercent:-50,yPercent:-50,x:0,y:0})
    gsap.set(split.chars,{yPercent:110,scaleY:.35,transformOrigin:'50% 100%'})
    gsap.set('.signature,.sub',{opacity:0})
    gsap.set('.sub',{y:12})
    const scanDuration=1.25,resolveAt=scanDuration+.38
    tl.from('.scope',{opacity:0,duration:.12},0)
      .fromTo(print,{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)',ease:'sine.inOut',duration:scanDuration},0)
      .fromTo('.beam',{y:0},{y:scan.offsetHeight,duration:scanDuration,ease:'sine.inOut'},0)
      .to(counter,{value:100,duration:scanDuration,ease:'sine.inOut',onUpdate(){
        meter.textContent=String(Math.round(counter.value)).padStart(3,'0')+'%'
      }},0)
      .to(canvas,{opacity:0,duration:.24,ease:'power2.inOut'},resolveAt)
      .to('.scope',{opacity:0,duration:.16},resolveAt+.13)
      .to('.blackout',{opacity:0,duration:.14},resolveAt+.18)
      .to(scan,{x:()=>toHero().x,y:()=>toHero().y,scale:()=>toHero().scale,duration:.47,ease:'power3.inOut'},resolveAt+.21)
      .to(split.chars,{yPercent:0,scaleY:1,stagger:.014,duration:.32},resolveAt+.22)
      .to(embers,{opacity:0,duration:.2,stagger:.014,ease:'power2.inOut'},resolveAt+.31)
      .to('.sub',{opacity:1,y:0,duration:.18},resolveAt+.5)
      .to('.signature',{opacity:1,duration:.16,ease:'power2.inOut'},resolveAt+.52)
  }else{
    tl.from(split.chars,reveal,0)
      .from('.sub',{opacity:0,y:12,duration:.45},.45)
      .from('.signature>span',{y:10,duration:.42,stagger:.032},.56)
  }
  for(const event of controls)window.addEventListener(event,skip,{passive:true})
  motion.addEventListener('change',skip)
}
