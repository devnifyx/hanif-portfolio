import * as T from '../cyber-office/vendor/three.module.min.js';
import { globeTexture } from '../cyber-office/displays.js';

const tau = Math.PI * 2;
const solid = color => new T.MeshBasicMaterial({color});
const dim = (tone, fraction) => new T.Color('#081519').lerp(new T.Color(tone), fraction);
const transparent = (color, opacity) => new T.MeshBasicMaterial({color, opacity, transparent:true, depthWrite:false});

function mesh(parent, geometry, mat, x=0, y=0, z=0) {
  const part = new T.Mesh(geometry, mat);
  part.position.set(x,y,z);
  parent.add(part);
  return part;
}

function ring(group, radius, height, color, width=.01, opacity=1, arc=tau) {
  const mat = opacity === 1 ? solid(color) : transparent(color, opacity);
  const circle = mesh(group, new T.TorusGeometry(radius,width,5,96,arc),mat,0,height);
  circle.rotation.x = -Math.PI/2;
  return circle;
}

function haloMap() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#fff');
  grad.addColorStop(.24,'#ffffff80');
  grad.addColorStop(.6,'#ffffff20');
  grad.addColorStop(1,'#ffffff00');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,128,128);
  return new T.CanvasTexture(canvas);
}
const halo = haloMap();

function glow(group,color,size,opacity,y=0) {
  const sprite = new T.Sprite(new T.SpriteMaterial({
    color, map:halo, transparent:true, depthWrite:false, opacity,
    blending:T.AdditiveBlending,
  }));
  sprite.scale.setScalar(size);
  sprite.position.y = y;
  group.add(sprite);
  return sprite;
}

// Tick marks share one geometry, including the fine marks around the network.
function dial(group, radius, y, count, color, opacity) {
  const points = [];
  for (let i=0; i<count; i++) {
    const a = i*tau/count;
    for (const r of [radius, radius + (i%6 ? .055 : .15)]) points.push(Math.sin(a)*r,y,Math.cos(a)*r);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(points,3));
  group.add(new T.LineSegments(geo,new T.LineBasicMaterial({color,transparent:true,opacity})));
}

function platform(group, tone, central) {
  const radius = central ? 1.46 : 1;
  const pad = new T.Group();
  group.add(pad);
  pad.scale.set(radius,1,radius);
  mesh(pad,new T.CylinderGeometry(.96,1,.19,32),solid('#0b151d'),0,.11);
  mesh(pad,new T.CylinderGeometry(.91,.98,.11,32),solid(dim(tone,.054)),0,.24);
  ring(pad,1,.04,tone,.015,.5);
  ring(pad,.96,.18,tone,.023);
  ring(pad,.87,.3,tone,.012,.95);
  ring(pad,.68,.3,tone,.008,.42);
  dial(pad,.73,.308,60,tone,.72);
  const marker = ring(pad,1.13,.025,tone,.028,.95,tau*.76);
  glow(pad,tone,2.9,.24,.4);
  return marker;
}

function core(group,tone) {
  const globe = new T.Group();
  globe.position.y = 1.66;
  group.add(globe);
  const shell = new T.SphereGeometry(1.12,64,40);
  mesh(globe,shell,new T.ShaderMaterial({
    vertexShader: 'varying vec3 n; void main(){ n = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 n; void main(){ float rim = pow(1. - max(0.,normalize(n).z), 2.0); gl_FragColor = vec4(vec3(0.014,0.15,0.135) + vec3(0.17,0.85,0.53)*rim,1.0); }',
  }));
  const land = mesh(globe,shell,new T.MeshBasicMaterial({map:globeTexture(),transparent:true,depthWrite:false}));
  land.scale.setScalar(1.006);
  for(let i=0; i<8; i++) {
    const meridian = ring(globe,1.136,0,tone,.004,.42);
    meridian.rotation.set(0,Math.PI*i/8,0);
  }
  for (let j=-4; j<=4; j++) ring(globe,Math.sqrt(1.136**2-(j*.24)**2),j*.24,tone,.004,.44);
  const orbit = ring(group,1.48,1.63,'#aeffd7',.012,.85);
  orbit.rotation.set(-1.18,.43,-.28);
  mesh(orbit,new T.SphereGeometry(.063,10,8),solid('#ffffff'),1.48);
  glow(orbit,tone,.52,1).position.x=1.48;
  glow(group,tone,4.5,.35,1.6);
  glow(group,tone,1.85,.7,.39);
  return time => {
    globe.rotation.y = .8 + time*.105;
    orbit.rotation.z = time*.7;
  };
}

