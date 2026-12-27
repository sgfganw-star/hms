window.BROVA_DATA = {
  settings: {
    storeName: "المذهل للملابس",
    storeSub: "AL-MOZHEL FASHION",
    heroTitle: "ادخل المول الافتراضي،\nاتمشّى في الممرات واختار بإيدك",
    heroDesc:
      "عيش تجربة محاكاة كاملة من أول باب المحل: اتحرك بالمفاتيح أو الماوس بين أقسام الرجالي والحريمي والأولاد والبنات والأطفال، اختار أي قطعة من الرف وجرّبها فورًا على صورتك في غرفة البروفة.",
    currency: "ج.م",
    accentColor: "#dab36c",
    shippingFee: 60,
    freeShippingThreshold: 1500,
    whatsapp: ""
  },

  departments: {
    men: {
      id: "men",
      kicker: "الممر الأول • يمينًا ← يسارًا",
      title: "قسم الرجالي",
      subtitle: "بليزرات، جواكت، هوديز، قمصان وبناطيل بخامات فخمة وقصّات عصرية.",
      accent: "#60a5fa",
      floorColor: "#1d2735",
      wallColor: "#252f3d",
      filters: [
        { id: "all", label: "الكل" },
        { id: "outer", label: "جواكت وبليزر" },
        { id: "top", label: "تيشيرت وقمصان" },
        { id: "bottom", label: "بناطيل" }
      ]
    },
    women: {
      id: "women",
      kicker: "الممر الأول • يمينًا",
      title: "قسم الحريمي",
      subtitle: "فساتين انسيابية، معاطف كلاسيك، عبايات عصرية وبلوزات ساتان.",
      accent: "#f0a6b0",
      floorColor: "#332227",
      wallColor: "#402c32",
      filters: [
        { id: "all", label: "الكل" },
        { id: "dress", label: "فساتين وعبايات" },
        { id: "outer", label: "معاطف وبليزر" },
        { id: "top", label: "بلوزات" },
        { id: "bottom", label: "جيب" }
      ]
    },
    boys: {
      id: "boys",
      kicker: "الممر الثاني • يسارًا",
      title: "قسم الأولاد",
      subtitle: "أطقم سبورت، جواكت جينز، هوديز وتيشيرتات عملية للمدرسة والخروج.",
      accent: "#38bdf8",
      floorColor: "#1a2f3a",
      wallColor: "#233d4b",
      filters: [
        { id: "all", label: "الكل" },
        { id: "outer", label: "جواكت" },
        { id: "top", label: "هوديز وتيشيرت" },
        { id: "bottom", label: "بناطيل" }
      ]
    },
    girls: {
      id: "girls",
      kicker: "الممر الثاني • يمينًا",
      title: "قسم البنات",
      subtitle: "فساتين ألوان مبهجة، بلوزات ناعمة، وجواكت لطيفة للخروج والحفلات.",
      accent: "#d89cf6",
      floorColor: "#30233d",
      wallColor: "#3e2e4f",
      filters: [
        { id: "all", label: "الكل" },
        { id: "dress", label: "فساتين" },
        { id: "top", label: "بلوزات وهوديز" },
        { id: "bottom", label: "جيب" }
      ]
    },
    kids: {
      id: "kids",
      kicker: "الممر الثالث • يسارًا",
      title: "قسم الأطفال",
      subtitle: "ملابس ناعمة 100% قطن مصري مريحة وآمنة على بشرة الصغار.",
      accent: "#4ade80",
      floorColor: "#1d332d",
      wallColor: "#27433b",
      filters: [
        { id: "all", label: "الكل" },
        { id: "top", label: "هوديز وأطقم" },
        { id: "dress", label: "فساتين" },
        { id: "bottom", label: "بناطيل" }
      ]
    }
  },

  products: [
    // ===== MEN =====
    {
      id: "m-blazer-01",
      dept: "men",
      category: "outer",
      type: "blazer",
      name: "بليزر كتان ميلان",
      price: 1850,
      fabric: "كتان إيطالي مخلوط • بطانة ستان خفيفة",
      fit: "Slim Tailored",
      desc: "بليزر بقصّة مضبوطة على الكتف مناسب للشغل والمناسبات المسائية.",
      colors: [
        { name: "كحلي داكن", hex: "#1f2e45" },
        { name: "بيج رملي", hex: "#b89f82" },
        { name: "فحمي", hex: "#2f3338" },
        { name: "زيتوني", hex: "#3e4d3c" }
      ],
      sizes: ["S", "M", "L", "XL", "XXL"],
      tryOn: { y: 45, scale: 0.78, zBase: 30 }
    },
    {
      id: "m-jacket-01",
      dept: "men",
      category: "outer",
      type: "jacket",
      name: "جاكيت سويد كاجوال",
      price: 1620,
      fabric: "شمواه فاخر معالج ضد الوبر",
      fit: "Regular Fit",
      desc: "جاكيت بسوسته معدنية وياقة واقفة بلمسة عملية تناسب الخروجات الليلية.",
      colors: [
        { name: "جملي", hex: "#9c6239" },
        { name: "أسود", hex: "#202226" },
        { name: "زيتي غامق", hex: "#3c4a3e" },
        { name: "رمادي", hex: "#5a6068" }
      ],
      sizes: ["S", "M", "L", "XL"],
      tryOn: { y: 44, scale: 0.76, zBase: 32 }
    },
    {
      id: "m-hoodie-01",
      dept: "men",
      category: "top",
      type: "hoodie",
      name: "هودي أوفرسايز هفي ويت",
      price: 890,
      fabric: "قطن مصري 100% ميلتون 420 جرام",
      fit: "Oversized Drop Shoulder",
      desc: "هودي تقيل ومريح جدًا بكتف ساقط وجيب أمامي واسع.",
      colors: [
        { name: "أسود مطفي", hex: "#24262a" },
        { name: "رمادي ميلانج", hex: "#7d8289" },
        { name: "أخضر غابي", hex: "#2d4c3e" },
        { name: "كريمي", hex: "#d8cdb9" }
      ],
      sizes: ["M", "L", "XL", "XXL"],
      tryOn: { y: 44, scale: 0.76, zBase: 25 }
    },
    {
      id: "m-shirt-01",
      dept: "men",
      category: "top",
      type: "shirt",
      name: "قميص أوكسفورد كلاسيك",
      price: 740,
      fabric: "قطن أوكسفورد ناعم مقاوم للكرمشة",
      fit: "Modern Fit",
      desc: "قميص يومي مرتب يتلبس لوحده أو تحت بليزر.",
      colors: [
        { name: "أبيض ناصع", hex: "#ebeef2" },
        { name: "سماوي فاتح", hex: "#8bb2d1" },
        { name: "كحلي", hex: "#22344f" },
        { name: "بيج دافئ", hex: "#cdb79c" }
      ],
      sizes: ["S", "M", "L", "XL", "XXL"],
      tryOn: { y: 44, scale: 0.74, zBase: 22 }
    },
    {
      id: "m-polo-01",
      dept: "men",
      category: "top",
      type: "polo",
      name: "بولو بيكيه قطن مصري",
      price: 590,
      fabric: "قطن مصري طويل التيلة 100%",
      fit: "Athletic Fit",
      desc: "بولو خفيف ومسامي بياقة متماسكة ما بتتنيش.",
      colors: [
        { name: "نبيتي داكن", hex: "#642632" },
        { name: "كحلي", hex: "#1e324a" },
        { name: "أبيض", hex: "#ecebe6" },
        { name: "أخضر نعناعي", hex: "#5a7f74" }
      ],
      sizes: ["S", "M", "L", "XL"],
      tryOn: { y: 44, scale: 0.72, zBase: 20 }
    },
    {
      id: "m-pants-01",
      dept: "men",
      category: "bottom",
      type: "pants",
      name: "بنطلون تشينو استرتش",
      price: 820,
      fabric: "قطن تويل مع 3% ليكرا للمرونة",
      fit: "Tapered Fit",
      desc: "بنطلون مرن ومرتب بيتحرك معاك بسهولة.",
      colors: [
        { name: "كاكي", hex: "#9c8b6e" },
        { name: "كحلي داكن", hex: "#1f2a3a" },
        { name: "أسود", hex: "#232428" },
        { name: "رمادي", hex: "#60646b" }
      ],
      sizes: ["30", "32", "34", "36", "38"],
      tryOn: { y: 72, scale: 0.84, zBase: 14 }
    },

    // ===== WOMEN =====
    {
      id: "w-dress-01",
      dept: "women",
      category: "dress",
      type: "dress",
      name: "فستان ميدي انسيابي بحزام",
      price: 1580,
      fabric: "كريب حريري ناعم مبطن",
      fit: "A-Line Flared",
      desc: "فستان راقي بقصّة محددة للخصر وحركة واسعة ناعمة.",
      colors: [
        { name: "برجاندي ملكي", hex: "#6d2538" },
        { name: "أخضر زمردي", hex: "#1f5a4b" },
        { name: "أسود كلاسيك", hex: "#1f2024" },
        { name: "وردي هادي", hex: "#be8c90" }
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      tryOn: { y: 56, scale: 0.88, zBase: 26 }
    },
    {
      id: "w-trench-01",
      dept: "women",
      category: "outer",
      type: "trench",
      name: "ترنش كوت كلاسيك",
      price: 2150,
      fabric: "جبردين قطني مقاوم للهواء والمطر الخفيف",
      fit: "Belted Longline",
      desc: "معطف أيقوني بياقة مزدوجة وحزام خصر.",
      colors: [
        { name: "بيج كلاسيك", hex: "#bfa17f" },
        { name: "أسود", hex: "#212327" },
        { name: "زيتوني ناعم", hex: "#5a634b" },
        { name: "موكا", hex: "#765445" }
      ],
      sizes: ["S", "M", "L", "XL"],
      tryOn: { y: 54, scale: 0.88, zBase: 34 }
    },
    {
      id: "w-abaya-01",
      dept: "women",
      category: "dress",
      type: "abaya",
      name: "عباية مفتوحة لمسة ساتان",
      price: 1390,
      fabric: "ندا ياباني بارد مع تطريز طرف خفيف",
      fit: "Flowy Open Fit",
      desc: "عباية مودرن خفيفة تنفع فوق فستان سادة أو بنطلون وبلوزة.",
      colors: [
        { name: "أسود فاحم", hex: "#1b1c20" },
        { name: "موف مدخّن", hex: "#6a556a" },
        { name: "بيج لؤلؤي", hex: "#c7b8a8" },
        { name: "كحلي ليلي", hex: "#202e47" }
      ],
      sizes: ["52", "54", "56", "58"],
      tryOn: { y: 57, scale: 0.92, zBase: 35 }
    },
    {
      id: "w-blazer-01",
      dept: "women",
      category: "outer",
      type: "blazer",
      name: "بليزر أوفرسايز شيك",
      price: 1490,
      fabric: "كريب إسباني فاخر",
      fit: "Relaxed Tailored",
      desc: "بليزر بكتف متوازن يرفع أي إطلالة كاجوال لمستوى راقي.",
      colors: [
        { name: "وردي ترابي", hex: "#b87f84" },
        { name: "أبيض عاجي", hex: "#e6dfd5" },
        { name: "أسود", hex: "#202124" },
        { name: "كحلي", hex: "#25344f" }
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      tryOn: { y: 45, scale: 0.76, zBase: 32 }
    },
    {
      id: "w-blouse-01",
      dept: "women",
      category: "top",
      type: "blouse",
      name: "بلوزة ستان بفيونكة رقبة",
      price: 690,
      fabric: "ساتان حريري ناعم اللمعة",
      fit: "Draped Fit",
      desc: "بلوزة ناعمة جدًا بياقة ربطة رقيقة.",
      colors: [
        { name: "شامبانيا", hex: "#d9c2a8" },
        { name: "أبيض لؤلؤي", hex: "#ede9e4" },
        { name: "لافندر", hex: "#9b8eb5" },
        { name: "أسود", hex: "#232327" }
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      tryOn: { y: 44, scale: 0.72, zBase: 22 }
    },
    {
      id: "w-skirt-01",
      dept: "women",
      category: "bottom",
      type: "skirt",
      name: "جيبة بليسيه ميدي",
      price: 760,
      fabric: "شيفون مبطن بطيات ثابتة",
      fit: "High Waist Pleated",
      desc: "جيبة بليسيه بتتحرك بانسيابية مع كل خطوة.",
      colors: [
        { name: "كراميل", hex: "#9f6c48" },
        { name: "أسود", hex: "#212226" },
        { name: "وردي باستيل", hex: "#cc9ca0" },
        { name: "أخضر سيج", hex: "#6f8574" }
      ],
      sizes: ["S", "M", "L", "XL"],
      tryOn: { y: 70, scale: 0.8, zBase: 16 }
    },

    // ===== BOYS =====
    {
      id: "b-jacket-01",
      dept: "boys",
      category: "outer",
      type: "jacket",
      name: "جاكيت جينز أولادي سبورت",
      price: 680,
      fabric: "دنيم قطن مرن وخفيف",
      fit: "Easy Layering",
      desc: "جاكيت عملي فوق أي تيشيرت أو هودي ويدي شكل عصري للأولاد.",
      colors: [
        { name: "جينز متوسط", hex: "#4b7198" },
        { name: "جينز فاتح", hex: "#82a4c4" },
        { name: "فحمي", hex: "#3d4248" }
      ],
      sizes: ["6-7Y", "8-9Y", "10-12Y", "13-14Y"],
      tryOn: { y: 48, scale: 0.72, zBase: 30 }
    },
    {
      id: "b-hoodie-01",
      dept: "boys",
      category: "top",
      type: "kids_hoodie",
      name: "هودي البطل أولادي",
      price: 540,
      fabric: "قطن مصري 100% ناعم ودافئ",
      fit: "Comfy Fit",
      desc: "هودي مريح وخفيف الحركة للنادي والمدرسة.",
      colors: [
        { name: "أزرق سماوي", hex: "#2d6ea3" },
        { name: "أخضر غابي", hex: "#356651" },
        { name: "رمادي", hex: "#6e7680" }
      ],
      sizes: ["6-7Y", "8-9Y", "10-12Y", "13-14Y"],
      tryOn: { y: 48, scale: 0.7, zBase: 25 }
    },
    {
      id: "b-tshirt-01",
      dept: "boys",
      category: "top",
      type: "tshirt",
      name: "تيشيرت بويز أوفرسايز",
      price: 340,
      fabric: "قطن صيفي بارد",
      fit: "Relaxed Fit",
      desc: "تيشيرت يومي ألوانه ثابتة ومريحة في الصيف.",
      colors: [
        { name: "أزرق بحري", hex: "#326e99" },
        { name: "أصفر مشمس", hex: "#dfb444" },
        { name: "أبيض", hex: "#ebebe8" }
      ],
      sizes: ["6-7Y", "8-9Y", "10-12Y", "13-14Y"],
      tryOn: { y: 47, scale: 0.68, zBase: 20 }
    },
    {
      id: "b-pants-01",
      dept: "boys",
      category: "bottom",
      type: "pants",
      name: "بنطلون كارجو أولادي",
      price: 490,
      fabric: "قطن تويل متين ومرن",
      fit: "Cargo Joggers",
      desc: "بنطلون عملي بجيوب جانبية وكمر مطاطي مريح.",
      colors: [
        { name: "زيتوني", hex: "#4a5c44" },
        { name: "كحلي", hex: "#24344c" },
        { name: "بيج رملي", hex: "#9c886b" }
      ],
      sizes: ["6-7Y", "8-9Y", "10-12Y", "13-14Y"],
      tryOn: { y: 72, scale: 0.76, zBase: 14 }
    },

    // ===== GIRLS =====
    {
      id: "g-dress-01",
      dept: "girls",
      category: "dress",
      type: "kids_dress",
      name: "فستان الأميرة المنفوش",
      price: 720,
      fabric: "قطن مبطن بطبقة تول ناعمة",
      fit: "Party Flared",
      desc: "فستان مبهج ومريح لأعياد الميلاد والمناسبات.",
      colors: [
        { name: "وردي حلوى", hex: "#e0879e" },
        { name: "لافندر", hex: "#a78cc8" },
        { name: "سماوي حالم", hex: "#7eb0d9" }
      ],
      sizes: ["6-7Y", "8-9Y", "10-12Y", "13-14Y"],
      tryOn: { y: 58, scale: 0.82, zBase: 26 }
    },
    {
      id: "g-blouse-01",
      dept: "girls",
      category: "top",
      type: "blouse",
      name: "بلوزة بناتي بفيونكة رقيقة",
      price: 460,
      fabric: "شيفون ناعم مبطن قطن",
      fit: "Soft Fit",
      desc: "بلوزة خفيفة للخروج والمناسبات بألوان باستيل جذابة.",
      colors: [
        { name: "خوخي ناعم", hex: "#e3a69c" },
        { name: "أبيض لؤلؤي", hex: "#f0ece7" },
        { name: "لافندر فاتح", hex: "#b8a6d6" }
      ],
      sizes: ["6-7Y", "8-9Y", "10-12Y", "13-14Y"],
      tryOn: { y: 47, scale: 0.68, zBase: 22 }
    },
    {
      id: "g-skirt-01",
      dept: "girls",
      category: "bottom",
      type: "skirt",
      name: "جيبة بليسيه بناتي",
      price: 420,
      fabric: "تول خفيف بطيات ناعمة",
      fit: "Flared Waist",
      desc: "جيبة مرحة ومريحة بتليق مع أي بلوزة أو تيشيرت.",
      colors: [
        { name: "وردي باستيل", hex: "#d69aad" },
        { name: "موف ناعم", hex: "#9b7eb5" },
        { name: "كريمي", hex: "#dfd2be" }
      ],
      sizes: ["6-7Y", "8-9Y", "10-12Y", "13-14Y"],
      tryOn: { y: 70, scale: 0.72, zBase: 16 }
    },
    {
      id: "g-hoodie-01",
      dept: "girls",
      category: "top",
      type: "kids_hoodie",
      name: "هودي النجمة بناتي",
      price: 510,
      fabric: "قطن ناعم دافئ",
      fit: "Comfy Fit",
      desc: "هودي ألوان هادية بنجمة ذهبية أمامية.",
      colors: [
        { name: "مرجاني", hex: "#d96c64" },
        { name: "لافندر", hex: "#9c7fc2" },
        { name: "نعناعي", hex: "#5da693" }
      ],
      sizes: ["6-7Y", "8-9Y", "10-12Y", "13-14Y"],
      tryOn: { y: 48, scale: 0.7, zBase: 24 }
    },

    // ===== KIDS (TODDLERS / LITTLE ONES) =====
    {
      id: "k-set-01",
      dept: "kids",
      category: "top",
      type: "kids_set",
      name: "طقم خطوط المغامرة أطفال",
      price: 440,
      fabric: "فليس قطن خفيف ومطاطي",
      fit: "Playful Fit",
      desc: "قطعة عملية جدًا للعب اليومي بخياطة متينة وألوان مبهجة.",
      colors: [
        { name: "أخضر زيتوني", hex: "#5a865b" },
        { name: "كحلي", hex: "#2f4e78" },
        { name: "أحمر قاني", hex: "#bd4646" }
      ],
      sizes: ["1-2Y", "2-3Y", "4-5Y"],
      tryOn: { y: 49, scale: 0.66, zBase: 24 }
    },
    {
      id: "k-hoodie-01",
      dept: "kids",
      category: "top",
      type: "kids_hoodie",
      name: "هودي صغير ناعم قطن",
      price: 410,
      fabric: "قطن مصري 100% آمن على بشرة الصغار",
      fit: "Soft Comfy",
      desc: "هودي خفيف وناعم جدًا مناسب للخروجات الصباحية.",
      colors: [
        { name: "خردلي دافئ", hex: "#d69d3b" },
        { name: "نعناعي", hex: "#54a28b" },
        { name: "سماوي", hex: "#5c9bd1" }
      ],
      sizes: ["1-2Y", "2-3Y", "4-5Y"],
      tryOn: { y: 49, scale: 0.66, zBase: 25 }
    },
    {
      id: "k-dress-01",
      dept: "kids",
      category: "dress",
      type: "kids_dress",
      name: "فستان صغار قطني ناعم",
      price: 480,
      fabric: "قطن خفيف ببطانة ناعمة",
      fit: "Easy Fit",
      desc: "فستان لطيف وسهل اللبس للحركة واللعب.",
      colors: [
        { name: "كريمي ذهبي", hex: "#dfd0b4" },
        { name: "وردي فاتح", hex: "#e6a3b4" },
        { name: "سماوي", hex: "#8bbbe0" }
      ],
      sizes: ["1-2Y", "2-3Y", "4-5Y"],
      tryOn: { y: 58, scale: 0.74, zBase: 26 }
    },
    {
      id: "k-pants-01",
      dept: "kids",
      category: "bottom",
      type: "pants",
      name: "بنطلون جوجر أطفال",
      price: 340,
      fabric: "قطن استرتش بكمر مطاطي مريح",
      fit: "Joggers Fit",
      desc: "بنطلون سهل اللبس بأستك مرن وجيوب عملية.",
      colors: [
        { name: "كحلي", hex: "#283952" },
        { name: "رمادي", hex: "#767c84" },
        { name: "كاكي", hex: "#9b896c" }
      ],
      sizes: ["1-2Y", "2-3Y", "4-5Y"],
      tryOn: { y: 72, scale: 0.7, zBase: 14 }
    }
  ]
};
