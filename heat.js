import {thermalPrint} from './opening'
import gsap from 'gsap'
import {thermalPalette} from './trail'

const spectrum=thermalPalette()
const cache=new Map()

// Keep the print itself in the DOM at native resolution. Only the temporary
// heat layer needs a sampled copy, shared between the index and project.
export function heatMap(img,source=img){
  if(cache.has(img.src))return cache.get(img.src)
  if(!img.naturalWidth)return
  const map=document.createElement('canvas')
  map.width=img.closest('.photo')?900:480
  map.height=Math.round(map.width*img.naturalHeight/img.naturalWidth)
  const ctx=map.getContext('2d',{willReadFrequently:true})
  if(img.closest('.photo')){
    thermalPrint(map,img)
    cache.set(img.src,map)
    return map
  }
  ctx.drawImage(source,0,0,map.width,map.height)
  const data=ctx.getImageData(0,0,map.width,map.height)
  const pixels=new Uint32Array(data.data.buffer)
  for(let i=0;i<pixels.length;i++){
    const r=data.data[i*4],g=data.data[i*4+1],b=data.data[i*4+2]
    const intensity=(.3*r+.6*g+.1*b)/255
    const heat=.14+.8*(1-intensity)+.26*(r-b)/255
    pixels[i]=spectrum[Math.min(255,Math.max(0,Math.round(255*heat)))]
    data.data[i*4+3]=255
  }
  ctx.putImageData(data,0,0)
  cache.set(img.src,map)
  return map
}

// Decode off the animation path. Only the small color map stays in memory.
export async function prepare(img){
  try{
    await img.decode()
    if(cache.has(img.src))return
    if(img.closest('.photo') || !window.createImageBitmap){heatMap(img);return}
    const bmp=await createImageBitmap(img,{resizeWidth:480,resizeQuality:'medium'})
    heatMap(img,bmp)
    bmp.close()
  }catch{
    // A later hover can use the original image if bitmap decoding fails.
  }
}

function layer(box,name,map){
  const canvas=document.createElement('canvas')
  canvas.className=name
  canvas.setAttribute('aria-hidden','true')
  canvas.width=map.width
  canvas.height=map.height
  box.append(canvas)
  return canvas
}

// Sweep a narrow refracted band across a print as it enters.
export function heatWave(box,preview){
  const img=preview?new Image():box.querySelector('img')
  if(preview)img.src=preview
  let wave,tween,stopped=false
  function start(){
    if(stopped || !box.isConnected)return
    const map=heatMap(img)
    if(preview && map)cache.set(box.querySelector("img").src,map)
    if(!map)return
    wave=layer(box,'heat-wave',map)
    const ctx=wave.getContext('2d'),w=map.width,h=map.height
    const state={y:-90}
    tween=gsap.to(state,{y:h+90,duration:.74,ease:'power1.inOut',onUpdate(){
      ctx.clearRect(0,0,w,h)
      const center=state.y
      for(let y=Math.max(0,Math.floor(center-90));y<Math.min(h,center+90);y+=3){
        const strength=1-Math.abs(y-center)/90
        const x=strength*(17*Math.sin(y*.11+center*.04)+7*Math.cos(y*.27))
        ctx.globalAlpha=strength*.92
        ctx.drawImage(map,0,y,w,3,x,y,w,3)
      }
    },onComplete:()=>wave.remove()})
  }
  if(img.complete)start()
  else img.addEventListener('load',start,{once:true})
  return ()=>{stopped=true;tween?.kill();wave?.remove();img.removeEventListener('load',start)}
}

export function thermalHover(){
  const photo=document.querySelector('.photo'),portrait=photo.querySelector('img')
  if(window.requestIdleCallback)window.requestIdleCallback(()=>prepare(portrait))
  else prepare(portrait)
  let box,overlay,x,y,frame,last=0,amount=0,px=0,py=0
  function reset(){
    cancelAnimationFrame(frame)
    frame=0
    overlay?.remove()
    box=overlay=null
    portrait.style.removeProperty('translate')
    px=py=amount=0
  }
  function paint(now){
    frame=0
    if(!box?.isConnected || box.querySelector('.mapped')){reset();return}
    const rect=box.getBoundingClientRect()
    const dx=(x-rect.left)/rect.width,dy=(y-rect.top)/rect.height
    const target=Math.max(0,1-Math.max(0,now-last-110)/920)
    amount+=(target-amount)*.23
    if(!target && amount<.01){reset();return}
    if(box===photo){
      px+=((dx-.5)*2.6*target-px)*.16
      py+=((dy-.5)*2.6*target-py)*.16
      portrait.style.translate=px+'% '+py+'%'
      overlay.style.translate=portrait.style.translate
    }
    overlay.style.opacity=amount*.88
    overlay.style.setProperty('--x',dx*100+'%')
    overlay.style.setProperty('--y',dy*100+'%')
    frame=requestAnimationFrame(paint)
  }
  function move(e){
    if(document.body.classList.contains('opening'))return
    const {clientX:mx,clientY:my}=e
    const preview=document.querySelector('.preview.active')
    const bounds=preview?.getBoundingClientRect()
    const inPrint=bounds && !document.body.classList.contains('viewing') &&
      mx>=bounds.left && mx<=bounds.right && my>=bounds.top && my<=bounds.bottom
    const next=inPrint?preview:e.target.closest('.photo,.about-print,.landscape,.project-reel figure')
    if(!next || next.querySelector('.mapped'))return
    x=e.clientX;y=e.clientY
    if(next!==box){
      reset()
      const img=next.querySelector('img')
      const map=img && heatMap(img)
      if(!map)return
      box=next
      overlay=layer(box,'heat-lens',map)
      overlay.getContext('2d').drawImage(map,0,0)
    }
    last=performance.now()
    if(!frame)frame=requestAnimationFrame(paint)
  }
  window.addEventListener('pointermove',move)
  window.addEventListener('scroll',reset,true)
  return ()=>{
    reset()
    window.removeEventListener('pointermove',move)
    window.removeEventListener('scroll',reset,true)
  }
}
