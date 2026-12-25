(function () {
  const OVERRIDE_KEY = "brova_custom_data_v1";
  const DEFAULT_DATA = window.BROVA_DATA;
  const G = window.BrovaGarments;

  const DEFAULT_SETTINGS = {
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
  };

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
          settings: Object.assign({}, DEFAULT_SETTINGS, parsed.settings || DEFAULT_DATA.settings || {}),
          departments: parsed.departments || DEFAULT_DATA.departments,
          products: Array.isArray(parsed.products) ? parsed.products : DEFAULT_DATA.products
        };
      }
    } catch (_) {}
    return {
      settings: Object.assign({}, DEFAULT_SETTINGS, DEFAULT_DATA.settings || {}),
      departments: JSON.parse(JSON.stringify(DEFAULT_DATA.departments)),
      products: JSON.parse(JSON.stringify(DEFAULT_DATA.products))
    };
  }

  function persist() {
    try {
      localStorage.setItem(OVERRIDE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      toast("تحذير: مساحة التخزين في المتصفح امتلأت بسبب كبر حجم الصور — نزّل store-data.js أو قلّل الصور.");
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
      box.innerHTML = G.renderSVG(dummy, $("#pColorHex").value, { uid: `admprev_${Date.now()}` });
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
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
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
      grid.innerHTML = `<p style="color:var(--muted);grid-column:1/-1;text-align:center;padding:24px;">مفيش منتجات في القسم ده لسه — أضف أول منتج من النموذج فوق!</p>`;
      return;
    }

    const deptNames = { men: "رجالي", women: "حريمي", kids: "أطفالي" };
    grid.innerHTML = items
      .map((p) => {
        const imgSrc = p.imageDataURL || p.imageUrl;
        const thumb = imgSrc
          ? `<img src="${imgSrc}" alt="${p.name}" />`
          : G.renderSVG(p, p.colors?.[0]?.hex || "#444", { uid: `ap_${p.id}` });
        return `
          <article class="prod-card">
            <div class="prod-thumb">${thumb}</div>
            <h3>${p.name}</h3>
            <div class="prod-meta">${deptNames[p.dept] || p.dept} • ${Number(p.price).toLocaleString("en-US")} ${state.settings.currency}</div>
            <div class="prod-actions">
              <button class="btn btn-outline" data-edit="${p.id}">تعديل</button>
              <button class="btn btn-danger-outline" data-del="${p.id}">حذف</button>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-edit]").forEach((b) => {
      b.addEventListener("click", () => startEdit(b.dataset.edit));
    });
    grid.querySelectorAll("[data-del]").forEach((b) => {
      b.addEventListener("click", () => {
        state.products = state.products.filter((p) => p.id !== b.dataset.del);
        persist();
        renderProductsGrid();
        toast("تم حذف المنتج");
      });
    });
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
    $("#pFallbackType").value = p.type || "jacket";
    pendingImageDataURL = p.imageDataURL || "";
    $("#pImageUrl").value = p.imageUrl || "";
    renderPreview();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetProductForm() {
    $("#productForm").reset();
    $("#editProductId").value = "";
    $("#productFormTitle").textContent = "3. إضافة منتج جديد للقالب";
    $("#saveProductBtn").textContent = "➕ إضافة المنتج للقالب";
    $("#cancelEditBtn").classList.add("hidden");
    pendingImageDataURL = "";
    $("#pSizes").value = "S, M, L, XL";
    $("#pColorName").value = "أسود";
    $("#pColorHex").value = "#24262a";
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
      storeSub: $("#setStoreSub").value.trim() || "ATELIER",
      heroTitle: $("#setHeroTitle").value.trim() || DEFAULT_SETTINGS.heroTitle,
      heroDesc: $("#setHeroDesc").value.trim() || DEFAULT_SETTINGS.heroDesc,
      currency: $("#setCurrency").value.trim() || "ج.م",
      accentColor: $("#setAccent").value || "#dab36c",
      shippingFee: Number($("#setShippingFee").value || 0),
      freeShippingThreshold: Number($("#setFreeThreshold").value || 0),
      whatsapp: $("#setWhatsapp").value.trim()
    };
    if (persist()) toast("تم حفظ إعدادات هوية المتجر — افتح المعاينة لمشاهدتها!");
  });

  $("#pImageFile").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    pendingImageDataURL = await compressImage(file);
    $("#pImageUrl").value = "";
    renderPreview();
    toast("تم تجهيز صورة المنتج بنجاح");
  });

  $("#clearImageBtn").addEventListener("click", () => {
    pendingImageDataURL = "";
    $("#pImageUrl").value = "";
    $("#pImageFile").value = "";
    renderPreview();
  });

  ["#pImageUrl", "#pFallbackType", "#pColorHex"].forEach((sel) => {
    $(sel).addEventListener("input", renderPreview);
  });

  $("#cancelEditBtn").addEventListener("click", resetProductForm);

  $("#productForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const editId = $("#editProductId").value;
    const cat = $("#pCategory").value;
    const defaultY = cat === "bottom" ? 68 : cat === "dress" ? 50 : 39;
    const sizes = $("#pSizes")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const existing = editId ? state.products.find((x) => x.id === editId) : null;
    const colorName = $("#pColorName").value.trim() || "أساسي";
    const colorHex = $("#pColorHex").value || "#24262a";

    const record = {
      id: editId || `custom-${Date.now()}`,
      dept: $("#pDept").value,
      category: cat,
      type: $("#pFallbackType").value,
      name: $("#pName").value.trim(),
      price: Number($("#pPrice").value),
      fabric: $("#pFabric").value.trim() || "خامة عالية الجودة",
      fit: $("#pFit").value.trim() || "Regular Fit",
      desc: $("#pDesc").value.trim() || "منتج مضاف عبر لوحة القالب.",
      colors: existing?.colors?.length
        ? [{ name: colorName, hex: colorHex }, ...existing.colors.slice(1)]
        : [{ name: colorName, hex: colorHex }],
      sizes: sizes.length ? sizes : ["M", "L"],
      tryOn: existing?.tryOn || { y: defaultY, scale: 0.92, zBase: 26 },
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
      toast(editId ? "تم حفظ تعديلات المنتج" : "تمت إضافة المنتج للقالب!");
      resetProductForm();
      renderProductsGrid();
    }
  });

  document.querySelectorAll("#adminDeptFilter [data-dept]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.dept;
      document.querySelectorAll("#adminDeptFilter [data-dept]").forEach((b) =>
        b.classList.toggle("active", b === btn)
      );
      renderProductsGrid();
    });
  });

  $("#exportJsonBtn").addEventListener("click", () => {
    downloadFile(
      JSON.stringify(state, null, 2),
      "template-data.json",
      "application/json;charset=utf-8"
    );
    toast("تم تنزيل template-data.json");
  });

  $("#exportStoreJsBtn").addEventListener("click", () => {
    const code = `window.BROVA_DATA = ${JSON.stringify(state, null, 2)};\n`;
    downloadFile(code, "store-data.js", "application/javascript;charset=utf-8");
    toast("تم تنزيل store-data.js — استبدله داخل فولدر الموقع وارفعه على Firebase!");
  });

  $("#importJsonInput").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed.products)) throw new Error("bad format");
        state = {
          settings: Object.assign({}, DEFAULT_SETTINGS, parsed.settings || {}),
          departments: parsed.departments || state.departments,
          products: parsed.products
        };
        persist();
        fillSettingsForm();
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
    toast("تم تفريغ المنتجات — ابدأ ارفع منتجاتك بنفسك!");
  });

  $("#resetDemoBtn").addEventListener("click", () => {
    localStorage.removeItem(OVERRIDE_KEY);
    state = {
      settings: Object.assign({}, DEFAULT_SETTINGS),
      departments: JSON.parse(JSON.stringify(DEFAULT_DATA.departments)),
      products: JSON.parse(JSON.stringify(DEFAULT_DATA.products))
    };
    fillSettingsForm();
    renderProductsGrid();
    toast("تم استرجاع البيانات التجريبية الأصلية");
  });

  fillSettingsForm();
  renderPreview();
  renderProductsGrid();
})();
