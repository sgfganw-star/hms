/* ==========================================================================
   Brova Virtual Store Tour — Single Unified Interactive 360° Mode
   - NO dual-mode toggle! Every 360° room opens DIRECTLY in live WebGL 360° sphere
   - Drag anywhere with mouse or finger to spin 360° immediately (zero buttons needed!)
   - Power-of-Two (2048x1024) canvas texture resampling prevents WebGL black screen
   - Calibrated product hotspots pinned to real racks + all 5 departments in corridor
   - Dedicated Approach Circle ("دايرة الاقتراب"): UP = zoom straight closer to clothes
   - Gentle brightness boost when zoomed closely into garments
   ========================================================================== */
window.BrovaRealTour = (function () {
  const ROOMS = {
    entrance: {
      id: "entrance",
      title: "باب المحل الرئيسي",
      subtitle: "اسحب للدوران أو اضغط على السهم للأمام لفتح الباب والدخول",
      image: "assets/rooms/entrance.jpg",
      fallbackImage: "assets/rooms/entrance.jpg",
      is360: true,
      startYaw: 0,
      startFov: 88,
      navArrows360: [{ to: "corridor", label: "ادخل المحل", dir: "up", yaw: 0, pitch: -10 }],
      navArrows: [{ to: "corridor", label: "ادخل المحل", dir: "up", x: 50, y: 74 }],
      productSlots: []
    },
    corridor: {
      id: "corridor",
      title: "الممر الرئيسي — اسحب بإيدك أو بالماوس 360°",
      subtitle: "لف يمين وشمال بصباعك أو الماوس، وادخل أي قسم من الأقسام الـ 5",
      image: "assets/rooms/corridor_360.jpg",
      fallbackImage: "assets/rooms/corridor.jpg",
      is360: true,
      startYaw: 0,
      startFov: 88,
      navArrows360: [
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", yaw: 0, pitch: -2 },
        { to: "boys", label: "قسم الأولاد", dir: "left", yaw: -18, pitch: 2, deptKey: "boys" },
        { to: "girls", label: "قسم البنات", dir: "right", yaw: 18, pitch: 2, deptKey: "girls" },
        { to: "men", label: "قسم الرجالي", dir: "left", yaw: -33, pitch: -7, deptKey: "men" },
        { to: "women", label: "قسم الحريمي", dir: "right", yaw: 33, pitch: -7, deptKey: "women" },
        { to: "kids", label: "قسم الأطفال", dir: "left", yaw: -13, pitch: -16, deptKey: "kids" },
        { to: "entrance", label: "ارجع لباب المحل", dir: "down", yaw: 180, pitch: -10 }
      ],
      navArrows: [
        { to: "men", label: "قسم الرجالي", dir: "left", x: 18, y: 58, deptKey: "men" },
        { to: "women", label: "قسم الحريمي", dir: "right", x: 82, y: 58, deptKey: "women" },
        { to: "boys", label: "قسم الأولاد", dir: "left", x: 32, y: 49, deptKey: "boys" },
        { to: "girls", label: "قسم البنات", dir: "right", x: 68, y: 49, deptKey: "girls" },
        { to: "kids", label: "قسم الأطفال", dir: "left", x: 38, y: 61, deptKey: "kids" },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", x: 50, y: 45 },
        { to: "entrance", label: "ارجع لباب المحل", dir: "down", x: 50, y: 71 }
      ],
      productSlots: []
    },
    men: {
      id: "men",
      title: "قسم الرجالي — لف بصباعك 360°",
      subtitle: "اسحب يمين وشمال للدوران، واضغط (+) فوق الملابس، أو ادفع الدايرة لفوق للتقريب",
      image: "assets/rooms/hall_men_360.jpg",
      fallbackImage: "assets/rooms/hall_men.jpg",
      is360: true,
      startYaw: 180, // Opens directly facing the jackets, blazers, shirts & leather bench!
      startFov: 88,
      deptKey: "men",
      navArrows360: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", yaw: 0, pitch: -10 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", yaw: 145, pitch: -10 }
      ],
      productSlots360: [
        { yaw: 152, pitch: -2 },
        { yaw: 168, pitch: -1 },
        { yaw: 192, pitch: -1 },
        { yaw: 208, pitch: -2 },
        { yaw: 132, pitch: -2 },
        { yaw: 228, pitch: -2 }
      ],
      navArrows: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", x: 50, y: 71 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", x: 74, y: 70 }
      ],
      productSlots: [
        { x: 12, y: 54 }, { x: 19, y: 50 }, { x: 87, y: 52 },
        { x: 28, y: 48 }, { x: 79, y: 48 }, { x: 36, y: 51 }
      ]
    },
    women: {
      id: "women",
      title: "قسم الحريمي — لف بصباعك 360°",
      subtitle: "اسحب يمين وشمال للدوران، واضغط (+) فوق الفساتين والملابس، أو ادفع الدايرة للتقريب",
      image: "assets/rooms/hall_women_360.jpg",
      fallbackImage: "assets/rooms/hall_women.jpg",
      is360: true,
      startYaw: 0,
      startFov: 88,
      deptKey: "women",
      navArrows360: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", yaw: 180, pitch: -10 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", yaw: 42, pitch: -10 }
      ],
      productSlots360: [
        { yaw: -36, pitch: -2 },
        { yaw: -16, pitch: -1 },
        { yaw: 12, pitch: -1 },
        { yaw: 34, pitch: -2 },
        { yaw: -58, pitch: -2 },
        { yaw: 62, pitch: -2 }
      ],
      navArrows: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", x: 50, y: 71 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", x: 74, y: 70 }
      ],
      productSlots: [
        { x: 11, y: 53 }, { x: 20, y: 50 }, { x: 55, y: 49 },
        { x: 16, y: 54 }, { x: 36, y: 48 }, { x: 86, y: 50 }
      ]
    },
    boys: {
      id: "boys",
      title: "قسم الأولاد — لف بصباعك 360°",
      subtitle: "اسحب يمين وشمال للدوران، ادفع الدايرة لفوق للتقريب، واضغط (+) للمعاينة",
      image: "assets/rooms/hall_boys.jpg",
      fallbackImage: "assets/rooms/hall_boys.jpg",
      is360: true,
      startYaw: 0,
      startFov: 88,
      deptKey: "boys",
      navArrows360: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", yaw: 180, pitch: -10 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", yaw: 34, pitch: -10 }
      ],
      productSlots360: [
        { yaw: -30, pitch: -2 }, { yaw: -10, pitch: -4 },
        { yaw: 12, pitch: -4 }, { yaw: 28, pitch: -3 }
      ],
      navArrows: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", x: 50, y: 71 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", x: 75, y: 70 }
      ],
      productSlots: [
        { x: 12, y: 52 }, { x: 31, y: 60 }, { x: 67, y: 61 }, { x: 74, y: 58 }
      ]
    },
    girls: {
      id: "girls",
      title: "قسم البنات — لف بصباعك 360°",
      subtitle: "اسحب يمين وشمال للدوران، واضغط (+) فوق الفساتين، أو ادفع الدايرة للتقريب",
      image: "assets/rooms/hall_girls_360.jpg",
      fallbackImage: "assets/rooms/hall_girls.jpg",
      is360: true,
      startYaw: 0,
      startFov: 88,
      deptKey: "girls",
      navArrows360: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", yaw: 180, pitch: -10 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", yaw: 38, pitch: -10 }
      ],
      productSlots360: [
        { yaw: -28, pitch: -2 },
        { yaw: -6, pitch: -1 },
        { yaw: 18, pitch: -1 },
        { yaw: 44, pitch: -2 }
      ],
      navArrows: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", x: 50, y: 71 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", x: 75, y: 70 }
      ],
      productSlots: [
        { x: 12, y: 55 }, { x: 20, y: 50 }, { x: 26, y: 54 }, { x: 63, y: 50 }
      ]
    },
    kids: {
      id: "kids",
      title: "قسم الأطفال — لف بصباعك 360°",
      subtitle: "اسحب يمين وشمال للدوران، ادفع الدايرة لفوق للتقريب، واضغط (+) للمعاينة",
      image: "assets/rooms/hall_kids.jpg",
      fallbackImage: "assets/rooms/hall_kids.jpg",
      is360: true,
      startYaw: 0,
      startFov: 88,
      deptKey: "kids",
      navArrows360: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", yaw: 180, pitch: -10 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", yaw: 36, pitch: -10 }
      ],
      productSlots360: [
        { yaw: -22, pitch: -2 }, { yaw: -38, pitch: -2 },
        { yaw: -4, pitch: -2 }, { yaw: 28, pitch: -2 }
      ],
      navArrows: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", x: 50, y: 71 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", x: 75, y: 70 }
      ],
      productSlots: [
        { x: 27, y: 50 }, { x: 12, y: 52 }, { x: 42, y: 50 }, { x: 85, y: 50 }
      ]
    }
  };

  const DIR_GLYPH = { up: "↑", down: "↓", left: "←", right: "→", mirror: "🪞" };
  const DEG = Math.PI / 180;

  // Lightweight Zero-Dependency WebGL 360° Sphere Renderer
  function createSphereRenderer(parentEl) {
    const canvas = document.createElement("canvas");
    canvas.className = "tour-pano-canvas hidden";
    parentEl.insertBefore(canvas, parentEl.firstChild);

    const gl = canvas.getContext("webgl", { antialias: true });
    if (!gl) return null;

    const vs = `
      attribute vec3 aPos;
      attribute vec2 aUv;
      uniform mat4 uMVP;
      varying vec2 vUv;
      void main() {
        vUv = aUv;
        gl_Position = uMVP * vec4(aPos, 1.0);
      }
    `;
    const fs = `
      precision mediump float;
      varying vec2 vUv;
      uniform sampler2D uTex;
      uniform float uBright;
      void main() {
        vec4 c = texture2D(uTex, vUv);
        gl_FragColor = vec4(c.rgb * uBright, 1.0);
      }
    `;
    function sh(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const latB = 36, lonB = 64;
    const verts = [], idx = [];
    for (let la = 0; la <= latB; la++) {
      const v = la / latB;
      const phi = v * Math.PI;
      for (let lo = 0; lo <= lonB; lo++) {
        const u = lo / lonB;
        const theta = u * Math.PI * 2;
        verts.push(
          Math.sin(phi) * Math.sin(theta),
          Math.cos(phi),
          -Math.sin(phi) * Math.cos(theta),
          u, v
        );
      }
    }
    for (let la = 0; la < latB; la++) {
      for (let lo = 0; lo < lonB; lo++) {
        const a = la * (lonB + 1) + lo;
        const b = a + lonB + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);

    const locPos = gl.getAttribLocation(prog, "aPos");
    const locUv = gl.getAttribLocation(prog, "aUv");
    const uMVP = gl.getUniformLocation(prog, "uMVP");
    const uTex = gl.getUniformLocation(prog, "uTex");
    const uBright = gl.getUniformLocation(prog, "uBright");

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

    // Cache uploaded WebGL textures per image src so switching rooms & 1 -> 2 -> 1 is INSTANT with ZERO flash!
    const texCache = new Map();
    const pendingLoads = new Map();
    let activeTex = null;
    let ready = false;
    let loadSeq = 0;

    function loadTexture(src) {
      const cached = texCache.get(src);
      if (cached && cached.ready) return Promise.resolve(cached.tex);
      if (pendingLoads.has(src)) return pendingLoads.get(src);

      const promise = new Promise((resolve, reject) => {
        const img = new Image();
        if (/^https?:\/\//i.test(src) && !src.startsWith(location.origin)) {
          img.crossOrigin = "anonymous";
        }
        img.onload = () => {
          try {
            const maxTex = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048, 2048);
            const potW = maxTex >= 2048 ? 2048 : 1024;
            const potH = potW / 2;
            const off = document.createElement("canvas");
            off.width = potW;
            off.height = potH;
            off.getContext("2d").drawImage(img, 0, 0, potW, potH);

            const newTex = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, newTex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            texCache.set(src, { tex: newTex, ready: true });
            pendingLoads.delete(src);
            resolve(newTex);
          } catch (err) {
            pendingLoads.delete(src);
            reject(err);
          }
        };
        img.onerror = (err) => {
          pendingLoads.delete(src);
          reject(err);
        };
        img.src = src;
      });
      pendingLoads.set(src, promise);
      return promise;
    }

    function setImage(src, onReady, onFallback) {
      const seq = ++loadSeq;
      const cached = texCache.get(src);
      if (cached && cached.ready) {
        activeTex = cached.tex;
        ready = true;
        if (onReady) onReady(true);
        return;
      }
      // Keep previous frame intact behind the dark curtain until new texture is ready (zero flash!)
      loadTexture(src)
        .then((newTex) => {
          if (seq !== loadSeq) return;
          activeTex = newTex;
          ready = true;
          if (onReady) onReady(false);
        })
        .catch(() => {
          if (seq !== loadSeq) return;
          if (onFallback) onFallback();
        });
    }

    function preload(src) {
      if (!src || texCache.has(src) || pendingLoads.has(src)) return Promise.resolve();
      return loadTexture(src).catch(() => {});
    }

    function mvpMatrix(yawRad, pitchRad, fovRad, aspect) {
      const f = 1 / Math.tan(fovRad / 2);
      const near = 0.05, far = 20, nf = 1 / (near - far);
      const proj = [
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0
      ];
      const cy = Math.cos(yawRad), sy = Math.sin(yawRad);
      const cp = Math.cos(pitchRad), sp = Math.sin(pitchRad);
      const fx = sy * cp, fy = sp, fz = -cy * cp;
      const rx = cy, ry = 0, rz = sy;
      const ux = -sy * sp, uy = cp, uz = cy * sp;
      const view = [
        rx, ux, -fx, 0,
        ry, uy, -fy, 0,
        rz, uz, -fz, 0,
        0, 0, 0, 1
      ];
      const out = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          out[c * 4 + r] =
            proj[0 * 4 + r] * view[c * 4 + 0] +
            proj[1 * 4 + r] * view[c * 4 + 1] +
            proj[2 * 4 + r] * view[c * 4 + 2] +
            proj[3 * 4 + r] * view[c * 4 + 3];
        }
      }
      return out;
    }

    function projectYawPitch(pinYawDeg, pinPitchDeg, camYawDeg, camPitchDeg, fovDeg, w, h) {
      const py = pinYawDeg * DEG, pp = pinPitchDeg * DEG;
      const wx = Math.sin(py) * Math.cos(pp);
      const wy = Math.sin(pp);
      const wz = -Math.cos(py) * Math.cos(pp);

      const cy = camYawDeg * DEG, cp = camPitchDeg * DEG;
      const fx = Math.sin(cy) * Math.cos(cp), fy = Math.sin(cp), fz = -Math.cos(cy) * Math.cos(cp);
      const rx = Math.cos(cy), ry = 0, rz = Math.sin(cy);
      const ux = -Math.sin(cy) * Math.sin(cp), uy = Math.cos(cp), uz = Math.cos(cy) * Math.sin(cp);

      const vz = wx * fx + wy * fy + wz * fz;
      if (vz <= 0.22) return null;
      const vx = wx * rx + wy * ry + wz * rz;
      const vy = wx * ux + wy * uy + wz * uz;
      const t = Math.tan((fovDeg * DEG) / 2);
      const aspect = w / Math.max(1, h);
      return {
        x: ((vx / (vz * t * aspect)) * 0.5 + 0.5) * w,
        y: (-(vy / (vz * t)) * 0.5 + 0.5) * h
      };
    }

    function render(camYawDeg, camPitchDeg, fovDeg) {
      if (!ready || !activeTex) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.clearColor(0.05, 0.06, 0.08, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      const bright = fovDeg < 60 ? Math.min(1.16, 1 + (60 - fovDeg) * 0.0045) : 1.0;
      gl.uniformMatrix4fv(uMVP, false, mvpMatrix(camYawDeg * DEG, camPitchDeg * DEG, fovDeg * DEG, w / Math.max(1, h)));
      gl.uniform1f(uBright, bright);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, activeTex);
      gl.uniform1i(uTex, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locUv, 2, gl.FLOAT, false, 20, 12);
      gl.enableVertexAttribArray(locUv);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    }

    return { canvas, setImage, preload, hasCache: (src) => Boolean(texCache.get(src)?.ready), render, projectYawPitch };
  }

  function createController(opts) {
    const stageEl = opts.stageEl;
    const imgEl = opts.imgEl;
    const overlayEl = opts.overlayEl;
    const titleEl = opts.titleEl;
    const subEl = opts.subEl;
    const viewsBarEl = opts.viewsBarEl;
    const transitionEl = opts.transitionEl;
    const getStoreData = opts.getStoreData;
    const audio = opts.audio;
    const onOpenProduct = opts.onOpenProduct || (() => {});
    const onOpenFitting = opts.onOpenFitting || (() => {});
    const onRoomChange = opts.onRoomChange || (() => {});

    const sphere = createSphereRenderer(stageEl);
    let currentRoomId = "entrance";
    let currentViewIdx = 0;
    let mode360 = false;

    // Smooth camera state (both 360° sphere AND flat zoom/pan)
    let yaw = 0, targetYaw = 0, pitch = 0, targetPitch = 0, fov = 88, targetFov = 88;
    let panX = 0, panY = 0, zoom = 1.0, targetZoom = 1.0;
    let joy = { x: 0, y: 0 };
    let pinNodes = [];

    let dragging = false;
    let sx = 0, sy = 0, syaw = 0, spitch = 0, spx = 0, spy = 0;
    let transitionTimer = null;
    let navSeq = 0;

    function getRoomViews(roomId) {
      const data = getStoreData();
      const base = ROOMS[roomId] || ROOMS.entrance;
      const extra = (data.roomViews && Array.isArray(data.roomViews[roomId]) ? data.roomViews[roomId] : [])
        .filter((v) => v && v.image);
      const customPrimary = data.roomPhotos && data.roomPhotos[roomId];
      const primaryIs360 = Boolean(customPrimary ? data.roomPhotos360?.[roomId] : base.is360);

      const views = [
        {
          label: primaryIs360 ? "المكان 1 (360°)" : "المكان 1",
          image: customPrimary || base.image,
          fallbackImage: base.fallbackImage || base.image,
          is360: primaryIs360
        }
      ];

      // Built-in second spot ALSO runs in 360° sphere mode so rotation NEVER stops when switching 1 -> 2!
      if (!customPrimary && base.is360 && base.fallbackImage && base.fallbackImage !== base.image) {
        views.push({
          label: "المكان 2 (360°)",
          image: base.fallbackImage,
          fallbackImage: base.fallbackImage,
          is360: true
        });
      }

      // Append any extra photos/spots uploaded by owner in admin.html (360° enabled unless turned off!)
      extra.forEach((v) => {
        views.push({
          label: v.label || `صورة ${views.length + 1}`,
          image: v.image,
          fallbackImage: v.image,
          is360: v.is360 !== false
        });
      });

      return views;
    }

    function resolveRoomInfo(roomId, viewIdx = 0) {
      const data = getStoreData();
      const base = ROOMS[roomId] || ROOMS.entrance;
      const views = getRoomViews(roomId);
      const safeIdx = Math.max(0, Math.min(views.length - 1, viewIdx));
      const activeView = views[safeIdx];
      return {
        image: activeView.image,
        fallbackImage: activeView.fallbackImage || activeView.image,
        is360: Boolean(activeView.is360 && sphere),
        views,
        viewIdx: safeIdx,
        title: data.departments?.[roomId]?.title || base.title,
        subtitle: base.subtitle,
        base
      };
    }

    function renderViewsBar(roomId, info) {
      if (!viewsBarEl) return;
      if (!info.views || info.views.length <= 1) {
        viewsBarEl.classList.add("hidden");
        viewsBarEl.innerHTML = "";
        return;
      }
      viewsBarEl.classList.remove("hidden");
      viewsBarEl.innerHTML = info.views
        .map(
          (v, i) => `
            <button type="button" class="view-spot-btn ${i === info.viewIdx ? "active" : ""}" data-view-idx="${i}">
              <span class="spot-num">${i + 1}</span>
              <span class="spot-lbl">${v.label}</span>
            </button>`
        )
        .join("");
      viewsBarEl.querySelectorAll("[data-view-idx]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const idx = Number(btn.dataset.viewIdx);
          if (idx !== currentViewIdx) {
            goToRoom(roomId, false, idx);
          }
        });
      });
    }

    function applyFlatTransform() {
      const maxX = Math.max(0, (zoom - 1) * 46);
      const maxY = Math.max(0, (zoom - 1) * 32);
      panX = Math.max(-maxX, Math.min(maxX, panX));
      panY = Math.max(-maxY, Math.min(maxY, panY));
      const bright = zoom > 1.18 ? Math.min(1.16, 1 + (zoom - 1.18) * 0.14) : 1.0;
      const t = `translate3d(${panX.toFixed(2)}%, ${panY.toFixed(2)}%, 0) scale(${zoom.toFixed(3)})`;
      imgEl.style.transform = t;
      overlayEl.style.transform = t;
      imgEl.style.filter = bright > 1 ? `brightness(${bright.toFixed(2)}) contrast(1.04)` : "none";
    }

    function buildPins(roomInfo) {
      const room = roomInfo.base;
      const data = getStoreData();
      const currency = data.settings?.currency || "ج.م";
      pinNodes = [];
      let html = "";

      if (roomInfo.is360) {
        const navs = room.navArrows360 || [];
        navs.forEach((nav, i) => {
          const label = nav.deptKey ? (data.departments?.[nav.deptKey]?.title || nav.label) : nav.label;
          const accent = nav.deptKey ? (data.departments?.[nav.deptKey]?.accent || "#dab36c") : "#f4d799";
          html += `<button class="tour-nav-pin tour-dir-${nav.dir}" data-pin-idx="n${i}" style="--pin-accent:${accent};" data-tour-to="${nav.to}" type="button">
            <span class="pin-circle">${DIR_GLYPH[nav.dir] || "↑"}</span>
            <span class="pin-label">${label}</span>
          </button>`;
        });

        const slots = room.productSlots360 || [];
        if (room.deptKey && slots.length) {
          const items = (data.products || []).filter((p) => p.dept === room.deptKey);
          items.slice(0, slots.length).forEach((p, i) => {
            html += `<button class="tour-product-pin" data-pin-idx="p${i}" data-tour-product="${p.id}" type="button" title="${p.name}">
              <span class="hotspot-ring"></span><span class="hotspot-dot">+</span>
              <span class="hotspot-card"><strong>${p.name}</strong><small>${Number(p.price).toLocaleString("en-US")} ${currency} • اضغط للمعاينة</small></span>
            </button>`;
          });
        }
        overlayEl.style.transform = "none";
        overlayEl.innerHTML = html;
        navs.forEach((nav, i) => pinNodes.push({ el: overlayEl.querySelector(`[data-pin-idx="n${i}"]`), yaw: nav.yaw, pitch: nav.pitch }));
        if (room.deptKey && slots.length) {
          const items = (data.products || []).filter((p) => p.dept === room.deptKey);
          items.slice(0, slots.length).forEach((p, i) => {
            pinNodes.push({ el: overlayEl.querySelector(`[data-pin-idx="p${i}"]`), yaw: slots[i].yaw, pitch: slots[i].pitch });
          });
        }
      } else {
        room.navArrows.forEach((nav) => {
          const label = nav.deptKey ? (data.departments?.[nav.deptKey]?.title || nav.label) : nav.label;
          const accent = nav.deptKey ? (data.departments?.[nav.deptKey]?.accent || "#dab36c") : "#f4d799";
          html += `<button class="tour-nav-pin tour-dir-${nav.dir}" style="left:${nav.x}%; top:${nav.y}%; --pin-accent:${accent};" data-tour-to="${nav.to}" type="button">
            <span class="pin-circle">${DIR_GLYPH[nav.dir] || "↑"}</span>
            <span class="pin-label">${label}</span>
          </button>`;
        });
        if (room.deptKey && room.productSlots.length) {
          const items = (data.products || []).filter((p) => p.dept === room.deptKey);
          items.slice(0, room.productSlots.length).forEach((p, idx) => {
            const slot = room.productSlots[idx];
            const px = typeof p.hotspotX === "number" ? p.hotspotX : slot.x;
            const py = typeof p.hotspotY === "number" ? p.hotspotY : slot.y;
            html += `<button class="tour-product-pin" style="left:${px}%; top:${py}%;" data-tour-product="${p.id}" type="button" title="${p.name}">
              <span class="hotspot-ring"></span><span class="hotspot-dot">+</span>
              <span class="hotspot-card"><strong>${p.name}</strong><small>${Number(p.price).toLocaleString("en-US")} ${currency} • اضغط للمعاينة</small></span>
            </button>`;
          });
        }
        overlayEl.innerHTML = html;
      }

      overlayEl.querySelectorAll("[data-tour-to]").forEach((btn) =>
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const to = btn.dataset.tourTo;
          if (to === "fitting_mode") { audio?.roomEnter?.(); onOpenFitting(); }
          else goToRoom(to);
        })
      );
      overlayEl.querySelectorAll("[data-tour-product]").forEach((btn) =>
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          audio?.hangerPick?.();
          onOpenProduct(btn.dataset.tourProduct);
        })
      );
    }

    function update360Pins() {
      const rect = stageEl.getBoundingClientRect();
      pinNodes.forEach((node) => {
        if (!node.el) return;
        const p = sphere.projectYawPitch(node.yaw, node.pitch, yaw, pitch, fov, rect.width, rect.height);
        if (!p || p.x < -70 || p.x > rect.width + 70 || p.y < -70 || p.y > rect.height + 70) {
          node.el.style.opacity = "0";
          node.el.style.pointerEvents = "none";
        } else {
          node.el.style.left = `${p.x}px`;
          node.el.style.top = `${p.y}px`;
          node.el.style.opacity = "1";
          node.el.style.pointerEvents = "auto";
        }
      });
    }

    function rafLoop() {
      if (mode360 && sphere) {
        if (Math.abs(joy.y) > 0.08) {
          targetFov = Math.max(26, Math.min(96, targetFov + joy.y * 1.45));
        }
        if (Math.abs(joy.x) > 0.08) {
          targetYaw += joy.x * 1.6;
        }
        yaw += (targetYaw - yaw) * 0.2;
        pitch += (targetPitch - pitch) * 0.2;
        fov += (targetFov - fov) * 0.16;
        sphere.render(yaw, pitch, fov);
        update360Pins();
      } else {
        let dirty = false;
        if (Math.abs(joy.y) > 0.08) {
          targetZoom = Math.max(1.0, Math.min(2.8, targetZoom - joy.y * 0.045));
        }
        if (Math.abs(joy.x) > 0.08 && zoom > 1.02) {
          panX -= joy.x * 1.1;
          dirty = true;
        }
        if (Math.abs(targetZoom - zoom) > 0.002) {
          zoom += (targetZoom - zoom) * 0.16;
          if (zoom <= 1.01 && targetZoom <= 1.01) { zoom = 1.0; panX = 0; panY = 0; }
          dirty = true;
        }
        if (dirty) applyFlatTransform();
      }
      requestAnimationFrame(rafLoop);
    }
    requestAnimationFrame(rafLoop);

    let preloadedOnce = false;
    function preloadAllRooms() {
      if (preloadedOnce || !sphere) return;
      preloadedOnce = true;
      const srcs = [];
      Object.keys(ROOMS).forEach((rid) => {
        getRoomViews(rid).forEach((v) => {
          if (v.is360 && v.image && !srcs.includes(v.image)) srcs.push(v.image);
        });
      });
      let i = 0;
      function next() {
        if (i >= srcs.length) return;
        const src = srcs[i++];
        sphere.preload(src).then(() => setTimeout(next, 120));
      }
      setTimeout(next, 250);
    }

    function liftCurtainAfterPaint(mySeq) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (mySeq !== navSeq) return;
          transitionEl.classList.remove("stepping");
        });
      });
    }

    function goToRoom(roomId, instant = false, viewIdx = 0) {
      if (!ROOMS[roomId]) return;
      // Cancel any in-flight transition timer so rapid clicking 1 -> 2 -> 1 NEVER freezes!
      if (transitionTimer) {
        clearTimeout(transitionTimer);
        transitionTimer = null;
      }
      dragging = false;
      stageEl.classList.remove("is-dragging");
      joy = { x: 0, y: 0 };
      const mySeq = ++navSeq;
      const info = resolveRoomInfo(roomId, viewIdx);

      const commitHeaderAndPins = (actualInfo) => {
        if (titleEl) titleEl.textContent = actualInfo.title;
        if (subEl) subEl.textContent = actualInfo.subtitle;
        renderViewsBar(roomId, actualInfo);
        buildPins(actualInfo);
        onRoomChange(roomId, actualInfo);
      };

      const run = () => {
        if (mySeq !== navSeq) return;
        currentRoomId = roomId;
        currentViewIdx = info.viewIdx;
        mode360 = info.is360;
        const initYaw = info.base.startYaw || 0;
        const initFov = info.base.startFov || 88;
        yaw = targetYaw = initYaw;
        pitch = targetPitch = 0;
        fov = targetFov = initFov;
        panX = 0; panY = 0; zoom = 1.0; targetZoom = 1.0;
        imgEl.style.transform = "none";
        imgEl.style.filter = "none";
        overlayEl.style.transform = "none";

        if (info.is360 && sphere) {
          // NEVER flash fallback/flat imgEl before the 360° sphere texture is ready!
          // Keep the dark curtain down until the actual 360° frame has rendered cleanly.
          sphere.setImage(
            info.image,
            () => {
              if (mySeq !== navSeq || !mode360) return;
              imgEl.classList.add("hidden");
              sphere.canvas.classList.remove("hidden");
              sphere.render(yaw, pitch, fov);
              commitHeaderAndPins(info);
              update360Pins();
              liftCurtainAfterPaint(mySeq);
              preloadAllRooms();
            },
            () => {
              if (mySeq !== navSeq) return;
              mode360 = false;
              sphere.canvas.classList.add("hidden");
              const flatInfo = Object.assign({}, info, { is360: false });
              const showFlat = () => {
                if (mySeq !== navSeq) return;
                imgEl.classList.remove("hidden");
                applyFlatTransform();
                commitHeaderAndPins(flatInfo);
                liftCurtainAfterPaint(mySeq);
              };
              if (imgEl.getAttribute("src") === info.fallbackImage && imgEl.complete) {
                showFlat();
              } else {
                imgEl.onload = () => { imgEl.onload = null; showFlat(); };
                imgEl.onerror = () => { imgEl.onerror = null; showFlat(); };
                imgEl.src = info.fallbackImage;
              }
            }
          );
        } else {
          if (sphere) sphere.canvas.classList.add("hidden");
          const showFlat = () => {
            if (mySeq !== navSeq) return;
            imgEl.classList.remove("hidden");
            applyFlatTransform();
            commitHeaderAndPins(info);
            liftCurtainAfterPaint(mySeq);
          };
          if (imgEl.getAttribute("src") === info.image && imgEl.complete) {
            showFlat();
          } else {
            imgEl.onload = () => { imgEl.onload = null; showFlat(); };
            imgEl.onerror = () => { imgEl.onerror = null; showFlat(); };
            imgEl.src = info.image;
          }
        }
      };

      const isAlreadyCached = Boolean(info.is360 && sphere && sphere.hasCache(info.image));
      if (instant) {
        transitionEl.classList.add("stepping");
        run();
        return;
      }
      if (roomId === "corridor" && currentRoomId === "entrance") audio?.doorSlide?.();
      else audio?.footstep?.();

      transitionEl.classList.add("stepping");
      // If cached in GPU memory, wait just long enough for curtain opacity to cover swap (no stale flash!)
      transitionTimer = setTimeout(() => {
        transitionTimer = null;
        run();
      }, isAlreadyCached ? 90 : 120);
    }

    // DIRECT drag with finger or mouse ALWAYS spins/moves immediately!
    stageEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a")) return;
      dragging = true;
      sx = e.clientX;
      sy = e.clientY;
      syaw = targetYaw;
      spitch = targetPitch;
      spx = panX;
      spy = panY;
      stageEl.classList.add("is-dragging");
      try { stageEl.setPointerCapture(e.pointerId); } catch (_) {}
    });
    stageEl.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (mode360) {
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        targetYaw = syaw - dx * 0.28;
        targetPitch = Math.max(-44, Math.min(44, spitch + dy * 0.18));
      } else {
        if (targetZoom < 1.25) targetZoom = 1.38;
        const dx = ((e.clientX - sx) / window.innerWidth) * 100;
        const dy = ((e.clientY - sy) / window.innerHeight) * 100;
        panX = spx + dx * 0.72;
        panY = spy + dy * 0.65;
        applyFlatTransform();
      }
    });
    function stopDrag(e) {
      dragging = false;
      stageEl.classList.remove("is-dragging");
      if (e && typeof e.pointerId === "number") {
        try { stageEl.releasePointerCapture(e.pointerId); } catch (_) {}
      }
    }
    stageEl.addEventListener("pointerup", stopDrag);
    stageEl.addEventListener("pointercancel", stopDrag);
    window.addEventListener("pointerup", stopDrag);

    // Mouse-wheel zoom toward clothes
    stageEl.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (mode360) {
          targetFov = Math.max(26, Math.min(96, targetFov + (e.deltaY > 0 ? 5 : -5)));
        } else {
          targetZoom = Math.max(1.0, Math.min(2.8, targetZoom + (e.deltaY < 0 ? 0.22 : -0.22)));
        }
      },
      { passive: false }
    );

    function panStep(dx) {
      if (mode360) {
        targetYaw += dx < 0 ? 32 : -32;
      } else {
        if (targetZoom < 1.25) targetZoom = 1.45;
        panX += dx * 2.5;
        applyFlatTransform();
      }
    }

    function zoomStep(dz) {
      if (mode360) {
        targetFov = Math.max(26, Math.min(96, targetFov + (dz > 0 ? -12 : 12)));
      } else {
        targetZoom = Math.max(1.0, Math.min(2.8, targetZoom + dz * 2.8));
      }
    }

    function setJoystick(jx, jy) {
      joy = { x: jx, y: jy };
    }

    goToRoom("entrance", true);

    return {
      goToRoom,
      panStep,
      zoomStep,
      setJoystick,
      refresh() { goToRoom(currentRoomId, true, currentViewIdx); },
      goToView(idx) { goToRoom(currentRoomId, false, idx); },
      getCurrentRoom: () => currentRoomId,
      ROOMS
    };
  }

  return { createController, ROOMS };
})();
