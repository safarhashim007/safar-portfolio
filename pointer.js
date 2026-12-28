// Move a small displacement field over the element underneath the pointer.
// Neutral gray outside the field keeps the rest of the page stationary.
export function pointer(){
  const field=document.querySelector('#wake feImage')
  const displacement=document.querySelector('#wake feDisplacementMap')
  const map=document.createElement('canvas')
  map.width=map.height=96
  const ctx=map.getContext('2d')
  const pixels=ctx.createImageData(96,96)
  for(let y=0;y<96;y++)for(let x=0;x<96;x++){
    const u=(x-48)/48,v=(y-48)/48,k=4*(x+y*96)
    const f=Math.max(0,1-u*u-v*v)**2
    pixels.data.set([128+f*(180*u+48*v),128+f*(192*v-38*u),128,255],k)
  }
  ctx.putImageData(pixels,0,0)
  field.setAttribute('href',map.toDataURL())
  const ring=document.createElement('span')
  ring.className='touch-ring'
  ring.setAttribute('aria-hidden','true')
  let active,raf,x,y,last,power=0
  function clear(){
    if(active)active.style.removeProperty('filter')
    active=null
    cancelAnimationFrame(raf)
    raf=0
  }
  function update(now){
    if(!active)return
    const box=active.getBoundingClientRect()
    field.setAttribute('x',x-box.left-92)
    field.setAttribute('y',y-box.top-92)
    const amount=Math.max(0,1-Math.max(0,now-last)/650)
    displacement.setAttribute('scale',power*amount*amount)
    if(amount>0)raf=requestAnimationFrame(update)
    else clear()
  }
  function move(event){
    if(document.body.classList.contains('opening'))return
    x=event.clientX;y=event.clientY
    const el=event.target.closest('.sub,.directory,.project-fixed .row,.sheet .pair,.panel-signature')||
      (event.target.closest('.hero')?(scrollY>innerHeight*.38?null:document.querySelector('.mast')):null)
    if(!el){clear();return}
    if(el!==active){
      clear()
      active=el
      active.style.filter='url(#wake)'
    }
    last=performance.now()
    power=Math.min(56,12+Math.hypot(event.movementX,event.movementY)*1.6)
    if(!raf)raf=requestAnimationFrame(update)
  }
  function pulse(e){
    if(!e.target.closest('a,button,.landscape,dialog'))return
    const parent=e.target.closest('dialog')||document.body
    parent.append(ring)
    ring.style.left=e.clientX+'px'
    ring.style.top=e.clientY+'px'
    ring.getAnimations().forEach(a=>a.cancel())
    ring.animate([{opacity:1,transform:'scale(.18)'},{opacity:0,transform:'scale(1.1)'}],{duration:510,easing:'ease-out'})
  }
  window.addEventListener('pointermove',move)
  window.addEventListener('pointerdown',pulse)
  window.addEventListener('scroll',clear,{passive:true})
  return ()=>{
    clear()
    ring.remove()
    window.removeEventListener('pointermove',move)
    window.removeEventListener('pointerdown',pulse)
    window.removeEventListener('scroll',clear)
  }
}
