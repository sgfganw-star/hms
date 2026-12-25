/* ==========================================================================
   Brova Real-Photo Virtual Tour Engine (Matterport / Street-View Style)
   - Full-bleed photorealistic room photographs with smooth pan & zoom
   - Cinematic step-forward zoom transitions between real boutique rooms
   - Easy on-screen arrow controls, drag/swipe pan, and clickable floor arrows
   - Dynamic real-product hotspot pins placed over actual racks in every hall
   - Supports custom room photos uploaded by owner in admin.html
   ========================================================================== */
window.BrovaRealTour = (function () {
  const ROOMS = {
    entrance: {
      id: "entrance",
      title: "باب المحل الرئيسي",
      subtitle: "اضغط على السهم للامام لفتح الباب الزجاجي والدخول",
      image: "assets/rooms/entrance.jpg",
      navArrows: [
        { to: "corridor", label: "ادخل المحل", dir: "up", x: 50, y: 74 }
      ],
      productSlots: []
    },
    corridor: {
      id: "corridor",
      title: "الممر الرئيسي داخل المول",
      subtitle: "اختار الممر اللي عايز تدخله أو اضغط على الأسهم السهلة",
      image: "assets/rooms/corridor.jpg",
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
      title: "قسم الرجالي",
      subtitle: "اضغط على أي علامة فوق الملابس لمعاينتها أو تجربتها في البروفة",
      image: "assets/rooms/hall_men.jpg",
      deptKey: "men",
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
      title: "قسم الحريمي",
      subtitle: "اضغط على أي قطعة لتفحص الألوان والمقاسات أو تجربتها فورًا",
      image: "assets/rooms/hall_women.jpg",
      deptKey: "women",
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
      title: "قسم الأولاد",
      subtitle: "جواكت جينز، هوديز وأطقم مريحة للأولاد",
      image: "assets/rooms/hall_boys.jpg",
      deptKey: "boys",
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
      title: "قسم البنات",
      subtitle: "فساتين، بلوزات ناعمة وأطقم أنيقة للبنات",
      image: "assets/rooms/hall_girls.jpg",
      deptKey: "girls",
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
      title: "قسم الأطفال",
      subtitle: "أطقم ناعمة 100% قطن مصري مريحة للصغار",
      image: "assets/rooms/hall_kids.jpg",
      deptKey: "kids",
      navArrows: [
        { to: "corridor", label: "ارجع للممر الرئيسي", dir: "down", x: 50, y: 86 },
        { to: "fitting_mode", label: "ادخل غرفة البروفة", dir: "mirror", x: 85, y: 76 }
      ],
      productSlots: [
        { x: 25, y: 50 }, { x: 46, y: 48 }, { x: 66, y: 50 }, { x: 80, y: 58 }
      ]
    }
  };

  const DIR_GLYPH = {
    up: "↑",
    down: "↓",
    left: "←",
    right: "→",
    mirror: "🪞"
  };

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

    let currentRoomId = "entrance";
    let panX = 0; // -14 .. +14 (% shift for wide pan feel)
    let panY = 0; // -6 .. +6
    let zoom = 1.12;
    let dragging = false;
    let sx = 0, sy = 0, spx = 0, spy = 0;

    function resolveRoomImage(roomId) {
      const data = getStoreData();
      const custom = data.roomPhotos && data.roomPhotos[roomId];
      if (custom) return custom;
      return ROOMS[roomId]?.image || "assets/rooms/corridor.jpg";
    }

    function resolveRoomTitle(roomId) {
      const data = getStoreData();
      if (data.departments?.[roomId]?.title) return data.departments[roomId].title;
      return ROOMS[roomId]?.title || "";
    }

    function applyTransform() {
      const maxX = (zoom - 1) * 44;
      const maxY = (zoom - 1) * 32;
      panX = Math.max(-maxX, Math.min(maxX, panX));
      panY = Math.max(-maxY, Math.min(maxY, panY));
      const t = `translate3d(${panX}%, ${panY}%, 0) scale(${zoom})`;
      imgEl.style.transform = t;
      overlayEl.style.transform = t;
    }

    function renderPins(roomId) {
      const room = ROOMS[roomId];
      if (!room) return;
      const data = getStoreData();
      const currency = data.settings?.currency || "ج.م";

      let html = "";

      // Floor navigation arrows (Google Street View / Matterport style!)
      room.navArrows.forEach((nav) => {
        const label = nav.deptKey ? (data.departments?.[nav.deptKey]?.title || nav.label) : nav.label;
        const accent = nav.deptKey ? (data.departments?.[nav.deptKey]?.accent || "#dab36c") : "#f0d091";
        html += `
          <button
            class="tour-nav-pin tour-dir-${nav.dir}"
            style="left:${nav.x}%; top:${nav.y}%; --pin-accent:${accent};"
            data-tour-to="${nav.to}"
            type="button"
          >
            <span class="pin-circle">${DIR_GLYPH[nav.dir] || "↑"}</span>
            <span class="pin-label">${label}</span>
          </button>`;
      });

      // Product interactive hotspot pins directly over real clothes in the room photo!
      if (room.deptKey && room.productSlots.length) {
        const items = (data.products || []).filter((p) => p.dept === room.deptKey);
        items.slice(0, room.productSlots.length).forEach((p, idx) => {
          const slot = room.productSlots[idx];
          const px = typeof p.hotspotX === "number" ? p.hotspotX : slot.x;
          const py = typeof p.hotspotY === "number" ? p.hotspotY : slot.y;
          html += `
            <button
              class="tour-product-pin"
              style="left:${px}%; top:${py}%;"
              data-tour-product="${p.id}"
              type="button"
              title="${p.name}"
            >
              <span class="hotspot-ring"></span>
              <span class="hotspot-dot">+</span>
              <span class="hotspot-card">
                <strong>${p.name}</strong>
                <small>${Number(p.price).toLocaleString("en-US")} ${currency} • اضغط للتفاصيل</small>
              </span>
            </button>`;
        });
      }

      overlayEl.innerHTML = html;

      overlayEl.querySelectorAll("[data-tour-to]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const to = btn.dataset.tourTo;
          if (to === "fitting_mode") {
            audio?.roomEnter?.();
            onOpenFitting();
          } else {
            goToRoom(to);
          }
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

    function goToRoom(roomId, instant = false) {
      if (!ROOMS[roomId]) return;
      const run = () => {
        currentRoomId = roomId;
        panX = 0;
        panY = 0;
        zoom = 1.12;
        imgEl.src = resolveRoomImage(roomId);
        if (titleEl) titleEl.textContent = resolveRoomTitle(roomId);
        if (subEl) subEl.textContent = ROOMS[roomId].subtitle;
        renderPins(roomId);
        applyTransform();
        onRoomChange(roomId, ROOMS[roomId]);
      };

      if (instant) {
        run();
        return;
      }

      if (roomId === "corridor" && currentRoomId === "entrance") {
        audio?.doorSlide?.();
      } else {
        audio?.footstep?.();
      }

      // Smooth Matterport zoom-forward dissolve
      transitionEl.classList.add("stepping");
      zoom = 1.28;
      applyTransform();
      setTimeout(() => {
        run();
        transitionEl.classList.remove("stepping");
      }, 240);
    }

    // Drag/swipe smooth panning around the real photograph
    stageEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a")) return;
      dragging = true;
      sx = e.clientX;
      sy = e.clientY;
      spx = panX;
      spy = panY;
      stageEl.classList.add("is-dragging");
      stageEl.setPointerCapture(e.pointerId);
    });
    stageEl.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = ((e.clientX - sx) / window.innerWidth) * 100;
      const dy = ((e.clientY - sy) / window.innerHeight) * 100;
      panX = spx + dx * 0.5;
      panY = spy + dy * 0.35;
      applyTransform();
    });
    stageEl.addEventListener("pointerup", (e) => {
      dragging = false;
      stageEl.classList.remove("is-dragging");
      try { stageEl.releasePointerCapture(e.pointerId); } catch (_) {}
    });

    // Gentle mouse-wheel zoom
    stageEl.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        zoom = Math.max(1.06, Math.min(1.55, zoom + (e.deltaY < 0 ? 0.08 : -0.08)));
        applyTransform();
      },
      { passive: false }
    );

    // Public easy arrow controls
    function panStep(dx, dy) {
      panX += dx;
      panY += dy;
      applyTransform();
    }

    function zoomStep(dz) {
      zoom = Math.max(1.06, Math.min(1.55, zoom + dz));
      applyTransform();
    }

    // Init at the real front door!
    goToRoom("entrance", true);

    return {
      goToRoom,
      panStep,
      zoomStep,
      refresh() {
        imgEl.src = resolveRoomImage(currentRoomId);
        if (titleEl) titleEl.textContent = resolveRoomTitle(currentRoomId);
        renderPins(currentRoomId);
      },
      getCurrentRoom: () => currentRoomId,
      ROOMS
    };
  }

  return { createController, ROOMS };
})();
