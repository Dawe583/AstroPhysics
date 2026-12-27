import {
  AdditiveBlending, AmbientLight, BoxGeometry, BufferGeometry, Color, CylinderGeometry,
  DirectionalLight, DoubleSide, Float32BufferAttribute, Group,
  Line, LineBasicMaterial, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera,
  Points, PointsMaterial, Scene, ShaderMaterial, SphereGeometry, TorusGeometry, Vector3, WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import type { Model } from "./models";

const cyan=0x70eeff, violet=0xb08aff, gold=0xffb468, white=0xfff8d7;
const tau=Math.PI*2;
const v=(x:number,y:number,z=0)=>new Vector3(x,y,z);

function world(route:Model) {
  const root=new Group();
  let seed=4823;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const orbiters:((time:number)=>void)[]=[];
  function sphere(r:number,c:number,position=new Vector3(),lit=false){
    const material=lit?new MeshStandardMaterial({color:c,roughness:.6}):new MeshBasicMaterial({color:c});
    const body=new Mesh(new SphereGeometry(r,40,28),material);
    body.position.copy(position);root.add(body);return body;
  }
  function path(points:Vector3[], color=cyan, opacity=.55) {
    const line=new Line(new BufferGeometry().setFromPoints(points),new LineBasicMaterial({color,opacity,transparent:true}));
    root.add(line);return line;
  }
  function orbit(r:number,c=cyan,tilt=0,ratio=1){
    const line=path(Array.from({length:161},(_,i)=>v(Math.cos(i*tau/160)*r,0,Math.sin(i*tau/160)*r*ratio)),c);
    line.rotation.z=tilt;return line;
  }
  function dust(count:number, size:number, make:(i:number)=>[Vector3,Color]) {
    const points:number[]=[],colors:number[]=[];
    for(let i=0;i<count;i++){
      const [p,c]=make(i);
      points.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b);
    }
    const geo=new BufferGeometry();
    geo.setAttribute("position",new Float32BufferAttribute(points,3));
    geo.setAttribute("color",new Float32BufferAttribute(colors,3));
    const cloud=new Points(geo,new PointsMaterial({size,vertexColors:true,transparent:true,opacity:.8,depthWrite:false,blending:AdditiveBlending}));
    root.add(cloud);return cloud;
  }
  // Procedural atmosphere in object space. Fresnel rim tracks the camera.
  function planet(radius:number,color:number,sun=false){
    const material=new ShaderMaterial({
      uniforms:{base:{value:new Color(color)},star:{value:sun}},
      vertexShader:`varying vec3 n,p; void main(){
        n=normalMatrix*normal;p=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader:`varying vec3 n,p; uniform vec3 base; uniform bool star;
      float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      float noise(vec3 p){
        vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        vec3 x=vec3(1.,0.,0.),y=x.yxz,z=x.yzx;
        return mix(mix(mix(hash(i),hash(i+x),f.x),mix(hash(i+y),hash(i+y+x),f.x),f.y),
          mix(mix(hash(i+z),hash(i+x+z),f.x),mix(hash(i+y+z),hash(i+x+y+z),f.x),f.y),f.z);
      }
      void main(){
        vec3 a=normalize(n);
        float f=noise(p*5.)*.46+noise(p*15.)*.26+noise(p*42.)*.16+noise(p*125.)*.12;
        float rim=pow(1.-max(a.z,0.),2.6);
        float light=max(0.,dot(a,normalize(vec3(-.72,.59,.22))));
        float band=sin(p.y*50.+f*6.)*.11+sin(p.y*120.+f*12.)*.055;
        vec3 rgb=base*(.55+f*.42+band)*(.022+light)+base*rim*1.35;
        if(star)rgb=mix(base*.56,vec3(1.7,1.,.32),smoothstep(.21,.76,f))*(.62+.45*a.z)+rim;
        gl_FragColor=vec4(rgb,1.);
        #include <colorspace_fragment>
      }`
    });
    const body=new Mesh(new SphereGeometry(radius,80,56),material);root.add(body);
    orbiters.push(t=>{body.rotation.y=t*.16});
    return body;
  }
  function torus(r:number,c:number,tube=.025){
    const ring=new Mesh(new TorusGeometry(r,tube,10,128),new MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.3,metalness:.25,roughness:.28}));
    root.add(ring);return ring;
  }
  const cluster=(r:number)=>v(rand()-.5,rand()-.5,rand()-.5).normalize().multiplyScalar(rand()**.6*r);
  root.rotation.set(.36,0,-.17);
  switch(route){
    case "/": {
      root.rotation.set(0,0,.14);
      planet(1.48,0xff3209,true);
      dust(12000,.025,()=>{const p=cluster(1).normalize().multiplyScalar(1.48+rand()**5*.2);return [p,new Color(gold).multiplyScalar(rand()*.7)]});
      const b=sphere(.13,0x03041a);
      path([v(-2,0,1.56),v(2,0,1.56)],white,.23);
      orbiters.push(t=>{b.position.set(1.92*Math.sin(t*.38-.48),0,1.72*Math.cos(t*.38-.48))});
      break;
    }
    case "/viz": case "/lost": {
      planet(1.07,route==="/viz"?cyan:violet);
      root.rotation.z=.32;
      for(let i=0;i<42;i++)orbit(1.32+rand()*.84,i%2?cyan:violet).material.opacity=rand()*.58;
      sphere(.17,0xefecff,v(1.55,0,.76),true);
      break;
    }
    case "/compact-objects": {
      sphere(.74,0x000006);
      torus(.78,gold,.024);
      root.rotation.x=.22;
      const disk=dust(26000,.025,()=>{
        const a=rand()*tau,r=.8+rand()**2*1.4;
        return [v(r*Math.cos(a),(rand()-.5)*.084,r*Math.sin(a)),new Color(white).lerp(new Color(0xff3411),(r-.8)/1.4).multiplyScalar((2.3-r)*rand())];
      });
      orbiters.push(t=>{disk.rotation.y=t*.42});
      break;
    }
    case "/prehled":case "/dark-matter":case "/resources": {
      const field=route==="/resources";
      const spiral=dust(17500,.029,i=>{
        const r=rand()**.83*2.08,a=i%3*tau/3+3*r+(rand()-.5)*.62;
        const p=field?cluster(1.78):v(Math.cos(a)*r,(rand()-.5)*.18,Math.sin(a)*r).add(cluster(.22));
        return [p,new Color(r<.43?gold:violet).lerp(new Color(cyan),rand()).multiplyScalar(rand())];
      });
      root.rotation.x=.65;
      if(route==="/dark-matter"){
        for(let i=0;i<12;i++)orbit(1.83,violet,i*Math.PI/12).material.opacity=.25;
        dust(3300,.019,()=>[cluster(1.95),new Color(cyan)]);
      }
      orbiters.push(t=>{spiral.rotation.y=t*.09});break;
    }
    case "/projects":case "/install": {
      const box=(w:number,h:number,d:number,c:number,x=0,y=0,z=0)=>{
        const m=new Mesh(new BoxGeometry(w,h,d),new MeshStandardMaterial({color:c,metalness:.36,roughness:.28}));
        root.add(m);m.position.set(x,y,z);
      };
      box(1,.96,.96,gold);
      for(const sign of [-1,1]){
        box(1.7,.08,.08,white,sign*1.2);
        for(let i=0;i<6;i++)for(let j=0;j<4;j++)box(.22,.235,.05, (i+j)%2?0x467cfa:0x575ae3,sign*(.7+i*.24),j*.25-.375,.06);
      }
      const tube=new Mesh(new CylinderGeometry(.4,.4,1.35,48),new MeshStandardMaterial({color:0xbad5f5}));
      tube.rotation.x=Math.PI/2;tube.position.z=.66;root.add(tube);
      if(route==="/install"){
        const dish=new Mesh(new SphereGeometry(.73,48,16,0,tau,0,1.17),new MeshStandardMaterial({color:white,side:DoubleSide}));
        dish.rotation.x=-Math.PI/2;dish.position.z=2;root.add(dish);
        sphere(.08,gold,v(0,0,2.1));
      }else sphere(.345,0x151652,v(0,0,1.24),true);
      root.rotation.set(.43,-.58,.22);break;
    }
    case "/research": {
      const nodes=Array.from({length:57},()=>cluster(1.85));
      nodes.forEach((p,i)=>{
        sphere(.03+rand()*.07,i%3?cyan:gold,p);
        for(const q of nodes.slice(0,i))if(p.distanceTo(q)<.93)path([p,q],violet,.55);
      });break;
    }
    case "/gw": {
      for(let i=0;i<16;i++)orbit(.65+i*.096,i%2?cyan:violet,0,.85).position.y=Math.cos(i*.9)*.13;
      for(const sign of [-1,1]){
        const body=sphere(.32,sign===1?cyan:gold,new Vector3(),true);
        orbiters.push(t=>body.position.set(sign*Math.cos(t)*.67,.05,sign*Math.sin(t)*.67));
      }
      root.rotation.x=.58;break;
    }
    case "/learn": {
      const prism=new Mesh(new CylinderGeometry(1,1,1.3,3),new MeshStandardMaterial({color:cyan,transparent:true,opacity:.48,flatShading:true,side:DoubleSide}));
      root.add(prism);prism.rotation.x=Math.PI/2;
      path([v(-2.2,.3),v(0,0)],white,1);
      for(let i=0;i<21;i++)path([v(0,0),v(2.15,(i-10)*.105,(i-10)*.045)],new Color().setHSL(i/27,1,.65).getHex(),.94);
      break;
    }
    case "/settings":case "/lab": {
      planet(.46,gold,true);
      for(let i=0;i<3;i++){
        const angle=i*tau/3;
        const loop=torus(route==="/lab"?1.82:1.04+i*.33,[cyan,violet,gold][i],route==="/lab"?.012:.062);
        if(route==="/lab")loop.scale.y=.39;
        loop.rotation.set(.3,i*.33,angle);
        const electron=sphere(.13,white);
        orbiters.push(t=>{
          const a=t+angle;
          loop.rotation.x=.46*Math.sin(a)+.32;
          electron.position.set(Math.cos(a)*loop.geometry.parameters.radius,Math.sin(a)*loop.geometry.parameters.radius*loop.scale.y,0).applyEuler(loop.rotation);
        });
      }break;
    }
    case "/tasks": {
      root.rotation.x=.32;
      torus(1.4,cyan,.045);
      for(let i=0;i<60;i++){
        const a=i*tau/60;path([v(1.45*Math.sin(a),1.45*Math.cos(a)),v((i%5?1.52:1.68)*Math.sin(a),(i%5?1.52:1.68)*Math.cos(a))],i%5?cyan:gold);
      }
      planet(.58,cyan);
      path([v(-.64,.8),v(0,0,.6),v(1.1,.3)],white,1);
      const hand=path([v(0,0,.63),v(0,1.36,.63)],gold,1);
      orbiters.push(t=>{hand.rotation.z=-t*tau/60});break;
    }
    case "/studies":case "/roadmap": {
      const track=Array.from({length:221},(_,i)=>{
        const u=i/220;return v(3.75*(u-.5),Math.sin(u*8)*.6,Math.cos(u*8)*.95);
      });
      path(track,cyan);
      for(let i=0;i<12;i++)sphere(.07+i*.009,i%3?violet:gold,track[20*i],true);
      const probe=sphere(.1,white);
      orbiters.push(t=>probe.position.copy(track[Math.floor(t*22)%221]));
      if(route==="/roadmap")planet(.68,cyan).position.copy(track[220]);
      else root.rotation.z=.52;
      break;
    }
    case "/ladder": {
      const target=v(0,1.38);sphere(.16,white,target);
      const ring=orbit(1.43,cyan);ring.position.y=-1;
      sphere(.29,gold,v(0,-1));
      for(const x of [-1.43,1.43]){const p=v(x,-1);sphere(.12,cyan,p);path([p,target],gold)}
      break;
    }
    case "/systems":case "/materials": {
      planet(.41,gold,true);
      root.rotation.x=.62;
      [cyan,gold,violet,white].forEach((color,i)=>{
        const r=.73+i*.45,ratio=route==="/materials"?.69:1;
        orbit(r,color,0,ratio);
        const b=sphere(.082+i*.032,color,new Vector3(),true);
        orbiters.push(t=>{const a=t/r**1.5+i*2.4;b.position.set(r*Math.cos(a),0,r*ratio*Math.sin(a))});
      });break;
    }
  }
  return {root,update:(t:number)=>orbiters.forEach(fn=>fn(t))};
}

export function mount(canvas:HTMLCanvasElement,route:Model,reduce:boolean){
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"low-power"});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
  const scene=new Scene(),camera=new PerspectiveCamera(38,1,.1,80);
  const controls=new OrbitControls(camera,canvas);
  controls.enablePan=false;controls.enableZoom=false;
  const light=new DirectionalLight(0xfff3e8,3);
  light.position.set(-4,5,4);
  const {root,update}=world(route);
  scene.add(root,light,new AmbientLight(0xdadaff,.68));
  const base=root.rotation.y;
  let frame=0,t=0,last=0,visible=false,playing=false,scale=1;
  function draw(){
    update(t);
    if(route!=="/")root.rotation.y=base+.35*Math.sin(t*.44);
    renderer.render(scene,camera);
  }
  function tick(now:number){
    frame=0;
    if(!visible||document.hidden)return;
    if((playing||(!reduce&&t<3.6)) && now-last>32){
      t+=Math.min(.06,(now-last)/1000);last=now;draw();
    }
    if(playing||(!reduce&&t<3.6))frame=requestAnimationFrame(tick);
  }
  function wake(){
    if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h)return;
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.zoom=scale*Math.min(1,camera.aspect*.83);
    camera.updateProjectionMatrix();draw();
  }
  function reset(){
    t=0;camera.position.set(0,0,6);camera.lookAt(0,0,0);controls.update();scale=1;resize();
  }
  reset();
  controls.addEventListener("change",draw);
  let pendingSize=0;
  const observer=new ResizeObserver(()=>{
    cancelAnimationFrame(pendingSize);
    pendingSize=requestAnimationFrame(resize);
  });
  observer.observe(canvas);
  const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()});
  view.observe(canvas);
  document.addEventListener("visibilitychange",wake);
  return {
    reset,
    play(value:boolean){playing=value;wake()},
    zoom(factor:number){scale=Math.max(.55,Math.min(3,scale*factor));resize()},
    rotate(a:number,b:number){
      camera.position.applyAxisAngle(v(0,1),a).applyAxisAngle(v(1,0),b);
      controls.update();
    },
    dispose(){
      cancelAnimationFrame(pendingSize);cancelAnimationFrame(frame);view.disconnect();observer.disconnect();
      document.removeEventListener("visibilitychange",wake);controls.dispose();
      scene.traverse(o=>{
        if(o instanceof Mesh||o instanceof Points||o instanceof Line){
          o.geometry.dispose();o.material.dispose();
        }
      });
      renderer.dispose();renderer.forceContextLoss();
    },
  };
}
