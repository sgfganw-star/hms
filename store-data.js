window.BROVA_DATA = {
  departments: {
    men: {
      id: "men",
      kicker: "القاعة 01 • خزانة الرجل العصري",
      title: "قسم الرجالي",
      subtitle: "خامات فخمة بقصّات مريحة — حرّك الماوس وتفحّص الشماعات، واضغط أو اسحب أي قطعة لغرفة البروفة.",
      filters: [
        { id: "all", label: "الكل" },
        { id: "outer", label: "جواكت وبليزر" },
        { id: "top", label: "تيشيرت وقمصان" },
        { id: "bottom", label: "بناطيل" }
      ]
    },
    women: {
      id: "women",
      kicker: "القاعة 02 • أناقة الأتيليه الراقية",
      title: "قسم الحريمي",
      subtitle: "فساتين انسيابية، معاطف كلاسيك، وعبايات عصرية — جرّبي تنسيق أكتر من قطعة فوق صورتك لايف.",
      filters: [
        { id: "all", label: "الكل" },
        { id: "dress", label: "فساتين وعبايات" },
        { id: "outer", label: "معاطف وبليزر" },
        { id: "top", label: "بلوزات" },
        { id: "bottom", label: "جيب وبناطيل" }
      ]
    },
    kids: {
      id: "kids",
      kicker: "القاعة 03 • عالم الألوان والراحة",
      title: "قسم الأطفالي",
      subtitle: "أطقم ناعمة وآمنة على البشرة بألوان مبهجة — اختار المقاس بالعمر وجرّبه فورًا في المرايا.",
      filters: [
        { id: "all", label: "الكل" },
        { id: "top", label: "هوديز وأطقم" },
        { id: "dress", label: "فساتين" },
        { id: "bottom", label: "بناطيل" }
      ]
    }
  },

  products: [
    // MEN
    {
      id: "m-blazer-01",
      dept: "men",
      category: "outer",
      type: "blazer",
      name: "بليزر كتان ميلان",
      price: 1850,
      fabric: "كتان إيطالي مخلوط • بطانة ستان خفيفة",
      fit: "Slim Tailored",
      desc: "بليزر بقصّة مضبوطة على الكتف مناسب للشغل والمناسبات المسائية، يديك حضور راقي وخفيف في اللبس.",
      colors: [
        { name: "كحلي داكن", hex: "#1f2e45" },
        { name: "بيج رملي", hex: "#b89f82" },
        { name: "فحمي", hex: "#2f3338" },
        { name: "زيتوني", hex: "#3e4d3c" }
      ],
      sizes: ["S", "M", "L", "XL", "XXL"],
      tryOn: { y: 39, scale: 0.92, zBase: 30 }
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
      desc: "جاكيت بسوسته معدنية وياقة واقفة بلمسة عملية تناسب الخروجات الليلية والشتاء الخفيف.",
      colors: [
        { name: "جملي", hex: "#9c6239" },
        { name: "أسود", hex: "#202226" },
        { name: "زيتي غامق", hex: "#3c4a3e" },
        { name: "رمادي", hex: "#5a6068" }
      ],
      sizes: ["S", "M", "L", "XL"],
      tryOn: { y: 38, scale: 0.92, zBase: 32 }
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
      desc: "هودي تقيل ومريح جدًا بكتف ساقط وجيب أمامي واسع، مثالي للاستيل اليومي.",
      colors: [
        { name: "أسود مطفي", hex: "#24262a" },
        { name: "رمادي ميلانج", hex: "#7d8289" },
        { name: "أخضر غابي", hex: "#2d4c3e" },
        { name: "كريمي", hex: "#d8cdb9" }
      ],
      sizes: ["M", "L", "XL", "XXL"],
      tryOn: { y: 38, scale: 0.92, zBase: 25 }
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
      desc: "قميص يومي مرتب يتلبس لوحده أو تحت بليزر، بأزرار صدفية ولمعة هادية.",
      colors: [
        { name: "أبيض ناصع", hex: "#ebeef2" },
        { name: "سماوي فاتح", hex: "#8bb2d1" },
        { name: "كحلي", hex: "#22344f" },
        { name: "بيج دافئ", hex: "#cdb79c" }
      ],
      sizes: ["S", "M", "L", "XL", "XXL"],
      tryOn: { y: 37, scale: 0.88, zBase: 22 }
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
      desc: "بولو خفيف ومسامي بياقة متماسكة ما بتتنيش، ينفع للخروج أو الشغل الكاجوال.",
      colors: [
        { name: "نبيتي داكن", hex: "#642632" },
        { name: "كحلي", hex: "#1e324a" },
        { name: "أبيض", hex: "#ecebe6" },
        { name: "أخضر نعناعي", hex: "#5a7f74" }
      ],
      sizes: ["S", "M", "L", "XL"],
      tryOn: { y: 37, scale: 0.85, zBase: 20 }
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
      desc: "بنطلون مرن ومرتب بيتحرك معاك بسهولة، يليق على القميص والبولو والسنيكرز.",
      colors: [
        { name: "كاكي", hex: "#9c8b6e" },
        { name: "كحلي داكن", hex: "#1f2a3a" },
        { name: "أسود", hex: "#232428" },
        { name: "رمادي", hex: "#60646b" }
      ],
      sizes: ["30", "32", "34", "36", "38"],
      tryOn: { y: 69, scale: 0.96, zBase: 14 }
    },

    // WOMEN
    {
      id: "w-dress-01",
      dept: "women",
      category: "dress",
      type: "dress",
      name: "فستان ميدي انسيابي بحزام",
      price: 1580,
      fabric: "كريب حريري ناعم مبطن",
      fit: "A-Line Flared",
      desc: "فستان راقي بقصّة محددة للخصر وحركة واسعة ناعمة، مناسب للسهرة والخروجات الراقية.",
      colors: [
        { name: "برجاندي ملكي", hex: "#6d2538" },
        { name: "أخضر زمردي", hex: "#1f5a4b" },
        { name: "أسود كلاسيك", hex: "#1f2024" },
        { name: "وردي هادي", hex: "#be8c90" }
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      tryOn: { y: 51, scale: 1.04, zBase: 26 }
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
      desc: "معطف أيقوني بياقة مزدوجة وحزام خصر يدي إطلالة سينمائية في ثواني.",
      colors: [
        { name: "بيج كلاسيك", hex: "#bfa17f" },
        { name: "أسود", hex: "#212327" },
        { name: "زيتوني ناعم", hex: "#5a634b" },
        { name: "موكا", hex: "#765445" }
      ],
      sizes: ["S", "M", "L", "XL"],
      tryOn: { y: 47, scale: 1.02, zBase: 34 }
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
      desc: "عباية مودرن خفيفة جدًا في اللبس تنفع فوق فستان سادة أو بنطلون وبلوزة بيضاء.",
      colors: [
        { name: "أسود فاحم", hex: "#1b1c20" },
        { name: "موف مدخّن", hex: "#6a556a" },
        { name: "بيج لؤلؤي", hex: "#c7b8a8" },
        { name: "كحلي ليلي", hex: "#202e47" }
      ],
      sizes: ["52", "54", "56", "58"],
      tryOn: { y: 50, scale: 1.08, zBase: 35 }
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
      desc: "بليزر بكتف متوازن يرفع أي إطلالة كاجوال لمستوى راقي وفخم.",
      colors: [
        { name: "وردي ترابي", hex: "#b87f84" },
        { name: "أبيض عاجي", hex: "#e6dfd5" },
        { name: "أسود", hex: "#202124" },
        { name: "كحلي", hex: "#25344f" }
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      tryOn: { y: 39, scale: 0.9, zBase: 32 }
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
      desc: "بلوزة ناعمة جدًا بياقة ربطة رقيقة تتناسق مع الجيبة أو البنطلون الواسع.",
      colors: [
        { name: "شامبانيا", hex: "#d9c2a8" },
        { name: "أبيض لؤلؤي", hex: "#ede9e4" },
        { name: "لافندر", hex: "#9b8eb5" },
        { name: "أسود", hex: "#232327" }
      ],
      sizes: ["XS", "S", "M", "L", "XL"],
      tryOn: { y: 37, scale: 0.84, zBase: 22 }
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
      desc: "جيبة بليسيه بتتحرك بانسيابية مع كل خطوة ومناسبة للصيف والشتاء.",
      colors: [
        { name: "كراميل", hex: "#9f6c48" },
        { name: "أسود", hex: "#212226" },
        { name: "وردي باستيل", hex: "#cc9ca0" },
        { name: "أخضر سيج", hex: "#6f8574" }
      ],
      sizes: ["S", "M", "L", "XL"],
      tryOn: { y: 66, scale: 0.92, zBase: 16 }
    },

    // KIDS
    {
      id: "k-hoodie-01",
      dept: "kids",
      category: "top",
      type: "kids_hoodie",
      name: "هودي النجمة المريح",
      price: 490,
      fabric: "قطن ناعم 100% آمن على بشرة الأطفال",
      fit: "Comfy Fit",
      desc: "هودي مبهج وخفيف الحركة بلمسة نجمة أمامية وألوان ثابتة بعد الغسيل.",
      colors: [
        { name: "أزرق سماوي", hex: "#4d89b8" },
        { name: "خردلي دافئ", hex: "#d69d3b" },
        { name: "نعناعي", hex: "#54a28b" },
        { name: "مرجاني", hex: "#d96c64" }
      ],
      sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-12Y"],
      tryOn: { y: 40, scale: 0.86, zBase: 25 }
    },
    {
      id: "k-dress-01",
      dept: "kids",
      category: "dress",
      type: "kids_dress",
      name: "فستان الأميرة المنفوش",
      price: 680,
      fabric: "قطن مبطن بطبقة تول ناعمة",
      fit: "Party Flared",
      desc: "فستان مريح وشكله مبهج لأعياد الميلاد والمناسبات من غير ما يضايق الحركة.",
      colors: [
        { name: "وردي حلوى", hex: "#e0879e" },
        { name: "سماوي حالم", hex: "#7eb0d9" },
        { name: "لافندر", hex: "#a78cc8" },
        { name: "كريمي ذهبي", hex: "#dfd0b4" }
      ],
      sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y"],
      tryOn: { y: 51, scale: 0.96, zBase: 26 }
    },
    {
      id: "k-set-01",
      dept: "kids",
      category: "top",
      type: "kids_set",
      name: "سويت شيرت خطوط المغامرة",
      price: 440,
      fabric: "فليس قطن خفيف ومطاطي",
      fit: "Playful Fit",
      desc: "قطعة عملية جدًا للعب والنادي بخياطة متينة وألوان شبابية للأطفال.",
      colors: [
        { name: "أخضر زيتوني", hex: "#5a865b" },
        { name: "كحلي", hex: "#2f4e78" },
        { name: "أحمر قاني", hex: "#bd4646" },
        { name: "بيج رملي", hex: "#c7ad8d" }
      ],
      sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-12Y"],
      tryOn: { y: 40, scale: 0.85, zBase: 24 }
    },
    {
      id: "k-jacket-01",
      dept: "kids",
      category: "top",
      type: "jacket",
      name: "جاكيت جينز كيدز",
      price: 620,
      fabric: "دنيم قطن مرن وخفيف",
      fit: "Easy Layering",
      desc: "جاكيت عملي فوق أي تيشيرت أو فستان ويدي شكل شيك جدًا للخروج.",
      colors: [
        { name: "جينز متوسط", hex: "#4b7198" },
        { name: "جينز فاتح", hex: "#82a4c4" },
        { name: "فحمي", hex: "#3d4248" }
      ],
      sizes: ["3-4Y", "5-6Y", "7-8Y", "9-10Y"],
      tryOn: { y: 39, scale: 0.86, zBase: 30 }
    },
    {
      id: "k-tshirt-01",
      dept: "kids",
      category: "top",
      type: "tshirt",
      name: "تيشيرت قطن صيفي",
      price: 290,
      fabric: "قطن مصري 100% خفيف جدًا",
      fit: "Relaxed Fit",
      desc: "تيشيرت يومي مريح جدًا بياقة ناعمة مناسب للحركة اليومية والمدرسة.",
      colors: [
        { name: "أصفر مشمس", hex: "#e4bc4f" },
        { name: "أبيض نقي", hex: "#ededeb" },
        { name: "أزرق بحري", hex: "#3c7ca8" },
        { name: "مرجاني", hex: "#de746b" }
      ],
      sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-12Y"],
      tryOn: { y: 39, scale: 0.82, zBase: 20 }
    },
    {
      id: "k-pants-01",
      dept: "kids",
      category: "bottom",
      type: "pants",
      name: "بنطلون جوجر كيدز",
      price: 380,
      fabric: "قطن استرتش بكمر مطاطي مريح",
      fit: "Joggers Fit",
      desc: "بنطلون سهل اللبس بأستك مرن وجيوب عملية علشان يتحركوا براحتهم.",
      colors: [
        { name: "كحلي", hex: "#283952" },
        { name: "رمادي", hex: "#767c84" },
        { name: "كاكي", hex: "#9b896c" },
        { name: "زيتوني", hex: "#4d6148" }
      ],
      sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-12Y"],
      tryOn: { y: 69, scale: 0.9, zBase: 14 }
    }
  ]
};
