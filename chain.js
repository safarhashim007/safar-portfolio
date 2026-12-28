import {heatMap} from './heat'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// The project links stay in the DOM so the scene is usable with a keyboard.
export function chain(stage) {
  const canvas = stage.querySelector('canvas')
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl)return
  const renderer = new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-180,180,180,-180,1,2000)
  camera.position.z=850
  // Reflections from overhead panels, two strip lights and a dark studio floor.
  const metal = new T.ShaderMaterial({
    vertexShader:`varying vec3 n;
    void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 n;
    void main(){
      vec3 N=normalize(n), r=reflect(vec3(0.,0.,-1.),N);
      float y=r.y+.24*r.x+.14*r.z;
      float v=.055+.74*smoothstep(-.08,.5,y);
      v+=.52*smoothstep(.23,.94,-y);
      v+=.85*exp(-130.*pow(abs(y+.31),2.));
      v-=.38*exp(-110.*pow(abs(y-.78),2.));
      v+=.96*exp(-220.*pow(abs(r.x+.26*r.y-.46),2.));
      v+=.7*exp(-100.*pow(abs(r.x+.18*r.y+.75),2.));
      v-=.4*exp(-240.*pow(abs(y-.45),2.));
      v+=.17*pow(1.-abs(N.z),3.);
      gl_FragColor=vec4(v*.97,v*.99,v*1.03,1.);
    }`})
  function mesh(parent,geo,mat,x,y,z){
    const m=new T.Mesh(geo,mat)
    m.position.set(x,y,z)
    parent.add(m)
    return m
  }
  const ring=(p,r,t,x,y,z)=>mesh(p,new T.TorusGeometry(r,t,18,96),metal,x,y,z)
  const pivot=new T.Group()
  pivot.position.y=99
  scene.add(pivot)
  const plate=new T.Group()
  pivot.add(plate)
  plate.position.y=-144
  ring(scene,39,4,0,134,-2).rotation.y=.48
  ring(scene,39,3.7,0,134,4).rotation.y=.48
  ring(pivot,16,3.5,0,-8,0).rotation.y=-1.1
  ring(pivot,13,4,0,-29,0).rotation.y=.18
  mesh(plate,new RoundedBoxGeometry(199,199,17,6,8),metal,0,0,0)
  mesh(plate,new RoundedBoxGeometry(185,185,4,4,2),new T.MeshBasicMaterial({color:0x111111}),0,0,8)
  const art=stage.querySelector('img')
  const print=new T.TextureLoader().load(art.src,texture=>{
    texture.colorSpace=T.SRGBColorSpace
    texture.anisotropy=4
    stage.classList.add('ready')
    draw()
  })
  mesh(plate,new T.PlaneGeometry(180,180),new T.MeshBasicMaterial({map:print}),0,0,11)
  const glow=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})
  const thermal=mesh(plate,new T.PlaneGeometry(180,180),glow,0,0,11.1)
  thermal.visible=false
  let touched=-Infinity
  const fine=matchMedia('(hover:hover) and (pointer:fine) and (min-width:901px)')
  ring(plate,9,3,0,104,0).rotation.y=-.8
  const reduce=matchMedia('(prefers-reduced-motion:reduce)')
  let angle=-.15,speed=0,aim=-.11,tilt=0,frame=0,last=0
  function draw(){
    pivot.rotation.z=angle
    plate.rotation.y=.19+tilt
    plate.rotation.x=-.07
    renderer.render(scene,camera)
  }
  function animate(t){
    frame=0
    if(reduce.matches){thermal.visible=false;angle=-.11;tilt=0;draw();return}
    if(thermal.visible){
      const target=Math.max(0,1-Math.max(0,t-touched-120)/950)
      glow.opacity+=(target*.84-glow.opacity)*.22
      thermal.visible=target>0 || glow.opacity>.01
    }
    const dt=Math.min(.045,(t-last)/1000)
    last=t
    speed+=(-42*(angle-aim)-5*speed)*dt
    angle+=speed*dt
    tilt+=((aim+.11)*1.6-tilt)*dt*8
    draw()
    if(thermal.visible || Math.abs(speed)+Math.abs(angle-aim)+Math.abs((aim+.11)*1.6-tilt)>.001)run()
  }
  function run(){if(!frame)frame=requestAnimationFrame(animate)}
  stage.onpointermove=e=>{
    const r=stage.getBoundingClientRect()
    if(!reduce.matches && fine.matches && art.naturalWidth){
      if(!glow.map){
        glow.map=new T.CanvasTexture(heatMap(art))
        glow.map.colorSpace=T.SRGBColorSpace
        glow.needsUpdate=true
      }
      thermal.visible=true
      touched=performance.now()
    }
    aim=(e.clientX-r.left)/r.width*.56-.28
    run()
  }
  stage.onpointerleave=()=>{aim=-.11;run()}
  new ResizeObserver(()=>{
    renderer.setPixelRatio(Math.min(2,devicePixelRatio))
    renderer.setSize(stage.clientWidth,stage.clientHeight,false)
    draw()
  }).observe(stage)
  run()
}
