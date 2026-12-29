// Precompute the palette so each cell needs only a lookup as it cools.
export function thermalPalette(){
  const stops=[
    [0, 15, 8, 92, 0],
    [.12, 26, 42, 224, 88],
    [.28, 100, 15, 229, 154],
    [.44, 201, 8, 142, 182],
    [.6, 251, 35, 24, 204],
    [.76, 255, 112, 6, 219],
    [.9, 255, 211, 29, 232],
    [1, 255, 251, 159, 244]
  ]
  const palette=new Uint8ClampedArray(256*4)
  let segment=0
  for(let i=0;i<256;i++){
    const t=i/255
    while(t>stops[segment+1][0])segment++
    const a=stops[segment],b=stops[segment+1]
    const f=(t-a[0])/(b[0]-a[0])
    for(let c=0;c<4;c++)palette[4*i+c]=a[c+1]+(b[c+1]-a[c+1])*f
  }
  return new Uint32Array(palette.buffer)
}
export function trail(canvas){
  const ctx=canvas.getContext('2d')
  const palette=thermalPalette()
  const mark=document.querySelector('.endmark svg')
  const path=new Path2D(mark.querySelector('path').getAttribute('d'))
  const stencil=document.createElement('canvas')
  const mask=stencil.getContext('2d',{willReadFrequently:true})
  let w,h,unit,buffer,colors,maskData
  let heat,u,v,heatNext,uNext,vNext,pressure,divergence,curl
  let last,frame,lastTime,distance=0
  function size(){
    cancelAnimationFrame(frame)
    last=null
    frame=0
    // Bound the cost of the solver independently of display pixel density.
    unit=Math.max(3,innerWidth/360,innerHeight/270)
    w=canvas.width=Math.ceil(innerWidth/unit)
    h=canvas.height=Math.ceil(innerHeight/unit)
    const field=()=>new Float32Array(w*h)
    heat=field(); u=field(); v=field()
    heatNext=field(); uNext=field(); vNext=field()
    pressure=field(); divergence=field(); curl=field()
    buffer=ctx.createImageData(w,h)
    colors=new Uint32Array(buffer.data.buffer)
    stencil.width=w
    stencil.height=Math.ceil(w*31/104)
    mask.scale(w/104,w/104)
    mask.fill(path)
    maskData=mask.getImageData(0,0,w,stencil.height).data
  }

  // The pressure gradient pushes fluid out of compressed areas.
  function flow(dt){
    for(let y=1;y<h-1;y++){
      for(let k=y*w+1;k<(y+1)*w-1;k++){
        const dx=u[k+1]-u[k-1],dy=v[k+w]-v[k-w]
        divergence[k]=-.5*(dx+dy)
        curl[k]=.5*(v[k+1]-v[k-1]-u[k+w]+u[k-w])
        pressure[k]*=.72
      }
    }
    for(let pass=0;pass<4;pass++){
      for(let y=1;y<h-1;y++){
        const end=(y+1)*w-1
        for(let k=y*w+1;k<end;k++){
          pressure[k]=(pressure[k-1]+pressure[k+1]+pressure[k-w]+pressure[k+w]+divergence[k])*.25
        }
      }
    }
    const drag=Math.pow(.977,dt)
    for(let y=1;y<h-1;y++){
      for(let k=y*w+1;k<(y+1)*w-1;k++){
        // Restore small swirls lost to interpolation. Hot smoke lifts faster.
        const dx=Math.abs(curl[k+1])-Math.abs(curl[k-1])
        const dy=Math.abs(curl[k+w])-Math.abs(curl[k-w])
        const spin=.3*dt*curl[k]/Math.sqrt(dx*dx+dy*dy+.00001)
        u[k]=u[k]*drag-.5*(pressure[k+1]-pressure[k-1])+dy*spin
        v[k]=v[k]*drag-.5*(pressure[k+w]-pressure[k-w])-dx*spin-.061*heat[k]*dt
      }
    }
  }

  function sample(field,a,b,fx,fy){
    const top=field[a]+(field[a+1]-field[a])*fx
    const bottom=field[b]+(field[b+1]-field[b])*fx
    return top+(bottom-top)*fy
  }
  function paint(now){
    const elapsed=now-last.time
    if(elapsed>2200){
      ctx.clearRect(0,0,w,h)
      frame=0
      heat.fill(0);u.fill(0);v.fill(0);pressure.fill(0)
      return
    }
    const dt=Math.max(.1,Math.min(2.4,(now-lastTime)/16.67))
    lastTime=now
    flow(dt)
    const fade=Math.pow(.979,dt)
    const rect=mark.getBoundingClientRect()
    const left=rect.left/unit,top=rect.top/unit
    const settled=top<h && mark.style.filter==='none' && !document.querySelector('dialog[open]')
    // Backtrack through the flow to advect heat and momentum together.
    for(let y=1;y<h-1;y++){
      for(let x=1;x<w-1;x++){
        const k=y*w+x
        if(!heat[k] && Math.abs(u[k])+Math.abs(v[k])<.0001){
          uNext[k]=vNext[k]=heatNext[k]=colors[k]=0
          continue
        }
        const sx=Math.max(0,Math.min(w-1.001,x-dt*u[k]))
        const sy=Math.max(0,Math.min(h-1.001,y-dt*v[k]))
        const i=Math.floor(sx),j=Math.floor(sy),fx=sx-i,fy=sy-j
        const a=j*w+i,b=a+w
        uNext[k]=sample(u,a,b,fx,fy)
        vNext[k]=sample(v,a,b,fx,fy)
        let t=heatNext[k]=Math.max(0,sample(heat,a,b,fx,fy)*fade-.0023*dt)
        if(t && settled && y>=top-18){
          const mx=Math.round((x-left-u[k]*8-t*4)*w*unit/rect.width)
          const my=Math.round((y-top-v[k]*8+t*8)*w*unit/rect.width)
          if(mx>=0 && mx<w && maskData[(my*w+mx)*4+3]>100)t*=1.14
        }
        colors[k]=palette[Math.min(255,Math.round(t*255))]
      }
    }
    ctx.putImageData(buffer,0,0)
    const oldHeat=heat,oldU=u,oldV=v
    heat=heatNext;u=uNext;v=vNext
    heatNext=oldHeat;uNext=oldU;vNext=oldV
    frame=requestAnimationFrame(paint)
  }
  function move(e,fresh=false){
    if(e.pointerType==='touch'||document.body.classList.contains('opening'))return
    const x=e.clientX/unit,y=e.clientY/unit,time=performance.now()
    // Start a fresh spot after a pause without bridging distant positions.
    if(fresh || !last || time-last.time>=120)last={x,y,time}
    const dx=x-last.x,dy=y-last.y
    const length=Math.hypot(dx,dy)
    const steps=Math.max(1,Math.ceil(length/2))
    const speed=Math.min(1,length*unit/Math.max(4,time-last.time)/1.8)
    const r=9+speed*7
    const strength=(1.28+1.2*speed)/(r*steps)
    for(let n=1;n<=steps;n++){
      const cx=last.x+dx*n/steps,cy=last.y+dy*n/steps
      distance+=length/steps
      // Vary the direction of the impulse along the stroke to shed eddies
      // even on long straight sweeps.
      const phase=distance*.149+1.7*Math.sin(distance*.033)
      const side=1.18*Math.sin(phase)+.86*Math.sin(distance*.072)+.63*Math.sin(distance*.306)
      for(let j=Math.max(1,Math.floor(cy-r));j<Math.min(h-1,cy+r);j++){
        for(let i=Math.max(1,Math.floor(cx-r));i<Math.min(w-1,cx+r);i++){
          const d=((cx-i)**2+(cy-j)**2)/(r*r)
          if(d>=1)continue
          const k=j*w+i
          const edge=(1-d)**2
          heat[k]=Math.max(heat[k],edge*.32+edge**6*.68)
          const force=edge*strength
          u[k]=u[k]*(1-force*length*.25)+(dx-dy*side)*force
          v[k]=v[k]*(1-force*length*.25)+(dy+dx*side)*force
        }
      }
    }
    if(!frame){lastTime=time;frame=requestAnimationFrame(paint)}
    last={x,y,time}
  }
  // Native scrolling cancels pointermove. Passive touch events keep tracking it.
  function touch(event){
    if(event.touches.length!==1)return
    move(event.touches[0],event.type==='touchstart')
  }
  size()
  window.addEventListener('touchstart',touch,{passive:true})
  window.addEventListener('touchmove',touch,{passive:true})
  window.addEventListener('resize',size)
  window.addEventListener('pointermove',move)
  return ()=>{
    cancelAnimationFrame(frame)
    window.removeEventListener('touchstart',touch)
    window.removeEventListener('touchmove',touch)
    window.removeEventListener('resize',size)
    window.removeEventListener('pointermove',move)
    ctx.clearRect(0,0,w,h)
  }
}
