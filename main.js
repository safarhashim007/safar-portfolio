import {animateFolders} from './motion'
import {thermalHover} from './heat'
import {pointer} from './pointer'
import {panels} from './panels'
import {surfaces} from './surfaces'
import {trail} from './trail.js'
import {openCover,replay} from './opening.js'
import '@fontsource/barlow-condensed/latin-800.css'
import {chain} from './chain.js'
import '@fontsource/geist-mono/latin-400.css'
import 'lenis/dist/lenis.css'
import './style.css'
import './views.css'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {SplitText} from 'gsap/SplitText'
import Lenis from 'lenis'
import projects from './projects'

gsap.registerPlugin(ScrollTrigger, SplitText)
const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
let lenis
all('.work-count').forEach(el=>el.textContent=String(projects.length))
const views=panels(()=>lenis)
$('.endmark').append($('.photo-link svg').cloneNode(true))
const about=$('#about')

function whenNear(element,initialize,margin){
  const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return
    observer.disconnect()
    initialize()
  },{rootMargin:margin})
  observer.observe(element)
  return ()=>observer.disconnect()
}
whenNear($('.stage'),()=>{
  try{chain($('.stage'))}catch(error){console.warn(error)}
},'350px')
const times = ['Asia/Kolkata',undefined].map(timeZone=>new Intl.DateTimeFormat('en-GB',{timeZone,timeStyle:'medium'}))
function tick(){
  const now = new Date()
  all('time').forEach((el,i)=> el.textContent=times[i].format(now))
  all('.year').forEach(el=>el.textContent=now.getFullYear())
}
tick()
setInterval(tick,1000)
let reset
$('.links button').onclick=async e=>{
  const button=e.currentTarget
  try{
    await navigator.clipboard.writeText($('#mail').textContent)
    button.textContent='[Copied]'
  }catch{
    const range=document.createRange()
    range.selectNodeContents($('#mail'))
    getSelection().removeAllRanges()
    getSelection().addRange(range)
    button.textContent='[Selected — copy manually]'
  }
  clearTimeout(reset)
  reset=setTimeout(()=>button.textContent='[Copy]',2400)
}
const motion='(prefers-reduced-motion:no-preference)'
const title=$('h1'), mast=$('.mast')
function fit(){
  // Measure live text so the letter animation and plain text fit equally well.
  title.style.fontSize='100px'
  const size=100*mast.clientWidth/(title.offsetWidth-4)
  title.style.fontSize=size+'px'
  title.style.left=-size*.022+'px'
  mast.style.height=size*.735+'px'
  title.style.top=-size*.19+'px'
}
fit()
window.addEventListener('resize',fit)
$('.initials').append($('.photo-link svg').cloneNode(true))
openCover(title,fit)
document.fonts.ready.then(()=>{fit();ScrollTrigger.refresh()})

