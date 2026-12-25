(function () {
  const OVERRIDE_KEY = "brova_custom_data_v1";
  const DEFAULT_DATA = window.BROVA_DATA;
  const G = window.BrovaGarments;
  const DEPT_IDS = ["men", "women", "boys", "girls", "kids"];

  let state = loadWorkingData();
  let currentFilter = "all";
  let pendingImageDataURL = "";

  const $ = (s) => document.querySelector(s);

  function loadWorkingData() {
    try {
      const saved = localStorage.getItem(OVERRIDE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          settings: Object.assign({}, DEFAULT_DATA.settings, parsed.settings || {}),
          departments: Object.assign(
            JSON.parse(JSON.stringify(DEFAULT_DATA.departments)),
            parsed.departments || {}
          ),
          products: Array.isArray(parsed.products) ? parsed.products : DEFAULT_DATA.products
        };
      }
    } catch (_) {}
    return {
      settings: JSON.parse(JSON.stringify(DEFAULT_DATA.settings)),
      departments: JSON.parse(JSON.stringify(DEFAULT_DATA.departments)),
      products: JSON.parse(JSON.stringify(DEFAULT_DATA.products))
    };
  }

  function persist() {
    try {
      localStorage.setItem(OVERRIDE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      toast("تحذير: مساحة المتصفح امتلأت بسبب حجم الصور — نزّل store-data.js أو قلل حجم الصور.");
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
    $("#setHeroTitle").value = s.heroTitle || "";
    $("#setHeroDesc").value = s.heroDesc || "";
    $("#setCurrency").value = s.currency || "ج.م";
    $("#setAccent").value = s.accentColor || "#dab36c";
    $("#setShippingFee").value = Number(s.shippingFee ?? 60);
    $("#setFreeThreshold").value = Number(s.freeShippingThreshold ?? 1500);
    $("#setWhatsapp").value = s.whatsapp || "";
  }

  function renderDeptEditors() {
    const grid = $("#deptEditorGrid");
    grid.innerHTML = DEPT_IDS.map((id) => {
      const d = state.departments[id] || { id, title: id, kicker: "", accent: "#dab36c" };
      return `
        <div class="dept-editor-card" data-dep-id="${id}">
          <h4><span>${d.title}</span><small>${id}</small></h4>
          <label>اسم القسم (يظهر على اليافطة)<input type="text" data-dep-field="title" value="${d.title || ""}" /></label>
          <label>عنوان الممر<input type="text" data-dep-field="kicker" value="${d.kicker || ""}" /></label>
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
      box.innerHTML = `<img src="${imgSrc}" alt="معاينة الصورة" />`;
    } else {
      const dummy = {
        id: "prev",
        name: "preview",
        type: $("#pFallbackType").value,
        colors: [{ name: "c", hex: $("#pColorHex").value }]
      };
      box.innerHTML = G.renderSVG(dummy, $("#pColorHex").value, { uid: `aprev_${Date.now()}` });
    }
  }

  function compressImage(file, maxW = 680) {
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
          const isPng = file.type === "image/png" || file.type === "image/webp";
          resolve(canvas.toDataURL(isPng ? "image/png" : "image/jpeg", isPng ? 0.9 : 0.82));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function renderProductsGrid() {
    const grid = $("#adminProductsGrid");
    const items = state.products.filter((p) => currentFilter === "all" || p.dept === currentFilter);
    $("#productsCount").textContent = state.products.length;
    if (items.length === 0) {
      grid.innerHTML = `<p style="color:var(--muted);grid-column:1/-1;text-align:center;padding:20px;">مفيش منتجات في القسم ده لسه.</p>`;
      return;
    }
    grid.innerHTML = items
      .map((p) => {
        const depName = state.departments[p.dept]?.title || p.dept;
        const imgSrc = p.imageDataURL || p.imageUrl;
        const thumb = imgSrc
          ? `<img src="${imgSrc}" alt="${p.name}" />`
          : G.renderSVG(p, p.colors?.[0]?.hex || "#444", { uid: `ap_${p.id}` });
        return `
          <article class="prod-card">
            <div class="prod-thumb">${thumb}</div>
            <h3>${p.name}</h3>
            <div class="prod-meta">${depName} • ${Number(p.price).toLocaleString("en-US")} ${state.settings.currency}</div>
            <div class="prod-actions">
              <button class="btn btn-outline" data-edit="${p.id}">تعديل</button>
              <button class="btn btn-danger-outline" data-del="${p.id}">حذف</button>
            </div>
          </article>
        `;
      })
      .join("");
    grid.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => startEdit(b.dataset.edit)));
    grid.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", () => {
        state.products = state.products.filter((p) => p.id !== b.dataset.del);
        persist();
        renderProductsGrid();
        toast("تم حذف المنتج");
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
    $("#pTryY").value = p.tryOn?.y ?? 45;
    $("#pTryScale").value = p.tryOn?.scale ?? 0.76;
    $("#pFallbackType").value = p.type || "jacket";
    pendingImageDataURL = p.imageDataURL || "";
    $("#pImageUrl").value = p.imageUrl || "";
    renderPreview();
    $("#productFormTitle").scrollIntoView({ behavior: "smooth" });
  }

  function resetProductForm() {
    $("#productForm").reset();
    $("#editProductId").value = "";
    $("#productFormTitle").textContent = "4. إضافة منتج جديد للقالب";
    $("#saveProductBtn").textContent = "➕ إضافة المنتج للمول 3D";
    $("#cancelEditBtn").classList.add("hidden");
    pendingImageDataURL = "";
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
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Events
  $("#settingsForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.settings = {
      storeName: $("#setStoreName").value.trim() || "بروفة",
      storeSub: $("#setStoreSub").value.trim() || "VIRTUAL MALL",
      heroTitle: $("#setHeroTitle").value.trim() || DEFAULT_DATA.settings.heroTitle,
      heroDesc: $("#setHeroDesc").value.trim() || DEFAULT_DATA.settings.heroDesc,
      currency: $("#setCurrency").value.trim() || "ج.م",
      accentColor: $("#setAccent").value || "#dab36c",
      shippingFee: Number($("#setShippingFee").value || 0),
      freeShippingThreshold: Number($("#setFreeThreshold").value || 0),
      whatsapp: $("#setWhatsapp").value.trim()
    };
    if (persist()) toast("تم حفظ هوية المتجر — افتح index.html وشاهد التحديث فورًا!");
  });

  $("#saveDeptsBtn").addEventListener("click", () => {
    document.querySelectorAll("[data-dep-id]").forEach((card) => {
      const id = card.dataset.depId;
      state.departments[id] = Object.assign({}, state.departments[id], {
        id,
        title: card.querySelector("[data-dep-field='title']").value.trim() || id,
        kicker: card.querySelector("[data-dep-field='kicker']").value.trim(),
        accent: card.querySelector("[data-dep-field='accent']").value
      });
    });
    if (persist()) {
      renderDeptEditors();
      renderProductsGrid();
      toast("تم حفظ أسماء وألوان الـ 5 أقسام والممرات!");
    }
  });

  $("#pImageFile").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    pendingImageDataURL = await compressImage(file);
    $("#pImageUrl").value = "";
    renderPreview();
    toast("تم تجهيز الصورة");
  });
  $("#clearImageBtn").addEventListener("click", () => {
    pendingImageDataURL = "";
    $("#pImageUrl").value = "";
    $("#pImageFile").value = "";
    renderPreview();
  });
  ["#pImageUrl", "#pFallbackType", "#pColorHex"].forEach((s) => $(s).addEventListener("input", renderPreview));
  $("#cancelEditBtn").addEventListener("click", resetProductForm);

  $("#productForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const editId = $("#editProductId").value;
    const existing = editId ? state.products.find((x) => x.id === editId) : null;
    const sizes = $("#pSizes").value.split(",").map((s) => s.trim()).filter(Boolean);
    const colorName = $("#pColorName").value.trim() || "أساسي";
    const colorHex = $("#pColorHex").value || "#24262a";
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
        ? [{ name: colorName, hex: colorHex }, ...existing.colors.slice(1)]
        : [{ name: colorName, hex: colorHex }],
      sizes: sizes.length ? sizes : ["M", "L"],
      tryOn: {
        y: Number($("#pTryY").value || 45),
        scale: Number($("#pTryScale").value || 0.76),
        zBase: 26
      },
      imageDataURL: pendingImageDataURL || "",
      imageUrl: $("#pImageUrl").value.trim() || ""
    };
    if (editId) {
      const idx = state.products.findIndex((x) => x.id === editId);
      if (idx > -1) state.products[idx] = record;
    } else {
      state.products.unshift(record);
    }
    if (persist()) {
      toast(editId ? "تم تحديث المنتج" : "تمت إضافة المنتج للمول 3D!");
      resetProductForm();
      renderProductsGrid();
    }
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
    toast("تم تنزيل store-data.js — استبدله داخل فولدر الموقع وارفعه على GitHub أو Firebase!");
  });
  $("#importJsonInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed.products)) throw new Error("bad");
        state = {
          settings: Object.assign({}, DEFAULT_DATA.settings, parsed.settings || {}),
          departments: Object.assign(JSON.parse(JSON.stringify(DEFAULT_DATA.departments)), parsed.departments || {}),
          products: parsed.products
        };
        persist();
        fillSettingsForm();
        renderDeptEditors();
        renderProductsGrid();
        toast(`تم استيراد ${state.products.length} منتج بنجاح!`);
      } catch (_) {
        toast("الملف غير صالح — اتأكد إنه JSON مطابق لقالب template-data.json");
      }
    };
    reader.readAsText(file);
  });
  $("#clearAllProductsBtn").addEventListener("click", () => {
    state.products = [];
    persist();
    renderProductsGrid();
    toast("تم تفريغ كل المنتجات — ابدأ ارفع بياناتك بنفسك!");
  });
  $("#resetDemoBtn").addEventListener("click", () => {
    localStorage.removeItem(OVERRIDE_KEY);
    state = {
      settings: JSON.parse(JSON.stringify(DEFAULT_DATA.settings)),
      departments: JSON.parse(JSON.stringify(DEFAULT_DATA.departments)),
      products: JSON.parse(JSON.stringify(DEFAULT_DATA.products))
    };
    fillSettingsForm();
    renderDeptEditors();
    renderProductsGrid();
    toast("تم استرجاع القالب الافتراضي");
  });

  fillSettingsForm();
  renderDeptEditors();
  renderPreview();
  renderProductsGrid();
})();
