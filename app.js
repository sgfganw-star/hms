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
        storeSub: "BROVA VIRTUAL MALL",
        heroTitle: "ادخل المول الافتراضي،\nاتمشّى في الممرات واختار بإيدك",
        heroDesc:
          "هتبدأ قدّام باب المحل الزجاجي. بمجرد ما تمشي لقدّام الباب هيفتح، وهتلاقي الممر الرئيسي متفرّع لكل الأقسام: رجالي، حريمي، أولاد، بنات، أطفال، وغرفة البروفة في آخر الممر.",
        currency: "ج.م",
        accentColor: "#dab36c",
        shippingFee: 60,
        freeShippingThreshold: 1500,
        whatsapp: ""
      },
      BASE_DATA.settings || {},
      (customOverride && customOverride.settings) || {}
    ),
    departments: Object.assign(
      {},
      BASE_DATA.departments || {},
      (customOverride && customOverride.departments) || {}
    ),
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
  const DEPT_ORDER = ["men", "women", "boys", "girls", "kids"];

  const state = {
    mode: "world", // world | catalog | fitting
    catalogDept: "all",
    catalogCategory: "all",
    quickDept: "all",
    rack: [],
    bag: [],
    mirrorPhotoURL: G.getAvatarDataURL("man"),
    mirrorAvatar: "man",
    mirrorLight: "studio",
    layers: [],
    selectedLayerId: null,
    comparing: false,
    modalProduct: null,
    modalColorIdx: 0,
    modalSize: "",
    cameraStream: null,
    zCounter: 40
  };

  let world = null;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  function formatMoney(n) {
    return `${Number(n).toLocaleString("en-US")} ${CURRENCY}`;
  }

  function findProduct(id) {
    return DATA.products.find((p) => p.id === id);
  }

  function deptLabel(id) {
    return DATA.departments[id]?.title || id;
  }

  function renderProductVisual(item, colorHex, opts = {}) {
    const imgSrc = item.imageDataURL || item.imageUrl;
    if (imgSrc) {
      return `<img src="${imgSrc}" alt="${item.name}" class="garment-photo-img" draggable="false" />`;
    }
    return G.renderSVG(item, colorHex, opts);
  }

  function applyBranding() {
    document.title = `${DATA.settings.storeName} | ${DATA.settings.storeSub}`;
    $("#brandNameEl").textContent = DATA.settings.storeName;
    $("#brandSubEl").textContent = DATA.settings.storeSub;
    $("#lobbyHeroTitle").innerHTML = String(DATA.settings.heroTitle || "").replace(/\n/g, "<br />");
    $("#lobbyHeroDesc").textContent = DATA.settings.heroDesc;
    if (DATA.settings.accentColor) {
      document.documentElement.style.setProperty("--gold", DATA.settings.accentColor);
      document.documentElement.style.setProperty("--gold-bright", DATA.settings.accentColor);
    }

    // Update dynamic corridor button labels from flexible template
    const strip = $("#walkDeptStrip");
    if (strip) {
      strip.innerHTML = `
        <button data-walk="plaza">الباب</button>
        ${DEPT_ORDER.map((id) => `<button data-walk="${id}">${deptLabel(id)}</button>`).join("")}
        <button data-walk="fitting_portal" class="accent-walk">🪞 غرفة البروفة</button>
      `;
    }
    const rq = $("#radarQuickLinks");
    if (rq) {
      rq.innerHTML = `
        ${DEPT_ORDER.map((id) => `<button data-walk="${id}">${deptLabel(id).replace(/^قسم\s+/, "")}</button>`).join("")}
        <button data-walk="fitting_portal" class="gold-chip">البروفة</button>
      `;
    }
    bindWalkButtons();
  }

  function showToast(msg) {
    const stack = $("#toastStack");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => el.remove(), 2900);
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
      const sb = localStorage.getItem(STORAGE_KEY_BAG);
      const sr = localStorage.getItem(STORAGE_KEY_RACK);
      const ss = localStorage.getItem(STORAGE_KEY_SOUND);
      if (sb) state.bag = JSON.parse(sb);
      if (sr) state.rack = JSON.parse(sr);
      if (ss === "0") AUDIO.setEnabled(false);
    } catch (_) {}

    // Keep only rack/bag items that still exist in current template data
    state.rack = state.rack.filter((r) => Boolean(findProduct(r.productId)));
    state.bag = state.bag.filter((b) => Boolean(findProduct(b.productId)));

    if (state.rack.length === 0 && DATA.products.length > 0) {
      DATA.products.slice(0, 3).forEach((p) => {
        state.rack.push({
          uid: `rk_${p.id}_init`,
          productId: p.id,
          colorHex: p.colors?.[0]?.hex || "#222",
          colorName: p.colors?.[0]?.name || "أساسي",
          size: p.sizes?.[Math.min(1, p.sizes.length - 1)] || "M"
        });
      });
    }
  }

  function updateBadges() {
    $("#rackCountBadge").textContent = state.rack.length;
    const totalQty = state.bag.reduce((s, i) => s + i.qty, 0);
    $("#bagCountBadge").textContent = totalQty;
    $("#bagSubtext").textContent = `${totalQty} قطع مختارة`;
  }

  function switchMode(mode) {
    state.mode = mode;
    $("#app").className = `app-shell mode-${mode}`;
    $$(".room-view").forEach((v) => v.classList.remove("active"));
    $$(".room-tab").forEach((t) => t.classList.toggle("active", t.dataset.mode === mode));

    if (world) world.setActive(mode === "world");

    if (mode === "world") {
      $("#view-world").classList.add("active");
    } else if (mode === "catalog") {
      $("#view-catalog").classList.add("active");
      renderCatalog();
    } else if (mode === "fitting") {
      $("#view-fitting").classList.add("active");
      renderFittingStudio();
    }
    AUDIO.roomEnter();
  }

  function bindWalkButtons() {
    $$("[data-walk]").forEach((btn) => {
      if (btn._walkBound) return;
      btn._walkBound = true;
      btn.addEventListener("click", () => {
        const zoneId = btn.dataset.walk;
        $("#entranceOverlay").classList.add("hidden");
        if (state.mode !== "world") switchMode("world");
        if (world && world.supported) {
          world.walkToZone(zoneId);
        } else {
          state.catalogDept = DEPT_ORDER.includes(zoneId) ? zoneId : "all";
          switchMode("catalog");
        }
      });
    });
  }

  // ==================== 3D WORLD INIT ====================
  function initWorld3D() {
    const canvas = $("#worldCanvas");
    const radar = $("#radarCanvas");
    if (!window.BrovaWorld3D) return;

    world = window.BrovaWorld3D.createEngine({
      canvas,
      radarCanvas: radar,
      audio: AUDIO,
      garmentsLib: G,
      getStoreData: () => DATA,
      onZoneChange(zn) {
        $("#zoneLabel").textContent = zn.label;
        $("#zoneDot").style.background = zn.color || "#dab36c";
        $("#zoneDot").style.boxShadow = `0 0 10px ${zn.color || "#dab36c"}`;
        $$("#walkDeptStrip button").forEach((b) =>
          b.classList.toggle("active-zone", b.dataset.walk === zn.id)
        );
      },
      onTargetChange(target) {
        const prompt = $("#interactPrompt");
        const ch = $("#fpsCrosshair");
        if (!target) {
          prompt.classList.add("hidden");
          ch.classList.remove("locked-target");
          return;
        }
        $("#interactName").textContent = target.name;
        $("#interactMeta").textContent = target.priceText;
        prompt.classList.remove("hidden");
        ch.classList.add("locked-target");
      },
      onInteractGarment(pid) {
        openProductModal(pid);
      },
      onOpenFitting() {
        switchMode("fitting");
      }
    });

    if (!world.supported) {
      showToast("المتصفح لا يدعم WebGL — تم تحويلك لعرض الأقسام السريع");
      switchMode("catalog");
      return;
    }

    // On-screen turn buttons
    $("#turnLeftBtn").addEventListener("click", () => world.turnBy(0.45));
    $("#turnRightBtn").addEventListener("click", () => world.turnBy(-0.45));

    // Touch / drag virtual joystick
    const joy = $("#touchJoystick");
    const knob = $("#joystickKnob");
    let joyActive = false;
    function updateJoy(clientX, clientY) {
      const r = joy.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const maxR = r.width * 0.36;
      const dx = Math.max(-maxR, Math.min(maxR, clientX - cx));
      const dy = Math.max(-maxR, Math.min(maxR, clientY - cy));
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      world.setJoystick(dx / maxR, dy / maxR);
    }
    joy.addEventListener("pointerdown", (e) => {
      joyActive = true;
      joy.setPointerCapture(e.pointerId);
      updateJoy(e.clientX, e.clientY);
    });
    joy.addEventListener("pointermove", (e) => {
      if (joyActive) updateJoy(e.clientX, e.clientY);
    });
    joy.addEventListener("pointerup", () => {
      joyActive = false;
      knob.style.transform = "translate(0, 0)";
      world.setJoystick(0, 0);
    });
  }

  // ==================== VIEW 2: QUICK CATALOG ====================
  function renderCatalog() {
    const depBar = $("#catalogDeptPills");
    depBar.innerHTML = [
      `<button class="filter-chip ${state.catalogDept === "all" ? "active" : ""}" data-cdept="all">الكل (${DATA.products.length})</button>`,
      ...DEPT_ORDER.map((id) => {
        const cnt = DATA.products.filter((p) => p.dept === id).length;
        return `<button class="filter-chip ${state.catalogDept === id ? "active" : ""}" data-cdept="${id}">${deptLabel(id)} (${cnt})</button>`;
      })
    ].join("");
    depBar.querySelectorAll("[data-cdept]").forEach((b) => {
      b.addEventListener("click", () => {
        state.catalogDept = b.dataset.cdept;
        state.catalogCategory = "all";
        renderCatalog();
      });
    });

    const catBar = $("#catalogCategoryFilters");
    const catOpts = [
      { id: "all", label: "كل الأنواع" },
      { id: "outer", label: "جواكت وبليزر" },
      { id: "top", label: "هوديز وتيشيرت وبلوزات" },
      { id: "dress", label: "فساتين وعبايات" },
      { id: "bottom", label: "بناطيل وجيب" }
    ];
    catBar.innerHTML = catOpts
      .map(
        (c) =>
          `<button class="filter-chip ${state.catalogCategory === c.id ? "active" : ""}" data-ccat="${c.id}">${c.label}</button>`
      )
      .join("");
    catBar.querySelectorAll("[data-ccat]").forEach((b) => {
      b.addEventListener("click", () => {
        state.catalogCategory = b.dataset.ccat;
        renderCatalog();
      });
    });

    const items = DATA.products.filter(
      (p) =>
        (state.catalogDept === "all" || p.dept === state.catalogDept) &&
        (state.catalogCategory === "all" || p.category === state.catalogCategory)
    );

    const grid = $("#catalogGrid");
    if (items.length === 0) {
      grid.innerHTML = `<div class="controls-empty" style="grid-column:1/-1"><p>مفيش منتجات في القسم ده حاليًا — تقدر ترفع منتجاتك من <a href="admin.html" style="color:var(--gold-bright);text-decoration:underline">لوحة القالب</a>.</p></div>`;
      return;
    }
    grid.innerHTML = items
      .map((p) => {
        const dots = (p.colors || [])
          .slice(0, 4)
          .map((c) => `<span style="background:${c.hex}" title="${c.name}"></span>`)
          .join("");
        return `
          <article class="catalog-card" data-product-id="${p.id}">
            <div class="catalog-thumb">${renderProductVisual(p, p.colors?.[0]?.hex || "#333", { uid: `cat_${p.id}` })}</div>
            <strong>${p.name}</strong>
            <div class="catalog-meta">
              <span>${formatMoney(p.price)}</span>
              <span class="rack-dots">${dots}</span>
            </div>
            <small style="color:var(--text-muted);font-size:0.74rem">${deptLabel(p.dept)}</small>
          </article>
        `;
      })
      .join("");
    grid.querySelectorAll("[data-product-id]").forEach((c) => {
      c.addEventListener("click", () => openProductModal(c.dataset.productId));
    });
  }

  // ==================== PRODUCT MODAL ====================
  function openProductModal(productId) {
    const p = findProduct(productId);
    if (!p) return;
    AUDIO.hangerPick();
    state.modalProduct = p;
    state.modalColorIdx = 0;
    state.modalSize = p.sizes?.[Math.min(1, p.sizes.length - 1)] || "M";
    $("#modalDeptTag").textContent = deptLabel(p.dept);
    $("#modalProductTitle").textContent = p.name;
    $("#modalProductPrice").textContent = formatMoney(p.price);
    $("#modalProductDesc").textContent = p.desc || "";
    $("#modalMeta").innerHTML = `<strong>الخامة:</strong> ${p.fabric || "—"}<br /><strong>القصّة:</strong> ${p.fit || "—"}`;
    renderModalSelections();
    $("#productModal").classList.remove("hidden");
  }

  function renderModalSelections() {
    const p = state.modalProduct;
    if (!p) return;
    const color = p.colors?.[state.modalColorIdx] || { name: "أساسي", hex: "#333" };
    $("#modalGarmentPreview").innerHTML = renderProductVisual(p, color.hex, {
      uid: `modal_${p.id}_${state.modalColorIdx}`
    });
    const sw = $("#modalSwatches");
    sw.innerHTML = (p.colors || [])
      .map(
        (c, i) =>
          `<button class="swatch-btn ${i === state.modalColorIdx ? "active" : ""}" style="background:${c.hex}" title="${c.name}" data-cidx="${i}"></button>`
      )
      .join("");
    sw.querySelectorAll("[data-cidx]").forEach((b) =>
      b.addEventListener("click", () => {
        state.modalColorIdx = Number(b.dataset.cidx);
        renderModalSelections();
      })
    );
    const sz = $("#modalSizes");
    sz.innerHTML = (p.sizes || ["M", "L"])
      .map(
        (s) =>
          `<button class="size-btn ${s === state.modalSize ? "active" : ""}" data-sz="${s}">${s}</button>`
      )
      .join("");
    sz.querySelectorAll("[data-sz]").forEach((b) =>
      b.addEventListener("click", () => {
        state.modalSize = b.dataset.sz;
        renderModalSelections();
      })
    );
  }

  function closeProductModal() {
    $("#productModal").classList.add("hidden");
    state.modalProduct = null;
  }

  // ==================== FITTING ROOM STUDIO ====================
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

  function renderFittingStudio() {
    $("#mirrorUserPhoto").src = state.mirrorPhotoURL;
    $("#mirrorBeforePhoto").src = state.mirrorPhotoURL;
    $("#mirrorFrame").className = `mirror-frame light-${state.mirrorLight}`;
    $$(".avatar-chip").forEach((b) => b.classList.toggle("active", b.dataset.avatar === state.mirrorAvatar));
    $$(".light-chip").forEach((b) => b.classList.toggle("active", b.dataset.light === state.mirrorLight));
    renderStudioRack();
    renderMirrorLayers();
    renderLayerControls();
  }

  function renderStudioRack() {
    const list = $("#studioRackList");
    if (state.rack.length === 0) {
      list.innerHTML = `<div class="controls-empty"><p>الرف فاضي حاليًا. اضغط «+ أضف قطع» أو ارجع للمول 3D.</p></div>`;
      return;
    }
    list.innerHTML = state.rack
      .map((r) => {
        const p = findProduct(r.productId);
        if (!p) return "";
        return `
          <div class="studio-rack-item" data-rack-uid="${r.uid}">
            <div class="studio-rack-thumb">${renderProductVisual(p, r.colorHex, { includeHanger: false, uid: `sth_${r.uid}` })}</div>
            <div class="studio-rack-info"><strong>${p.name}</strong><small>${r.colorName} • ${r.size}</small></div>
            <button class="remove-rack-x" data-del-rack="${r.uid}">×</button>
          </div>`;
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
      y: p.tryOn?.y ?? 45,
      scale: p.tryOn?.scale ?? 0.76,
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
        if (!p) return "";
        const flipX = ly.flip ? -1 : 1;
        return `
          <div class="tryon-item ${ly.id === state.selectedLayerId ? "selected" : ""}" data-layer-id="${ly.id}"
            style="left:${ly.x}%;top:${ly.y}%;z-index:${ly.z};opacity:${ly.opacity};transform:translate(-50%,-50%) scale(${ly.scale * flipX},${ly.scale}) rotate(${ly.rotate}deg);">
            ${renderProductVisual(p, ly.colorHex, { includeHanger: false, uid: `mir_${ly.id}` })}
            <span class="tryon-resize-handle"></span>
          </div>`;
      })
      .join("");
    container.querySelectorAll(".tryon-item").forEach((el) => bindLayerInteractions(el, el.dataset.layerId));
    renderActiveLayersMiniList();
  }

  function bindLayerInteractions(el, layerId) {
    el.addEventListener("pointerdown", (e) => {
      if (state.comparing) return;
      e.stopPropagation();
      const layer = state.layers.find((l) => l.id === layerId);
      if (!layer) return;
      state.selectedLayerId = layerId;
      $$(".tryon-item").forEach((n) => n.classList.toggle("selected", n.dataset.layerId === layerId));
      renderLayerControls();
      const rect = $("#mirrorCanvasArea").getBoundingClientRect();
      const isResize = e.target.classList.contains("tryon-resize-handle");
      const sx = e.clientX, sy = e.clientY, ox = layer.x, oy = layer.y, os = layer.scale;
      el.setPointerCapture(e.pointerId);
      function onMove(ev) {
        if (isResize) {
          const delta = (ev.clientY - sy) / 180 + (sx - ev.clientX) / 180;
          layer.scale = Math.max(0.35, Math.min(1.8, os + delta));
          $("#scaleSlider").value = Math.round(layer.scale * 100);
          $("#scaleVal").textContent = `${Math.round(layer.scale * 100)}%`;
        } else {
          layer.x = Math.max(8, Math.min(92, ox + ((ev.clientX - sx) / rect.width) * 100));
          layer.y = Math.max(8, Math.min(92, oy + ((ev.clientY - sy) / rect.height) * 100));
        }
        const fx = layer.flip ? -1 : 1;
        el.style.left = `${layer.x}%`;
        el.style.top = `${layer.y}%`;
        el.style.transform = `translate(-50%,-50%) scale(${layer.scale * fx},${layer.scale}) rotate(${layer.rotate}deg)`;
      }
      function onUp() {
        el.releasePointerCapture(e.pointerId);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
      }
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
    });
  }

  function getSelectedLayer() {
    return state.layers.find((l) => l.id === state.selectedLayerId) || null;
  }

  function renderLayerControls() {
    const ly = getSelectedLayer();
    $("#layerControlsEmpty").classList.toggle("hidden", Boolean(ly));
    $("#layerControlsBody").classList.toggle("hidden", !ly);
    if (!ly) {
      $("#selectedLayerLabel").textContent = "اختار قطعة فوق المرايا لتعديلها";
      return;
    }
    const p = findProduct(ly.productId);
    $("#selectedLayerLabel").textContent = `${p.name} • ${ly.colorName}`;
    $("#scaleSlider").value = Math.round(ly.scale * 100);
    $("#scaleVal").textContent = `${Math.round(ly.scale * 100)}%`;
    $("#rotateSlider").value = ly.rotate;
    $("#rotateVal").textContent = `${ly.rotate}°`;
    $("#opacitySlider").value = Math.round(ly.opacity * 100);
    $("#opacityVal").textContent = `${Math.round(ly.opacity * 100)}%`;

    const sw = $("#layerSwatches");
    sw.innerHTML = (p.colors || [])
      .map(
        (c) =>
          `<button class="swatch-btn ${c.hex === ly.colorHex ? "active" : ""}" style="background:${c.hex}" data-hex="${c.hex}" data-name="${c.name}"></button>`
      )
      .join("");
    sw.querySelectorAll("[data-hex]").forEach((b) =>
      b.addEventListener("click", () => {
        ly.colorHex = b.dataset.hex;
        ly.colorName = b.dataset.name;
        renderMirrorLayers();
        renderLayerControls();
      })
    );
    const sz = $("#layerSizes");
    sz.innerHTML = (p.sizes || ["M", "L"])
      .map((s) => `<button class="size-btn ${s === ly.size ? "active" : ""}" data-sz="${s}">${s}</button>`)
      .join("");
    sz.querySelectorAll("[data-sz]").forEach((b) =>
      b.addEventListener("click", () => {
        ly.size = b.dataset.sz;
        renderLayerControls();
      })
    );
  }

  function renderActiveLayersMiniList() {
    const box = $("#activeLayersList");
    if (state.layers.length === 0) {
      box.innerHTML = `<div style="font-size:0.74rem;color:var(--text-muted)">مفيش طبقات فوق الصورة لسه.</div>`;
      return;
    }
    box.innerHTML = state.layers
      .slice()
      .sort((a, b) => b.z - a.z)
      .map((ly) => {
        const p = findProduct(ly.productId);
        return `<button class="layer-chip-row ${ly.id === state.selectedLayerId ? "active" : ""}" data-pick-ly="${ly.id}"><span>${p.name}</span><span style="width:11px;height:11px;border-radius:50%;background:${ly.colorHex}"></span></button>`;
      })
      .join("");
    box.querySelectorAll("[data-pick-ly]").forEach((b) =>
      b.addEventListener("click", () => {
        state.selectedLayerId = b.dataset.pickLy;
        renderMirrorLayers();
        renderLayerControls();
      })
    );
  }

  function loadUserImageFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      state.mirrorPhotoURL = reader.result;
      state.mirrorAvatar = "custom";
      renderFittingStudio();
      AUDIO.shutter();
      showToast("تم رفع صورتك بنجاح!");
    };
    reader.readAsDataURL(file);
  }

  async function openCameraModal() {
    $("#cameraModal").classList.remove("hidden");
    $("#cameraError").classList.add("hidden");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      state.cameraStream = stream;
      $("#cameraVideo").srcObject = stream;
    } catch (_) {
      $("#cameraError").textContent = "تعذر تشغيل الكاميرا — تقدر تستخدم زر «ارفع صورتك».";
      $("#cameraError").classList.remove("hidden");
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
    const v = $("#cameraVideo");
    if (!v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext("2d");
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(v, 0, 0, c.width, c.height);
    state.mirrorPhotoURL = c.toDataURL("image/jpeg", 0.92);
    state.mirrorAvatar = "custom";
    AUDIO.shutter();
    closeCameraModal();
    renderFittingStudio();
  }

  function loadImage(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => res(img);
      img.onerror = rej;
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
    try {
      const base = await loadImage(state.mirrorPhotoURL);
      const ir = base.width / base.height, cr = outW / outH;
      let dw = outW, dh = outH, dx = 0;
      if (ir > cr) { dw = outH * ir; dx = (outW - dw) / 2; }
      else { dh = outW / ir; }
      ctx.drawImage(base, dx, 0, dw, dh);
    } catch (_) {
      ctx.fillStyle = "#dfe4ea";
      ctx.fillRect(0, 0, outW, outH);
    }
    const sf = outW / Math.max(1, areaRect.width);
    for (const ly of state.layers.slice().sort((a, b) => a.z - b.z)) {
      const p = findProduct(ly.productId);
      if (!p) continue;
      const img = await loadImage(p.imageDataURL || p.imageUrl || G.getDataURL(p, ly.colorHex));
      const w = 210 * ly.scale * sf, h = 244 * ly.scale * sf;
      ctx.save();
      ctx.globalAlpha = ly.opacity;
      ctx.translate((ly.x / 100) * outW, (ly.y / 100) * outH);
      ctx.rotate((ly.rotate * Math.PI) / 180);
      if (ly.flip) ctx.scale(-1, 1);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
    ctx.fillStyle = "rgba(15,17,22,0.72)";
    ctx.fillRect(outW - 224, outH - 50, 208, 36);
    ctx.fillStyle = "#f0d091";
    ctx.font = "bold 17px Cairo, Tahoma, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`${DATA.settings.storeName} | Virtual Mall`, outW - 26, outH - 26);
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `brova-look-${Date.now()}.png`;
    a.click();
    showToast("تم حفظ صورتك بالإطلالة الجديدة!");
  }

  function renderQuickCatalog() {
    const items = DATA.products.filter((p) => state.quickDept === "all" || p.dept === state.quickDept);
    $("#quickCatalogGrid").innerHTML = items
      .map(
        (p) =>
          `<button class="quick-item-card" data-qadd="${p.id}">${renderProductVisual(p, p.colors?.[0]?.hex || "#333", { includeHanger: false, uid: `q_${p.id}` })}<strong>${p.name}</strong><small>${formatMoney(p.price)}</small></button>`
      )
      .join("");
    $("#quickCatalogGrid").querySelectorAll("[data-qadd]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const p = findProduct(btn.dataset.qadd);
        const rk = addToFittingRack(p, p.colors?.[0]?.hex || "#333", p.colors?.[0]?.name || "أساسي", p.sizes?.[0] || "M");
        addLayerFromRack(rk);
        renderStudioRack();
        $("#quickCatalogModal").classList.add("hidden");
      })
    );
  }

  // ==================== BAG & CHECKOUT ====================
  function addToBag(product, colorHex, colorName, size) {
    const key = `${product.id}_${colorHex}_${size}`;
    const ex = state.bag.find((i) => i.key === key);
    if (ex) ex.qty += 1;
    else state.bag.push({ key, productId: product.id, colorHex, colorName, size, qty: 1 });
    AUDIO.success();
    saveStorage();
    updateBadges();
    showToast(`اتضافت «${product.name}» للسلة`);
  }

  function renderBag() {
    const list = $("#bagItemsList");
    if (state.bag.length === 0) {
      list.innerHTML = `<div class="controls-empty"><div class="empty-icon">🛍️</div><p>سلتك فاضية حاليًا — اتمشّى في المول واختار قطعك.</p></div>`;
    } else {
      list.innerHTML = state.bag
        .map((it) => {
          const p = findProduct(it.productId);
          if (!p) return "";
          return `<div class="bag-item-row"><div class="bag-item-thumb">${renderProductVisual(p, it.colorHex, { includeHanger: false, uid: `bg_${it.key}` })}</div><div class="bag-item-body"><strong>${p.name}</strong><div class="bag-item-meta">${it.colorName} • ${it.size}</div><div class="bag-item-actions"><div class="qty-box"><button data-dec="${it.key}">−</button><span>${it.qty}</span><button data-inc="${it.key}">+</button></div><strong>${formatMoney(p.price * it.qty)}</strong></div></div></div>`;
        })
        .join("");
      list.querySelectorAll("[data-inc]").forEach((b) =>
        b.addEventListener("click", () => {
          const it = state.bag.find((i) => i.key === b.dataset.inc);
          if (it) it.qty += 1;
          saveStorage(); updateBadges(); renderBag();
        })
      );
      list.querySelectorAll("[data-dec]").forEach((b) =>
        b.addEventListener("click", () => {
          const idx = state.bag.findIndex((i) => i.key === b.dataset.dec);
          if (idx > -1) { state.bag[idx].qty -= 1; if (state.bag[idx].qty <= 0) state.bag.splice(idx, 1); }
          saveStorage(); updateBadges(); renderBag();
        })
      );
    }
    const sub = state.bag.reduce((s, it) => s + (findProduct(it.productId)?.price || 0) * it.qty, 0);
    const ship = sub === 0 || sub >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    $("#shippingMeterFill").style.width = `${Math.min(100, (sub / Math.max(1, FREE_SHIPPING_THRESHOLD)) * 100)}%`;
    $("#shippingMeterText").textContent =
      sub >= FREE_SHIPPING_THRESHOLD ? "مبروك! حصلت على شحن مجاني 🎉" : `ضيف بقيمة ${formatMoney(FREE_SHIPPING_THRESHOLD - sub)} للشحن المجاني`;
    $("#bagSubtotal").textContent = formatMoney(sub);
    $("#bagShipping").textContent = ship === 0 ? "مجاني" : formatMoney(ship);
    $("#bagTotal").textContent = formatMoney(sub + ship);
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

  function bindEvents() {
    $$("[data-mode]").forEach((el) => el.addEventListener("click", () => switchMode(el.dataset.mode)));

    $("#enterMallBtn").addEventListener("click", () => {
      $("#entranceOverlay").classList.add("hidden");
      if (world && world.supported) world.enterStoreNow();
    });

    const syncSound = () => {
      $("#soundIconOn").classList.toggle("hidden", !AUDIO.isEnabled());
      $("#soundIconOff").classList.toggle("hidden", AUDIO.isEnabled());
    };
    syncSound();
    $("#soundToggleBtn").addEventListener("click", () => {
      AUDIO.toggle();
      syncSound();
      saveStorage();
    });

    $("#closeProductModal").addEventListener("click", closeProductModal);
    $("#productModal").addEventListener("click", (e) => { if (e.target.id === "productModal") closeProductModal(); });
    $("#modalTryNowBtn").addEventListener("click", () => {
      const p = state.modalProduct; if (!p) return;
      const c = p.colors?.[state.modalColorIdx] || { name: "أساسي", hex: "#333" };
      const rk = addToFittingRack(p, c.hex, c.name, state.modalSize);
      closeProductModal();
      switchMode("fitting");
      setTimeout(() => addLayerFromRack(rk), 160);
    });
    $("#modalAddBagBtn").addEventListener("click", () => {
      const p = state.modalProduct; if (!p) return;
      const c = p.colors?.[state.modalColorIdx] || { name: "أساسي", hex: "#333" };
      addToBag(p, c.hex, c.name, state.modalSize);
      closeProductModal();
    });

    $("#photoUploadInput").addEventListener("change", (e) => {
      const f = e.target.files?.[0];
      if (f) loadUserImageFile(f);
    });
    $$(".avatar-chip").forEach((b) =>
      b.addEventListener("click", () => {
        state.mirrorAvatar = b.dataset.avatar;
        state.mirrorPhotoURL = G.getAvatarDataURL(state.mirrorAvatar);
        renderFittingStudio();
      })
    );
    $$(".light-chip").forEach((b) =>
      b.addEventListener("click", () => { state.mirrorLight = b.dataset.light; renderFittingStudio(); })
    );
    $("#openCameraBtn").addEventListener("click", openCameraModal);
    $("#closeCameraModal").addEventListener("click", closeCameraModal);
    $("#captureCameraBtn").addEventListener("click", captureCameraPhoto);

    $("#openCatalogQuickBtn").addEventListener("click", () => { renderQuickCatalog(); $("#quickCatalogModal").classList.remove("hidden"); });
    $("#closeQuickCatalogModal").addEventListener("click", () => $("#quickCatalogModal").classList.add("hidden"));
    $$("#quickDeptTabs [data-qdept]").forEach((b) =>
      b.addEventListener("click", () => {
        state.quickDept = b.dataset.qdept;
        $$("#quickDeptTabs [data-qdept]").forEach((x) => x.classList.toggle("active", x === b));
        renderQuickCatalog();
      })
    );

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
    $("#clearMirrorBtn").addEventListener("click", () => { state.layers = []; state.selectedLayerId = null; renderMirrorLayers(); renderLayerControls(); });
    $("#addOutfitToBagBtn").addEventListener("click", () => {
      if (state.layers.length === 0) return showToast("ضيف قطعة فوق المرايا الأول");
      state.layers.forEach((ly) => { const p = findProduct(ly.productId); if (p) addToBag(p, ly.colorHex, ly.colorName, ly.size); });
      openBag();
    });
    $("#downloadLookBtn").addEventListener("click", downloadLookPNG);

    $("#scaleSlider").addEventListener("input", (e) => {
      const ly = getSelectedLayer(); if (!ly) return;
      ly.scale = Number(e.target.value) / 100; $("#scaleVal").textContent = `${e.target.value}%`; renderMirrorLayers();
    });
    $("#rotateSlider").addEventListener("input", (e) => {
      const ly = getSelectedLayer(); if (!ly) return;
      ly.rotate = Number(e.target.value); $("#rotateVal").textContent = `${e.target.value}°`; renderMirrorLayers();
    });
    $("#opacitySlider").addEventListener("input", (e) => {
      const ly = getSelectedLayer(); if (!ly) return;
      ly.opacity = Number(e.target.value) / 100; $("#opacityVal").textContent = `${e.target.value}%`; renderMirrorLayers();
    });
    $("#flipLayerBtn").addEventListener("click", () => { const ly = getSelectedLayer(); if (ly) { ly.flip = !ly.flip; renderMirrorLayers(); } });
    $("#bringFrontBtn").addEventListener("click", () => { const ly = getSelectedLayer(); if (ly) { ly.z = ++state.zCounter; renderMirrorLayers(); } });
    $("#sendBackBtn").addEventListener("click", () => { const ly = getSelectedLayer(); if (ly) { ly.z = Math.max(1, Math.min(...state.layers.map((x) => x.z)) - 1); renderMirrorLayers(); } });
    $("#centerLayerBtn").addEventListener("click", () => {
      const ly = getSelectedLayer(); if (!ly) return;
      const p = findProduct(ly.productId); ly.x = 50; ly.y = p.tryOn?.y ?? 45; ly.rotate = 0; renderMirrorLayers(); renderLayerControls();
    });
    $("#addSelectedLayerToBagBtn").addEventListener("click", () => { const ly = getSelectedLayer(); if (ly) addToBag(findProduct(ly.productId), ly.colorHex, ly.colorName, ly.size); });
    $("#removeLayerBtn").addEventListener("click", () => {
      state.layers = state.layers.filter((l) => l.id !== state.selectedLayerId);
      state.selectedLayerId = state.layers[state.layers.length - 1]?.id || null;
      renderMirrorLayers(); renderLayerControls();
    });

    $("#openBagBtn").addEventListener("click", openBag);
    $("#closeBagBtn").addEventListener("click", closeBag);
    $("#bagBackdrop").addEventListener("click", closeBag);
    $("#proceedCheckoutBtn").addEventListener("click", () => {
      $("#bagCheckoutArea").classList.add("hidden"); $("#bagItemsList").classList.add("hidden"); $("#checkoutForm").classList.remove("hidden");
    });
    $("#backToBagBtn").addEventListener("click", () => {
      $("#checkoutForm").classList.add("hidden"); $("#bagCheckoutArea").classList.remove("hidden"); $("#bagItemsList").classList.remove("hidden");
    });
    $("#checkoutForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#custName").value.trim(), phone = $("#custPhone").value.trim(), city = $("#custCity").value;
      const method = document.querySelector("input[name='payMethod']:checked").value;
      const code = `BRV-${Math.floor(1000 + Math.random() * 9000)}`;
      const summary = state.bag.map((it) => `${findProduct(it.productId)?.name} (${it.colorName}/${it.size}) ×${it.qty}`).join("، ");
      const wa = (DATA.settings.whatsapp || "").replace(/[^\d]/g, "");
      $("#receiptOrderCode").textContent = `رقم الطلب: #${code}`;
      $("#receiptDetails").innerHTML = `شكرًا يا ${name}! تم تسجيل طلبك للتوصيل إلى ${city} (${method}).${
        wa ? `<br /><br /><a href="https://wa.me/${wa}?text=${encodeURIComponent(`طلب #${code}\nالاسم: ${name}\nالموبايل: ${phone}\nالمحافظة: ${city}\nالدفع: ${method}\n${summary}`)}" target="_blank" rel="noopener" style="color:var(--gold-bright);text-decoration:underline;font-weight:700">ابعت الطلب على واتساب المتجر</a>` : ""
      }`;
      state.bag = []; saveStorage(); updateBadges(); AUDIO.success();
      $("#checkoutForm").classList.add("hidden"); $("#orderReceipt").classList.remove("hidden");
    });
    $("#finishReceiptBtn").addEventListener("click", () => { closeBag(); switchMode("world"); });
  }

  // Boot
  applyBranding();
  loadStorage();
  updateBadges();
  bindEvents();
  initWorld3D();
})();
