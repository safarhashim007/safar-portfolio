import {chain} from './chain.js'
import '@fontsource/geist-mono/latin-400.css'
import 'lenis/dist/lenis.css'
import './style.css'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {SplitText} from 'gsap/SplitText'
import Lenis from 'lenis'
import projects from './projects'

gsap.registerPlugin(ScrollTrigger, SplitText)
const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const featured=projects.filter(project=>project.featured)
all('.work-count').forEach(el=>el.textContent=String(projects.length).padStart(2,'0'))
projects.forEach((project,i)=>{
  const {name,title,type,stack,status,problem,action,lesson,year,repo,demo}=project
  const number='P.'+String(i+1).padStart(2,'0')
  const position=featured.indexOf(project)
  const destination=position>=0?'#project-'+(position+1):repo
  $('#rows').insertAdjacentHTML('beforeend',`<div class="entry">
    <span class="number">${number}</span>
    <a class="row" href="${destination}"><strong>${name}</strong><small>${title}</small></a>
    <div class="details"><span>${type}</span><small>${stack}</small></div>
    <span class="year-label">${year}</span><span class="status">${status}</span>
    <a class="repository" href="${repo}" aria-label="View ${name} on GitHub">GitHub ↗</a>
  </div>`)
  if(position<0)return
  $('.track').insertAdjacentHTML('beforeend',`<article tabindex="-1" id="project-${position+1}">
    <div class="meta"><span>Featured / ${number}</span><span>${status}</span></div>
    <h2>${name}</h2>
    <div class="case-copy">
      <div><h3>Problem</h3><p>${problem}</p></div>
      <div><h3>What I did</h3><p>${action}</p></div>
      <div><h3>What I learned</h3><p>${lesson}</p></div>
    </div>
    <div class="actions"><a href="${repo}">View source ↗</a>${demo?`<a href="${demo}">Demo (sign-in required) ↗</a>`:''}
    <a class="next" href="${position===featured.length-1?'#work':'#project-'+(position+2)}">${position===featured.length-1?'Work index ↑':featured[position+1].name+' →'}</a></div>
  </article>`)
})
const theme=$('.theme')
function setTheme(dark){
  document.documentElement.classList.toggle('light',!dark)
  theme.setAttribute('aria-pressed',String(dark))
}
try{setTheme(localStorage.getItem('safar-cover')!=='light')}catch{}
theme.onclick=()=>{
  const dark=document.documentElement.classList.contains('light')
  setTheme(dark)
  try{localStorage.setItem('safar-cover',dark?'dark':'light')}catch{}
}
try{chain($('.stage'))}catch(error){console.warn(error)}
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
const loader=$('#loader')
try{
  if(matchMedia(motion).matches && !localStorage.getItem('safar-visited')){
    localStorage.setItem('safar-visited','1')
    loader.hidden=false
    gsap.timeline().to({n:0},{n:100,duration:.72,onUpdate(){
      loader.textContent=String(Math.round(this.targets()[0].n)).padStart(3,'0')
    }}).to(loader,{yPercent:-100,duration:.56,ease:'power4.inOut',onComplete:()=>loader.hidden=true})
  }
}catch{}
const title=$('h1'), mast=$('.mast')
function fit(){
  const ctx=document.createElement('canvas').getContext('2d')
  ctx.font='700 100px Nohemi, sans-serif'
  const metrics=ctx.measureText('SAFAR')
  const size=mast.clientWidth/(metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight-4*1.4)*100
  title.style.fontSize=size+'px'
  title.style.left=metrics.actualBoundingBoxLeft*size/100+'px'
  mast.style.height=(metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent)*size/100+'px'
  title.style.top=(mast.offsetHeight-title.offsetHeight)/2+size*.078+'px'
}
fit()
window.addEventListener('resize',fit)
document.fonts.ready.then(()=>{fit();ScrollTrigger.refresh()})
let lenis, pin
const mm=gsap.matchMedia()
mm.add(motion,()=>{
  lenis=new Lenis({lerp:.1})
  lenis.on('scroll',ScrollTrigger.update)
  const frame=t=>lenis.raf(t*1000)
  gsap.ticker.add(frame)
  gsap.ticker.lagSmoothing(0)
  const reveal=(el,trigger)=>{
    SplitText.create(el,{type:'lines',mask:'lines',autoSplit:true,onSplit:split=>
      gsap.from(split.lines,{yPercent:110,duration:.9,ease:'power4.out',stagger:.08,scrollTrigger:trigger})})
  }
  all('.section-title h2,#contact h2').forEach(el=>reveal(el,{trigger:el,start:'top 92%'}))
  const words=SplitText.create('#intro p',{type:'words'}).words
  gsap.from(words,{opacity:.15,stagger:.1,ease:'none',scrollTrigger:{trigger:'#intro p',start:'top 88%',end:'bottom 68%',scrub:true}})
  gsap.from(mast,{clipPath:'inset(100% 0 0 0)',duration:.9,ease:'power4.out',delay:loader.hidden?0:.86})
  gsap.from('.center',{y:44,opacity:0,duration:1,ease:'power4.out',delay:loader.hidden?0:.9})
  const brand=$('.brand span')
  gsap.timeline({scrollTrigger:{start:0,end:()=>mast.offsetHeight+48,scrub:true,invalidateOnRefresh:true}})
    .to(title,{x:()=>brand.offsetLeft-mast.offsetLeft,y:()=>mast.offsetHeight+48+brand.offsetTop-mast.offsetTop-title.offsetTop+3,
      scale:()=>parseFloat(getComputedStyle(brand).fontSize)/parseFloat(title.style.fontSize),ease:'none',duration:1},0)
    .to(title,{opacity:0,duration:.08},.92)
  return ()=>{gsap.ticker.remove(frame);lenis.destroy();lenis=null;loader.hidden=true}
})
function headerState(){
  $('header').classList.toggle('visible',scrollY>mast.offsetHeight+24)
}
window.addEventListener('scroll',headerState)
headerState()
const distance=featured.length-1
mm.add({motion,wide:'(min-width:1000px) and (min-height:700px)'},({conditions})=>{
  if(!conditions.motion)return
  let tween
  if(conditions.wide){
    tween=gsap.to('.track',{xPercent:-100*distance,ease:'none',scrollTrigger:{trigger:'#featured',pin:true,start:'top top',end:()=>'+='+innerWidth*distance,scrub:true,invalidateOnRefresh:true}})
    pin=tween.scrollTrigger
  }
  all('article h2').forEach((el,i)=>{
    const trigger=tween && i>0
      ? {trigger:el,containerAnimation:tween,start:'left 95%'}
      : {trigger:el,start:'top 92%'}
    SplitText.create(el,{type:'lines',mask:'lines',autoSplit:true,onSplit:split=>
      gsap.from(split.lines,{yPercent:110,duration:.9,ease:'power4.out',stagger:.08,scrollTrigger:trigger})})
  })
  return ()=>{pin=null}
})
function navigate(id){
  const target=document.getElementById(id)
  if(!target)return
  const article=target.matches('article')
  const y=article && pin?pin.start+all('article').indexOf(target)*(pin.end-pin.start)/distance:
    id==='top'?0:target.getBoundingClientRect().top+scrollY-$('header').offsetHeight
  const focus=()=>{target.tabIndex=-1;target.focus({preventScroll:true})}
  if(lenis)lenis.scrollTo(y,{onComplete:focus})
  else {window.scrollTo(0,y);focus()}
}
all('article').forEach((article,i)=>article.addEventListener('focusin',event=>{
  if(pin && event.target!==article){
    $('#featured').scrollLeft=0
    lenis.scrollTo(pin.start+i*innerWidth,{immediate:true})
  }
}))
all('a[href^="#"]').forEach(a=>a.onclick=e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return
  e.preventDefault()
  navigate(a.hash.slice(1))
})
window.addEventListener('load',()=>{ScrollTrigger.refresh();if(location.hash)navigate(location.hash.slice(1))})
mm.add(motion+' and (hover:hover) and (pointer:fine) and (min-width:901px)',()=>{
  const dot=$('#cursor')
  function move({clientX:x,clientY:y,target}){
    document.body.classList.add('custom')
    gsap.set(dot,{x,y,opacity:1})
    gsap.to(dot,{scale:target.closest('a,button')?2.1:1,duration:.18,overwrite:'auto'})
  }
  function hide(){document.body.classList.remove('custom');gsap.set(dot,{opacity:0})}
  window.addEventListener('mousemove',move)
  document.addEventListener('mouseleave',hide)
  return ()=>{hide();window.removeEventListener('mousemove',move);document.removeEventListener('mouseleave',hide)}
})
