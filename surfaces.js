import * as T from 'three'

// One orthographic stage for the ten folding prints and the expanding cover.
// CSS images retain the accessible text, the hit area and the non-WebGL view.
export function surfaces(parent,images){
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context)return null
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  canvas.className='surface'
  canvas.setAttribute('aria-hidden','true')
  parent.append(canvas)
  const scene=new T.Scene(), camera=new T.OrthographicCamera()
  const geometry=new T.PlaneGeometry(1,1,36,36)
  const portrait=parent.matches('.hero')
  const prints=images.map(img=>{
    const texture=new T.Texture(img)
    const material=new T.ShaderMaterial({
      transparent:true,depthTest:false,depthWrite:false,
      uniforms:{picture:{value:texture},crop:{value:new T.Vector2()},bend:{value:0},
        portrait:{value:portrait},enlarge:{value:1},fade:{value:1}},
      vertexShader:`
        varying vec2 v;
        uniform bool portrait;
        uniform float bend;
        void main(){
          v=uv;
          vec3 p=position;
          if(portrait){
            // The photo bows in both axes as its centre approaches the viewer.
            p.xy *= 1.0-bend*p.yx*p.yx*.23;
          }else{
            p.x += bend*(.25-p.y*p.y)*.62;
            p.y += bend*sin(3.14159*uv.x)*p.y*.17;
          }
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        varying vec2 v;
        uniform sampler2D picture;
        uniform vec2 crop;
        uniform bool portrait;
        uniform float bend,enlarge,fade;
        void main(){
          vec2 origin=vec2(.5);
          vec2 q=(v-origin)/enlarge+origin;
          q=(q-vec2(.5))*crop+vec2(.5);
          vec3 rgb=texture2D(picture,q).rgb;
          if(!portrait) rgb*=1.+bend*.22*(v.x-.5);
          gl_FragColor=vec4(rgb,fade);
        }`
    })
    const plane=new T.Mesh(geometry,material)
    scene.add(plane)
    return {img,plane,texture,u:material.uniforms}
  })
  let w,h,disposed=false
  // Upload the cover before the first scroll so the reveal has no cold shader pass.
  const warm=()=>{
    if(disposed || context.isContextLost())return
    for(const {texture,img} of prints){
      if(img.naturalWidth && !texture.version){
        texture.needsUpdate=true
        renderer.initTexture(texture)
      }
    }
    renderer.compileAsync(scene,camera).catch(()=>{})
  }
  images[0].decode().then(()=>requestAnimationFrame(warm)).catch(()=>{})
  function restore(){
    canvas.hidden=true
    images.forEach(img=>img.classList.remove('mapped'))
  }
  canvas.addEventListener('webglcontextlost',restore)
  function draw(amount,scale=1){
    if(!amount || context.isContextLost()){restore();return}
    const bounds=parent.getBoundingClientRect()
    if(w!==bounds.width||h!==bounds.height){
      w=bounds.width;h=bounds.height
      renderer.setPixelRatio(Math.min(1.5,devicePixelRatio))
      renderer.setSize(w,h,false)
      Object.assign(camera,{left:0,right:w,top:h,bottom:0,near:.1,far:10})
      camera.position.z=2
      camera.updateProjectionMatrix()
    }
    for(const {img,plane,texture,u} of prints){
      const rect=(portrait?img.parentElement:img).getBoundingClientRect()
      plane.visible=!!(img.naturalWidth && rect.width && rect.height)
      if(!plane.visible)continue
      if(!texture.version)texture.needsUpdate=true
      img.classList.add('mapped')
      const aspect=(portrait?rect.width/rect.height:img.offsetWidth/img.offsetHeight)*img.naturalHeight/img.naturalWidth
      u.crop.value.set(Math.min(1,aspect),Math.min(1,1/aspect))
      u.bend.value=portrait?amount:amount*Math.sign(rect.left+rect.width*.5-w*.5)
      u.enlarge.value=scale
      u.fade.value=portrait?1:Number(getComputedStyle(img).opacity)
      plane.position.set(rect.left-bounds.left+rect.width/2,h-rect.top+bounds.top-rect.height/2,0)
      plane.scale.set(rect.width,rect.height,1)
    }
    canvas.hidden=false
    renderer.render(scene,camera)
  }
  return {draw,dispose(){
    disposed=true
    restore()
    canvas.remove()
    geometry.dispose()
    prints.forEach(({texture,plane})=>{texture.dispose();plane.material.dispose()})
    renderer.dispose()
  }}
}
