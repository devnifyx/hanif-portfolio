import * as T from '../cyber-office/vendor/three.module.min.js';
import { RoundedBoxGeometry } from '../cyber-office/vendor/RoundedBoxGeometry.js';

const metal = (color, metalness = .32, roughness = .52) =>
  new T.MeshStandardMaterial({ color, metalness, roughness });
const black = metal(0x151b21);
const iron = metal(0x39434d);
const alloy = metal(0x82909c);
const dark = metal(0x080e14);
const red = metal(0xb81632, .08);
const white = metal(0xe9eeee, .04);
const usb = metal(0x177ccd);
const led = new T.MeshBasicMaterial({ color: 0x86ff85 });
const gold = metal(0xd8aa57);
const geometry = new Map();

function mesh(parent, shape, material, x, y, z) {
  const part = new T.Mesh(shape, material);
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

function block(parent, mat, x, y, z, w, h, d, radius = 0) {
  const key = [w, h, d, radius].join('/');
  if (!geometry.has(key)) {
    geometry.set(key, radius ? new RoundedBoxGeometry(w, h, d, 2, radius) : new T.BoxGeometry(w, h, d));
  }
  return mesh(parent, geometry.get(key), mat, x, y, z);
}

function disc(parent, mat, x, y, z, radius, depth) {
  return mesh(parent, new T.CylinderGeometry(radius, radius, depth, 24), mat, x, y, z);
}

function texture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function decal(parent, map, x, y, z, width, height) {
  const mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  const plane = mesh(parent, new T.PlaneGeometry(width, height), mat, x, y, z);
  plane.rotation.x = -Math.PI / 2;
  return plane;
}

function print(parent, text, x, y, z, width, height, color = '#e5eeee', background = null) {
  const map = texture(Math.round(80 * width / height), 80, (ctx, w, h) => {
    if (background) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = color;
    ctx.font = 'bold 53px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2, w * .94);
  });
  decal(parent, map, x, y, z, width, height);
}

const shadow = texture(256, 256, ctx => {
  const gradient = ctx.createRadialGradient(128, 128, 22, 128, 128, 128);
  gradient.addColorStop(0, '#000e');
  gradient.addColorStop(.65, '#0009');
  gradient.addColorStop(1, '#0000');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
});

function chassis(scene, name, x, z, width, depth) {
  const body = new T.Group();
  body.position.set(x, 0, z);
  body.userData.device = name;
  scene.add(body);
  decal(scene, shadow, x + .08, .005, z + .14, width * 1.55, depth * 1.72);
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) disc(body, dark, side * (width / 2 - .3), .06, end * (depth / 2 - .3), .13, .12);
  }
  return body;
}

// Each jack faces the open cable channel between the switch and the endpoints.
function jack(parent, x, y, z, direction, connected) {
  block(parent, alloy, x, y, z, .46, .38, .08, .025);
  block(parent, dark, x, y, z + direction * .042, .39, .3, .02);
  if (connected) {
    block(parent, led, x - .155, y + .15, z + direction * .06, .062, .036, .027);
    block(parent, black, x, y, z + direction * .14, .32, .24, .27, .035);
    for (let i = 0; i < 4; i++) {
      block(parent, iron, x, y, z + direction * (.28 + i * .045), .265 - i * .03, .21 - i * .02, .034, .01);
    }
  } else {
    for (let i = 0; i < 8; i++) block(parent, gold, x - .14 + .04 * i, y - .09, z + .056, .018, .07, .012);
  }
}

const switchFront = -1.38;
const portX = number => (number - 4.5) * .64 + .32;
const routerX = -5.48;
const routerZ = -3.92;
const routerLan = .6;
const routerFront = 1.19;
const routerHeight = .5;

