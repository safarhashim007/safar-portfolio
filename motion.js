import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'

// Animate contents on the stable folder grid so scrolling and focus keep their targets.
export function animateFolders() {
  const entries = [...document.querySelectorAll('#rows .entry')]
  for (const entry of entries) {
    const row = entry.querySelector('.row')
    const direction = entry.matches(':nth-child(even)') ? 1 : -1
    const reveal = gsap.timeline({
      defaults: {ease:'power3.out'},
      scrollTrigger: {
        trigger:row, start:'top 96%', toggleActions:'play none none reset',
        fastScrollEnd:true
      }
    })
    reveal.from(row.querySelector('.folder-edge'), {scaleY:.05, duration:.52})
      .from(row.querySelectorAll('.index-number,.folder-title'),
        {yPercent:75, opacity:0, stagger:.055, duration:.5}, .04)
      .from(row.querySelector('.folder-print img'),
        {clipPath:'inset(0% 0% 100% 0%)', duration:.45}, .1)
      .from(row.querySelector('.folder-print'),
        {rotation:direction*24, yPercent:18, ease:'back.out(1.7)', duration:.72}, .1)
      .from(row.querySelector('.decal svg'),
        {scale:1.95, rotation:direction*67, opacity:0, transformOrigin:'center', duration:.35, ease:'back.out(2)'}, .19)
      .from(row.querySelector('.note-text'),
        {clipPath:'inset(0% 100% 0% 0%)', duration:.5, ease:'power1.inOut'}, .21)
      .fromTo(row.querySelectorAll('.scribble path'),
        {strokeDasharray:1, strokeDashoffset:1},
        {strokeDashoffset:0, stagger:.15, duration:.4}, .4)
  }
  return stackFolders(entries)
}

// Stop each folder one tab below the previous one. At the last stop the
// entire stack moves up together, leaving a clean boundary with the footer.
function stackFolders(entries) {
  const list = document.querySelector('#rows')
  const folders = entries.slice(0, -1).map(entry => ({
    shift:gsap.quickSetter(entry, 'y', 'px'),
    content:entry.querySelector('.folder-content'),
    fade:gsap.quickSetter(entry.querySelector('.scribble'), 'opacity')
  }))
  let distance, compactScale
  function measure(){
    const small = innerWidth <= 760
    const pitch = entries[0].offsetHeight
    const step = innerWidth * (small ? .24 : .062)
    compactScale = small ? .8 : .84
    distance = Math.max(1, pitch - step)
    return '+=' + distance * folders.length
  }
  ScrollTrigger.create({
    trigger:list,
    start:()=> 'top top-=' + parseFloat(getComputedStyle(list).paddingTop),
    end:measure,
    onUpdate({progress}){
      const advance = progress * folders.length
      folders.forEach((folder,index)=>{
        const travel = Math.max(0, advance - index)
        const fold = Math.min(1, travel)
        folder.shift(distance * travel)
        folder.content.style.transform = 'scale(' + (1 - (1 - compactScale) * fold) + ')'
        folder.content.style.setProperty('--fold', fold)
        folder.fade(Math.max(0, 1 - 5 * fold))
      })
    }
  })
  return () => {
    for (const entry of entries) {
      entry.style.removeProperty('transform')
      const content = entry.querySelector('.folder-content')
      content.style.removeProperty('transform')
      content.style.removeProperty('--fold')
      entry.querySelector('.scribble').style.removeProperty('opacity')
    }
  }
}
