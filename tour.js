/* ==========================================================================
   Brova Hybrid Real-Photo & True 360° Sphere Virtual Tour Engine
   - Supports TRUE 360° equirectangular panoramas via zero-dependency WebGL sphere
   - Spin 360° left/right/behind/up/down with real spherical-pinned hotspots!
   - Gracefully supports standard flat 16:9 photos too (owner uploads in admin.html)
   - Easy on-screen arrow buttons, mouse drag, touch swipe, and wheel zoom
   ========================================================================== */
window.BrovaRealTour = (function () {
  const ROOMS = {
    entrance: {
      id: "entrance",
      title: "باب المحل الرئيسي",
      subtitle: "اضغط على السهم للأمام لفتح الباب الزجاجي والدخول",
      image: "assets/rooms/entrance.jpg",
      is360: false,
      navArrows: [
        { to: "corridor", label: "ادخل المحل", dir: "up", x: 50, y: 74 }
      ],
      productSlots: []
    },
    corridor: {
      id: "corridor",
      title: "الممر الرئيسي — عرض 360°",
      subtitle: "اسحب يمين أو شمال أو استخدم الأسهم عشان تلف 360° وتشوف كل الممرات",
      image: "assets/rooms/corridor_360.jpg",
      is360: true,
      // Spherical yaw (deg, 0 = front, +90 = right, -90 = left, 180 = behind), pitch (deg)
      navArrows360: [
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", yaw: 0, pitch: -4 },
        { to: "men", label: "قسم الرجالي", dir: "left", yaw: -72, pitch: -8, deptKey: "men" },
        { to: "women", label: "قسم الحريمي", dir: "right", yaw: 72, pitch: -8, deptKey: "women" },
        { to: "boys", label: "قسم الأولاد", dir: "left", yaw: -36, pitch: -6, deptKey: "boys" },
        { to: "girls", label: "قسم البنات", dir: "right", yaw: 36, pitch: -6, deptKey: "girls" },
        { to: "kids", label: "قسم الأطفال", dir: "left", yaw: -115, pitch: -6, deptKey: "kids" },
        { to: "entrance", label: "باب المحل (خلفك)", dir: "down", yaw: 180, pitch: -10 }
      ],
      navArrows: [
        { to: "men", label: "قسم الرجالي", dir: "left", x: 24, y: 58, deptKey: "men" },
        { to: "women", label: "قسم الحريمي", dir: "right", x: 76, y: 58, deptKey: "women" },
        { to: "boys", label: "قسم الأولاد", dir: "left", x: 35, y: 52, deptKey: "boys" },
        { to: "girls", label: "قسم البنات", dir: "right", x: 65, y: 52, deptKey: "girls" },
        { to: "kids", label: "قسم الأطفال", dir: "left", x: 42, y: 47, deptKey: "kids" },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", x: 50, y: 44 },
        { to: "entrance", label: "ارجع لباب المحل", dir: "down", x: 50, y: 84 }
      ],
      productSlots: []
    },
    men: {
      id: "men",
      title: "قسم الرجالي — رؤية حية 360°",
      subtitle: "لف 360° حواليك: الرفوف قدّامك، المرايا والكنبة على الجنب، وباب الممر وراك",
      image: "assets/rooms/hall_men_360.jpg",
      is360: true,
      deptKey: "men",
      navArrows360: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", yaw: 180, pitch: -8 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", yaw: 92, pitch: -4 }
      ],
      productSlots360: [
        { yaw: -38, pitch: -2 }, { yaw: -14, pitch: -1 }, { yaw: 16, pitch: -2 },
        { yaw: 44, pitch: -1 }, { yaw: 120, pitch: -2 }, { yaw: -115, pitch: -3 }
      ],
      navArrows: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", x: 50, y: 86 },
        { to: "fitting_mode", label: "ادخل غرفة البروفة", dir: "mirror", x: 85, y: 76 }
      ],
      productSlots: [
        { x: 20, y: 46 }, { x: 34, y: 48 }, { x: 50, y: 45 },
        { x: 66, y: 49 }, { x: 80, y: 47 }, { x: 50, y: 64 }
      ]
    },
    women: {
      id: "women",
      title: "قسم الحريمي — رؤية حية 360°",
      subtitle: "لف 360° حواليك وشوف الفساتين والمعاطف والكنبة والمرايا من كل الزوايا",
      image: "assets/rooms/hall_women_360.jpg",
      is360: true,
      deptKey: "women",
      navArrows360: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", yaw: 180, pitch: -8 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", yaw: 88, pitch: -4 }
      ],
      productSlots360: [
        { yaw: -42, pitch: -2 }, { yaw: -16, pitch: -1 }, { yaw: 16, pitch: -2 },
        { yaw: 44, pitch: -1 }, { yaw: 125, pitch: -2 }, { yaw: -118, pitch: -3 }
      ],
      navArrows: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", x: 50, y: 86 },
        { to: "fitting_mode", label: "ادخل غرفة البروفة", dir: "mirror", x: 85, y: 76 }
      ],
      productSlots: [
        { x: 22, y: 49 }, { x: 38, y: 46 }, { x: 54, y: 50 },
        { x: 70, y: 47 }, { x: 82, y: 54 }, { x: 42, y: 66 }
      ]
    },
    boys: {
      id: "boys",
      title: "قسم الأولاد — رؤية حية 360°",
      subtitle: "لف 360° وتفرّج على الجواكت والهوديز والأرفف من كل زاوية",
      image: "assets/rooms/hall_boys.jpg",
      is360: false,
      deptKey: "boys",
      navArrows360: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", yaw: 180, pitch: -8 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", yaw: 92, pitch: -4 }
      ],
      productSlots360: [
        { yaw: -35, pitch: -2 }, { yaw: 0, pitch: -2 }, { yaw: 36, pitch: -2 }, { yaw: -110, pitch: -2 }
      ],
      navArrows: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", x: 50, y: 86 },
        { to: "fitting_mode", label: "ادخل غرفة البروفة", dir: "mirror", x: 85, y: 76 }
      ],
      productSlots: [
        { x: 24, y: 48 }, { x: 44, y: 47 }, { x: 64, y: 49 }, { x: 78, y: 58 }
      ]
    },
    girls: {
      id: "girls",
      title: "قسم البنات — رؤية حية 360°",
      subtitle: "لف 360° وشوف الفساتين والبلوزات والمرايا والكنبة من كل جهة",
      image: "assets/rooms/hall_girls_360.jpg",
      is360: true,
      deptKey: "girls",
      navArrows360: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", yaw: 180, pitch: -8 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", yaw: 88, pitch: -4 }
      ],
      productSlots360: [
        { yaw: -34, pitch: -2 }, { yaw: 0, pitch: -2 }, { yaw: 36, pitch: -2 }, { yaw: 118, pitch: -2 }
      ],
      navArrows: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", x: 50, y: 86 },
        { to: "fitting_mode", label: "ادخل غرفة البروفة", dir: "mirror", x: 85, y: 76 }
      ],
      productSlots: [
        { x: 24, y: 50 }, { x: 44, y: 47 }, { x: 64, y: 50 }, { x: 79, y: 56 }
      ]
    },
    kids: {
      id: "kids",
      title: "قسم الأطفال — رؤية حية 360°",
      subtitle: "لف 360° وتجول حول الأرفف والسجادة والملابس الناعمة",
      image: "assets/rooms/hall_kids.jpg",
      is360: false,
      deptKey: "kids",
      navArrows360: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", yaw: 180, pitch: -8 },
        { to: "fitting_mode", label: "غرفة البروفة VIP", dir: "mirror", yaw: 90, pitch: -4 }
      ],
      productSlots360: [
        { yaw: -36, pitch: -2 }, { yaw: 2, pitch: -2 }, { yaw: 38, pitch: -2 }, { yaw: -115, pitch: -2 }
      ],
      navArrows: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", x: 50, y: 86 },
        { to: "fitting_mode", label: "ادخل غرفة البروفة", dir: "mirror", x: 85, y: 76 }
      ],
      productSlots: [
        { x: 25, y: 50 }, { x: 46, y: 48 }, { x: 66, y: 50 }, { x: 80, y: 58 }
      ]
    }
  };

  const DIR_GLYPH = { up: "↑", down: "↓", left: "←", right: "→", mirror: "🪞" };
  const DEG = Math.PI / 180;

  // Lightweight zero-dependency WebGL 360° Equirectangular Sphere Renderer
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
      void main() {
        gl_FragColor = texture2D(uTex, vUv);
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

    // Build inside-facing sphere (latBands x lonBands)
    const latB = 36, lonB = 64;
    const verts = [];
    const idx = [];
    for (let la = 0; la <= latB; la++) {
      const v = la / latB;
      const phi = v * Math.PI;
      for (let lo = 0; lo <= lonB; lo++) {
        const u = lo / lonB;
        const theta = u * Math.PI * 2;
        const x = Math.sin(phi) * Math.sin(theta);
        const y = Math.cos(phi);
        const z = -Math.sin(phi) * Math.cos(theta);
        verts.push(x, y, z, u, v);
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
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

    let ready = false;
    let currentSrc = "";

    function setImage(src) {
      if (src === currentSrc && ready) return;
      currentSrc = src;
      ready = false;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        ready = true;
      };
      img.src = src;
    }

    function mvpMatrix(yawRad, pitchRad, fovRad, aspect) {
      const f = 1 / Math.tan(fovRad / 2);
      const near = 0.05, far = 20;
      const nf = 1 / (near - far);
      const proj = [
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0
      ];
      // Camera looks along direction (yawRad, pitchRad) where 0 = -Z, +90° = +X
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
      if (vz <= 0.22) return null; // behind camera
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
      const rect = canvas.getBoundingClientRect();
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
      if (!ready) return;
      gl.useProgram(prog);
      const mvp = mvpMatrix(camYawDeg * DEG, camPitchDeg * DEG, fovDeg * DEG, w / Math.max(1, h));
      gl.uniformMatrix4fv(uMVP, false, mvp);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locUv, 2, gl.FLOAT, false, 20, 12);
      gl.enableVertexAttribArray(locUv);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    }

    return { canvas, setImage, render, projectYawPitch };
  }

  function createController(opts) {
    const stageEl = opts.stageEl;
    const imgEl = opts.imgEl;
    const overlayEl = opts.overlayEl;
    const titleEl = opts.titleEl;
    const subEl = opts.subEl;
    const transitionEl = opts.transitionEl;
    const getStoreData = opts.getStoreData;
    const audio = opts.audio;
    const onOpenProduct = opts.onOpenProduct || (() => {});
    const onOpenFitting = opts.onOpenFitting || (() => {});
    const onRoomChange = opts.onRoomChange || (() => {});

    const sphere = createSphereRenderer(stageEl);
    let currentRoomId = "entrance";
    let mode360 = false;

    // Flat pan state
    let panX = 0, panY = 0, zoom = 1.12;
    // 360° sphere camera state
    let yaw = 0, pitch = 0, fov = 72;
    let pinNodes = []; // [{ el, yaw, pitch }]

    let dragging = false;
    let sx = 0, sy = 0, spx = 0, spy = 0, syaw = 0, spitch = 0;

    function resolveRoomInfo(roomId) {
      const data = getStoreData();
      const customUrl = data.roomPhotos && data.roomPhotos[roomId];
      const base = ROOMS[roomId] || ROOMS.entrance;
      const is360 = Boolean(
        customUrl ? data.roomPhotos360?.[roomId] : base.is360
      );
      return {
        image: customUrl || base.image,
        is360: Boolean(is360 && sphere),
        title: data.departments?.[roomId]?.title || base.title,
        subtitle: base.subtitle,
        base
      };
    }

    function applyFlatTransform() {
      const maxX = (zoom - 1) * 44;
      const maxY = (zoom - 1) * 32;
      panX = Math.max(-maxX, Math.min(maxX, panX));
      panY = Math.max(-maxY, Math.min(maxY, panY));
      const t = `translate3d(${panX}%, ${panY}%, 0) scale(${zoom})`;
      imgEl.style.transform = t;
      overlayEl.style.transform = t;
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

        navs.forEach((nav, i) => {
          pinNodes.push({ el: overlayEl.querySelector(`[data-pin-idx="n${i}"]`), yaw: nav.yaw, pitch: nav.pitch });
        });
        if (room.deptKey && slots.length) {
          const items = (data.products || []).filter((p) => p.dept === room.deptKey);
          items.slice(0, slots.length).forEach((p, i) => {
            const slot = slots[i];
            pinNodes.push({ el: overlayEl.querySelector(`[data-pin-idx="p${i}"]`), yaw: slot.yaw, pitch: slot.pitch });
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

      overlayEl.querySelectorAll("[data-tour-to]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const to = btn.dataset.tourTo;
          if (to === "fitting_mode") { audio?.roomEnter?.(); onOpenFitting(); }
          else goToRoom(to);
        });
      });
      overlayEl.querySelectorAll("[data-tour-product]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          audio?.hangerPick?.();
          onOpenProduct(btn.dataset.tourProduct);
        });
      });
    }

    function update360Pins() {
      const rect = stageEl.getBoundingClientRect();
      pinNodes.forEach((node) => {
        if (!node.el) return;
        const p = sphere.projectYawPitch(node.yaw, node.pitch, yaw, pitch, fov, rect.width, rect.height);
        if (!p || p.x < -80 || p.x > rect.width + 80 || p.y < -80 || p.y > rect.height + 80) {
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
        sphere.render(yaw, pitch, fov);
        update360Pins();
      }
      requestAnimationFrame(rafLoop);
    }
    requestAnimationFrame(rafLoop);

    function goToRoom(roomId, instant = false) {
      if (!ROOMS[roomId]) return;
      const run = () => {
        currentRoomId = roomId;
        const info = resolveRoomInfo(roomId);
        mode360 = info.is360;
        yaw = 0; pitch = 0; fov = 72;
        panX = 0; panY = 0; zoom = 1.12;

        if (titleEl) titleEl.textContent = info.title;
        if (subEl) subEl.textContent = info.is360 ? info.subtitle : "اسحب أو اضغط الأسهم الجانبية للاستعراض والتنقل";

        if (info.is360 && sphere) {
          imgEl.classList.add("hidden");
          sphere.canvas.classList.remove("hidden");
          sphere.setImage(info.image);
        } else {
          if (sphere) sphere.canvas.classList.add("hidden");
          imgEl.classList.remove("hidden");
          imgEl.src = info.image;
          applyFlatTransform();
        }
        buildPins(info);
        onRoomChange(roomId, info);
      };

      if (instant) { run(); return; }
      if (roomId === "corridor" && currentRoomId === "entrance") audio?.doorSlide?.();
      else audio?.footstep?.();

      transitionEl.classList.add("stepping");
      setTimeout(() => {
        run();
        transitionEl.classList.remove("stepping");
      }, 220);
    }

    stageEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a")) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      spx = panX; spy = panY;
      syaw = yaw; spitch = pitch;
      stageEl.classList.add("is-dragging");
      stageEl.setPointerCapture(e.pointerId);
    });
    stageEl.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (mode360) {
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        yaw = syaw - dx * 0.22;
        pitch = Math.max(-42, Math.min(42, spitch + dy * 0.16));
      } else {
        const dx = ((e.clientX - sx) / window.innerWidth) * 100;
        const dy = ((e.clientY - sy) / window.innerHeight) * 100;
        panX = spx + dx * 0.5;
        panY = spy + dy * 0.35;
        applyFlatTransform();
      }
    });
    stageEl.addEventListener("pointerup", (e) => {
      dragging = false;
      stageEl.classList.remove("is-dragging");
      try { stageEl.releasePointerCapture(e.pointerId); } catch (_) {}
    });

    stageEl.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (mode360) {
          fov = Math.max(42, Math.min(92, fov + (e.deltaY > 0 ? 4 : -4)));
        } else {
          zoom = Math.max(1.06, Math.min(1.55, zoom + (e.deltaY < 0 ? 0.08 : -0.08)));
          applyFlatTransform();
        }
      },
      { passive: false }
    );

    function panStep(dx) {
      if (mode360) {
        // Right button (dx < 0) turns camera right (+yaw), Left button (dx > 0) turns left (-yaw)
        yaw += dx < 0 ? 28 : -28;
      } else {
        panX += dx;
        applyFlatTransform();
      }
    }

    function zoomStep(dz) {
      if (mode360) fov = Math.max(42, Math.min(92, fov + (dz > 0 ? -8 : 8)));
      else {
        zoom = Math.max(1.06, Math.min(1.55, zoom + dz));
        applyFlatTransform();
      }
    }

    goToRoom("entrance", true);

    return {
      goToRoom,
      panStep,
      zoomStep,
      refresh() { goToRoom(currentRoomId, true); },
      getCurrentRoom: () => currentRoomId,
      ROOMS
    };
  }

  return { createController, ROOMS };
})();
