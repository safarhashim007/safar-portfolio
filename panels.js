import {openFolder, closeFolder} from './folder-open'
import {stationery} from './stationery'
import {heatWave} from './heat'
import gsap from 'gsap'
import projects from './projects'

const $=s=>document.querySelector(s)
const motion=()=>matchMedia('(prefers-reduced-motion:no-preference)').matches
const initials=['MA','EZ','CH','KF','PE','SG','ET']
const categories=['Research','Software','Vision','Systems','Java','Python','Python']
const paths=projects.map(p=>'#work/'+p.name.toLowerCase().replaceAll(' ','-'))
const code=i=>String(i+1).padStart(2,'0')
const caption=(label,value)=>`<span><small>${label}</small>${value}</span>`
const projectContent='button,a,.project-flow,.project-info,.project-facts'
export function panels(getScroll){
  const about=$('#about'), detail=$('#detail')
  const entries=$('#rows'),trail=$('#trail')
  const print=$('.photo-link svg')
  $('.panel-mark').append(print.cloneNode(true))
  $('.landscape').append(print.cloneNode(true))
  $('.panel-links').append($('#mail').cloneNode(true))
  $('.panel-links a:last-child').removeAttribute('id')
  for(const a of document.querySelectorAll('.social a'))$('.panel-social').append(a.cloneNode(true))
  projects.forEach((p,i)=>{
    entries.insertAdjacentHTML('beforeend',`<div class="entry">
      <a class="row" href="${paths[i]}" aria-label="P.${code(i)} ${p.name} — ${p.title}" aria-haspopup="dialog">
        <svg class="folder-edge" viewBox="0 0 500 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60C54 60 29 0 84 0H416C471 0 446 60 500 60Z"/>
        </svg>
        <span class="folder-content">
        ${stationery(p.name)}
        <span class="index-number" aria-hidden="true">${code(i)}</span>
        <span class="folder-title">
          <span class="index-name">${p.name}</span>
          <span class="index-type">${categories[i]} &nbsp; ↗</span>
        </span>
        <span class="folder-print">
          <img src="${p.preview}" alt="" width="600" height="800" loading="lazy" decoding="async">
          <svg class="clip" viewBox="0 0 34 74" fill="none" stroke-linecap="round" aria-hidden="true">
            <path d="M25 42V14a11 11 0 0 0-22 0v43a14 14 0 0 0 28 0V22a8 8 0 0 0-16 0v33"/>
          </svg>
        </span>
        </span>
      </a>
    </div>`)
  })
  const rows=[...entries.querySelectorAll('.row')]
  let stopWave,current=null,selected=-1,trigger,animation,leaving=false
  function render(i){
    const p=projects[i], next=(i+1)%projects.length
    const copy=p.featured?['Problem','What I did','What I learned'].map((title,k)=>
      `<div class="essay"><h3>${title}</h3><p>${[p.problem,p.action,p.lesson][k]}</p></div>`):[]
    const research=p.research
    const researchSection=research?`<section class="essay research-evidence" aria-label="Molecular solubility evaluation">
          <h3>${research.title}</h3>
          <div>
            <p>${research.summary}</p>
            <dl class="research-metrics">${research.metrics.map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
            <p class="research-note">${research.note}</p>
            <div class="research-links"><a href="${research.model}">Hugging Face model card ↗</a><a href="${research.evaluation}">Evaluation &amp; reproducibility ↗</a></div>
          </div>
        </section>`:''
    detail.innerHTML=`<div class="project-fixed">
      <div class="project-controls">
        <button class="back" autofocus>← Back to home</button>
        <a href="${p.repo}">GitHub ↗</a>
      </div>
      <div class="project-initials" aria-hidden="true">${initials[i]}</div>
      <div class="project-facts">
        <span>P.${code(i)}</span>
        ${caption('Name',p.name)}
        ${caption('Type',p.type+' / '+p.status)}
        ${caption('Year',p.year)}
      </div>
      <div class="project-info"><div><small>${p.featured?'Featured':'Info'}</small>
        <div><h2 id="case-name">${p.name}</h2>${p.title}
        ${p.demo?`<a href="${p.demo}">Demo (sign-in required) ↗</a>`:''}</div></div>
        <div><small>Tools</small><div>${p.stack}<a href="${paths[next]}">Next / ${projects[next].name} →</a></div></div>
      </div></div>
      <div class="project-flow" tabindex="0" aria-label="${p.name} project details">
        <div class="project-reel">
          <figure></figure>${copy.join('')}${researchSection}
          <div class="reel-end"><button>← Back to home</button><a href="${p.repo}">View source ↗</a></div>
        </div>
      </div><span class="return-note" hidden aria-hidden="true">Back to home</span>`
    const poster=new Image()
    poster.src=p.poster
    poster.decoding='async'
    poster.alt=p.name+' poster — '+p.title
    detail.querySelector('figure').append(poster)
    detail.scrollTop=0
    for(const b of detail.querySelectorAll('button'))b.onclick=back
  }
  function enter(node,opener,i=-1,fromFolder=false){
    animation?.kill()
    stopWave?.()
    if(!current){
      trigger=opener
      getScroll()?.stop()
      document.body.classList.add('viewing')
    }
    current=node
    selected=i
    leaving=false
    if(i>=0)render(i)
    node.append(trail)
    if(!node.open)node.showModal()
    node.scrollTop=0
    if(node===about)$('.sheet').scrollTop=0
    node.querySelector('button').focus({preventScroll:true})
    if(!motion())return
    animation=gsap.timeline()
    if(node===about){
      animation.fromTo(node,{'--dim':0},{'--dim':.66,duration:.62},0)
        .fromTo($('.sheet'),{yPercent:105,clipPath:bow(1)},{yPercent:0,clipPath:bow(0),duration:.96,ease:'power3.out'},0)
    }else if(fromFolder){
      openFolder(animation,opener,detail)
      animation.call(()=>{
        if(!leaving)stopWave=heatWave(detail.querySelector('figure'),projects[i].preview)
      },[],.95)
    }else{
      const y=rows[i].getBoundingClientRect().top-parseFloat(getComputedStyle(detail).paddingTop)
      const head=$('.project-fixed')
      const print=rows[i].querySelector('.folder-print').getBoundingClientRect()
      const xOrigin=print.left+print.width/2
      const yOrigin=print.top+print.height/2
      const origin=yOrigin>0 && yOrigin<innerHeight ? xOrigin+'px '+yOrigin+'px' : '50% 50%'
      animation.fromTo(node,{clipPath:'circle(0% at '+origin+')'},
        {clipPath:'circle(150% at '+origin+')',duration:.68,ease:'power3.inOut',clearProps:'clipPath'},0)
        .call(()=>{stopWave=heatWave(detail.querySelector('figure'),projects[i].preview)},[],.52)
        .fromTo(head,{y:Math.max(-innerHeight,Math.min(innerHeight,y))},{y:0,duration:.46,ease:'power3.inOut'},0)
        .fromTo($('.project-reel'),{y:innerHeight*.55,rotation:-7,scale:.74,transformOrigin:'top center'},
          {y:0,rotation:0,scale:1,duration:.85,ease:'power3.out'},.27)
        .fromTo($('.project-info'),{opacity:0,y:16},{opacity:1,y:0,duration:.5},.48)
    }
  }
  function bow(strength){
    const top=Array.from({length:25},(_,i)=>i/24*100+'% '+(strength*8*(2*i/24-1)**2)+'%')
    return 'polygon('+top.join(',')+',100% 100%,0% 100%)'
  }
  function align(i){
    const y=rows[i].getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(detail).paddingTop)
    if(getScroll())getScroll().scrollTo(y,{immediate:true,force:true})
    else window.scrollTo(0,y)
  }
  function close(){
    if(!current||leaving)return
    leaving=true
    wheel?.kill()
    const node=current
    if(node===detail){
      trigger=rows[selected]
    }
    function finish(){
      document.body.append(trail)
      node.close()
      node.removeAttribute('style')
      if(node===about)$('.sheet').removeAttribute('style')
      else node.replaceChildren()
      current=null
      leaving=false
      document.body.classList.remove('viewing')
      getScroll()?.start()
      trigger?.focus({preventScroll:true})
    }
    stopWave?.()
    if(node===detail && motion()){
      const bounds=trigger.getBoundingClientRect()
      if(bounds.bottom<=0 || bounds.top>=innerHeight)align(selected)
      animation=closeFolder(animation,trigger,detail,finish)
      return
    }
    animation?.kill()
    if(!motion())return finish()
    animation=gsap.timeline({onComplete:finish})
    const curve={value:0}
    animation.to(curve,{value:1,duration:.33,ease:'power2.in',onUpdate:()=>{
      const left=Array.from({length:25},(_,i)=> (62*curve.value*(1-(i/12-1)**2))+'% '+(100-i/24*100)+'%')
      $('.sheet').style.clipPath='polygon(0% 0%,100% 0%,100% 100%,'+left.join(',')+')'
    }},0)
      .to($('.sheet'),{xPercent:108,duration:.34,ease:'power3.in'},0)
      .to(node,{'--dim':0,duration:.56},0)
  }
  function back(){
    if(leaving)return
    if(current===detail && history.state?.projectView)history.back()
    else{
      if(current===detail)history.replaceState(null,'',location.pathname+location.search)
      close()
    }
  }
  for(const node of [detail,about]){
    node.oncancel=e=>{e.preventDefault();back()}
    node.addEventListener('click',e=>{
      if(node===about && e.target===about)back()
      if(node===detail && !e.target.closest(projectContent)&&!getSelection().toString())back()
    })
  }
  $('#about button').onclick=back
  let wheel
  detail.addEventListener('wheel',e=>{
    if(innerWidth<=900||e.ctrlKey)return
    e.preventDefault()
    const flow=$('.project-flow')
    const delta=e.deltaY*(e.deltaMode===1?20:e.deltaMode===2?innerHeight:1)
    if(!motion()){flow.scrollTop+=delta;return}
    const origin=wheel?.isActive()&&wheel.targets()[0]===flow?wheel.vars.scrollTop:flow.scrollTop
    wheel=gsap.to(flow,{scrollTop:gsap.utils.clamp(0,flow.scrollHeight-flow.clientHeight,origin+delta),overwrite:true,duration:.48,ease:'power3.out'})
  },{passive:false})
  detail.onkeydown=e=>{
    if(innerWidth<=900||!['PageDown','PageUp','ArrowDown','ArrowUp','Home','End'].includes(e.key))return
    e.preventDefault()
    const flow=$('.project-flow')
    const step=innerHeight*.83
    flow.scrollBy({top:({PageDown:step,PageUp:-step,ArrowDown:64,ArrowUp:-64,Home:-flow.scrollHeight,End:flow.scrollHeight})[e.key],behavior:motion()?'smooth':'instant'})
  }
  detail.onpointermove=e=>{
    const note=$('.return-note')
    if(!note)return
    note.hidden=!!e.target.closest(projectContent)
    note.style.transform='translate('+Math.min(innerWidth-110,e.clientX+14)+'px,'+Math.min(innerHeight-26,e.clientY+12)+'px)'
  }
  function route(){
    const i=paths.indexOf(location.hash)
    if(i<0){close();return}
    if(selected===i&&current===detail&&!leaving)return
    if(current===about)return
    if(!current)align(i)
    enter(detail,rows[i],i)
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest('a')
    if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return
    if(leaving){e.preventDefault();return}
    const i=paths.indexOf(link.hash)
    if(i<0)return
    e.preventDefault()
    const replacing=current===detail
    history[replacing?'replaceState':'pushState']({projectView:replacing?history.state?.projectView:true},'',paths[i])
    enter(detail,replacing?trigger:link,i,!replacing)
  })
  window.addEventListener('popstate',route)
  window.addEventListener('hashchange',route)
  return {route,openAbout:()=>enter(about,document.activeElement)}
}