const mm=gsap.matchMedia()
mm.add(motion,()=>{
  lenis=new Lenis({lerp:.1})
  lenis.on('scroll',ScrollTrigger.update)
  const frame=t=>lenis.raf(t*1000)
  gsap.ticker.add(frame)
  gsap.ticker.lagSmoothing(0)
  const photo=$('.photo')
  const portrait=surfaces($('.hero'),[photo.querySelector('img')])
  const warp={amount:0,scale:1.04}
  let returning
  ScrollTrigger.create({start:()=>Math.min(mast.offsetHeight+102,innerHeight*.45),end:'max',
    onLeaveBack:()=>{if(!$('.opening')&&!returning?.isActive())returning=replay(title,fit)}
  })
  const story=gsap.timeline({onUpdate:()=>portrait?.draw(warp.amount,warp.scale),defaults:{ease:'none'},scrollTrigger:{
    trigger:'.hero',start:'top top',end:()=>'+='+innerHeight*2.12,pin:true,scrub:true,invalidateOnRefresh:true
  }})
  const rise=()=>photo.offsetTop+photo.offsetParent.offsetTop
  const zoom=()=>Math.max(innerWidth/photo.offsetWidth,innerHeight/photo.offsetHeight)
  story.to('.cover-head',{y:()=>-innerHeight,duration:1},0)
    .to('.mast',{skewX:-12,scaleX:1.14,transformOrigin:'left bottom',duration:.48,ease:'power1.out'},0)
    .to('.sub nav a,.edition',{yPercent:-110,rotation:-8,stagger:.027,duration:.28},.035)
    .to('.photo-link .monogram',{y:()=>-innerHeight,rotation:12,scale:1.55,duration:.85},0)
    .to(photo,{y:()=>innerHeight*.35-rise(),scale:()=>innerWidth*.56/photo.offsetWidth,duration:.73,ease:'power1.inOut'},0)
    .to(photo,{y:()=>Math.min(0,innerHeight-photo.offsetHeight*zoom())*.21-rise(),scale:()=>zoom()*.982,duration:.5,ease:'sine.inOut'},.73)
    .to(warp,{amount:1,duration:.84,ease:'sine.inOut'},0)
    .to(warp,{amount:0,duration:.5,ease:'sine.inOut'},.84)
    .to(photo,{scale:()=>zoom()*1.025,y:()=>-rise()-(photo.offsetHeight*zoom()*1.025-innerHeight)*.22,duration:.67,ease:'power2.out'},1.23)
    .set('#intro',{autoAlpha:1},1.34)
    .fromTo('#intro .initials,#intro a',{opacity:0},{opacity:1,duration:.09},1.34)
    .fromTo('.intro-bio',{opacity:0,y:24},{opacity:1,y:0,duration:.26,ease:'power2.out'},1.4)
    .to(warp,{scale:1.06,duration:.87},1.25)
    .to('.photo img',{scale:1.06,duration:.87},1.25)
  const clearFolders=animateFolders()
  const footer=gsap.timeline({scrollTrigger:{trigger:'#contact',start:'top 96%',end:'bottom bottom',scrub:true}})
  footer.fromTo('.endmark svg',{scaleY:.5,yPercent:-73,transformOrigin:'center'},{scaleY:1.07,yPercent:-4,duration:.75,ease:'power2.out'},0)
    .to('.endmark svg',{scaleY:1,yPercent:0,duration:.25,ease:'sine.out'},.75)
    .fromTo('#melt feDisplacementMap',{attr:{scale:170}},{attr:{scale:0},duration:.93,ease:'power2.out'},0)
    .from('.stage',{opacity:0,yPercent:-45,rotation:-26,scale:.6,transformOrigin:'50% 5%',duration:.68,ease:'back.out(1.6)'},.29)
  gsap.from('.directory>*',{opacity:0,y:8,duration:.41,delay:.14,stagger:.024,scrollTrigger:{
    trigger:'#contact',start:'top 3%',end:'max',toggleActions:'play none none reverse'
  }})
  footer.eventCallback('onUpdate',()=>{
    $('.endmark svg').style.filter=footer.progress()>.997?'none':'url(#melt)'
  })
  return ()=>{clearFolders();returning?.progress(1);portrait?.dispose();$('.endmark svg').style.filter='';gsap.ticker.remove(frame);lenis.destroy();lenis=null}
})
function navigate(id){
  const target=document.getElementById(id)
  if(!target)return
  if(target===about)return views.openAbout()
  const y=
    id==='top'?0:id==='intro' && lenis?innerHeight*1.9:target.getBoundingClientRect().top+scrollY
  const focus=()=>{target.tabIndex=-1;target.focus({preventScroll:true})}
  if(lenis)lenis.scrollTo(y,{onComplete:focus})
  else {window.scrollTo(0,y);focus()}
}
all('a[href^="#"]').forEach(a=>a.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||a.hash.startsWith('#work/'))return
  e.preventDefault()
  navigate(a.hash.slice(1))
})
window.addEventListener('load',()=>{ScrollTrigger.refresh();if(location.hash.startsWith('#work/'))views.route();else if(location.hash)navigate(location.hash.slice(1))})
mm.add(motion,()=>trail($('#trail')))
mm.add('(max-width:900px)',()=>{
  const header=$('header')
  const syncBrand=()=>header.classList.toggle('in-hero',
    scrollY>mast.offsetHeight+24 && $('#work').getBoundingClientRect().top>54)
  syncBrand()
  window.addEventListener('scroll',syncBrand,{passive:true})
  return ()=>{
    window.removeEventListener('scroll',syncBrand)
    header.classList.remove('in-hero')
  }
})
mm.add(motion+' and (hover:hover) and (pointer:fine) and (min-width:901px)',()=>{
  const stopHeat=thermalHover(),stopPointer=pointer()
  return ()=>{stopHeat();stopPointer()}
})
