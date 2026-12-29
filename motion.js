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

function smoothStep(value) {
  const t = gsap.utils.clamp(0, 1, value)
  return t * t * (3 - 2 * t)
}

// Round off the transition from free scrolling to a stationary tab.
// Outside this short interval the stack stays locked to the scroll position.
function pinTravel(travel) {
  const radius = .24
  if (travel <= -radius) return 0
  if (travel >= radius) return travel
  return (travel + radius) ** 2 / (4 * radius)
}

function stackFolders(entries) {
  const list = document.querySelector('#rows')
  const folders = entries.map(entry => ({
    tab: entry.querySelector('.row'),
    shift: gsap.quickSetter(entry, 'y', 'px'),
    content: entry.querySelector('.folder-content'),
    fade: gsap.quickSetter(entry.querySelector('.scribble'), 'opacity'),
    bounce: null,
    lastFold: -1
  }))
  const last = folders.length - 1
  let distance, compactScale, lift, previous

  function measure() {
    const small = innerWidth <= 760
    const pitch = entries[0].getBoundingClientRect().height
    const step = innerWidth * (small ? .24 : .062)
    compactScale = small ? .8 : .84
    lift = gsap.utils.clamp(4, 8, pitch * .045)
    distance = Math.max(1, pitch - step)
    return '+=' + distance * last
  }

  // Animate the tab independently so a quick flick never pulls the stack
  // out of alignment. Leave the folder background in place to avoid seams.
  function settle(folder) {
    folder.bounce?.cancel()
    folder.bounce = folder.tab.animate([
      {translate:'0 0', easing:'ease-out'},
      {translate:'0 ' + lift + 'px', offset:.25, easing:'ease-in-out'},
      {translate:'0 0', offset:.64, easing:'ease-out'},
      {translate:'0 ' + lift * .19 + 'px', offset:.79, easing:'ease-in-out'},
      {translate:'0 0'}
    ], {duration:410})
  }

  function render(progress, refreshing = false) {
    const advance = progress * last
    for (const [index, folder] of folders.entries()) {
      const travel = advance - index
      if (refreshing || travel < -.12) folder.bounce?.cancel()
      if (!refreshing && previous < index && travel >= 0 && travel < 1) settle(folder)
      if (index === last) continue
      const shift = index === 0 ? travel : pinTravel(travel)
      folder.shift(distance * shift)
      const fold = smoothStep(travel)
      if (folder.lastFold === fold && !refreshing) continue
      folder.lastFold = fold
      folder.content.style.transform = 'scale(' + (1 - (1 - compactScale) * fold) + ')'
      folder.content.style.setProperty('--fold', fold)
      folder.fade(1 - smoothStep(travel * 4))
    }
    previous = progress === 0 ? -1 : advance
  }

  ScrollTrigger.create({
    trigger:list,
    start:()=> 'top top-=' + parseFloat(getComputedStyle(list).paddingTop),
    end:measure,
    onRefresh:self=>render(self.progress, true),
    onUpdate:self=>render(self.progress, ScrollTrigger.isRefreshing)
  })
  return () => {
    for (const [index, folder] of folders.entries()) {
      folder.bounce?.cancel()
      entries[index].style.removeProperty('transform')
      folder.content.style.removeProperty('transform')
      folder.content.style.removeProperty('--fold')
      folder.fade(1)
    }
  }
}
