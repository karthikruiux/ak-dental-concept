// Dental implant model. Loaded only when its section is near the screen.
import {WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,MeshStandardMaterial,MeshPhysicalMaterial,CylinderGeometry,SphereGeometry,LatheGeometry,ExtrudeGeometry,ConeGeometry,Shape,Vector2,DirectionalLight,PMREMGenerator,NeutralToneMapping,DoubleSide} from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
function molar(){const g=new SphereGeometry(1,48,40),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.pow(Math.abs(x)**3+Math.abs(y)**3+Math.abs(z)**3,-1/3);x*=k*.62;y*=k*.5;z*=k*.56;
 const s=1-.3*smooth(-y/.5);x*=s;z*=s;const sx=Math.sin(Math.PI*Math.min(1,Math.abs(x)/.6)),sz=Math.sin(Math.PI*Math.min(1,Math.abs(z)/.54));if(y>0)y+=(.17*sx*sz-.07)*smooth(y/.42);p.setXYZ(i,x,y,z)}g.computeVertexNormals();return g}
function screw(){const h=1.75,g=new CylinderGeometry(1,1,h,40,150,false),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=Math.hypot(x,z);if(l<.01)continue;const a=Math.atan2(z,x)/(2*Math.PI),v=(y+h/2)/h,f=((v*11+a)%1+1)%1,t=Math.abs(f-.5)*2,r=(.17+.12*smooth(v*1.5))+(v>.93?0:.05*(1-t)*smooth(v*6));p.setX(i,x/l*r);p.setZ(i,z/l*r)}g.computeVertexNormals();g.rotateY(Math.PI);return g}
const lathe=a=>new LatheGeometry(a.map(q=>new Vector2(...q)),48);
window.mountImplant=stage=>{
 const r=new WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});r.toneMapping=NeutralToneMapping;r.toneMappingExposure=1.05;
 const s=new Scene,c=new PerspectiveCamera(26,1,.1,50),pm=new PMREMGenerator(r),env=new RoomEnvironment;s.environment=pm.fromScene(env,.04).texture;s.environmentIntensity=.75;env.dispose();pm.dispose();
 const sun=new DirectionalLight(0xfff1dd,2.1);sun.position.set(-3,5,6);s.add(sun);
 const root=new Group;s.add(root);
 const enamel=new MeshPhysicalMaterial({color:0xfbf3e4,roughness:.28,clearcoat:.6,clearcoatRoughness:.2}),dentin=new MeshStandardMaterial({color:0xddbf8c,roughness:.6}),steel=new MeshStandardMaterial({color:0xb9c0c8,metalness:1,roughness:.3}),gold=new MeshStandardMaterial({color:0xd9dde1,metalness:1,roughness:.2}),bone=new MeshStandardMaterial({color:0xf3dfba,roughness:.85}),gum=new MeshPhysicalMaterial({color:0xe5796f,roughness:.42,clearcoat:.35,clearcoatRoughness:.3});
 const slab=(pts,depth,m,z)=>{const q=new Shape;q.moveTo(...pts[0]);for(const a of pts.slice(1))a.length==2?q.lineTo(...a):q.quadraticCurveTo(...a);const e=new Mesh(new ExtrudeGeometry(q,{depth,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:4,curveSegments:24}),m);e.position.z=z;root.add(e)};
 slab([[-2.15,-2.05],[2.15,-2.05],[2.15,-.32],[1.35,-.2,.7,-.3],[0,-.36,-.7,-.3],[-1.35,-.2,-2.15,-.32],[-2.15,-2.05]],.95,bone,-1.05);
 slab([[-2.15,-.34],[-1.35,-.22,-.7,-.32],[0,-.38,.7,-.32],[1.35,-.22,2.15,-.34],[2.15,-.02],[1.9,.1,1.5,.02],[1.0,.12,.62,-.02],[0,-.1,-.62,-.02],[-1.0,.12,-1.5,.02],[-1.9,.1,-2.15,-.02],[-2.15,-.34]],1.0,gum,-1.06);
 const mg=molar();
 for(const x of [-1.36,1.36]){const t=new Group,m=new Mesh(mg,enamel);m.position.y=.5;t.add(m);for(const k of [-1,1]){const q=new Mesh(new ConeGeometry(.23,1.35,32),dentin);q.rotation.z=Math.PI+k*.1;q.position.set(k*.2,-.52,0);t.add(q)}t.position.set(x,0,-.12);root.add(t)}
 const post=new Group,scr=new Mesh(screw(),steel);scr.position.y=-.875;post.add(scr);
 const abut=new Mesh(lathe([[0,0],[.17,0],[.2,.06],[.33,.2],[.34,.26],[.27,.3],[.2,.74],[.17,.78],[0,.78]]),gold),crown=new Mesh(mg,enamel);
 post.position.z=abut.position.z=-.12;crown.position.z=-.12;root.add(post,abut,crown);abut.material.side=DoubleSide;
 const st={t:0,ry:-.38,kick:0};let dirty=0;
 const draw=()=>{dirty=0;const a=smooth(st.t),b=smooth(st.t-1),d=smooth(st.t-2);post.position.y=-.14+(1-a)*1.95;scr.rotation.y=(1-a)*-Math.PI*5;abut.position.y=-.16+(1-b)*2.35+(1-a)*.15;crown.position.y=.5+(1-d)*2.35;crown.rotation.y=(1-d)*.5;root.rotation.set(.13,st.ry+st.kick,0);r.render(s,c)};
 const req=()=>{if(!dirty)dirty=requestAnimationFrame(draw)};
 const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;r.setPixelRatio(Math.min(devicePixelRatio,innerWidth<900?1.5:2));r.setSize(w,h);c.aspect=w/h;const f=Math.tan(c.fov*Math.PI/360),z=Math.max(5.9/(2*f),5.0/(2*f*c.aspect));c.position.set(0,.75,z);c.lookAt(0,.75,0);c.updateProjectionMatrix();req()};
 new ResizeObserver(size).observe(stage);size();
 stage.append(r.domElement);r.domElement.addEventListener('webglcontextlost',()=>stage.classList.remove('on'));
 draw();stage.classList.add('on');
 return {st,req,info:()=>r.info.render};
};
