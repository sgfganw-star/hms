(function () {
  const OVERRIDE_KEY = "brova_custom_data_v1";
  const DEFAULT_DATA = window.BROVA_DATA;
  const G = window.BrovaGarments;
  const DEPT_IDS = ["men", "women", "boys", "girls", "kids"];

  const ROOM_META = [
    { id: "entrance", label: "باب المحل الرئيسي", def: "assets/rooms/entrance.jpg" },
    { id: "corridor", label: "الممر الرئيسي", def: "assets/rooms/corridor.jpg" },
    { id: "men", label: "قاعة الرجالي", def: "assets/rooms/hall_men.jpg" },
    { id: "women", label: "قاعة الحريمي", def: "assets/rooms/hall_women.jpg" },
    { id: "boys", label: "قاعة الأولاد", def: "assets/rooms/hall_boys.jpg" },
    { id: "girls", label: "قاعة البنات", def: "assets/rooms/hall_girls.jpg" },
    { id: "kids", label: "قاعة الأطفال", def: "assets/rooms/hall_kids.jpg" },
    { id: "fitting_room", label: "خلفية غرفة البروفة", def: "assets/rooms/fitting_room.jpg" }
  ];

  let state = loadWorkingData();
  let currentFilter = "all";
  let pendingImageDataURL = "";
  let pendingImageBackDataURL = "";

  const $ = (s) => document.querySelector(s);

  function loadWorkingData() {
    try {
      const saved = localStorage.getItem(OVERRIDE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          settings: Object.assign({}, DEFAULT_DATA.settings, parsed.settings || {}),
          departments: Object.assign(JSON.parse(JSON.stringify(DEFAULT_DATA.departments)), parsed.departments || {}),
          roomPhotos: Object.assign({}, DEFAULT_DATA.roomPhotos || {}, parsed.roomPhotos || {}),
          roomPhotos360: Object.assign({}, DEFAULT_DATA.roomPhotos360 || {}, parsed.roomPhotos360 || {}),
          roomViews: Object.assign({}, DEFAULT_DATA.roomViews || {}, parsed.roomViews || {}),
          products: Array.isArray(parsed.products) ? parsed.products : DEFAULT_DATA.products
        };
      }
    } catch (_) {}
    return {
      settings: JSON.parse(JSON.stringify(DEFAULT_DATA.settings)),
      departments: JSON.parse(JSON.stringify(DEFAULT_DATA.departments)),
      roomPhotos: JSON.parse(JSON.stringify(DEFAULT_DATA.roomPhotos || {})),
      roomPhotos360: JSON.parse(JSON.stringify(DEFAULT_DATA.roomPhotos360 || {})),
      roomViews: JSON.parse(JSON.stringify(DEFAULT_DATA.roomViews || {})),
      products: JSON.parse(JSON.stringify(DEFAULT_DATA.products))
    };
  }

  function persist() {
    try {
      localStorage.setItem(OVERRIDE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      toast("تحذير: مساحة المتصفح امتلأت من حجم الصور — نزّل store-data.js أو قلّل عدد الصور الكبيرة.");
      return false;
    }
  }

  function toast(msg) {
    const el = $("#adminToast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add("hidden"), 3200);
  }

  function fillSettingsForm() {
    const s = state.settings;
    $("#setStoreName").value = s.storeName || "";
    $("#setStoreSub").value = s.storeSub || "";
    $("#setCurrency").value = s.currency || "ج.م";
    $("#setAccent").value = s.accentColor || "#dab36c";
    $("#setShippingFee").value = Number(s.shippingFee ?? 60);
    $("#setFreeThreshold").value = Number(s.freeShippingThreshold ?? 1500);
    $("#setWhatsapp").value = s.whatsapp || "";
  }

  function compressImage(file, maxW = 1280, isBg = false) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const ratio = Math.min(1, maxW / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * ratio);
          canvas.height = Math.round(img.height * ratio);
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          const usePng = !isBg && (file.type === "image/png" || file.type === "image/webp");
          resolve(canvas.toDataURL(usePng ? "image/png" : "image/jpeg", usePng ? 0.9 : 0.78));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderRoomPhotosGrid() {
    const grid = $("#roomPhotosGrid");
    grid.innerHTML = ROOM_META.map((rm) => {
      const src = (state.roomPhotos && state.roomPhotos[rm.id]) || rm.def;
      const is360 = Boolean(state.roomPhotos360 && state.roomPhotos360[rm.id]);
      const extras = (state.roomViews && Array.isArray(state.roomViews[rm.id])) ? state.roomViews[rm.id] : [];
      const extrasHTML = extras.map((v, i) => `
        <div class="extra-view-row">
          <img src="${v.image}" alt="${v.label || ""}" />
          <input type="text" value="${v.label || `صورة ${i + 2}`}" data-ev-label="${rm.id}:${i}" placeholder="اسم المكان" />
          <button type="button" class="btn btn-danger-outline" data-ev-del="${rm.id}:${i}" title="حذف">×</button>
        </div>
      `).join("");
      return `
        <div class="room-photo-card">
          <img src="${src}" alt="${rm.label}" />
          <strong>${rm.label}</strong>
          <label style="flex-direction:row;align-items:center;gap:6px;font-size:0.74rem;cursor:pointer;">
            <input type="checkbox" data-room-360="${rm.id}" ${is360 ? "checked" : ""} />
            عرض بانوراما 360°
          </label>
          <label class="btn btn-outline file-label">
            📷 استبدل الصورة الرئيسية
            <input type="file" accept="image/*" hidden data-room-upload="${rm.id}" />
          </label>
          <label class="btn btn-gold file-label">
            ➕ أضف صورة / مكان إضافي (${extras.length})
            <input type="file" accept="image/*" hidden data-room-add-view="${rm.id}" />
          </label>
          ${extrasHTML ? `<div class="extra-views-list">${extrasHTML}</div>` : ""}
        </div>
      `;
    }).join("");

    grid.querySelectorAll("[data-room-360]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.roomPhotos360 = state.roomPhotos360 || {};
        state.roomPhotos360[cb.dataset.room360] = cb.checked;
        persist();
        toast(cb.checked ? "تم تفعيل وضع 360° للقاعة" : "تم تحويل القاعة لصورة عادية");
      });
    });

    grid.querySelectorAll("[data-room-add-view]").forEach((inp) => {
      inp.addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const roomId = inp.dataset.roomAddView;
        const dataUrl = await compressImage(file, 1280, true);
        state.roomViews = state.roomViews || {};
        state.roomViews[roomId] = state.roomViews[roomId] || [];
        const num = state.roomViews[roomId].length + 2;
        state.roomViews[roomId].push({ label: `المكان ${num}`, image: dataUrl, is360: true });
        if (persist()) {
          renderRoomPhotosGrid();
          toast(`تمت إضافة «المكان ${num}» داخل القسم!`);
        }
      });
    });

    grid.querySelectorAll("[data-ev-label]").forEach((inp) => {
      inp.addEventListener("input", () => {
        const [roomId, idxStr] = inp.dataset.evLabel.split(":");
        const idx = Number(idxStr);
        if (state.roomViews?.[roomId]?.[idx]) {
          state.roomViews[roomId][idx].label = inp.value;
          persist();
        }
      });
    });

    grid.querySelectorAll("[data-ev-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [roomId, idxStr] = btn.dataset.evDel.split(":");
        const idx = Number(idxStr);
        if (state.roomViews?.[roomId]) {
          state.roomViews[roomId].splice(idx, 1);
          persist();
          renderRoomPhotosGrid();
          toast("تم حذف الصورة الإضافية");
        }
      });
    });

    grid.querySelectorAll("[data-room-upload]").forEach((inp) => {
      inp.addEventListener("change", async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const dataUrl = await compressImage(file, 1280, true);
        state.roomPhotos[inp.dataset.roomUpload] = dataUrl;
        if (persist()) {
          renderRoomPhotosGrid();
          toast("تم تحديث صورة القاعة — افتح المعاينة وشوفها!");
        }
      });
    });
  }

  function renderDeptEditors() {
    const grid = $("#deptEditorGrid");
    grid.innerHTML = DEPT_IDS.map((id) => {
      const d = state.departments[id] || { id, title: id, kicker: "", accent: "#dab36c" };
      return `
        <div class="dept-editor-card" data-dep-id="${id}">
          <h4><span>${d.title}</span><small>${id}</small></h4>
          <label>اسم القسم<input type="text" data-dep-field="title" value="${d.title || ""}" /></label>
          <label>لون تمييز القسم<input type="color" data-dep-field="accent" value="${d.accent || "#dab36c"}" /></label>
        </div>
      `;
    }).join("");
  }

  function renderPreview() {
    const box = $("#uploadPreviewBox");
    const url = $("#pImageUrl").value.trim();
    const imgSrc = pendingImageDataURL || url;
    if (imgSrc) {
      box.innerHTML = `<img src="${imgSrc}" alt="معاينة" />`;
    } else {
      const dummy = { id: "prev", name: "preview", type: $("#pFallbackType").value, colors: [{ name: "c", hex: $("#pColorHex").value }] };
      box.innerHTML = G.renderSVG(dummy, $("#pColorHex").value, { uid: `aprev_${Date.now()}` });
    }
  }

  function renderProductsGrid() {
    const grid = $("#adminProductsGrid");
    const items = state.products.filter((p) => currentFilter === "all" || p.dept === currentFilter);
    $("#productsCount").textContent = state.products.length;
    if (items.length === 0) {
      grid.innerHTML = `<p style="color:var(--muted);grid-column:1/-1;text-align:center;padding:20px;">مفيش منتجات في القسم ده لسه.</p>`;
      return;
    }
    grid.innerHTML = items.map((p) => {
      const depName = state.departments[p.dept]?.title || p.dept;
      const imgSrc = p.imageDataURL || p.imageUrl;
      const thumb = imgSrc ? `<img src="${imgSrc}" alt="${p.name}" />` : G.renderSVG(p, p.colors?.[0]?.hex || "#444", { uid: `ap_${p.id}` });
      return `
        <article class="prod-card">
          <div class="prod-thumb">${thumb}</div>
          <h3>${p.name}</h3>
          <div class="prod-meta">${depName} • ${Number(p.price).toLocaleString("en-US")} ${state.settings.currency}</div>
          <div class="prod-actions">
            <button class="btn btn-outline" data-edit="${p.id}">تعديل</button>
            <button class="btn btn-danger-outline" data-del="${p.id}">حذف</button>
          </div>
        </article>`;
    }).join("");
    grid.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => startEdit(b.dataset.edit)));
    grid.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", () => {
        state.products = state.products.filter((p) => p.id !== b.dataset.del);
        persist(); renderProductsGrid(); toast("تم حذف المنتج");
      })
    );
  }

  function startEdit(id) {
    const p = state.products.find((x) => x.id === id);
    if (!p) return;
    $("#editProductId").value = p.id;
    $("#productFormTitle").textContent = `تعديل: ${p.name}`;
    $("#saveProductBtn").textContent = "💾 حفظ التعديل";
    $("#cancelEditBtn").classList.remove("hidden");
    $("#pName").value = p.name;
    $("#pPrice").value = p.price;
    $("#pDept").value = p.dept;
    $("#pCategory").value = p.category || "top";
    $("#pFabric").value = p.fabric || "";
    $("#pFit").value = p.fit || "";
    $("#pDesc").value = p.desc || "";
    $("#pSizes").value = (p.sizes || ["M", "L"]).join(", ");
    $("#pColorName").value = p.colors?.[0]?.name || "أسود";
    $("#pColorHex").value = p.colors?.[0]?.hex || "#24262a";
    $("#pHotX").value = typeof p.hotspotX === "number" ? p.hotspotX : "";
    $("#pHotY").value = typeof p.hotspotY === "number" ? p.hotspotY : "";
    $("#pTryY").value = p.tryOn?.y ?? 45;
    $("#pTryScale").value = p.tryOn?.scale ?? 0.76;
    $("#pFallbackType").value = p.type || "jacket";
    pendingImageDataURL = p.imageDataURL || "";
    pendingImageBackDataURL = p.imageBackDataURL || "";
    $("#pImageUrl").value = p.imageUrl || "";
    $("#pImageBackUrl").value = p.imageBackUrl || "";
    renderPreview();
    $("#productFormTitle").scrollIntoView({ behavior: "smooth" });
  }

  function resetProductForm() {
    $("#productForm").reset();
    $("#editProductId").value = "";
    $("#productFormTitle").textContent = "5. إضافة منتج جديد";
    $("#saveProductBtn").textContent = "➕ إضافة المنتج";
    $("#cancelEditBtn").classList.add("hidden");
    pendingImageDataURL = "";
    pendingImageBackDataURL = "";
    $("#pImageBackUrl").value = "";
    $("#pSizes").value = "S, M, L, XL";
    $("#pColorName").value = "أسود";
    $("#pColorHex").value = "#24262a";
    $("#pTryY").value = 45;
    $("#pTryScale").value = 0.76;
    renderPreview();
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  $("#settingsForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.settings = Object.assign({}, state.settings, {
      storeName: $("#setStoreName").value.trim() || "المذهل للملابس",
      storeSub: $("#setStoreSub").value.trim() || "AL-MOZHEL FASHION",
      currency: $("#setCurrency").value.trim() || "ج.م",
      accentColor: $("#setAccent").value || "#dab36c",
      shippingFee: Number($("#setShippingFee").value || 0),
      freeShippingThreshold: Number($("#setFreeThreshold").value || 0),
      whatsapp: $("#setWhatsapp").value.trim()
    });
    if (persist()) toast("تم حفظ الهوية!");
  });

  $("#resetPhotosBtn").addEventListener("click", () => {
    state.roomPhotos = {};
    state.roomPhotos360 = {};
    state.roomViews = {};
    persist(); renderRoomPhotosGrid(); toast("رجعنا صور القاعات الافتراضية");
  });

  $("#saveDeptsBtn").addEventListener("click", () => {
    document.querySelectorAll("[data-dep-id]").forEach((card) => {
      const id = card.dataset.depId;
      state.departments[id] = Object.assign({}, state.departments[id], {
        id,
        title: card.querySelector("[data-dep-field='title']").value.trim() || id,
        accent: card.querySelector("[data-dep-field='accent']").value
      });
    });
    if (persist()) { renderDeptEditors(); renderProductsGrid(); toast("تم حفظ الأقسام!"); }
  });

  $("#pImageFile").addEventListener("change", async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    pendingImageDataURL = await compressImage(f, 680, false);
    $("#pImageUrl").value = ""; renderPreview(); toast("تم تجهيز صورة الأمام");
  });
  $("#pImageBackFile").addEventListener("change", async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    pendingImageBackDataURL = await compressImage(f, 680, false);
    $("#pImageBackUrl").value = ""; toast("تم تجهيز صورة الخلف (الظهر)");
  });
  $("#clearImageBtn").addEventListener("click", () => { pendingImageDataURL = ""; pendingImageBackDataURL = ""; $("#pImageUrl").value = ""; $("#pImageBackUrl").value = ""; $("#pImageFile").value = ""; $("#pImageBackFile").value = ""; renderPreview(); });
  ["#pImageUrl", "#pFallbackType", "#pColorHex"].forEach((s) => $(s).addEventListener("input", renderPreview));
  $("#cancelEditBtn").addEventListener("click", resetProductForm);

  $("#productForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const editId = $("#editProductId").value;
    const existing = editId ? state.products.find((x) => x.id === editId) : null;
    const sizes = $("#pSizes").value.split(",").map((s) => s.trim()).filter(Boolean);
    const hx = $("#pHotX").value.trim(), hy = $("#pHotY").value.trim();
    const record = {
      id: editId || `custom-${Date.now()}`,
      dept: $("#pDept").value,
      category: $("#pCategory").value,
      type: $("#pFallbackType").value,
      name: $("#pName").value.trim(),
      price: Number($("#pPrice").value),
      fabric: $("#pFabric").value.trim() || "خامة فاخرة",
      fit: $("#pFit").value.trim() || "Regular Fit",
      desc: $("#pDesc").value.trim(),
      colors: existing?.colors?.length
        ? [{ name: $("#pColorName").value.trim() || "أساسي", hex: $("#pColorHex").value }, ...existing.colors.slice(1)]
        : [{ name: $("#pColorName").value.trim() || "أساسي", hex: $("#pColorHex").value }],
      sizes: sizes.length ? sizes : ["M", "L"],
      tryOn: { y: Number($("#pTryY").value || 45), scale: Number($("#pTryScale").value || 0.76), zBase: 26 },
      imageDataURL: pendingImageDataURL || "",
      imageUrl: $("#pImageUrl").value.trim() || "",
      imageBackDataURL: pendingImageBackDataURL || "",
      imageBackUrl: $("#pImageBackUrl").value.trim() || ""
    };
    if (hx !== "") record.hotspotX = Number(hx);
    if (hy !== "") record.hotspotY = Number(hy);

    if (editId) {
      const idx = state.products.findIndex((x) => x.id === editId);
      if (idx > -1) state.products[idx] = record;
    } else {
      state.products.unshift(record);
    }
    if (persist()) { toast(editId ? "تم تحديث المنتج" : "تمت إضافة المنتج!"); resetProductForm(); renderProductsGrid(); }
  });

  document.querySelectorAll("#adminDeptFilter [data-dept]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.dept;
      document.querySelectorAll("#adminDeptFilter [data-dept]").forEach((b) => b.classList.toggle("active", b === btn));
      renderProductsGrid();
    });
  });

  $("#exportJsonBtn").addEventListener("click", () => {
    downloadFile(JSON.stringify(state, null, 2), "template-data.json", "application/json;charset=utf-8");
    toast("تم تنزيل template-data.json");
  });
  $("#exportStoreJsBtn").addEventListener("click", () => {
    downloadFile(`window.BROVA_DATA = ${JSON.stringify(state, null, 2)};\n`, "store-data.js", "application/javascript;charset=utf-8");
    toast("تم تنزيل store-data.js — استبدله في الفولدر وارفعه!");
  });
  $("#importJsonInput").addEventListener("change", (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed.products)) throw new Error("bad");
        state = {
          settings: Object.assign({}, DEFAULT_DATA.settings, parsed.settings || {}),
          departments: Object.assign(JSON.parse(JSON.stringify(DEFAULT_DATA.departments)), parsed.departments || {}),
          roomPhotos: parsed.roomPhotos || {},
          roomPhotos360: parsed.roomPhotos360 || {},
          roomViews: parsed.roomViews || {},
          products: parsed.products
        };
        persist(); fillSettingsForm(); renderRoomPhotosGrid(); renderDeptEditors(); renderProductsGrid();
        toast(`تم استيراد ${state.products.length} منتج!`);
      } catch (_) { toast("ملف JSON غير صالح"); }
    };
    reader.readAsText(f);
  });
  $("#clearAllProductsBtn").addEventListener("click", () => { state.products = []; persist(); renderProductsGrid(); toast("تم تفريغ المنتجات"); });
  $("#resetDemoBtn").addEventListener("click", () => {
    localStorage.removeItem(OVERRIDE_KEY);
    state = {
      settings: JSON.parse(JSON.stringify(DEFAULT_DATA.settings)),
      departments: JSON.parse(JSON.stringify(DEFAULT_DATA.departments)),
      roomPhotos: {},
      roomPhotos360: {},
      roomViews: {},
      products: JSON.parse(JSON.stringify(DEFAULT_DATA.products))
    };
    fillSettingsForm(); renderRoomPhotosGrid(); renderDeptEditors(); renderProductsGrid(); toast("تم استرجاع القالب الافتراضي");
  });

  fillSettingsForm();
  renderRoomPhotosGrid();
  renderDeptEditors();
  renderPreview();
  renderProductsGrid();
})();
