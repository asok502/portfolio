// A scroll-driven camera flythrough. The camera travels along a 3D curve
// through a starfield as the visitor scrolls the page; each waypoint on the
// curve lines up with one content section (home/about/skills/projects/
// experience/contact). Falls back to a static CSS background when WebGL is
// unavailable or the visitor prefers reduced motion.

import * as THREE from 'three';

const canvas = document.getElementById('webgl');
const fallback = document.getElementById('sceneFallback');
const loader = document.getElementById('loader');

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSmallScreen = window.innerWidth < 760;

function supportsWebGL() {
  try {
    const test = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (test.getContext('webgl') || test.getContext('experimental-webgl')));
  } catch (e) {
    return false;
  }
}

function hideLoader() {
  if (loader) loader.classList.add('hidden');
}

if (prefersReducedMotion || !supportsWebGL()) {
  if (canvas) canvas.style.display = 'none';
  if (fallback) fallback.classList.add('active');
  hideLoader();
} else {
  runScene();
}

function makeRadialTexture(colorInner, colorOuter, size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, colorInner);
  grad.addColorStop(1, colorOuter);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

function makeGradientSphereTexture(stops, size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, size, size);
  stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

function runScene() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04040a, 0.012);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 400);

  // ---- Lighting -------------------------------------------------------
  scene.add(new THREE.AmbientLight(0x4b4b7a, 0.7));
  const keyLight = new THREE.PointLight(0xffffff, 1.4, 60);
  camera.add(keyLight);
  scene.add(camera);

  // ---- Flight path ------------------------------------------------------
  // One waypoint per content zone, in document order. Hand-placed so the
  // camera drifts sideways and up/down rather than flying in a straight line.
  const waypoints = [
    new THREE.Vector3(0, 0, 32),      // home
    new THREE.Vector3(9, 2, 4),       // about
    new THREE.Vector3(-10, 5, -28),   // skills
    new THREE.Vector3(8, -3, -64),    // projects
    new THREE.Vector3(-11, 4, -98),   // experience
    new THREE.Vector3(10, -2, -130),  // achievements
    new THREE.Vector3(0, 1, -160),    // contact
  ];
  const curve = new THREE.CatmullRomCurve3(waypoints, false, 'catmullrom', 0.45);

  // ---- Starfield ----------------------------------------------------
  const starCount = isSmallScreen ? 900 : 2000;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  const starColor = new Float32Array(starCount * 3);
  const palette = [
    [0.96, 0.96, 1.0],
    [0.73, 0.6, 0.98],
    [0.5, 0.86, 0.96],
  ];
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 160;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 100;
    starPos[i * 3 + 2] = Math.random() * -210 + 50;
    const [r, g, b] = palette[(Math.random() * palette.length) | 0];
    starColor[i * 3] = r;
    starColor[i * 3 + 1] = g;
    starColor[i * 3 + 2] = b;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColor, 3));
  const starTex = makeRadialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
  const starMat = new THREE.PointsMaterial({
    size: 0.42,
    opacity: 0.55,
    map: starTex,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // ---- Nebula clouds near each waypoint --------------------------------
  const nebulaSpecs = [
    { pos: waypoints[0], color: ['rgba(139,92,246,0.18)', 'rgba(139,92,246,0)'], scale: 38 },
    { pos: waypoints[1], color: ['rgba(167,139,250,0.16)', 'rgba(167,139,250,0)'], scale: 42 },
    { pos: waypoints[2], color: ['rgba(34,211,238,0.16)', 'rgba(34,211,238,0)'], scale: 46 },
    { pos: waypoints[3], color: ['rgba(236,72,153,0.13)', 'rgba(236,72,153,0)'], scale: 48 },
    { pos: waypoints[4], color: ['rgba(99,102,241,0.15)', 'rgba(99,102,241,0)'], scale: 46 },
    { pos: waypoints[5], color: ['rgba(251,191,36,0.14)', 'rgba(251,191,36,0)'], scale: 44 },
    { pos: waypoints[6], color: ['rgba(94,234,212,0.16)', 'rgba(94,234,212,0)'], scale: 42 },
  ];
  const nebulae = nebulaSpecs.map((spec) => {
    const tex = makeRadialTexture(spec.color[0], spec.color[1]);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(spec.pos).add(new THREE.Vector3((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 10));
    sprite.scale.setScalar(spec.scale);
    scene.add(sprite);
    return sprite;
  });

  // ---- Project planets (near the "projects" waypoint) -------------------
  const projectsCenter = waypoints[3];
  const planetDefs = [
    { offset: new THREE.Vector3(-14, 3, 10), radius: 3.0, stops: [[0, '#8b5cf6'], [0.5, '#ec4899'], [1, '#f97316']], ring: '#f0abfc' },
    { offset: new THREE.Vector3(0, -4, -8), radius: 3.4, stops: [[0, '#0a1230'], [0.5, '#1a2550'], [1, '#2dd4bf']], ring: '#5eead4' },
    { offset: new THREE.Vector3(14, 2, 6), radius: 2.7, stops: [[0, '#0f172a'], [0.5, '#6366f1'], [1, '#22d3ee']], ring: '#a5b4fc' },
  ];
  const planets = planetDefs.map((def) => {
    const tex = makeGradientSphereTexture(def.stops);
    const geo = new THREE.SphereGeometry(def.radius, 28, 28);
    const mat = new THREE.MeshStandardMaterial({ map: tex, emissive: 0x100a20, emissiveIntensity: 0.3, roughness: 0.6, metalness: 0.1 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(projectsCenter).add(def.offset);
    scene.add(mesh);

    const ringGeo = new THREE.RingGeometry(def.radius * 1.5, def.radius * 1.7, 48);
    const ringMat = new THREE.MeshBasicMaterial({ color: def.ring, transparent: true, opacity: 0.16, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(mesh.position);
    ring.rotation.x = Math.PI / 2.4;
    ring.rotation.y = Math.random() * Math.PI;
    scene.add(ring);

    return { mesh, ring, spin: 0.08 + Math.random() * 0.06 };
  });

  // ---- Skills constellation (near the "skills" waypoint) -----------------
  const skillsCenter = waypoints[2];
  const skillColors = [0x8b5cf6, 0x22d3ee, 0xec4899, 0xa78bfa, 0x5eead4, 0xf0abfc, 0x6366f1, 0x67e8f9];
  const skillShapes = skillColors.map((color, i) => {
    const geo = new THREE.IcosahedronGeometry(0.55 + Math.random() * 0.3, 0);
    const mat = new THREE.MeshBasicMaterial({ color, wireframe: true });
    const mesh = new THREE.Mesh(geo, mat);
    const angle = (i / skillColors.length) * Math.PI * 2;
    const r = 10 + Math.random() * 6;
    mesh.position.copy(skillsCenter).add(new THREE.Vector3(Math.cos(angle) * r, Math.sin(angle * 1.7) * 6, Math.sin(angle) * r));
    mesh.userData.spin = 0.2 + Math.random() * 0.4;
    mesh.userData.baseY = mesh.position.y;
    mesh.userData.phase = Math.random() * Math.PI * 2;
    scene.add(mesh);
    return mesh;
  });

  // ---- Timeline nodes (near the "experience" waypoint) -------------------
  const expCenter = waypoints[4];
  const nodeOffsets = [
    new THREE.Vector3(-10, 6, 14),
    new THREE.Vector3(-4, 2, 6),
    new THREE.Vector3(3, -2, -2),
    new THREE.Vector3(10, -5, -10),
  ];
  const nodePositions = nodeOffsets.map((o) => expCenter.clone().add(o));
  const nodeGlow = makeRadialTexture('rgba(167,139,250,0.4)', 'rgba(167,139,250,0)');
  const timelineNodes = nodePositions.map((pos) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: nodeGlow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sprite.position.copy(pos);
    sprite.scale.setScalar(3.2);
    scene.add(sprite);
    return sprite;
  });
  const lineGeo = new THREE.BufferGeometry().setFromPoints(nodePositions);
  const lineMat = new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.45 });
  scene.add(new THREE.Line(lineGeo, lineMat));

  // ---- Achievement badges (near the "achievements" waypoint) -------------
  const achCenter = waypoints[5];
  const badgeCount = 6;
  const badgeGlow = makeRadialTexture('rgba(251,191,36,0.45)', 'rgba(251,191,36,0)');
  const achievementBadges = Array.from({ length: badgeCount }).map((_, i) => {
    const angle = (i / badgeCount) * Math.PI * 2;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeGlow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sprite.position.copy(achCenter).add(new THREE.Vector3(Math.cos(angle) * 13, Math.sin(angle) * 7, Math.sin(angle * 1.3) * 10));
    sprite.scale.setScalar(2.6);
    sprite.userData.phase = i * 0.9;
    scene.add(sprite);
    return sprite;
  });

  // ---- Contact portal -----------------------------------------------
  const contactCenter = waypoints[6];
  const portalGeo = new THREE.TorusGeometry(6, 0.35, 16, 64);
  const portalMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.8 });
  const portal = new THREE.Mesh(portalGeo, portalMat);
  portal.position.copy(contactCenter).add(new THREE.Vector3(10, 6, -34));
  scene.add(portal);
  const flareTex = makeRadialTexture('rgba(255,255,255,0.75)', 'rgba(34,211,238,0)');
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  flare.position.copy(portal.position);
  flare.scale.setScalar(10);
  scene.add(flare);

  // ---- Scroll -> camera progress ----------------------------------------
  let targetT = 0;
  let smoothedT = 0;
  const mouse = { x: 0, y: 0 };

  function updateScrollProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    targetT = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  if (!isSmallScreen) {
    window.addEventListener(
      'pointermove',
      (e) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true },
    );
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', onResize);

  // ---- Animation loop -----------------------------------------------
  const clock = new THREE.Clock();
  let rafId = null;

  function tick() {
    rafId = requestAnimationFrame(tick);
    const delta = clock.getDelta();
    const elapsed = clock.elapsedTime;

    smoothedT += (targetT - smoothedT) * 0.07;
    const lookAheadT = Math.min(smoothedT + 0.025, 1);
    const pos = curve.getPointAt(smoothedT);
    const lookAt = curve.getPointAt(lookAheadT).clone();
    lookAt.x += mouse.x * 1.1;
    lookAt.y += -mouse.y * 0.7;

    camera.position.copy(pos);
    camera.lookAt(lookAt);

    starField.rotation.y += delta * 0.003;

    planets.forEach((p) => {
      p.mesh.rotation.y += delta * p.spin;
      p.ring.rotation.z += delta * p.spin * 0.4;
    });

    skillShapes.forEach((mesh) => {
      mesh.rotation.x += delta * mesh.userData.spin;
      mesh.rotation.y += delta * mesh.userData.spin * 0.7;
      mesh.position.y = mesh.userData.baseY + Math.sin(elapsed * 0.6 + mesh.userData.phase) * 0.8;
    });

    nebulae.forEach((sprite, i) => {
      sprite.material.rotation += delta * 0.02;
      const breathe = 1 + Math.sin(elapsed * 0.3 + i) * 0.04;
      sprite.scale.setScalar(nebulaSpecs[i].scale * breathe);
    });

    timelineNodes.forEach((node, i) => {
      const pulse = 1 + Math.sin(elapsed * 1.4 + i * 0.8) * 0.18;
      node.scale.setScalar(3.2 * pulse);
    });

    achievementBadges.forEach((badge) => {
      const pulse = 1 + Math.sin(elapsed * 1.1 + badge.userData.phase) * 0.22;
      badge.scale.setScalar(2.6 * pulse);
    });

    portal.rotation.z += delta * 0.25;
    flare.material.rotation += delta * 0.1;

    renderer.render(scene, camera);
  }

  // Pause the render loop when the tab isn't visible.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!rafId) {
      clock.getDelta();
      tick();
    }
  });

  tick();
  requestAnimationFrame(() => setTimeout(hideLoader, 400));
}