function managedSwitch(scene, ports) {
  const body = chassis(scene, 'switch', 0, switchFront - 1.48, 6.8, 2.96);
  block(body, black, 0, .56, 0, 6.8, .94, 2.96, .08);
  block(body, metal(0x45515b), 0, 1, 0, 6.8, .13, 2.96, .055);
  block(body, iron, 0, .55, 1.46, 6.72, .79, .05);
  print(body, 'Omada', -.02, 1.07, -.23, 2.2, .59);
  print(body, 'by TP-Link', 0, 1.07, .15, 1.6, .22, '#bcc7cf');
  print(body, 'MANAGED', -2.53, 1.07, -.99, 1.25, .26, '#17202a', '#edf1ec');
  for (let i = 1; i <= 8; i++) {
    const port = ports.find(item => item.number === i);
    const x = portX(i);
    jack(body, x, .56, 1.49, 1, !!port);
    print(body, String(i), x, 1.07, 1.13, .33, .36, port ? '#091316' : '#d2e0e5', port?.color);
    if (port) block(body, new T.MeshBasicMaterial({ color: port.color }), x, .9, 1.495, .43, .045, .018);
  }
  for (let i = 0; i < 4; i++) block(body, led, -3 + i * .15, .58, 1.49, .07, .07, .02);
  for (let i = 0; i < 11; i++) block(body, dark, 3, 1.067, -.97 + i * .14, .36, .009, .05);
}

function internetRouter(scene, port) {
  const body = chassis(scene, 'router', routerX, routerZ, 2.94, 2.38);
  block(body, black, 0, .49, 0, 2.94, .82, 2.38, .17);
  block(body, metal(0x42544e), 0, .88, 0, 2.93, .25, 2.36, .13);
  print(body, 'GATEWAY', 0, 1.012, -.13, 1.91, .39);
  const accent = new T.MeshBasicMaterial({ color: port.color });
  block(body, accent, 0, 1.009, .28, 1.85, .01, .025);
  for (let i = 0; i < 8; i++) {
    block(body, dark, -.59 + i * .17, 1.009, -.78, .069, .012, .39);
  }
  jack(body, routerLan, routerHeight, routerFront, 1, true);
  jack(body, -.6, routerHeight, routerFront, 1, false);
  print(body, 'WAN', -.6, 1.012, .86, .58, .27, '#091316', '#7cbcff');
  print(body, 'LAN', routerLan, 1.012, .86, .58, .27, '#091316', port.color);
  for (const x of [-1.18, 1.18]) {
    block(body, dark, x, .36, -1.18, .29, .28, .23, .048);
  }
}

// Board edges, chosen so the gap around the hardware reads the same on all four sides from the
// default camera: the back gets extra depth because the tall switch and router lean over it on screen.
export const board = { left: -7.7, right: 8.5, back: -6.9, front: 5.02 };

function makeWorkbench(scene) {
  const { left, right, back, front } = board;
  const cx = (left + right) / 2, cz = (back + front) / 2;
  block(scene, metal(0x182725, .3, .76), cx, -.22, cz, right - left, .38, front - back, .12);
  const lineMat = new T.LineBasicMaterial({ color: 0x416255, transparent: true, opacity: .38 });
  const lines = [];
  const step = .6, inset = .2;
  const x0 = left + inset, x1 = right - inset, z0 = back + inset, z1 = front - inset;
  // equal square cells, centred on the board
  const nx = Math.floor((x1 - x0) / step), nz = Math.floor((z1 - z0) / step);
  const gx = cx - nx * step / 2, gz = cz - nz * step / 2;
  for (let i = 0; i <= nx; i++) lines.push(gx + i * step, -.024, gz, gx + i * step, -.024, gz + nz * step);
  for (let j = 0; j <= nz; j++) lines.push(gx, -.024, gz + j * step, gx + nx * step, -.024, gz + j * step);
  const lineGeometry = new T.BufferGeometry();
  lineGeometry.setAttribute('position', new T.Float32BufferAttribute(lines, 3));
  scene.add(new T.LineSegments(lineGeometry, lineMat));
  const trim = new T.MeshBasicMaterial({ color: 0x477b63 });
  for (const x of [left + .3, right - .3]) {
    for (const z of [back + .3, front - .3]) {
      block(scene, trim, x, -.021, z, .42, .008, .035);
      block(scene, trim, x + (x < cx ? -.19 : .19), -.021, z + (z < cz ? .19 : -.19), .035, .008, .42);
    }
  }
}

