import gsap from 'gsap'
import {heatWave,prepare} from './heat'

export function ink(images,rows){
  const previews=images.map((img,index)=>{
    const box=document.createElement('div')
    box.className='preview'
    box.setAttribute('aria-hidden','true')
    prepare(img)
    box.append(img)
    rows[index].append(box)
    return box
  })
  let active=-1,mouse,request,stopWave
  function switchTo(index){
    if(index===active)return
    stopWave?.()
    const previous=previews[active]
    if(previous){
      previous.classList.remove('active')
      gsap.to(previous,{opacity:0,duration:.25,overwrite:true})
    }
    active=index
    if(index<0)return
    const box=previews[index]
    box.classList.add('active')
    gsap.fromTo(box,{opacity:0,scale:.93,y:12},
      {opacity:1,scale:1,y:0,duration:.44,ease:'power2.out',overwrite:true})
    stopWave=heatWave(box)
  }
  function check(){
    request=0
    if(!mouse)return
    const index=rows.indexOf(document.elementFromPoint(mouse.x,mouse.y)?.closest('.entry'))
    if(index>=0){
      const row=rows[index].getBoundingClientRect()
      const box=previews[index]
      const height=box.offsetHeight
      const top=gsap.utils.clamp(24,innerHeight-height-24,row.top+(row.height-height)/2)
      box.style.top=top+'px'
    }
    switchTo(index)
  }
  function schedule(){if(!request)request=requestAnimationFrame(check)}
  function move(e){mouse={x:e.clientX,y:e.clientY};schedule()}
  function leave(){mouse=null;switchTo(-1)}
  window.addEventListener('pointermove',move)
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  document.addEventListener('mouseleave',leave)
  window.addEventListener('blur',leave)
  return ()=>{
    stopWave?.()
    cancelAnimationFrame(request)
    window.removeEventListener('pointermove',move)
    window.removeEventListener('scroll',schedule)
    window.removeEventListener('resize',schedule)
    document.removeEventListener('mouseleave',leave)
    window.removeEventListener('blur',leave)
    gsap.killTweensOf(previews)
    previews.forEach(box=>box.remove())
  }
}