function device(group, id, tone) {
  const body = new T.Group();
  group.add(body);
  body.rotation.y = group.position.x > 0 ? -.4 : .4;
  const light = solid(tone), dark = solid('#071017'), glass = solid(dim(tone,.105));
  const outline = new T.LineBasicMaterial({color:tone,transparent:true,opacity:.92});
  function box(x,y,z,w,h,d,mat=glass) {
    const part = mesh(body,new T.BoxGeometry(w,h,d),mat,x,y,z);
    if (mat === glass) part.add(new T.LineSegments(new T.EdgesGeometry(part.geometry),outline));
    return part;
  }
  if (id === 'learning') {
    for(let j=0;j<3;j++) {
      const y = .64+j*.41;
      mesh(body,new T.CylinderGeometry(.66,.66,.33,40),glass,0,y);
      ring(body,.66,y+.16,tone,.019);
      ring(body,.66,y-.16,tone,.01,.6);
      box(0,y,.66,.36,.043,.025,light);
    }
    ring(body,.49,1.635,tone,.012,.65);
    ring(body,.16,1.635,tone,.02,.95);
  } else if (id === 'testbed') {
    // a target on a stand: the deliberately vulnerable application
    box(0,.5,0,.2,.5,.2);
    box(0,.29,0,1.2,.08,.62);
    const hoop = (r,w,o) => mesh(body,new T.TorusGeometry(r,w,6,48),o ? transparent(tone,o) : solid(tone),0,1.3,0);
    hoop(.74,.035); hoop(.5,.03); hoop(.26,.03);
    mesh(body,new T.SphereGeometry(.1,12,8),solid('#ffffff'),0,1.3,.02);
    mesh(body,new T.CircleGeometry(.72,40),transparent(tone,.16),0,1.3,-.01);
    box(0,1.3,.04,1.5,.02,.02,light);
    box(0,1.3,.04,.02,1.5,.02,light);
  } else if (id === 'operator') {
    box(0,1.17,0,1.5,1,.105);
    box(0,1.17,.06,1.33,.83,.025,dark);
    box(0,.55,0,.14,.33,.13);
    box(0,.435,0,.69,.05,.41);
    box(0,.42,.58,1.19,.055,.34);
    for(const [i,w] of [.5,.25,.72,.45].entries()) box(-.5+w/2,1.39-i*.145,.08,w,.045,.012,light);
    box(.39,1.27,.08,.24,.28,.02,light);
  } else if (id === 'telescope') {
    box(0,.57,0,1.31,.3,.81);
    for(const x of [-.56,.56]) box(x,.96,-.27,.052,.78,.052,light);
    for(let i=0;i<4;i++) box(-.46+i*.15,.57,.42,.064,.064,.015,light);
    for(const r of [.33,.58,.83]) {
      const arc = ring(body,r,.96,tone,.039,1,1.68);
      arc.rotation.set(0,0,.73);
    }
    mesh(body,new T.SphereGeometry(.087,12,8),light,0,.96);
  } else if (id === 'darknet') {
    box(0,.54,0,1.21,.27,.83);
    const scanner = new T.Group();
    body.add(scanner);
    scanner.position.y=1.29;
    scanner.rotation.x=.23;
    for(const r of [.24,.45,.67]) ring(scanner,r,0,tone,.018,.9).rotation.x=0;
    const arm = mesh(scanner,new T.BoxGeometry(.018,.64,.025),light,0,.32);
    mesh(arm,new T.SphereGeometry(.06,10,8),solid('#ffffff'),0,.25);
    mesh(scanner,new T.CircleGeometry(.65,28,.9,.67),transparent(tone,.43));
    return t=>{scanner.rotation.z=-t*1.4};
  } else {
    for(let j=0;j<3;j++) {
      const y=.645+j*.42;
      box(0,y,0,1.25,.35,.82);
      box(-.17,y,.418,.71,.19,.02,dark);
      box(-.17,y,.43,.56,.039,.01,light);
      for(const x of [.34,.47]) box(x,y,.425,.068,.068,.018,light);
    }
  }
}

