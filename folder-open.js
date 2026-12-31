import gsap from 'gsap'

// The tab folds in the index. Its print travels in the dialog's top layer
// so it can cross the folder boundary and land on the full-size poster.
export function openFolder(timeline, row, detail) {
  const entry = row.closest('.entry')
  const thumbnail = row.querySelector('.folder-print img')
  const source = thumbnail.getBoundingClientRect()
  const target = detail.querySelector('figure').getBoundingClientRect()
  const print = thumbnail.cloneNode()
  print.className = 'travelling-print'
  print.loading = 'eager'
  print.alt = ''
  const curtain = document.createElement('div')
  curtain.className = 'folder-curtain'
  detail.prepend(curtain, print)
  detail.classList.add('unfolding')
  entry.classList.add('unfolding')
  const side = entry.matches(':nth-child(even)') ? -1 : 1
  const startX = source.left + source.width / 2 - target.left - target.width / 2
  const startY = source.top + source.height / 2 - target.top - target.height / 2
  const lift = Math.max(0, Math.min(innerHeight * .18, source.top * .55))
  const tilt = side * 7

  function cleanup() {
    entry.classList.remove('unfolding')
    detail.classList.remove('unfolding')
    gsap.set(row, {clearProps:'transform,transformOrigin'})
    print.remove()
    curtain.remove()
  }
  timeline.eventCallback('onInterrupt', cleanup)
  timeline.eventCallback('onComplete', cleanup)
  timeline.eventCallback('onReverseComplete', cleanup)
  timeline
    .set(print, {
      width:target.width, height:target.height, left:target.left, top:target.top,
      x:startX, y:startY, scale:source.width / target.width, rotation:side * 4
    })
    .fromTo(row, {transformPerspective:1100, transformOrigin:'50% 100%', rotationX:0},
      {rotationX:-84, duration:.57, ease:'power2.inOut'}, 0)
    .fromTo(curtain, {opacity:0}, {opacity:1, duration:.4, ease:'power2.inOut'}, .3)
    .to(print, {
      x:startX * .76, y:startY - lift, rotation:-tilt,
      scale:Math.min(.65, source.width / target.width * 1.45),
      duration:.38, ease:'power2.out'
    }, 0)
    .to(print, {x:0, y:0, rotation:0, scale:1, duration:.53, ease:'power3.inOut'}, .38)
    .fromTo(detail.querySelector('.project-fixed'), {opacity:0, y:42},
      {opacity:1, y:0, duration:.44, ease:'power3.out'}, .56)
    .fromTo(detail.querySelector('.project-flow'), {opacity:0},
      {opacity:1, duration:.1}, .85)
    .to(print, {opacity:0, duration:.12}, .92)
}

export function closeFolder(timeline, row, detail, finish) {
  // Reuse the in-flight print when Back interrupts the opening. Otherwise
  // measure again because the user may have scrolled inside the project.
  if (!detail.classList.contains('unfolding')) {
    timeline?.kill()
    detail.style.removeProperty('clip-path')
    timeline = gsap.timeline({paused:true})
    openFolder(timeline, row, detail)
    timeline.progress(1, true)
  }
  const cleanup = timeline.eventCallback('onReverseComplete')
  timeline.eventCallback('onReverseComplete', () => {
    cleanup()
    finish()
  })
  if (timeline.time() === 0) {
    timeline.kill()
    finish()
  } else {
    timeline.timeScale(1.35).reverse()
  }
  return timeline
}
