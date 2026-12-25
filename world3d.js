/* ==========================================================================
   Brova 3D Virtual Mall Engine — Zero-Dependency GPU WebGL First-Person Store
   Features:
   - Real 3D corridors, auto-sliding front doors, 5 themed departments + mirror
   - Hanging 3D racks displaying real SVG garments or custom uploaded images
   - PUBG-style WASD + Arrows + Mouse drag / Pointer Lock + Touch Joystick
   - AABB wall collisions so you truly walk inside hallways & open doorways
   - Crosshair + direct click / [E] garment picking + Live Radar Mini-Map
   ========================================================================== */
window.BrovaWorld3D = (function () {
  const CEIL_H = 5.2;
  const DOOR_Z = 15.0;

  // Store Floorplan Bounds (X: West-/East+, Z: North-/South+)
  const ZONES = [
    { id: "plaza", label: "المدخل الرئيسي (خارج الباب)", x1: -9, x2: 9, z1: 15.2, z2: 24, color: "#dab36c", spawn: [0, 20.5, 0] },
    { id: "corridor", label: "الممر الرئيسي", x1: -4.2, x2: 4.2, z1: -26, z2: 15.2, color: "#dab36c", spawn: [0, 11.5, 0] },
    { id: "men", label: "قسم الرجالي", x1: -17, x2: -4.2, z1: 1, z2: 11, color: "#60a5fa", spawn: [-9.2, 6, Math.PI / 2] },
    { id: "women", label: "قسم الحريمي", x1: 4.2, x2: 17, z1: 1, z2: 11, color: "#f0a6b0", spawn: [9.2, 6, -Math.PI / 2] },
    { id: "boys", label: "قسم الأولاد", x1: -17, x2: -4.2, z1: -12, z2: -2, color: "#38bdf8", spawn: [-9.2, -7, Math.PI / 2] },
    { id: "girls", label: "قسم البنات", x1: 4.2, x2: 17, z1: -12, z2: -2, color: "#d89cf6", spawn: [9.2, -7, -Math.PI / 2] },
    { id: "kids", label: "قسم الأطفال", x1: -17, x2: -4.2, z1: -24, z2: -15, color: "#4ade80", spawn: [-9.2, -19.5, Math.PI / 2] },
    { id: "fitting_portal", label: "غرفة البروفة والمرايا", x1: -4.2, x2: 4.2, z1: -26, z2: -21, color: "#f0d091", spawn: [0, -21.2, 0] }
  ];

  // Auto-walk waypoint helper per zone
  const WAYPOINTS = {
    plaza: [{ x: 0, z: 20.5, yaw: 0 }],
    corridor: [{ x: 0, z: 11.5, yaw: 0 }],
    men: [{ x: 0, z: 6, yaw: 0 }, { x: -8.6, z: 6, yaw: Math.PI / 2 }],
    women: [{ x: 0, z: 6, yaw: 0 }, { x: 8.6, z: 6, yaw: -Math.PI / 2 }],
    boys: [{ x: 0, z: -7, yaw: 0 }, { x: -8.6, z: -7, yaw: Math.PI / 2 }],
    girls: [{ x: 0, z: -7, yaw: 0 }, { x: 8.6, z: -7, yaw: -Math.PI / 2 }],
    kids: [{ x: 0, z: -19.5, yaw: 0 }, { x: -8.6, z: -19.5, yaw: Math.PI / 2 }],
    fitting_portal: [{ x: 0, z: -21.8, yaw: 0 }]
  };

  // Minimal 4x4 matrix math (column-major Float32Array)
  function mat4Perspective(fov, aspect, near, far) {
    const f = 1.0 / Math.tan(fov / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function mat4View(cx, cy, cz, yaw, pitch) {
    const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    // Right, Up, Forward vectors for yaw-then-pitch FPS camera
    const rx = cyaw, ry = 0, rz = -syaw;
    const ux = syaw * sp, uy = cp, uz = cyaw * sp;
    const fx = syaw * cp, fy = -sp, fz = cyaw * cp;
    return new Float32Array([
      rx, ux, fx, 0,
      ry, uy, fy, 0,
      rz, uz, fz, 0,
      -(rx * cx + ry * cy + rz * cz),
      -(ux * cx + uy * cy + uz * cz),
      -(fx * cx + fy * cy + fz * cz),
      1
    ]);
  }

  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  function projectToScreen(vp, x, y, z, w, h) {
    const cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
    const cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
    const cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
    if (cw <= 0.15) return null;
    return {
      x: (cx / cw * 0.5 + 0.5) * w,
      y: (-cy / cw * 0.5 + 0.5) * h,
      depth: cw
    };
  }

  // Procedural Canvas Textures
  function makeMarbleTexture(base, vein, tileLines, repeat = 2) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle luxury veins
    ctx.strokeStyle = vein;
    for (let i = 0; i < 14; i++) {
      ctx.globalAlpha = 0.08 + Math.random() * 0.12;
      ctx.lineWidth = 1 + Math.random() * 2.4;
      ctx.beginPath();
      let px = Math.random() * 256, py = Math.random() * 256;
      ctx.moveTo(px, py);
      for (let s = 0; s < 5; s++) {
        px += (Math.random() - 0.35) * 65;
        py += (Math.random() - 0.5) * 45;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Grout grid
    const step = 256 / repeat;
    ctx.strokeStyle = tileLines;
    ctx.lineWidth = 2;
    for (let i = 0; i <= repeat; i++) {
      const p = i * step;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(256, p); ctx.stroke();
    }
    return c;
  }

  function makeWallTexture(base, slat, trim) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, base);
    grad.addColorStop(1, slat);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Wood/plaster vertical slats
    for (let x = 0; x < 256; x += 24) {
      ctx.fillStyle = "rgba(255,255,255,0.035)";
      ctx.fillRect(x, 0, 3, 256);
      ctx.fillStyle = "rgba(0,0,0,0.14)";
      ctx.fillRect(x + 3, 0, 2, 256);
    }
    // Lower baseboard + upper crown molding
    ctx.fillStyle = trim;
    ctx.fillRect(0, 236, 256, 20);
    ctx.fillStyle = "rgba(218,179,108,0.45)";
    ctx.fillRect(0, 233, 256, 3);
    ctx.fillRect(0, 0, 256, 10);
    return c;
  }

  function makeCeilingTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#181920";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 236, 236);
    // Glowing warm recessed LED bar
    ctx.fillStyle = "#fff2cc";
    ctx.shadowColor = "#ffd980";
    ctx.shadowBlur = 18;
    ctx.fillRect(88, 114, 80, 14);
    ctx.shadowBlur = 0;
    return c;
  }

  function makeSignTexture(title, subtitle, accent) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 160;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#11131a";
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 496, 144);
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 472, 120);

    ctx.fillStyle = accent;
    ctx.font = 'bold 26px "Cairo", "Segoe UI", Tahoma, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(subtitle, 256, 48);

    ctx.fillStyle = "#ffffff";
    ctx.font = '800 54px "Cairo", "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(title, 256, 104);
    return c;
  }

  function makeDoorTexture(storeName) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 256, 512);
    grad.addColorStop(0, "rgba(180,215,240,0.42)");
    grad.addColorStop(0.5, "rgba(255,245,220,0.18)");
    grad.addColorStop(1, "rgba(140,180,210,0.38)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);
    ctx.strokeStyle = "#dab36c";
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 242, 498);
    // Gold push bar
    ctx.fillStyle = "#e6c37d";
    ctx.fillRect(28, 250, 200, 14);
    // Frosted logo strip
    ctx.fillStyle = "rgba(16,18,24,0.68)";
    ctx.fillRect(22, 178, 212, 56);
    ctx.fillStyle = "#f0d091";
    ctx.font = '800 28px "Cairo", Tahoma, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(storeName || "بروفة", 128, 206);
    return c;
  }

  function makeMirrorPortalTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, "#1c2029");
    grad.addColorStop(0.45, "#425066");
    grad.addColorStop(0.6, "#f7ebd0");
    grad.addColorStop(1, "#1e222b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "#f0d091";
    ctx.lineWidth = 24;
    ctx.strokeRect(12, 12, 488, 488);
    // Hollywood bulbs
    ctx.fillStyle = "#fff4d2";
    for (let i = 48; i < 470; i += 46) {
      ctx.beginPath(); ctx.arc(i, 22, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(i, 490, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(14,16,22,0.72)";
    ctx.fillRect(66, 178, 380, 152);
    ctx.fillStyle = "#f0d091";
    ctx.font = '800 42px "Cairo", Tahoma, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("غرفة البروفة", 256, 232);
    ctx.fillStyle = "#ffffff";
    ctx.font = '600 24px "Cairo", Tahoma, sans-serif';
    ctx.fillText("ارفع صورتك وجرّب اللبس لايف", 256, 286);
    return c;
  }

  function makeRailTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, "#f5e3ba");
    grad.addColorStop(0.45, "#b88f4c");
    grad.addColorStop(1, "#5c421e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return c;
  }

  function makePlantTexture() {
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 220;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 160, 220);
    // Leaves
    ctx.fillStyle = "#2f6b47";
    const leaves = [[80, 48, 30, 48, -0.3], [56, 86, 28, 42, -0.9], [104, 86, 28, 42, 0.9], [80, 82, 26, 44, 0.1]];
    leaves.forEach(([x, y, rx, ry, rot]) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = "#3f875c";
    ctx.beginPath(); ctx.ellipse(72, 60, 20, 32, -0.4, 0, Math.PI * 2); ctx.fill();
    // Pot
    ctx.fillStyle = "#c8b39a";
    ctx.beginPath();
    ctx.moveTo(46, 136); ctx.lineTo(114, 136); ctx.lineTo(100, 214); ctx.lineTo(60, 214);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#a38c72";
    ctx.fillRect(42, 130, 76, 12);
    return c;
  }

  function createEngine(opts) {
    const canvas = opts.canvas;
    const radarCanvas = opts.radarCanvas;
    const onZoneChange = opts.onZoneChange || (() => {});
    const onTargetChange = opts.onTargetChange || (() => {});
    const onInteractGarment = opts.onInteractGarment || (() => {});
    const onOpenFitting = opts.onOpenFitting || (() => {});
    const audio = opts.audio;
    const getStoreData = opts.getStoreData;
    const garmentsLib = opts.garmentsLib;

    const gl = canvas.getContext("webgl", { antialias: true, alpha: false });
    if (!gl) {
      return { supported: false };
    }

    // Shaders
    const vsSrc = `
      attribute vec3 aPos;
      attribute vec2 aUv;
      uniform mat4 uVP;
      varying vec2 vUv;
      varying float vDist;
      varying vec3 vPos;
      void main() {
        vUv = aUv;
        vPos = aPos;
        vec4 p = uVP * vec4(aPos, 1.0);
        vDist = length(aPos);
        gl_Position = p;
      }
    `;
    const fsSrc = `
      precision mediump float;
      varying vec2 vUv;
      varying float vDist;
      varying vec3 vPos;
      uniform sampler2D uTex;
      uniform vec3 uCamPos;
      uniform vec3 uTint;
      uniform float uAlphaCutoff;
      uniform float uFogStart;
      uniform float uFogEnd;
      uniform float uHighlight;
      void main() {
        vec4 tex = texture2D(uTex, vUv);
        if (tex.a < uAlphaCutoff) discard;
        float dist = distance(vPos, uCamPos);
        float light = clamp(1.18 - dist * 0.022, 0.42, 1.15);
        vec3 col = tex.rgb * uTint * light + vec3(uHighlight * 0.22, uHighlight * 0.19, uHighlight * 0.09);
        float fog = clamp((dist - uFogStart) / (uFogEnd - uFogStart), 0.0, 1.0);
        col = mix(col, vec3(0.06, 0.07, 0.10), fog * 0.82);
        gl_FragColor = vec4(col, tex.a);
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const locPos = gl.getAttribLocation(prog, "aPos");
    const locUv = gl.getAttribLocation(prog, "aUv");
    const uVP = gl.getUniformLocation(prog, "uVP");
    const uTex = gl.getUniformLocation(prog, "uTex");
    const uCamPos = gl.getUniformLocation(prog, "uCamPos");
    const uTint = gl.getUniformLocation(prog, "uTint");
    const uAlphaCutoff = gl.getUniformLocation(prog, "uAlphaCutoff");
    const uFogStart = gl.getUniformLocation(prog, "uFogStart");
    const uFogEnd = gl.getUniformLocation(prog, "uFogEnd");
    const uHighlight = gl.getUniformLocation(prog, "uHighlight");

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    function makeGLTex(source, repeat = true) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    }

    function createQuad(verts, tex, optsQ = {}) {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      return {
        buf,
        tex,
        tint: optsQ.tint || [1, 1, 1],
        alphaCutoff: optsQ.alphaCutoff ?? 0.02,
        isDoor: optsQ.isDoor || null,
        highlightId: optsQ.highlightId || null
      };
    }

    function quadWall(x1, z1, x2, z2, y1, y2, tex, uRep = 1, vRep = 1, optsQ = {}) {
      return createQuad(
        [
          x1, y2, z1, 0, 0,
          x2, y2, z2, uRep, 0,
          x2, y1, z2, uRep, vRep,
          x1, y2, z1, 0, 0,
          x2, y1, z2, uRep, vRep,
          x1, y1, z1, 0, vRep
        ],
        tex,
        optsQ
      );
    }

    function quadFlat(x1, z1, x2, z2, y, tex, uRep = 1, vRep = 1, optsQ = {}) {
      return createQuad(
        [
          x1, y, z1, 0, 0,
          x2, y, z1, uRep, 0,
          x2, y, z2, uRep, vRep,
          x1, y, z1, 0, 0,
          x2, y, z2, uRep, vRep,
          x1, y, z2, 0, vRep
        ],
        tex,
        optsQ
      );
    }

    const meshes = [];
    const colliders = []; // { x1, x2, z1, z2 }
    const interactables = []; // { id, type: 'garment'|'fitting', product, x, y, z, w, h }
    let doorOffset = 0; // 0 = closed, 1 = slid open
    let doorSoundPlayed = false;

    function addWall(x1, z1, x2, z2, tex, optsW = {}) {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const y1 = optsW.y1 ?? 0;
      const y2 = optsW.y2 ?? CEIL_H;
      meshes.push(quadWall(x1, z1, x2, z2, y1, y2, tex, Math.max(1, Math.round(len / 3.5)), 1, optsW));
      if (optsW.collide !== false) {
        const pad = 0.25;
        colliders.push({
          x1: Math.min(x1, x2) - pad,
          x2: Math.max(x1, x2) + pad,
          z1: Math.min(z1, z2) - pad,
          z2: Math.max(z1, z2) + pad
        });
      }
    }

    // Core textures
    const storeData = getStoreData();
    const texPlazaFloor = makeGLTex(makeMarbleTexture("#2e313a", "#535866", "#1e2028", 2), true);
    const texCorridorFloor = makeGLTex(makeMarbleTexture("#cfc5b4", "#a99c87", "#9a8f7e", 2), true);
    const texCeiling = makeGLTex(makeCeilingTexture(), true);
    const texCorridorWall = makeGLTex(makeWallTexture("#2d2b28", "#201e1b", "#171513"), true);
    const texDoor = makeGLTex(makeDoorTexture(storeData.settings?.storeName || "بروفة"), false);
    const texMirrorPortal = makeGLTex(makeMirrorPortalTexture(), false);
    const texRail = makeGLTex(makeRailTexture(), true);
    const texPlant = makeGLTex(makePlantTexture(), false);

    // Dept textures
    const deptTex = {
      men: {
        floor: makeGLTex(makeMarbleTexture("#253244", "#3d506b", "#1a2432", 2), true),
        wall: makeGLTex(makeWallTexture("#263345", "#1a222e", "#121720"), true)
      },
      women: {
        floor: makeGLTex(makeMarbleTexture("#422b33", "#694652", "#2d1d22", 2), true),
        wall: makeGLTex(makeWallTexture("#4c323a", "#301f24", "#1d1417"), true)
      },
      boys: {
        floor: makeGLTex(makeMarbleTexture("#203a49", "#375e75", "#162833", 2), true),
        wall: makeGLTex(makeWallTexture("#26485a", "#192f3b", "#122129"), true)
      },
      girls: {
        floor: makeGLTex(makeMarbleTexture("#3d2a50", "#5f437c", "#2a1c38", 2), true),
        wall: makeGLTex(makeWallTexture("#47305c", "#2d1f3a", "#1c1324"), true)
      },
      kids: {
        floor: makeGLTex(makeMarbleTexture("#223f36", "#396658", "#172b25", 2), true),
        wall: makeGLTex(makeWallTexture("#294e43", "#1b332c", "#12221d"), true)
      }
    };

    function buildWorld() {
      meshes.length = 0;
      colliders.length = 0;
      interactables.length = 0;

      // Plaza outside front door
      meshes.push(quadFlat(-11, 15, 11, 25, 0, texPlazaFloor, 6, 4));
      // Plaza outer guard rails so you stay near the entrance
      colliders.push({ x1: -11, x2: -9, z1: 15, z2: 25 });
      colliders.push({ x1: 9, x2: 11, z1: 15, z2: 25 });
      colliders.push({ x1: -11, x2: 11, z1: 24, z2: 26 });

      // Front Facade with wide doorway (x: -2.4 .. +2.4)
      addWall(-11, DOOR_Z, -2.4, DOOR_Z, texCorridorWall);
      addWall(2.4, DOOR_Z, 11, DOOR_Z, texCorridorWall);
      // Facade header above door
      meshes.push(quadWall(-2.6, DOOR_Z, 2.6, DOOR_Z, 3.6, CEIL_H, texCorridorWall, 1, 1));
      // Grand Exterior Sign above front door
      const mainSign = makeGLTex(
        makeSignTexture(
          storeData.settings?.storeName || "بروفة",
          storeData.settings?.storeSub || "BROVA VIRTUAL MALL",
          storeData.settings?.accentColor || "#dab36c"
        ),
        false
      );
      meshes.push(quadWall(-3.2, DOOR_Z + 0.14, 3.2, DOOR_Z + 0.14, 3.8, 5.15, mainSign, 1, 1));

      // Sliding Glass Entrance Doors (animated!)
      meshes.push(quadWall(-2.4, DOOR_Z + 0.04, 0, DOOR_Z + 0.04, 0, 3.55, texDoor, 1, 1, { isDoor: "left", alphaCutoff: 0.01 }));
      meshes.push(quadWall(0, DOOR_Z + 0.04, 2.4, DOOR_Z + 0.04, 0, 3.55, texDoor, 1, 1, { isDoor: "right", alphaCutoff: 0.01 }));

      // Central Grand Corridor (x: -4.2..+4.2, z: -26..15)
      meshes.push(quadFlat(-4.2, -26, 4.2, 15.1, 0, texCorridorFloor, 3, 12));
      meshes.push(quadFlat(-4.2, -26, 4.2, 15.1, CEIL_H, texCeiling, 2, 10));

      // Corridor West Side Wall Segments (openings for men 3..9, boys -10..-4, fitting/kids -22..-17)
      addWall(-4.2, 9, -4.2, 15, texCorridorWall);
      addWall(-4.2, -4, -4.2, 3, texCorridorWall);
      addWall(-4.2, -17, -4.2, -10, texCorridorWall);
      addWall(-4.2, -26, -4.2, -22, texCorridorWall);

      // Corridor East Side Wall Segments (openings for women 3..9, girls -10..-4)
      addWall(4.2, 9, 4.2, 15, texCorridorWall);
      addWall(4.2, -4, 4.2, 3, texCorridorWall);
      addWall(4.2, -26, 4.2, -10, texCorridorWall);

      // North End Wall + Giant Illuminated Fitting Room Mirror Portal
      addWall(-4.2, -26, 4.2, -26, texCorridorWall);
      meshes.push(quadWall(-2.2, -25.82, 2.2, -25.82, 0.1, 4.1, texMirrorPortal, 1, 1, { highlightId: "fitting_portal" }));
      interactables.push({
        id: "fitting_portal",
        type: "fitting",
        name: "غرفة البروفة والمرايا لايف",
        priceText: "اضغط [E] أو انقر لرفع صورتك وتجربة اللبس",
        x: 0,
        y: 2.0,
        z: -25.7,
        w: 4.2,
        h: 3.8
      });

      // Decorative plants flanking main entrance & fitting room
      [[-3.3, 14], [3.3, 14], [-3.2, -24.6], [3.2, -24.6], [-3.4, -0.5], [3.4, -0.5]].forEach(([px, pz]) => {
        meshes.push(quadWall(px - 0.6, pz, px + 0.6, pz, 0, 1.85, texPlant, 1, 1, { alphaCutoff: 0.25 }));
        meshes.push(quadWall(px, pz - 0.6, px, pz + 0.6, 0, 1.85, texPlant, 1, 1, { alphaCutoff: 0.25 }));
      });

      // Build All 5 Side Department Halls dynamically from store-data / admin template
      const deps = getStoreData().departments || {};
      buildHall("men", -17, -4.2, 1, 11, "west", 3, 9, deps.men?.kicker || "الممر الأول • يسارًا", deps.men?.title || "قسم الرجالي");
      buildHall("women", 4.2, 17, 1, 11, "east", 3, 9, deps.women?.kicker || "الممر الأول • يمينًا", deps.women?.title || "قسم الحريمي");
      buildHall("boys", -17, -4.2, -12, -2, "west", -10, -4, deps.boys?.kicker || "الممر الثاني • يسارًا", deps.boys?.title || "قسم الأولاد");
      buildHall("girls", 4.2, 17, -12, -2, "east", -10, -4, deps.girls?.kicker || "الممر الثاني • يمينًا", deps.girls?.title || "قسم البنات");
      buildHall("kids", -17, -4.2, -24, -15, "west", -22, -17, deps.kids?.kicker || "الممر الثالث • يسارًا", deps.kids?.title || "قسم الأطفال");
    }

    function buildHall(deptId, x1, x2, z1, z2, side, openZ1, openZ2, kicker, title) {
      const dept = getStoreData().departments[deptId] || { accent: "#dab36c" };
      const texSet = deptTex[deptId];

      // Floor & Ceiling
      meshes.push(quadFlat(x1, z1, x2, z2, 0, texSet.floor, 4, 3));
      meshes.push(quadFlat(x1, z1, x2, z2, CEIL_H, texCeiling, 3, 2));

      // Back, North, and South walls of the hall
      const backX = side === "west" ? x1 : x2;
      addWall(backX, z1, backX, z2, texSet.wall);
      addWall(x1, z1, x2, z1, texSet.wall);
      addWall(x1, z2, x2, z2, texSet.wall);

      // Overhead glowing corridor sign facing into the central corridor!
      const signTex = makeGLTex(makeSignTexture(title, kicker, dept.accent || "#dab36c"), false);
      const sx = side === "west" ? -4.1 : 4.1;
      const midZ = (openZ1 + openZ2) / 2;
      if (side === "west") {
        meshes.push(quadWall(sx, midZ + 2.3, sx, midZ - 2.3, 3.65, 4.95, signTex, 1, 1));
      } else {
        meshes.push(quadWall(sx, midZ - 2.3, sx, midZ + 2.3, 3.65, 4.95, signTex, 1, 1));
      }

      // Sign on back wall inside the hall (non-mirrored Arabic!)
      const innerSignX = side === "west" ? x1 + 0.14 : x2 - 0.14;
      if (side === "west") {
        meshes.push(quadWall(innerSignX, midZ + 2.6, innerSignX, midZ - 2.6, 3.45, 4.75, signTex, 1, 1));
      } else {
        meshes.push(quadWall(innerSignX, midZ - 2.6, innerSignX, midZ + 2.6, 3.45, 4.75, signTex, 1, 1));
      }

      // Place real hanging brass clothing racks with ALL products of this department!
      const items = (getStoreData().products || []).filter((p) => p.dept === deptId);
      if (items.length === 0) return;

      const rackPositions = [];
      const rowCenterX = (x1 + x2) / 2;
      const zNorth = z1 + 2.1;
      const zSouth = z2 - 2.1;

      items.forEach((p, idx) => {
        const useNorth = idx % 2 === 0;
        const slot = Math.floor(idx / 2);
        const countOnRow = Math.ceil(items.length / 2);
        const span = 8.4;
        const startX = rowCenterX - span / 2;
        const px = countOnRow === 1 ? rowCenterX : startX + (span / Math.max(1, countOnRow - 1)) * slot;
        const pz = useNorth ? zNorth : zSouth;
        rackPositions.push({ p, px, pz });
      });

      // Draw brass horizontal rail along North & South rack rows
      [zNorth, zSouth].forEach((rz) => {
        meshes.push(quadWall(rowCenterX - 5.2, rz, rowCenterX + 5.2, rz, 2.58, 2.7, texRail, 1, 1));
        // Support vertical poles
        meshes.push(quadWall(rowCenterX - 5.25, rz - 0.08, rowCenterX - 5.15, rz + 0.08, 0, 2.7, texRail, 1, 1));
        meshes.push(quadWall(rowCenterX + 5.15, rz - 0.08, rowCenterX + 5.25, rz + 0.08, 0, 2.7, texRail, 1, 1));
      });

      // Hang each garment cleanly as a transparent 3D double-sided plane!
      rackPositions.forEach(({ p, px, pz }) => {
        const tex = makeGarmentTexture(p);
        meshes.push(quadWall(px - 0.85, pz, px + 0.85, pz, 0.72, 2.66, tex, 1, 1, {
          alphaCutoff: 0.14,
          highlightId: p.id
        }));
        interactables.push({
          id: p.id,
          type: "garment",
          product: p,
          name: p.name,
          priceText: `${Number(p.price).toLocaleString("en-US")} ${getStoreData().settings?.currency || "ج.م"} — اضغط [E] أو انقر`,
          x: px,
          y: 1.7,
          z: pz,
          w: 1.65,
          h: 1.9
        });
      });
    }

    function makeGarmentTexture(product) {
      const placeholder = document.createElement("canvas");
      placeholder.width = 256;
      placeholder.height = 296;
      const tex = makeGLTex(placeholder, false);

      const src =
        product.imageDataURL ||
        product.imageUrl ||
        garmentsLib.getDataURL(product, product.colors?.[0]?.hex || "#333333");

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const ctx = placeholder.getContext("2d");
        ctx.clearRect(0, 0, 256, 296);
        // Subtle price pill below garment? Keep pure transparent garment cutout!
        const ratio = Math.min(230 / img.width, 260 / img.height);
        const w = img.width * ratio;
        const h = img.height * ratio;
        ctx.drawImage(img, (256 - w) / 2, (296 - h) / 2, w, h);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, placeholder);
      };
      img.src = src;
      return tex;
    }

    // Player Physics & Camera State
    const player = {
      x: 0,
      y: 1.72,
      z: 20.5,
      yaw: 0,    // 0 faces North (-Z)
      pitch: 0,
      bob: 0,
      stepTimer: 0
    };

    const keys = {};
    let joystick = { x: 0, y: 0 };
    let activeTarget = null;
    let currentZoneId = "";
    let autoQueue = []; // waypoint auto-walk queue
    let active = true;
    let dragging = false;
    let lastMouseX = 0;
    let lastMouseY = 0;
    let dragDistance = 0;
    let lastVP = new Float32Array(16);
    let lastTime = performance.now();

    function collides(nx, nz) {
      const r = 0.48;
      // Front closed door collision if player is outside and door barely open
      if (doorOffset < 0.45 && nx > -2.4 && nx < 2.4 && nz > DOOR_Z - r && nz < DOOR_Z + r) {
        return true;
      }
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        if (nx + r > c.x1 && nx - r < c.x2 && nz + r > c.z1 && nz - r < c.z2) {
          return true;
        }
      }
      return false;
    }

    function detectZone(x, z) {
      for (let i = ZONES.length - 1; i >= 0; i--) {
        const zn = ZONES[i];
        if (x >= zn.x1 && x <= zn.x2 && z >= zn.z1 && z <= zn.z2) return zn;
      }
      return ZONES[1];
    }

    function drawRadar(w, h) {
      if (!radarCanvas) return;
      const rctx = radarCanvas.getContext("2d");
      const rw = radarCanvas.width;
      const rh = radarCanvas.height;
      rctx.clearRect(0, 0, rw, rh);

      // Background
      rctx.fillStyle = "rgba(10, 12, 18, 0.88)";
      rctx.fillRect(0, 0, rw, rh);

      // Map world X [-18..18] and Z [-27..25] to radar canvas
      const toRX = (x) => ((x + 18) / 36) * (rw - 12) + 6;
      const toRY = (z) => ((z + 27) / 52) * (rh - 12) + 6;

      // Draw zones
      ZONES.forEach((zn) => {
        const x1 = toRX(zn.x1);
        const y1 = toRY(zn.z1);
        const x2 = toRX(zn.x2);
        const y2 = toRY(zn.z2);
        rctx.fillStyle = zn.id === currentZoneId ? zn.color + "55" : "rgba(255,255,255,0.08)";
        rctx.fillRect(x1, y1, x2 - x1, y2 - y1);
        rctx.strokeStyle = zn.color + "aa";
        rctx.lineWidth = zn.id === currentZoneId ? 1.8 : 1;
        rctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
      });

      // Tiny product dots
      rctx.fillStyle = "#f0d091";
      interactables.forEach((it) => {
        if (it.type === "garment") {
          rctx.fillRect(toRX(it.x) - 1.5, toRY(it.z) - 1.5, 3, 3);
        }
      });

      // Dynamic Labels from template departments
      const deps = getStoreData().departments || {};
      rctx.fillStyle = "#f6f3ee";
      rctx.font = 'bold 9px "Cairo", Tahoma, sans-serif';
      rctx.textAlign = "center";
      rctx.fillText((deps.men?.title || "رجالي").replace(/^قسم\s+/, ""), toRX(-10.6), toRY(6.4));
      rctx.fillText((deps.women?.title || "حريمي").replace(/^قسم\s+/, ""), toRX(10.6), toRY(6.4));
      rctx.fillText((deps.boys?.title || "أولاد").replace(/^قسم\s+/, ""), toRX(-10.6), toRY(-6.6));
      rctx.fillText((deps.girls?.title || "بنات").replace(/^قسم\s+/, ""), toRX(10.6), toRY(-6.6));
      rctx.fillText((deps.kids?.title || "أطفال").replace(/^قسم\s+/, ""), toRX(-10.6), toRY(-19));
      rctx.fillText("البروفة", toRX(0), toRY(-23.2));

      // Player FOV Cone + Arrow (matches FPS camera yaw)
      const px = toRX(player.x);
      const py = toRY(player.z);
      rctx.save();
      rctx.translate(px, py);
      rctx.rotate(-player.yaw);
      rctx.fillStyle = "rgba(240, 208, 145, 0.25)";
      rctx.beginPath();
      rctx.moveTo(0, 0);
      rctx.lineTo(-10, -18);
      rctx.lineTo(10, -18);
      rctx.closePath();
      rctx.fill();
      rctx.fillStyle = "#4ade80";
      rctx.beginPath();
      rctx.moveTo(0, -6);
      rctx.lineTo(4.5, 4);
      rctx.lineTo(0, 2);
      rctx.lineTo(-4.5, 4);
      rctx.closePath();
      rctx.fill();
      rctx.restore();
    }

    function updateResize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function pickAtScreen(screenX, screenY) {
      const rect = canvas.getBoundingClientRect();
      let best = null;
      let bestDist = Infinity;
      interactables.forEach((it) => {
        const d3 = Math.hypot(it.x - player.x, it.z - player.z);
        if (d3 > 10.5) return;
        const proj = projectToScreen(lastVP, it.x, it.y, it.z, rect.width, rect.height);
        if (!proj) return;
        const boxW = Math.max(46, (it.w / Math.max(1.2, proj.depth)) * rect.height * 0.85);
        const boxH = Math.max(58, (it.h / Math.max(1.2, proj.depth)) * rect.height * 0.85);
        if (Math.abs(screenX - proj.x) < boxW * 0.55 && Math.abs(screenY - proj.y) < boxH * 0.55) {
          if (d3 < bestDist) {
            bestDist = d3;
            best = it;
          }
        }
      });
      return best;
    }

    function frame(now) {
      requestAnimationFrame(frame);
      if (!active) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      updateResize();

      // Auto-walk queue handling (clicking department buttons or mini-map)
      let moveF = 0, moveR = 0;
      if (autoQueue.length > 0) {
        const wp = autoQueue[0];
        const dx = wp.x - player.x;
        const dz = wp.z - player.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.65) {
          if (typeof wp.yaw === "number") player.yaw = wp.yaw;
          autoQueue.shift();
        } else {
          const desiredYaw = Math.atan2(-dx, -dz);
          let diff = desiredYaw - player.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          player.yaw += diff * Math.min(1, dt * 6);
          moveF = 1;
        }
      }

      // Keyboard movement (cancels auto-walk)
      const kf = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
      const kr = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
      if (kf || kr || Math.abs(joystick.y) > 0.1 || Math.abs(joystick.x) > 0.1) {
        autoQueue = [];
        moveF = kf - joystick.y;
        moveR = kr + joystick.x;
      }

      // Q/E optional turn with Q/R or keep E for interact
      if (keys.KeyQ) player.yaw += 1.9 * dt;

      const speed = keys.ShiftLeft || keys.ShiftRight ? 7.6 : 5.0;
      const fwdX = -Math.sin(player.yaw);
      const fwdZ = -Math.cos(player.yaw);
      const rightX = Math.cos(player.yaw);
      const rightZ = -Math.sin(player.yaw);

      const vx = (fwdX * moveF + rightX * moveR) * speed * dt;
      const vz = (fwdZ * moveF + rightZ * moveR) * speed * dt;

      if (Math.hypot(vx, vz) > 0.001) {
        const tryX = player.x + vx;
        const tryZ = player.z + vz;
        if (!collides(tryX, player.z)) player.x = tryX;
        if (!collides(player.x, tryZ)) player.z = tryZ;
        player.bob += dt * 11;
        player.stepTimer -= dt;
        if (player.stepTimer <= 0) {
          audio?.footstep?.();
          player.stepTimer = keys.ShiftLeft ? 0.34 : 0.46;
        }
      } else {
        player.bob *= 0.9;
      }

      // Front Glass Door Auto-Slide when player gets near!
      const nearDoor = Math.abs(player.x) < 4.5 && Math.abs(player.z - DOOR_Z) < 4.8;
      if (nearDoor && !doorSoundPlayed) {
        audio?.doorSlide?.();
        doorSoundPlayed = true;
      }
      if (!nearDoor && doorOffset < 0.05) doorSoundPlayed = false;
      const doorTarget = nearDoor ? 1 : 0;
      doorOffset += (doorTarget - doorOffset) * Math.min(1, dt * 4.5);

      // Dynamic zone change uses customizable department title
      const zn = detectZone(player.x, player.z);
      if (zn.id !== currentZoneId) {
        currentZoneId = zn.id;
        const depTitle = getStoreData().departments?.[zn.id]?.title;
        onZoneChange(depTitle ? Object.assign({}, zn, { label: depTitle }) : zn);
      }

      // Build VP matrix
      const aspect = canvas.width / Math.max(1, canvas.height);
      const proj = mat4Perspective((66 * Math.PI) / 180, aspect, 0.15, 70);
      const eyeY = player.y + Math.sin(player.bob) * 0.055;
      const view = mat4View(player.x, eyeY, player.z, player.yaw, player.pitch);
      lastVP = mat4Mul(proj, view);

      // Render WebGL Scene
      gl.clearColor(0.06, 0.07, 0.11, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform3f(uCamPos, player.x, eyeY, player.z);
      gl.uniform1f(uFogStart, 18);
      gl.uniform1f(uFogEnd, 46);
      gl.uniform1i(uTex, 0);

      gl.enableVertexAttribArray(locPos);
      gl.enableVertexAttribArray(locUv);

      meshes.forEach((m) => {
        let vp = lastVP;
        if (m.isDoor) {
          const shift = (m.isDoor === "left" ? -1 : 1) * doorOffset * 2.35;
          const trans = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, shift, 0, 0, 1]);
          vp = mat4Mul(lastVP, trans);
        }
        gl.uniformMatrix4fv(uVP, false, vp);
        gl.uniform3fv(uTint, m.tint);
        gl.uniform1f(uAlphaCutoff, m.alphaCutoff);
        gl.uniform1f(uHighlight, activeTarget && m.highlightId === activeTarget.id ? 1.0 : 0.0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, m.tex);
        gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
        gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, 20, 0);
        gl.vertexAttribPointer(locUv, 2, gl.FLOAT, false, 20, 12);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      });

      // Center crosshair target detection
      const rect = canvas.getBoundingClientRect();
      const target = pickAtScreen(rect.width / 2, rect.height / 2);
      if ((target?.id || null) !== (activeTarget?.id || null)) {
        activeTarget = target;
        onTargetChange(activeTarget);
      }

      drawRadar(rect.width, rect.height);
    }

    // Bind Input
    function bindControls() {
      window.addEventListener("keydown", (e) => {
        if (!active) return;
        if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
        keys[e.code] = true;
        if (e.code === "KeyE" && activeTarget) {
          if (activeTarget.type === "garment") onInteractGarment(activeTarget.product.id);
          else if (activeTarget.type === "fitting") onOpenFitting();
        }
      });
      window.addEventListener("keyup", (e) => {
        keys[e.code] = false;
      });

      canvas.addEventListener("pointerdown", (e) => {
        dragging = true;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        dragDistance = 0;
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        dragDistance += Math.hypot(dx, dy);
        player.yaw -= dx * 0.0046;
        player.pitch = Math.max(-0.48, Math.min(0.48, player.pitch - dy * 0.0036));
      });
      canvas.addEventListener("pointerup", (e) => {
        if (!dragging) return;
        dragging = false;
        canvas.releasePointerCapture(e.pointerId);
        // Click directly on a 3D garment or mirror!
        if (dragDistance < 7) {
          const rect = canvas.getBoundingClientRect();
          const hit = pickAtScreen(e.clientX - rect.left, e.clientY - rect.top);
          if (hit) {
            if (hit.type === "garment") onInteractGarment(hit.product.id);
            else if (hit.type === "fitting") onOpenFitting();
          }
        }
      });
    }

    buildWorld();
    bindControls();
    requestAnimationFrame(frame);

    return {
      supported: true,
      setActive(val) {
        active = Boolean(val);
      },
      walkToZone(zoneId) {
        const wps = WAYPOINTS[zoneId];
        if (!wps) return;
        // If player is still outside the door, walk straight through the open front door first
        const queue = [];
        if (player.z > DOOR_Z - 1 && zoneId !== "plaza") {
          queue.push({ x: 0, z: 12.2, yaw: 0 });
        }
        // Align out through current side hall's doorway center before entering main corridor
        if (Math.abs(player.x) > 3.2 && zoneId !== "plaza") {
          const exitZ = player.z > 0 ? 6 : player.z > -13 ? -7 : -19.5;
          queue.push({ x: player.x > 0 ? 5.2 : -5.2, z: exitZ });
          queue.push({ x: 0, z: exitZ });
        }
        wps.forEach((p) => queue.push({ x: p.x, z: p.z, yaw: p.yaw }));
        autoQueue = queue;
      },
      enterStoreNow() {
        player.x = 0;
        player.z = 19.5;
        player.yaw = 0;
        player.pitch = 0;
        autoQueue = [{ x: 0, z: 11.2, yaw: 0 }];
      },
      setJoystick(x, y) {
        joystick = { x, y };
      },
      rebuild() {
        buildWorld();
      },
      // Expose clean radar-click & turn helpers
      turnBy(deltaYaw) {
        autoQueue = [];
        player.yaw += deltaYaw;
      },
      getZones: () => ZONES
    };
  }

  return { createEngine, ZONES };
})();