function pi(scene, role, x) {
  const body = chassis(scene, role, x, 2.6, 2.22, 2.86);
  block(body, red, 0, .42, 0, 2.22, .68, 2.86, .16);
  block(body, white, 0, .665, 0, 2.235, .38, 2.875, .15);
  block(body, metal(0xc1ccce, .08), 0, .84, 0, 2.18, .025, 2.79, .01);
  block(body, white, 0, .89, 0, 2.21, .12, 2.86, .057);
  print(body, role.toUpperCase(), 0, .955, .88, 1.62, .38, '#243236', '#fafdfb');
  const vents = texture(256, 256, ctx => {
    ctx.fillStyle = '#94a2a6';
    for (let i = -7; i <= 7; i++) {
      for (let j = -7; j <= 7; j++) {
        if (i * i + j * j > 53) continue;
        ctx.beginPath();
        ctx.arc(128 + 16 * i, 128 + 16 * j, 4.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  decal(body, vents, 0, .955, -.32, 1.21, 1.21);
  jack(body, .56, .48, -1.425, -1, true);
  for (const x of [-.67, -.09]) {
    block(body, alloy, x, .48, -1.43, .48, .49, .08);
    for (const y of [.38, .58]) {
      block(body, dark, x, y, -1.485, .4, .15, .03);
      block(body, x < -.2 ? usb : iron, x, y, -1.505, .34, .065, .025);
    }
  }
  for (let i = 0; i < 3; i++) block(body, dark, 1.11, .35, .8 - .52 * i, .025, .12, .29, .01);
  block(body, led, -.77, .33, 1.426, .085, .055, .025);
  block(body, black, 0, .34, 1.426, .53, .065, .024);
}

function sensor(scene) {
  const body = chassis(scene, 'sensor', 3.18, 2.73, 3.7, 3.12);
  block(body, black, 0, .64, 0, 3.7, 1.09, 3.12, .08);
  block(body, iron, 0, .6, 1.55, 3.58, .91, .06, .025);
  for (let i = -12; i <= 12; i++) {
    block(body, i % 2 ? iron : black, i * .144, 1.236, 0, .077, .28, 3.04, .022);
  }
  block(body, black, 0, 1.383, 0, 1.98, .04, 3.04);
  print(body, 'SENSOR', 0, 1.41, .89, 1.58, .4, '#142125', '#edf3f1');
  print(body, 'MINI PC', 0, 1.41, -.9, 1.4, .25, '#8998a2');
  for (let i = -3; i <= 3; i++) block(body, iron, 0, 1.41, i * .125, 1.42, .02, .048);
  jack(body, -.86, .6, -1.56, -1, true);
  jack(body, .8, .6, -1.56, -1, true);
  for (const x of [-1.48, -1, -.52, -.04]) {
    block(body, dark, x, .62, 1.585, .39, .19, .038);
    block(body, usb, x, .64, 1.608, .31, .063, .03);
  }
  for (const x of [.48, .76, 1.35]) {
    const power = x > 1;
    const radius = power ? .21 : .103;
    disc(body, power ? led : alloy, x, .61, 1.59, radius, .05).rotation.x = Math.PI / 2;
    disc(body, dark, x, .61, 1.62, radius - .032, .05).rotation.x = Math.PI / 2;
  }
}


// The admin laptop: open on the bench, screen towards the viewer, cabled into switch port 3.
const laptopX = 6.2;
const laptopZ = -3.2;
const laptopScale = 2; // about the size of the mini PC
const laptopJackX = -.9; // the Ethernet port is on the left edge, facing the switch

// Use a single instanced mesh for the raised keys and one transparent layer for their legends.
function laptopKeyboard(body, accent) {
  const rows = [
    'Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Del ⏻',
    '` 1 2 3 4 5 6 7 8 9 0 - = ←:2',
    'Tab:1.5 Q W E R T Y U I O P [ ] \\:1.5',
    'Caps:1.75 A S D F G H J K L ; \' Enter:2.25',
    'Shift:2.25 Z X C V B N M , . / ↑ Shift:1.75',
    'Ctrl:1.25 Fn Alt:1.25 Space:6.5 Alt Ctrl ← ↓ →',
  ].map(row => row.split(' '));
  const keys = new T.InstancedMesh(
    new RoundedBoxGeometry(.084, .021, .087, 1, .009),
    metal(0xffffff, .16, .44), rows.flat().length,
  );
  const matrix = new T.Matrix4();
  const color = new T.Color();
  const pitch = .096;
  const centerZ = -.185;
  const keybed = new T.MeshBasicMaterial({ color: 0x486465 });
  block(body, black, 0, .112, centerZ, 1.49, .01, .65, .005);
  block(body, keybed, 0, .118, centerZ, 1.45, .003, .614);
  let index = 0;
  const legends = texture(960, 384, ctx => {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    rows.forEach((row, r) => {
      let x = 0;
      for (const key of row) {
        const [label, size] = key.split(':');
        const units = Number(size || 1);
        const mid = x + units / 2;
        const special = label === 'Esc' || label === 'Enter';
        matrix.makeScale((pitch * units - .012) / .084, 1, r ? 1 : .78);
        matrix.setPosition((mid - 7.5) * pitch, .13, centerZ + (r - 2.5) * .102);
        keys.setMatrixAt(index, matrix);
        keys.setColorAt(index++, color.set(special ? accent : r ? 0x202933 : 0x303c46));
        ctx.fillStyle = special ? '#241020' : '#d3f6f2';
        if (label === 'Space') {
          ctx.fillStyle = '#8ce8cd';
          ctx.fillRect(mid * 64 - 52, r * 64 + 39, 104, 4);
        } else {
          ctx.font = 'bold ' + (r && label.length === 1 ? 29 : 20) + 'px monospace';
          ctx.fillText(label, mid * 64, (r + .5) * 64, units * 50);
        }
        x += units;
      }
    });
  });
  body.add(keys);
  decal(body, legends, 0, .1415, centerZ, 15 * pitch, .612);
}

function laptopScreen(port, alert) {
  return texture(640, 400, (ctx, w, h) => {
    const tone = alert ? '#ff697b' : '#55f7a0';
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, alert ? '#421322' : '#0b302e');
    bg.addColorStop(1, '#060d18');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.textBaseline = 'middle';
    const text = (value, x, y, size, color) => {
      ctx.fillStyle = color;
      ctx.font = 'bold ' + size + 'px monospace';
      ctx.fillText(value, x, y);
    };
    const dot = (x, y, radius, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      ctx.fill();
    };
    ctx.fillStyle = '#060d17aa';
    ctx.fillRect(0, 0, w, 54);
    ['#ff7686', '#ffd271', '#57ed9c'].forEach((c, i) => dot(30 + i * 28, 27, 8, c));
    text('ADMIN', 122, 29, 25, '#d6eaef');
    dot(464, 27, 8, tone);
    text(alert ? 'INCIDENT' : 'ONLINE', 486, 29, 26, tone);

    // A large, high-contrast status symbol remains legible at the default camera scale.
    ctx.lineWidth = 9;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = tone;
    ctx.shadowColor = tone;
    ctx.shadowBlur = 14;
    ctx.stroke(new Path2D('M78 86 L120 102 V134 Q120 166 78 186 Q36 166 36 134 V102 Z'));
    ctx.shadowBlur = 0;
    if (alert) {
      ctx.stroke(new Path2D('M78 114 V137'));
      dot(78, 157, 5, tone);
      text('ALERT', 152, 140, 88, tone);
      text('SQL INJECTION', 32, 236, 62, '#fff6f6');
      text('.5 → .6   /   PORT 80', 34, 300, 36, '#ffc4ce');
      text('SEVERITY 1  ·  SIMULATED', 32, 362, 32, tone);
      return;
    }
    ctx.stroke(new Path2D('M58 134 L73 149 L99 121'));
    text('SOC CONSOLE', 150, 121, 63, '#effffc');
    text('192.168.10.2', 155, 177, 36, '#91c7c4');

    // Illustrative telemetry for the lab, rendered once rather than on every frame.
    ctx.fillStyle = '#85efe829';
    for (let x = 32; x < w; x += 48) ctx.fillRect(x, 211, 2, 110);
    for (let y = 218; y <= 320; y += 32) ctx.fillRect(32, y, 576, 2);
    const trace = new Path2D('M32 294 L76 283 97 289 123 267 150 287 180 276 208 288 243 246 268 273 306 259 328 278 369 221 393 271 425 248 452 282 495 261 520 269 559 233 579 247 608 230');
    ctx.lineWidth = 7;
    ctx.shadowBlur = 12;
    ctx.stroke(trace);
    ctx.shadowBlur = 0;
    trace.lineTo(608, 324);
    trace.lineTo(32, 324);
    const fade = ctx.createLinearGradient(0, 220, 0, 324);
    fade.addColorStop(0, '#40ffb090');
    fade.addColorStop(1, '#40ffb000');
    ctx.fillStyle = fade;
    ctx.fill(trace);
    dot(608, 230, 9, '#ebffff');
    text('>_', 32, 365, 32, tone);
    text('admin@laptop', 89, 365, 29, '#c2dfdf');
    text('PORT 0' + port.number, 485, 365, 28, port.color);
  });
}

function laptop(scene, port) {
  const body = new T.Group();
  body.position.set(laptopX, 0, laptopZ);
  body.userData.device = 'laptop';
  body.scale.setScalar(laptopScale);
  scene.add(body);
  decal(scene, shadow, laptopX + .1, .005, laptopZ + .22, 6.2, 5);
  const shell = metal(0x8495a3, .52, .36);
  const trim = metal(0xb5c9d2, .5, .32);
  const accent = new T.MeshBasicMaterial({ color: port.color });
  // Bevelled aluminium deck, dark lower shell and a recessed glass touchpad.
  block(body, iron, 0, .044, 0, 1.78, .071, 1.28, .034);
  block(body, shell, 0, .084, 0, 1.8, .056, 1.3, .027);
  block(body, iron, 0, .112, .354, .594, .006, .342, .003);
  block(body, metal(0x65798a), 0, .115, .354, .572, .005, .32, .002);
  block(body, dark, 0, .084, .648, .34, .035, .01, .005);
  block(body, accent, 0, .076, .654, .204, .009, .005);
  laptopKeyboard(body, port.color);

  const grille = texture(48, 384, ctx => {
    ctx.fillStyle = '#14212b';
    for (let x = 6; x < 48; x += 12) {
      for (let y = 6; y < 384; y += 12) ctx.fillRect(x - 4, y - 4, 8, 8);
    }
  });
  block(body, dark, 0, .12, -.575, 1.49, .04, .065, .019);
  for (const side of [-1, 1]) {
    decal(body, grille, side * .807, .114, -.19, .068, .56);
    disc(body, trim, side * .637, .123, -.578, .038, .27).rotation.z = Math.PI / 2;
    block(body, dark, side * .9, .065, .29, .006, .034, .107, .003);
  }
  disc(body, led, .785, .115, .187, .014, .005);
  block(body, black, .72, .115, .187, .076, .006, .016, .003);

  const lid = new T.Group();
  lid.position.set(0, .125, -.59);
  lid.rotation.x = -.34;
  lid.userData.device = 'laptop';
  body.add(lid);
  block(lid, shell, 0, .61, 0, 1.8, 1.22, .046, .022);
  block(lid, dark, 0, .61, .023, 1.778, 1.2, .019, .009);
  disc(lid, iron, 0, 1.174, .033, .018, .005).rotation.x = Math.PI / 2;
  disc(lid, dark, 0, 1.174, .036, .011, .004).rotation.x = Math.PI / 2;
  block(lid, trim, 0, .05, .034, .14, .009, .003);
  const normalScreen = laptopScreen(port, false);
  const alertScreen = laptopScreen(port, true);
  const face = mesh(lid, new T.PlaneGeometry(1.69, 1.056), new T.MeshBasicMaterial({ map: normalScreen }), 0, .615, .034);
  // Ethernet port on the left edge, facing the switch
  const side = new T.Group();
  side.position.set(laptopJackX, .06, 0);
  side.rotation.y = -Math.PI / 2;
  side.scale.setScalar(.3);
  body.add(side);
  jack(side, 0, 0, 0, 1, true);
  return {
    setAlert(on) { // the screen switches to the alert the analyst is reading
      face.material.map = on ? alertScreen : normalScreen;
      face.material.needsUpdate = true;
    },
  };
}

export function buildHardware(scene, ports) {
  makeWorkbench(scene);
  internetRouter(scene, ports.find(port => port.device === 'router'));
  managedSwitch(scene, ports);
  pi(scene, 'victim', -3.88);
  pi(scene, 'attacker', -.95);
  sensor(scene);
  const laptopApi = laptop(scene, ports.find(port => port.device === 'laptop'));
  const ends = new Map([[4, [-3.32, .48]], [5, [-.39, .48]], [6, [2.32, .6]], [7, [3.98, .6]]]);
  const links = ports.map(port => {
    const x = portX(port.number);
    const start = new T.Vector3(x, .56, switchFront + .21);
    let curve;
    if (port.device === 'router') {
      curve = new T.CatmullRomCurve3([
        start,
        new T.Vector3(x - .1, .51, -.77),
        new T.Vector3(-3.57, .15, -.66),
        new T.Vector3(routerX + routerLan, .22, -1.48),
        new T.Vector3(routerX + routerLan, routerHeight, routerZ + routerFront + .31),
      ]);
    } else if (port.device === 'laptop') {
      curve = new T.CatmullRomCurve3([
        start,
        new T.Vector3(x - .04, .42, -.8),
        new T.Vector3(x + .5, .16, -.38), // passes under the cables of ports 4 to 7
        new T.Vector3(1.6, .11, -.34),
        new T.Vector3(3.3, .1, -.5),
        new T.Vector3(3.85, .1, -1.5),
        new T.Vector3(3.9, .1, laptopZ),
        new T.Vector3(laptopX + laptopJackX * laptopScale - .12, .1, laptopZ),
      ]);
    } else {
      const [end, height] = ends.get(port.number);
      const offset = (port.number - 4) * .26;
      curve = new T.CubicBezierCurve3(
        start,
        new T.Vector3(x, .56, .63 - offset),
        new T.Vector3(end, height, -.46 - offset),
        new T.Vector3(end, height, .96),
      );
    }
    const mat = metal(port.color, .15, .32);
    const cable = mesh(scene, new T.TubeGeometry(curve, 56, .064, 10, false), mat, 0, 0, 0);
    cable.userData.port = port;
    const shade = mesh(scene, cable.geometry, new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .36 }), 0, .016, .05);
    shade.scale.y = .01;
    const pulse = mesh(scene, new T.SphereGeometry(.093, 12, 8), new T.MeshBasicMaterial({ color: 0xf5fffa }), 0, 0, 0);
    pulse.visible = false;
    return { port, cable, curve, pulse };
  });
  links.laptop = laptopApi;
  return links;
}