export function makeScene(canvas, nodes) {
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1,1,1,-1,.1,100);
  const grid = new T.GridHelper(70,70,0x458473,0x2c6256);
  grid.material.transparent=true;
  grid.material.opacity=.24;
  grid.position.y=-.06;
  scene.add(grid);
  scene.fog=new T.FogExp2(0x060f10,.014);
  for(const r of [2.25,3.72,5.85,7.2,7.45]) ring(scene,r,0,'#4bb19c',.009,.39);
  dial(scene,7.23,.012,240,'#68eec6',.52);
  dial(scene,2.29,.012,96,'#80fdd4',.56);
  const ray = new T.Raycaster();
  const parts = nodes.map((node,i)=>{
    const group = new T.Group();
    scene.add(group);
    group.position.set(node.x,0,node.z);
    const selectRing = platform(group,node.color,i===0);
    const update = i ? device(group,node.id,node.color) : core(group,node.color);
    const target = mesh(group,new T.CylinderGeometry(i ? .95 : 1.4,i ? .95 : 1.4,i ? 1.8 : 2.8,12),new T.MeshBasicMaterial({visible:false}),0,i ? .9 : 1.4);
    target.userData.index=i;
    return {group,selectRing,update,target};
  });
  const links = nodes.slice(1).map((node,i)=>{
    const start=new T.Vector3(node.x,.29,node.z);
    const curve=new T.QuadraticBezierCurve3(start,start.clone().multiplyScalar(.49).setY(1.76),new T.Vector3(0,.32,0));
    const line=mesh(scene,new T.TubeGeometry(curve,48,.018,5,false),transparent(node.color,.9));
    const aura=mesh(scene,new T.TubeGeometry(curve,48,.069,6,false),transparent(node.color,.095));
    const packet=mesh(scene,new T.SphereGeometry(.068,10,8),solid('#eaffff'));
    glow(packet,node.color,.68,1);
    return {curve,line,aura,packet,index:i+1};
  });
  // Internet traffic reaches the edge nodes directly, from outside the ring. It never passes through the master.
  const attack = '#ff7a59';
  const ingress = nodes.map((node,i)=>({node,i})).filter(({node})=>node.ingress).map(({node,i})=>{
    const end=new T.Vector3(node.x,.29,node.z);
    const start=new T.Vector3(node.x*1.27,.29,node.z*1.27);
    const curve=new T.QuadraticBezierCurve3(start,start.clone().lerp(end,.5).setY(1.5),end);
    const line=mesh(scene,new T.TubeGeometry(curve,40,.016,5,false),transparent(attack,.3));
    const aura=mesh(scene,new T.TubeGeometry(curve,40,.06,6,false),transparent(attack,.06));
    const packet=mesh(scene,new T.SphereGeometry(.06,10,8),solid('#ffd9cf'));
    glow(packet,attack,.6,1);
    return {curve,line,aura,packet,index:i,start};
  });

  let width, height;
  function resize(w,h) {
    width=w; height=h;
    renderer.setSize(w,h,false);
  }
  function place(yaw,pitch,zoom) {
    const footprint = 5.85*Math.sin(pitch);
    const size = Math.min((width-18)/14.6,(height-114)/(footprint*2+3.42))*zoom;
    camera.left=-(camera.right=width/(size*2));
    camera.bottom=-(camera.top=height/(size*2));
    const target=new T.Vector3(0,.44,0);
    camera.position.setFromSphericalCoords(24,Math.PI/2-pitch,yaw).add(target);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const coords=parts.map(({group},i)=>{
      const v=group.position.clone().project(camera);
      return {x:(v.x+1)*width/2,y:(1-v.y)*height/2+size*Math.sin(pitch)*(i ? 1 : 1.45)+17,depth:v.z};
    });
    coords.ingress=ingress.map(({start,index})=>{
      const v=start.clone().project(camera);
      return {index,x:(v.x+1)*width/2,y:(1-v.y)*height/2};
    });
    return coords;
  }
  function pick(x,y) {
    ray.setFromCamera({x:2*x/width-1,y:1-2*y/height},camera);
    return ray.intersectObjects(parts.map(part=>part.target),false)[0]?.object.userData.index;
  }
  // trace = { nodes, spokes, ingress, packet:{type:'spoke'|'ingress', index, progress} } while a lesson step plays.
  function draw(time,source,trace) {
    parts.forEach(({selectRing,update},i)=>{
      selectRing.visible=i===source || !!trace?.nodes.includes(i);
      selectRing.rotation.z=time*.74;
      update?.(time);
    });
    for(const {index,curve,packet,line,aura} of links) {
      const active=trace?.spokes.includes(index);
      const amount=trace ? (active ? 1 : .12) : source && index!==source ? .48 : .88;
      line.material.opacity=amount;
      aura.material.opacity=amount*(active ? .34 : .11);
      const moving=trace ? trace.packet?.type==='spoke' && trace.packet.index===index : true;
      packet.visible=moving;
      if(moving) {
        const t=(time*.32+index*.36)%1;
        curve.getPointAt(trace ? trace.packet.progress : index%2 ? t : 1-t,packet.position);
        packet.scale.setScalar(trace ? 1.85 : 1);
      }
    }
    for(const {index,curve,packet,line,aura} of ingress) {
      const active=trace?.ingress.includes(index);
      const amount=trace ? (active ? 1 : .08) : .34;
      line.material.opacity=amount;
      aura.material.opacity=amount*(active ? .3 : .2);
      const moving=trace ? trace.packet?.type==='ingress' && trace.packet.index===index : true;
      packet.visible=moving;
      if(moving) {
        curve.getPointAt(trace ? trace.packet.progress : (time*.19+index*.29)%1,packet.position);
        packet.scale.setScalar(trace ? 1.85 : 1);
      }
    }
    renderer.render(scene,camera);
  }
  return {resize,place,pick,draw};
}
