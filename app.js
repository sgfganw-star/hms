(function () {
  const OVERRIDE_KEY = "brova_custom_data_v1";
  const BASE_DATA = window.BROVA_DATA;
  let customOverride = null;
  try {
    const raw = localStorage.getItem(OVERRIDE_KEY);
    if (raw) customOverride = JSON.parse(raw);
  } catch (_) {}

  const DATA = {
    settings: Object.assign(
      {
        storeName: "بروفة",
        storeSub: "BROVA ATELIER",
        heroTitle: "ادخل المتجر، اختار بإيدك،\nوجرّب اللبس على صورتك لايف",
        heroDesc:
          "اتمشّى بين قاعات الرجالي والحريمي والأطفالي، اسحب القطع لغرفة البروفة، وارفع صورتك علشان تشوف إطلالتك في المرايا قبل ما تشتري.",
        currency: "ج.م",
        accentColor: "#dab36c",
        shippingFee: 60,
        freeShippingThreshold: 1500,
        whatsapp: ""
      },
      BASE_DATA.settings || {},
      (customOverride && customOverride.settings) || {}
    ),
    departments: (customOverride && customOverride.departments) || BASE_DATA.departments,
    products:
      customOverride && Array.isArray(customOverride.products)
        ? customOverride.products
        : BASE_DATA.products
  };

  const G = window.BrovaGarments;
  const AUDIO = window.BrovaAudio;

  const STORAGE_KEY_BAG = "brova_bag_v1";
  const STORAGE_KEY_RACK = "brova_rack_v1";
  const STORAGE_KEY_SOUND = "brova_sound_v1";
  const FREE_SHIPPING_THRESHOLD = Number(DATA.settings.freeShippingThreshold ?? 1500);
  const SHIPPING_FEE = Number(DATA.settings.shippingFee ?? 60);
  const CURRENCY = DATA.settings.currency || "ج.م";

  function renderProductVisual(item, colorHex, opts = {}) {
    const imgSrc = item.imageDataURL || item.imageUrl;
    if (imgSrc) {
      return `<img src="${imgSrc}" alt="${item.name}" class="garment-photo-img" draggable="false" />`;
    }
    return G.renderSVG(item, colorHex, opts);
  }

  function applyBranding() {
    document.title = `${DATA.settings.storeName} | ${DATA.settings.storeSub}`;
    const nameEl = document.getElementById("brandNameEl");
    const subEl = document.getElementById("brandSubEl");
    const heroTitleEl = document.getElementById("lobbyHeroTitle");
    const heroDescEl = document.getElementById("lobbyHeroDesc");
    if (nameEl) nameEl.textContent = DATA.settings.storeName;
    if (subEl) subEl.textContent = DATA.settings.storeSub;
    if (heroTitleEl) {
      heroTitleEl.innerHTML = String(DATA.settings.heroTitle || "").replace(/\n/g, "<br />");
    }
    if (heroDescEl) heroDescEl.textContent = DATA.settings.heroDesc;
    if (DATA.settings.accentColor) {
      document.documentElement.style.setProperty("--gold", DATA.settings.accentColor);
      document.documentElement.style.setProperty("--gold-bright", DATA.settings.accentColor);
    }
  }

  const state = {
    room: "lobby",
    showroomDept: "men",
    showroomFilter: "all",
    quickDept: "all",
    rack: [], // [{ uid, productId, colorHex, colorName, size }]
    bag: [],  // [{ key, productId, colorHex, colorName, size, qty }]
    mirrorPhotoURL: G.getAvatarDataURL("man"),
    mirrorAvatar: "man",
    mirrorLight: "studio",
    layers: [], // [{ id, productId, colorHex, colorName, size, x, y, scale, rotate, flip, opacity, z }]
    selectedLayerId: null,
    comparing: false,
    modalProduct: null,
    modalColorIdx: 0,
    modalSize: "",
    cameraStream: null,
    zCounter: 40
  };

  // DOM helpers
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function formatEGP(num) {
    return `${Number(num).toLocaleString("en-US")} ${CURRENCY}`;
  }

  function findProduct(id) {
    return DATA.products.find((p) => p.id === id);
  }

  function showToast(msg) {
    const stack = $("#toastStack");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  function saveStorage() {
    try {
      localStorage.setItem(STORAGE_KEY_BAG, JSON.stringify(state.bag));
      localStorage.setItem(STORAGE_KEY_RACK, JSON.stringify(state.rack));
      localStorage.setItem(STORAGE_KEY_SOUND, AUDIO.isEnabled() ? "1" : "0");
    } catch (_) {}
  }

  function loadStorage() {
    try {
      const savedBag = localStorage.getItem(STORAGE_KEY_BAG);
      const savedRack = localStorage.getItem(STORAGE_KEY_RACK);
      const savedSound = localStorage.getItem(STORAGE_KEY_SOUND);
      if (savedBag) state.bag = JSON.parse(savedBag);
      if (savedRack) state.rack = JSON.parse(savedRack);
      if (savedSound === "0") AUDIO.setEnabled(false);
    } catch (_) {}

    // Pre-populate a starter trio in the fitting rack so visitors can try immediately
    if (state.rack.length === 0) {
      ["m-blazer-01", "w-dress-01", "k-hoodie-01"].forEach((pid) => {
        const p = findProduct(pid);
        if (p) {
          state.rack.push({
            uid: `rk_${pid}_init`,
            productId: p.id,
            colorHex: p.colors[0].hex,
            colorName: p.colors[0].name,
            size: p.sizes[Math.min(1, p.sizes.length - 1)]
          });
        }
      });
    }
  }

  // Navigation & Room Simulation Transitions
  function navigateTo(target) {
    if (target === "men" || target === "women" || target === "kids") {
      state.showroomDept = target;
      state.showroomFilter = "all";
    }
    state.room = target;
    AUDIO.roomEnter();

    const overlay = $("#transitionOverlay");
    overlay.classList.add("flash");
    setTimeout(() => {
      applyRoomView();
      overlay.classList.remove("flash");
    }, 150);
  }

  function applyRoomView() {
    const shell = $("#app");
    shell.className = `app-shell room-theme-${state.room}`;

    $$(".room-view").forEach((v) => v.classList.remove("active"));
    if (state.room === "lobby") {
      $("#room-lobby").classList.add("active");
    } else if (state.room === "fitting") {
      $("#room-fitting").classList.add("active");
      renderFittingStudio();
    } else {
      $("#room-showroom").classList.add("active");
      renderShowroom();
    }

    $$(".room-tab, .map-node").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === state.room);
    });
  }

  // Smooth 2.5D Mouse Parallax
  function initParallax() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    window.addEventListener("pointermove", (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    function tick() {
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      const activeScene = document.querySelector(".room-view.active [data-parallax-scene]");
      if (activeScene) {
        activeScene.querySelectorAll("[data-depth]").forEach((layer) => {
          const depth = parseFloat(layer.dataset.depth || "0.2");
          const tx = -curX * 16 * depth;
          const ty = -curY * 10 * depth;
          layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        });
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  // Lobby Mini Rack Previews
  function renderLobbyPreviews() {
    ["men", "women", "kids"].forEach((dept) => {
      const target = $(`#portalPreview${dept.charAt(0).toUpperCase() + dept.slice(1)}`);
      if (!target) return;
      const picks = DATA.products.filter((p) => p.dept === dept).slice(0, 3);
      target.innerHTML = picks
        .map((p, i) => renderProductVisual(p, p.colors[0].hex, { uid: `lob_${dept}_${i}` }))
        .join("");
    });
  }

  // Showroom Renderer
  function renderShowroom() {
    const dept = DATA.departments[state.showroomDept];
    $("#showroomKicker").textContent = dept.kicker;
    $("#showroomTitle").textContent = dept.title;
    $("#showroomSubtitle").textContent = dept.subtitle;

    const filterBox = $("#showroomFilters");
    filterBox.innerHTML = dept.filters
      .map(
        (f) =>
          `<button class="filter-chip ${state.showroomFilter === f.id ? "active" : ""}" data-filter="${f.id}">${f.label}</button>`
      )
      .join("");
    filterBox.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.showroomFilter = btn.dataset.filter;
        AUDIO.hangerHover();
        renderShowroom();
      });
    });

    const items = DATA.products.filter(
      (p) =>
        p.dept === state.showroomDept &&
        (state.showroomFilter === "all" || p.category === state.showroomFilter)
    );

    const row = $("#rackItemsRow");
    row.innerHTML = items
      .map((p) => {
        const dots = p.colors
          .slice(0, 4)
          .map((c) => `<span style="background:${c.hex}" title="${c.name}"></span>`)
          .join("");
        return `
          <article class="rack-item-card" draggable="true" data-product-id="${p.id}" title="اضغط للتفاصيل أو اسحب لغرفة البروفة">
            ${renderProductVisual(p, p.colors[0].hex, { uid: `rkview_${p.id}` })}
            <span class="rack-quick-try">تفحّص وجرّب</span>
            <div class="rack-item-tag">
              <strong>${p.name}</strong>
              <div class="rack-item-meta">
                <span>${formatEGP(p.price)}</span>
                <span class="rack-dots">${dots}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    row.querySelectorAll(".rack-item-card").forEach((card) => {
      const pid = card.dataset.productId;
      card.addEventListener("mouseenter", () => AUDIO.hangerHover());
      card.addEventListener("click", () => openProductModal(pid));
      card.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/brova-product", pid);
        AUDIO.hangerPick();
      });
    });
  }

  // Fitting Room Drop Zone inside Showroom
  function initDropZones() {
    const dropBtn = $("#fittingDropZone");
    dropBtn.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropBtn.classList.add("drag-over");
    });
    dropBtn.addEventListener("dragleave", () => dropBtn.classList.remove("drag-over"));
    dropBtn.addEventListener("drop", (e) => {
      e.preventDefault();
      dropBtn.classList.remove("drag-over");
      const pid = e.dataTransfer.getData("text/brova-product");
      if (pid) {
        const p = findProduct(pid);
        addToFittingRack(p, p.colors[0].hex, p.colors[0].name, p.sizes[Math.min(1, p.sizes.length - 1)]);
        showToast(`اتنقلت «${p.name}» لغرفة البروفة`);
      }
    });

    // Drag & drop image file directly onto mirror
    const mirrorArea = $("#mirrorCanvasArea");
    mirrorArea.addEventListener("dragover", (e) => {
      if (e.dataTransfer.types.includes("Files")) {
        e.preventDefault();
        mirrorArea.classList.add("file-drag-over");
      }
    });
    mirrorArea.addEventListener("dragleave", () => mirrorArea.classList.remove("file-drag-over"));
    mirrorArea.addEventListener("drop", (e) => {
      e.preventDefault();
      mirrorArea.classList.remove("file-drag-over");
      const file = e.dataTransfer.files && e.dataTransfer.files[0];
      if (file && file.type.startsWith("image/")) {
        loadUserImageFile(file);
      }
    });
  }

  // Badges
  function updateBadges() {
    $("#rackCountBadge").textContent = state.rack.length;
    $("#dropZoneCount").textContent = state.rack.length;
    const totalQty = state.bag.reduce((acc, item) => acc + item.qty, 0);
    $("#bagCountBadge").textContent = totalQty;
    $("#bagSubtext").textContent = `${totalQty} قطع مختارة`;
  }

  // Fitting Rack Operations
  function addToFittingRack(product, colorHex, colorName, size) {
    const existing = state.rack.find(
      (r) => r.productId === product.id && r.colorHex === colorHex && r.size === size
    );
    if (!existing) {
      state.rack.unshift({
        uid: `rk_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        productId: product.id,
        colorHex,
        colorName,
        size
      });
      AUDIO.hangerPick();
      saveStorage();
      updateBadges();
    }
    return existing || state.rack[0];
  }

  // Product Inspection Modal
  function openProductModal(productId) {
    const p = findProduct(productId);
    if (!p) return;
    AUDIO.hangerPick();
    state.modalProduct = p;
    state.modalColorIdx = 0;
    state.modalSize = p.sizes[Math.min(1, p.sizes.length - 1)];

    $("#modalDeptTag").textContent = DATA.departments[p.dept].title;
    $("#modalProductTitle").textContent = p.name;
    $("#modalProductPrice").textContent = formatEGP(p.price);
    $("#modalProductDesc").textContent = p.desc;
    $("#modalMeta").innerHTML = `<strong>الخامة:</strong> ${p.fabric}<br /><strong>القصّة:</strong> ${p.fit}`;

    renderModalSelections();
    $("#productModal").classList.remove("hidden");
  }

  function renderModalSelections() {
    const p = state.modalProduct;
    if (!p) return;
    const color = p.colors[state.modalColorIdx];

    $("#modalGarmentPreview").innerHTML = renderProductVisual(p, color.hex, {
      uid: `modal_${p.id}_${state.modalColorIdx}`
    });

    const sw = $("#modalSwatches");
    sw.innerHTML = p.colors
      .map(
        (c, i) =>
          `<button class="swatch-btn ${i === state.modalColorIdx ? "active" : ""}" style="background:${c.hex}" title="${c.name}" data-cidx="${i}"></button>`
      )
      .join("");
    sw.querySelectorAll("[data-cidx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.modalColorIdx = Number(btn.dataset.cidx);
        renderModalSelections();
      });
    });

    const sz = $("#modalSizes");
    sz.innerHTML = p.sizes
      .map(
        (s) =>
          `<button class="size-btn ${s === state.modalSize ? "active" : ""}" data-sz="${s}">${s}</button>`
      )
      .join("");
    sz.querySelectorAll("[data-sz]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.modalSize = btn.dataset.sz;
        renderModalSelections();
      });
    });
  }

  function closeProductModal() {
    $("#productModal").classList.add("hidden");
    state.modalProduct = null;
  }

  // Fitting Studio
  function renderFittingStudio() {
    $("#mirrorUserPhoto").src = state.mirrorPhotoURL;
    $("#mirrorBeforePhoto").src = state.mirrorPhotoURL;
    $("#mirrorFrame").className = `mirror-frame light-${state.mirrorLight}`;

    $$(".avatar-chip").forEach((b) =>
      b.classList.toggle("active", b.dataset.avatar === state.mirrorAvatar)
    );
    $$(".light-chip").forEach((b) =>
      b.classList.toggle("active", b.dataset.light === state.mirrorLight)
    );

    renderStudioRack();
    renderMirrorLayers();
    renderLayerControls();
  }

  function renderStudioRack() {
    const list = $("#studioRackList");
    if (state.rack.length === 0) {
      list.innerHTML = `<div class="controls-empty"><p>الرف فاضي حاليًا. اضغط «+ أضف قطع» أو اختار من أقسام المتجر.</p></div>`;
      return;
    }
    list.innerHTML = state.rack
      .map((r) => {
        const p = findProduct(r.productId);
        if (!p) return "";
        return `
          <div class="studio-rack-item" data-rack-uid="${r.uid}">
            <div class="studio-rack-thumb">${renderProductVisual(p, r.colorHex, { includeHanger: false, uid: `sth_${r.uid}` })}</div>
            <div class="studio-rack-info">
              <strong>${p.name}</strong>
              <small>${r.colorName} • مقاس ${r.size}</small>
            </div>
            <button class="remove-rack-x" data-del-rack="${r.uid}" title="إزالة من الرف">×</button>
          </div>
        `;
      })
      .join("");

    list.querySelectorAll(".studio-rack-item").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-del-rack]")) return;
        const r = state.rack.find((x) => x.uid === el.dataset.rackUid);
        if (r) addLayerFromRack(r);
      });
    });

    list.querySelectorAll("[data-del-rack]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        state.rack = state.rack.filter((x) => x.uid !== btn.dataset.delRack);
        saveStorage();
        updateBadges();
        renderStudioRack();
      });
    });
  }

  function addLayerFromRack(rackItem) {
    const p = findProduct(rackItem.productId);
    if (!p) return;
    AUDIO.mirrorPop();
    const layer = {
      id: `ly_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      productId: p.id,
      colorHex: rackItem.colorHex,
      colorName: rackItem.colorName,
      size: rackItem.size,
      x: 50,
      y: p.tryOn.y,
      scale: p.tryOn.scale,
      rotate: 0,
      flip: false,
      opacity: 1,
      z: ++state.zCounter
    };
    state.layers.push(layer);
    state.selectedLayerId = layer.id;
    renderMirrorLayers();
    renderLayerControls();
    showToast(`اتلبست «${p.name}» — اسحبها علشان تضبطها على جسمك`);
  }

  function renderMirrorLayers() {
    const container = $("#mirrorGarmentsLayer");
    $("#mirrorStatusHint").classList.toggle("hidden", state.layers.length > 0);

    container.innerHTML = state.layers
      .slice()
      .sort((a, b) => a.z - b.z)
      .map((ly) => {
        const p = findProduct(ly.productId);
        const flipX = ly.flip ? -1 : 1;
        return `
          <div
            class="tryon-item ${ly.id === state.selectedLayerId ? "selected" : ""}"
            data-layer-id="${ly.id}"
            style="
              left:${ly.x}%;
              top:${ly.y}%;
              z-index:${ly.z};
              opacity:${ly.opacity};
              transform:translate(-50%, -50%) scale(${ly.scale * flipX}, ${ly.scale}) rotate(${ly.rotate}deg);
            "
          >
            ${renderProductVisual(p, ly.colorHex, { includeHanger: false, uid: `mir_${ly.id}` })}
            <span class="tryon-resize-handle" data-resize-id="${ly.id}" title="اسحب لتغيير الحجم"></span>
          </div>
        `;
      })
      .join("");

    container.querySelectorAll(".tryon-item").forEach((el) => {
      bindLayerInteractions(el, el.dataset.layerId);
    });

    renderActiveLayersMiniList();
  }

  function bindLayerInteractions(el, layerId) {
    el.addEventListener("pointerdown", (e) => {
      if (state.comparing) return;
      e.stopPropagation();
      const layer = state.layers.find((l) => l.id === layerId);
      if (!layer) return;

      state.selectedLayerId = layerId;
      $$(".tryon-item").forEach((node) => node.classList.toggle("selected", node.dataset.layerId === layerId));
      renderLayerControls();

      const areaRect = $("#mirrorCanvasArea").getBoundingClientRect();
      const isResize = e.target.classList.contains("tryon-resize-handle");
      const startX = e.clientX;
      const startY = e.clientY;
      const origX = layer.x;
      const origY = layer.y;
      const origScale = layer.scale;

      el.setPointerCapture(e.pointerId);

      function onMove(ev) {
        if (isResize) {
          const delta = (ev.clientY - startY) / 180 + (startX - ev.clientX) / 180;
          layer.scale = Math.max(0.35, Math.min(2.0, origScale + delta));
          $("#scaleSlider").value = Math.round(layer.scale * 100);
          $("#scaleVal").textContent = `${Math.round(layer.scale * 100)}%`;
        } else {
          const dxPct = ((ev.clientX - startX) / areaRect.width) * 100;
          const dyPct = ((ev.clientY - startY) / areaRect.height) * 100;
          layer.x = Math.max(8, Math.min(92, origX + dxPct));
          layer.y = Math.max(8, Math.min(92, origY + dyPct));
        }
        const flipX = layer.flip ? -1 : 1;
        el.style.left = `${layer.x}%`;
        el.style.top = `${layer.y}%`;
        el.style.transform = `translate(-50%, -50%) scale(${layer.scale * flipX}, ${layer.scale}) rotate(${layer.rotate}deg)`;
      }

      function onUp() {
        el.releasePointerCapture(e.pointerId);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
      }

      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
    });

    el.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const layer = state.layers.find((l) => l.id === layerId);
        if (!layer) return;
        state.selectedLayerId = layerId;
        layer.scale = Math.max(0.35, Math.min(2.0, layer.scale + (e.deltaY < 0 ? 0.06 : -0.06)));
        renderMirrorLayers();
        renderLayerControls();
      },
      { passive: false }
    );
  }

  function getSelectedLayer() {
    return state.layers.find((l) => l.id === state.selectedLayerId) || null;
  }

  function renderLayerControls() {
    const layer = getSelectedLayer();
    $("#layerControlsEmpty").classList.toggle("hidden", Boolean(layer));
    $("#layerControlsBody").classList.toggle("hidden", !layer);

    if (!layer) {
      $("#selectedLayerLabel").textContent = "اختار قطعة فوق المرايا لتعديلها";
      return;
    }

    const p = findProduct(layer.productId);
    $("#selectedLayerLabel").textContent = `${p.name} • ${layer.colorName}`;
    $("#scaleSlider").value = Math.round(layer.scale * 100);
    $("#scaleVal").textContent = `${Math.round(layer.scale * 100)}%`;
    $("#rotateSlider").value = layer.rotate;
    $("#rotateVal").textContent = `${layer.rotate}°`;
    $("#opacitySlider").value = Math.round(layer.opacity * 100);
    $("#opacityVal").textContent = `${Math.round(layer.opacity * 100)}%`;

    const sw = $("#layerSwatches");
    sw.innerHTML = p.colors
      .map(
        (c) =>
          `<button class="swatch-btn ${c.hex === layer.colorHex ? "active" : ""}" style="background:${c.hex}" title="${c.name}" data-hex="${c.hex}" data-name="${c.name}"></button>`
      )
      .join("");
    sw.querySelectorAll("[data-hex]").forEach((btn) => {
      btn.addEventListener("click", () => {
        layer.colorHex = btn.dataset.hex;
        layer.colorName = btn.dataset.name;
        renderMirrorLayers();
        renderLayerControls();
      });
    });

    const sz = $("#layerSizes");
    sz.innerHTML = p.sizes
      .map(
        (s) =>
          `<button class="size-btn ${s === layer.size ? "active" : ""}" data-sz="${s}">${s}</button>`
      )
      .join("");
    sz.querySelectorAll("[data-sz]").forEach((btn) => {
      btn.addEventListener("click", () => {
        layer.size = btn.dataset.sz;
        renderLayerControls();
      });
    });
  }

  function renderActiveLayersMiniList() {
    const box = $("#activeLayersList");
    if (state.layers.length === 0) {
      box.innerHTML = `<div style="font-size:0.76rem;color:var(--text-muted)">مفيش طبقات فوق الصورة لسه.</div>`;
      return;
    }
    box.innerHTML = state.layers
      .slice()
      .sort((a, b) => b.z - a.z)
      .map((ly) => {
        const p = findProduct(ly.productId);
        return `
          <button class="layer-chip-row ${ly.id === state.selectedLayerId ? "active" : ""}" data-pick-ly="${ly.id}">
            <span>${p.name}</span>
            <span style="width:12px;height:12px;border-radius:50%;background:${ly.colorHex};border:1px solid #fff5"></span>
          </button>`;
      })
      .join("");

    box.querySelectorAll("[data-pick-ly]").forEach((b) => {
      b.addEventListener("click", () => {
        state.selectedLayerId = b.dataset.pickLy;
        renderMirrorLayers();
        renderLayerControls();
      });
    });
  }

  // Photo Upload & Live Webcam
  function loadUserImageFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      state.mirrorPhotoURL = reader.result;
      state.mirrorAvatar = "custom";
      renderFittingStudio();
      AUDIO.shutter();
      showToast("تم رفع صورتك بنجاح! دلوقتي اختار أي قطعة وجرّبها");
    };
    reader.readAsDataURL(file);
  }

  async function openCameraModal() {
    $("#cameraModal").classList.remove("hidden");
    const errEl = $("#cameraError");
    errEl.classList.add("hidden");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 960 } },
        audio: false
      });
      state.cameraStream = stream;
      $("#cameraVideo").srcObject = stream;
    } catch (err) {
      errEl.textContent = "تعذر تشغيل الكاميرا حاليًا — اتأكد من السماح بالوصول للكاميرا أو استخدم زر «ارفع صورتك».";
      errEl.classList.remove("hidden");
    }
  }

  function closeCameraModal() {
    $("#cameraModal").classList.add("hidden");
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach((t) => t.stop());
      state.cameraStream = null;
    }
  }

  function captureCameraPhoto() {
    const video = $("#cameraVideo");
    if (!video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    state.mirrorPhotoURL = canvas.toDataURL("image/jpeg", 0.92);
    state.mirrorAvatar = "custom";
    AUDIO.shutter();
    closeCameraModal();
    renderFittingStudio();
    showToast("لقطة ممتازة! ابدأ جرّب الملابس دلوقتي");
  }

  // Export final Try-On PNG using Canvas
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  async function downloadLookPNG() {
    AUDIO.shutter();
    const areaRect = $("#mirrorCanvasArea").getBoundingClientRect();
    const outW = 900;
    const outH = Math.round((outW / Math.max(1, areaRect.width)) * areaRect.height);
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");

    const filterMap = {
      studio: "contrast(1.03) brightness(1.02)",
      warm: "sepia(0.16) saturate(1.12) brightness(1.03)",
      day: "brightness(1.08) contrast(0.98) saturate(1.06)",
      cinema: "contrast(1.14) saturate(0.92) brightness(0.92)"
    };
    ctx.filter = filterMap[state.mirrorLight] || "none";

    try {
      const baseImg = await loadImage(state.mirrorPhotoURL);
      // Cover-fit draw
      const ir = baseImg.width / baseImg.height;
      const cr = outW / outH;
      let dw = outW, dh = outH, dx = 0, dy = 0;
      if (ir > cr) {
        dw = outH * ir;
        dx = (outW - dw) / 2;
      } else {
        dh = outW / ir;
        dy = 0;
      }
      ctx.drawImage(baseImg, dx, dy, dw, dh);
    } catch (_) {
      ctx.fillStyle = "#dfe4ea";
      ctx.fillRect(0, 0, outW, outH);
    }

    ctx.filter = "none";
    const scaleFactor = outW / Math.max(1, areaRect.width);
    const sorted = state.layers.slice().sort((a, b) => a.z - b.z);
    for (const ly of sorted) {
      const p = findProduct(ly.productId);
      const customSrc = p.imageDataURL || p.imageUrl;
      const img = await loadImage(customSrc || G.getDataURL(p, ly.colorHex));
      const w = 210 * ly.scale * scaleFactor;
      const h = 244 * ly.scale * scaleFactor;
      ctx.save();
      ctx.globalAlpha = ly.opacity;
      ctx.translate((ly.x / 100) * outW, (ly.y / 100) * outH);
      ctx.rotate((ly.rotate * Math.PI) / 180);
      if (ly.flip) ctx.scale(-1, 1);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();
    }

    // Subtle Atelier Watermark
    ctx.fillStyle = "rgba(15,17,22,0.68)";
    ctx.fillRect(outW - 220, outH - 52, 204, 38);
    ctx.fillStyle = "#f0d091";
    ctx.font = "bold 18px Cairo, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("بروفة | Brova Atelier", outW - 28, outH - 27);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `brova-look-${Date.now()}.png`;
    a.click();
    showToast("تم حفظ صورتك بالإطلالة الجديدة!");
  }

  // Quick Catalog Modal inside Fitting Room
  function renderQuickCatalog() {
    const items = DATA.products.filter(
      (p) => state.quickDept === "all" || p.dept === state.quickDept
    );
    $("#quickCatalogGrid").innerHTML = items
      .map(
        (p) => `
          <button class="quick-item-card" data-qadd="${p.id}">
            ${renderProductVisual(p, p.colors[0].hex, { includeHanger: false, uid: `q_${p.id}` })}
            <strong>${p.name}</strong>
            <small>${formatEGP(p.price)}</small>
          </button>
        `
      )
      .join("");
    $("#quickCatalogGrid")
      .querySelectorAll("[data-qadd]")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = findProduct(btn.dataset.qadd);
          const rk = addToFittingRack(
            p,
            p.colors[0].hex,
            p.colors[0].name,
            p.sizes[Math.min(1, p.sizes.length - 1)]
          );
          addLayerFromRack(rk);
          renderStudioRack();
          $("#quickCatalogModal").classList.add("hidden");
        });
      });
  }

  // Shopping Bag & Checkout
  function addToBag(product, colorHex, colorName, size) {
    const key = `${product.id}_${colorHex}_${size}`;
    const existing = state.bag.find((item) => item.key === key);
    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({ key, productId: product.id, colorHex, colorName, size, qty: 1 });
    }
    AUDIO.success();
    saveStorage();
    updateBadges();
    showToast(`اتضافت «${product.name}» لسلة المشتريات`);
  }

  function renderBag() {
    const list = $("#bagItemsList");
    if (state.bag.length === 0) {
      list.innerHTML = `<div class="controls-empty"><div class="empty-icon">🛍️</div><p>سلتك فاضية حاليًا — اتفرّج في الأقسام واختار قطعك المفضلة.</p></div>`;
    } else {
      list.innerHTML = state.bag
        .map((item) => {
          const p = findProduct(item.productId);
          if (!p) return "";
          return `
            <div class="bag-item-row">
              <div class="bag-item-thumb">${renderProductVisual(p, item.colorHex, { includeHanger: false, uid: `bg_${item.key}` })}</div>
              <div class="bag-item-body">
                <strong>${p.name}</strong>
                <div class="bag-item-meta">${item.colorName} • مقاس ${item.size}</div>
                <div class="bag-item-actions">
                  <div class="qty-box">
                    <button data-qty-dec="${item.key}">−</button>
                    <span>${item.qty}</span>
                    <button data-qty-inc="${item.key}">+</button>
                  </div>
                  <strong>${formatEGP(p.price * item.qty)}</strong>
                </div>
              </div>
            </div>
          `;
        })
        .join("");

      list.querySelectorAll("[data-qty-inc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const it = state.bag.find((i) => i.key === btn.dataset.qtyInc);
          if (it) it.qty += 1;
          saveStorage();
          updateBadges();
          renderBag();
        });
      });

      list.querySelectorAll("[data-qty-dec]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = state.bag.findIndex((i) => i.key === btn.dataset.qtyDec);
          if (idx > -1) {
            state.bag[idx].qty -= 1;
            if (state.bag[idx].qty <= 0) state.bag.splice(idx, 1);
          }
          saveStorage();
          updateBadges();
          renderBag();
        });
      });
    }

    const subtotal = state.bag.reduce((sum, it) => {
      const p = findProduct(it.productId);
      return sum + (p ? p.price * it.qty : 0);
    }, 0);
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    const total = subtotal + shipping;
    const pct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

    $("#shippingMeterFill").style.width = `${pct}%`;
    $("#shippingMeterText").textContent =
      subtotal >= FREE_SHIPPING_THRESHOLD
        ? "مبروك! حصلت على شحن مجاني 🎉"
        : `ضيف قطع بقيمة ${formatEGP(FREE_SHIPPING_THRESHOLD - subtotal)} علشان الشحن يبقى مجاني`;

    $("#bagSubtotal").textContent = formatEGP(subtotal);
    $("#bagShipping").textContent = shipping === 0 ? "مجاني" : formatEGP(shipping);
    $("#bagTotal").textContent = formatEGP(total);
    $("#proceedCheckoutBtn").disabled = state.bag.length === 0;
  }

  function openBag() {
    $("#checkoutForm").classList.add("hidden");
    $("#orderReceipt").classList.add("hidden");
    $("#bagCheckoutArea").classList.remove("hidden");
    $("#bagItemsList").classList.remove("hidden");
    renderBag();
    $("#bagBackdrop").classList.remove("hidden");
    $("#bagDrawer").classList.remove("hidden");
  }

  function closeBag() {
    $("#bagBackdrop").classList.add("hidden");
    $("#bagDrawer").classList.add("hidden");
  }

  // Event Wiring
  function bindEvents() {
    $$("[data-nav]").forEach((el) => {
      el.addEventListener("click", () => navigateTo(el.dataset.nav));
    });

    // Sound toggle
    const syncSoundIcons = () => {
      $("#soundIconOn").classList.toggle("hidden", !AUDIO.isEnabled());
      $("#soundIconOff").classList.toggle("hidden", AUDIO.isEnabled());
    };
    syncSoundIcons();
    $("#soundToggleBtn").addEventListener("click", () => {
      AUDIO.toggle();
      syncSoundIcons();
      saveStorage();
      showToast(AUDIO.isEnabled() ? "المؤثرات الصوتية شغالة" : "تم كتم الصوت");
    });

    // Product modal actions
    $("#closeProductModal").addEventListener("click", closeProductModal);
    $("#productModal").addEventListener("click", (e) => {
      if (e.target.id === "productModal") closeProductModal();
    });

    $("#modalTryNowBtn").addEventListener("click", () => {
      const p = state.modalProduct;
      if (!p) return;
      const color = p.colors[state.modalColorIdx];
      const rk = addToFittingRack(p, color.hex, color.name, state.modalSize);
      closeProductModal();
      navigateTo("fitting");
      setTimeout(() => addLayerFromRack(rk), 220);
    });

    $("#modalAddBagBtn").addEventListener("click", () => {
      const p = state.modalProduct;
      if (!p) return;
      const color = p.colors[state.modalColorIdx];
      addToBag(p, color.hex, color.name, state.modalSize);
      closeProductModal();
    });

    // Fitting room toolbar
    $("#photoUploadInput").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) loadUserImageFile(file);
    });

    $$(".avatar-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mirrorAvatar = btn.dataset.avatar;
        state.mirrorPhotoURL = G.getAvatarDataURL(state.mirrorAvatar);
        renderFittingStudio();
      });
    });

    $$(".light-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mirrorLight = btn.dataset.light;
        renderFittingStudio();
      });
    });

    $("#openCameraBtn").addEventListener("click", openCameraModal);
    $("#closeCameraModal").addEventListener("click", closeCameraModal);
    $("#captureCameraBtn").addEventListener("click", captureCameraPhoto);

    $("#openCatalogQuickBtn").addEventListener("click", () => {
      renderQuickCatalog();
      $("#quickCatalogModal").classList.remove("hidden");
    });
    $("#closeQuickCatalogModal").addEventListener("click", () => {
      $("#quickCatalogModal").classList.add("hidden");
    });
    $$("#quickDeptTabs [data-qdept]").forEach((b) => {
      b.addEventListener("click", () => {
        state.quickDept = b.dataset.qdept;
        $$("#quickDeptTabs [data-qdept]").forEach((x) => x.classList.toggle("active", x === b));
        renderQuickCatalog();
      });
    });

    // Compare Before/After
    $("#compareToggleBtn").addEventListener("click", () => {
      state.comparing = !state.comparing;
      $("#beforeAfterLayer").classList.toggle("hidden", !state.comparing);
      $("#baAfterLabel").classList.toggle("hidden", !state.comparing);
      $("#beforeAfterSlider").classList.toggle("hidden", !state.comparing);
      $("#compareToggleBtn").textContent = state.comparing ? "إنهاء المقارنة" : "مقارنة قبل/بعد";
    });
    $("#beforeAfterSlider").addEventListener("input", (e) => {
      $("#beforeAfterLayer").style.width = `${100 - Number(e.target.value)}%`;
    });

    $("#clearMirrorBtn").addEventListener("click", () => {
      state.layers = [];
      state.selectedLayerId = null;
      renderMirrorLayers();
      renderLayerControls();
    });

    $("#addOutfitToBagBtn").addEventListener("click", () => {
      if (state.layers.length === 0) {
        showToast("ضيف قطعة واحدة على الأقل فوق المرايا الأول");
        return;
      }
      state.layers.forEach((ly) => {
        const p = findProduct(ly.productId);
        if (p) addToBag(p, ly.colorHex, ly.colorName, ly.size);
      });
      openBag();
    });

    $("#downloadLookBtn").addEventListener("click", downloadLookPNG);

    // Layer sliders & buttons
    $("#scaleSlider").addEventListener("input", (e) => {
      const ly = getSelectedLayer();
      if (!ly) return;
      ly.scale = Number(e.target.value) / 100;
      $("#scaleVal").textContent = `${e.target.value}%`;
      renderMirrorLayers();
    });
    $("#rotateSlider").addEventListener("input", (e) => {
      const ly = getSelectedLayer();
      if (!ly) return;
      ly.rotate = Number(e.target.value);
      $("#rotateVal").textContent = `${e.target.value}°`;
      renderMirrorLayers();
    });
    $("#opacitySlider").addEventListener("input", (e) => {
      const ly = getSelectedLayer();
      if (!ly) return;
      ly.opacity = Number(e.target.value) / 100;
      $("#opacityVal").textContent = `${e.target.value}%`;
      renderMirrorLayers();
    });
    $("#flipLayerBtn").addEventListener("click", () => {
      const ly = getSelectedLayer();
      if (!ly) return;
      ly.flip = !ly.flip;
      renderMirrorLayers();
    });
    $("#bringFrontBtn").addEventListener("click", () => {
      const ly = getSelectedLayer();
      if (!ly) return;
      ly.z = ++state.zCounter;
      renderMirrorLayers();
    });
    $("#sendBackBtn").addEventListener("click", () => {
      const ly = getSelectedLayer();
      if (!ly) return;
      ly.z = Math.max(1, Math.min(...state.layers.map((x) => x.z)) - 1);
      renderMirrorLayers();
    });
    $("#centerLayerBtn").addEventListener("click", () => {
      const ly = getSelectedLayer();
      if (!ly) return;
      const p = findProduct(ly.productId);
      ly.x = 50;
      ly.y = p.tryOn.y;
      ly.rotate = 0;
      renderMirrorLayers();
      renderLayerControls();
    });
    $("#addSelectedLayerToBagBtn").addEventListener("click", () => {
      const ly = getSelectedLayer();
      if (!ly) return;
      const p = findProduct(ly.productId);
      addToBag(p, ly.colorHex, ly.colorName, ly.size);
    });
    $("#removeLayerBtn").addEventListener("click", () => {
      state.layers = state.layers.filter((l) => l.id !== state.selectedLayerId);
      state.selectedLayerId = state.layers[state.layers.length - 1]?.id || null;
      renderMirrorLayers();
      renderLayerControls();
    });

    // Click empty mirror canvas to deselect
    $("#mirrorCanvasArea").addEventListener("pointerdown", (e) => {
      if (e.target.id === "mirrorCanvasArea" || e.target.id === "mirrorGarmentsLayer") {
        state.selectedLayerId = null;
        renderMirrorLayers();
        renderLayerControls();
      }
    });

    // Bag Drawer
    $("#openBagBtn").addEventListener("click", openBag);
    $("#closeBagBtn").addEventListener("click", closeBag);
    $("#bagBackdrop").addEventListener("click", closeBag);

    $("#proceedCheckoutBtn").addEventListener("click", () => {
      $("#bagCheckoutArea").classList.add("hidden");
      $("#bagItemsList").classList.add("hidden");
      $("#checkoutForm").classList.remove("hidden");
    });

    $("#backToBagBtn").addEventListener("click", () => {
      $("#checkoutForm").classList.add("hidden");
      $("#bagCheckoutArea").classList.remove("hidden");
      $("#bagItemsList").classList.remove("hidden");
    });

    $("#checkoutForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#custName").value.trim();
      const phone = $("#custPhone").value.trim();
      const city = $("#custCity").value;
      const method = document.querySelector("input[name='payMethod']:checked").value;
      const code = `BRV-${Math.floor(1000 + Math.random() * 9000)}`;
      const orderSummary = state.bag
        .map((it) => {
          const p = findProduct(it.productId);
          return p ? `${p.name} (${it.colorName} / ${it.size}) ×${it.qty}` : "";
        })
        .filter(Boolean)
        .join("، ");
      const wa = (DATA.settings.whatsapp || "").replace(/[^\d]/g, "");
      $("#receiptOrderCode").textContent = `رقم الطلب التجريبي: #${code}`;
      $("#receiptDetails").innerHTML = `شكرًا يا ${name}! تم تسجيل طلب محاكاة للتوصيل إلى ${city} (${method}).${
        wa
          ? `<br /><br /><a href="https://wa.me/${wa}?text=${encodeURIComponent(
              `طلب جديد #${code}\nالاسم: ${name}\nالموبايل: ${phone}\nالمحافظة: ${city}\nالدفع: ${method}\nالمنتجات: ${orderSummary}`
            )}" target="_blank" rel="noopener" style="color:var(--gold-bright);font-weight:700;text-decoration:underline;">ابعت الطلب فورًا على واتساب المتجر</a>`
          : ""
      }`;
      state.bag = [];
      saveStorage();
      updateBadges();
      AUDIO.success();
      $("#checkoutForm").classList.add("hidden");
      $("#orderReceipt").classList.remove("hidden");
    });

    $("#finishReceiptBtn").addEventListener("click", () => {
      closeBag();
      navigateTo("lobby");
    });
  }

  // Boot
  applyBranding();
  loadStorage();
  renderLobbyPreviews();
  updateBadges();
  bindEvents();
  initDropZones();
  initParallax();
})();
