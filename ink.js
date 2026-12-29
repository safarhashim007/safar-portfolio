import gsap from 'gsap'
import {heatWave,prepare} from './heat'

export function ink(images,rows){
  const indexList=rows[0].parentElement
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
      rows[active].classList.remove('preview-selected')
      gsap.to(previous,{opacity:0,duration:.25,overwrite:true})
    }
    active=index
    indexList.classList.toggle('has-preview',index>=0)
    if(index<0)return
    rows[index].classList.add('preview-selected')
    const box=previews[index]
    box.classList.add('active')
    gsap.fromTo(box,{opacity:0,scale:.94,clipPath:'inset(13% 11%)'},
      {opacity:1,scale:1,clipPath:'inset(0%)',duration:.44,ease:'power2.out',overwrite:true})
    stopWave=heatWave(box)
  }
  function check(){
    request=0
    if(!mouse)return
    switchTo(rows.indexOf(document.elementFromPoint(mouse.x,mouse.y)?.closest('.entry')))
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
    indexList.classList.remove('has-preview')
    rows.forEach(row=>row.classList.remove('preview-selected'))
    previews.forEach(box=>box.remove())
  }
}
