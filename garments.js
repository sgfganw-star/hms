window.BrovaGarments = (function () {
  function hexToRgb(hex) {
    const clean = (hex || "#333333").replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function shadeHex(hex, percent) {
    const { r, g, b } = hexToRgb(hex);
    const t = percent < 0 ? 0 : 255;
    const p = Math.abs(percent);
    const nr = Math.round((t - r) * p + r);
    const ng = Math.round((t - g) * p + g);
    const nb = Math.round((t - b) * p + b);
    return `rgb(${nr},${ng},${nb})`;
  }

  function isLightColor(hex) {
    const { r, g, b } = hexToRgb(hex);
    return (r * 299 + g * 587 + b * 114) / 1000 > 185;
  }

  function hangerSVG() {
    return `
      <g class="garment-hanger">
        <path d="M110 10 C110 3, 121 3, 121 11 C121 17, 114 19, 114 25"
              fill="none" stroke="url(#metalHook)" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M114 26 L62 49 C58 51, 60 56, 65 55 L114 40 L163 55 C168 56, 170 51, 166 49 Z"
              fill="url(#woodHanger)" stroke="#5b3b24" stroke-width="1.2"/>
        <path d="M68 51 L114 35 L160 51" fill="none" stroke="#c89a6c" stroke-width="1" opacity="0.55"/>
      </g>`;
  }

  function sharedDefs(uid, baseHex) {
    const light = shadeHex(baseHex, 0.22);
    const mid = baseHex;
    const dark = shadeHex(baseHex, -0.26);
    const deep = shadeHex(baseHex, -0.44);
    const strokeCol = isLightColor(baseHex) ? "#9ca3af" : deep;
    return {
      defs: `
        <defs>
          <linearGradient id="fabric_${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="${dark}"/>
            <stop offset="22%" stop-color="${mid}"/>
            <stop offset="48%" stop-color="${light}"/>
            <stop offset="76%" stop-color="${mid}"/>
            <stop offset="100%" stop-color="${dark}"/>
          </linearGradient>
          <linearGradient id="fabricV_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="${light}" stop-opacity="0.28"/>
            <stop offset="50%" stop-color="${mid}" stop-opacity="0.04"/>
            <stop offset="100%" stop-color="${deep}" stop-opacity="0.34"/>
          </linearGradient>
          <linearGradient id="metalHook" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f5e6c8"/>
            <stop offset="50%" stop-color="#b89154"/>
            <stop offset="100%" stop-color="#6b512a"/>
          </linearGradient>
          <linearGradient id="woodHanger" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#a87447"/>
            <stop offset="100%" stop-color="#6b4426"/>
          </linearGradient>
          <filter id="garmentDrop_${uid}" x="-20%" y="-10%" width="140%" height="130%">
            <feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#0a0c10" flood-opacity="0.35"/>
          </filter>
        </defs>`,
      light,
      mid,
      dark,
      deep,
      strokeCol
    };
  }

  function buildBody(type, uid, colors, includeHanger) {
    const { light, dark, deep, strokeCol } = colors;
    const f = `url(#fabric_${uid})`;
    const fv = `url(#fabricV_${uid})`;
    const yOff = includeHanger ? 0 : -22;
    const lineAccent = isLightColor(colors.mid) ? "#7d8590" : "rgba(255,255,255,0.28)";

    let body = "";
    switch (type) {
      case "blazer":
        body = `
          <g transform="translate(0,${yOff})">
            <!-- Sleeves -->
            <path d="M62 52 L34 148 L56 154 L76 92 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M166 52 L194 148 L172 154 L152 92 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <!-- Torso -->
            <path d="M74 44 L94 40 L114 96 L134 40 L154 44 L168 54 L164 178 C144 185, 126 184, 114 176 C102 184, 84 185, 64 178 L60 54 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M74 44 L154 44 L168 54 L164 178 L64 178 L60 54 Z" fill="${fv}"/>
            <!-- Lapels -->
            <path d="M94 40 L82 68 L95 79 L87 90 L114 126 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1.1"/>
            <path d="M134 40 L146 68 L133 79 L141 90 L114 126 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1.1"/>
            <!-- Inner Shirt Peek -->
            <path d="M95 40 L114 96 L133 40 Z" fill="#f3f4f6" opacity="0.92"/>
            <!-- Center split & buttons -->
            <path d="M114 126 L114 176" stroke="${deep}" stroke-width="1.8"/>
            <circle cx="109" cy="136" r="3" fill="#c9a86c" stroke="${deep}" stroke-width="0.6"/>
            <circle cx="109" cy="151" r="3" fill="#c9a86c" stroke="${deep}" stroke-width="0.6"/>
            <!-- Pocket & square -->
            <path d="M128 84 L148 84" stroke="${strokeCol}" stroke-width="2" stroke-linecap="round"/>
            <path d="M132 83 L137 76 L142 83 Z" fill="#e5ded2" opacity="0.9"/>
            <path d="M76 138 L98 138 M130 138 L152 138" stroke="${deep}" stroke-width="2.1" stroke-linecap="round"/>
          </g>`;
        break;

      case "jacket":
        body = `
          <g transform="translate(0,${yOff})">
            <path d="M60 54 L28 144 L51 151 L74 92 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M168 54 L200 144 L177 151 L154 92 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M76 46 L152 46 L168 56 L162 162 L66 162 L60 56 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M76 46 L152 46 L168 56 L162 162 L66 162 L60 56 Z" fill="${fv}"/>
            <!-- Stand collar -->
            <path d="M88 38 L140 38 L145 50 L83 50 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1.2"/>
            <!-- Zip placket -->
            <path d="M114 50 L114 161" stroke="#d4af6e" stroke-width="2.8"/>
            <path d="M114 50 L114 161" stroke="#3b2f1d" stroke-width="0.9" stroke-dasharray="2 3"/>
            <!-- Chest pockets & seams -->
            <path d="M74 86 L98 86 L98 106 L74 106 Z" fill="${dark}" opacity="0.45" stroke="${strokeCol}" stroke-width="1"/>
            <path d="M130 86 L154 86 L154 106 L130 106 Z" fill="${dark}" opacity="0.45" stroke="${strokeCol}" stroke-width="1"/>
            <path d="M72 132 L92 146 M156 132 L136 146" stroke="${deep}" stroke-width="2" stroke-linecap="round"/>
            <!-- Ribbed hem & cuffs -->
            <rect x="65" y="156" width="98" height="9" rx="3" fill="${dark}"/>
            <path d="M28 144 L51 151" stroke="${deep}" stroke-width="6"/>
            <path d="M200 144 L177 151" stroke="${deep}" stroke-width="6"/>
          </g>`;
        break;

      case "hoodie":
      case "kids_hoodie":
        body = `
          <g transform="translate(0,${yOff})">
            <!-- Hood back -->
            <path d="M82 48 C82 22, 146 22, 146 48 C146 60, 82 60, 82 48 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1.2"/>
            <!-- Sleeves -->
            <path d="M60 56 L26 148 L51 155 L74 96 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M168 56 L202 148 L177 155 L154 96 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <!-- Torso -->
            <path d="M72 48 L156 48 L169 58 L163 168 L65 168 L59 58 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M72 48 L156 48 L169 58 L163 168 L65 168 L59 58 Z" fill="${fv}"/>
            <!-- Drawstrings -->
            <path d="M104 54 L103 86 M124 54 L125 86" stroke="#f3ede2" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="103" cy="87" r="2.2" fill="#d9c6a3"/>
            <circle cx="125" cy="87" r="2.2" fill="#d9c6a3"/>
            <!-- Kangaroo Pocket -->
            <path d="M82 122 L146 122 L152 154 L76 154 Z" fill="${dark}" opacity="0.34" stroke="${strokeCol}" stroke-width="1"/>
            <path d="M82 122 L76 154 M146 122 L152 154" stroke="${lineAccent}" stroke-width="1.3"/>
            <!-- Hem & cuffs -->
            <rect x="65" y="160" width="98" height="10" rx="3" fill="${dark}"/>
            ${
              type === "kids_hoodie"
                ? `<path d="M114 78 L118 89 L130 89 L120 96 L124 107 L114 100 L104 107 L108 96 L98 89 L110 89 Z" fill="#f7d560" opacity="0.92"/>`
                : `<path d="M98 92 L130 92" stroke="${lineAccent}" stroke-width="2" stroke-linecap="round" opacity="0.5"/>`
            }
          </g>`;
        break;

      case "kids_set":
        body = `
          <g transform="translate(0,${yOff})">
            <path d="M62 56 L30 144 L52 151 L75 94 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M166 56 L198 144 L176 151 L153 94 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M74 48 L154 48 L167 58 L161 160 L67 160 L61 58 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <!-- Racing chest stripes -->
            <rect x="64" y="88" width="100" height="12" fill="#f5f0e6" opacity="0.9"/>
            <rect x="63" y="103" width="102" height="7" fill="#e6a947" opacity="0.92"/>
            <path d="M92 48 Q114 66 136 48" fill="${dark}" stroke="${strokeCol}" stroke-width="1.2"/>
            <rect x="67" y="153" width="94" height="9" rx="3" fill="${dark}"/>
          </g>`;
        break;

      case "shirt":
      case "blouse":
        body = `
          <g transform="translate(0,${yOff})">
            <path d="M62 52 L32 146 L52 152 L75 92 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.2"/>
            <path d="M166 52 L196 146 L176 152 L153 92 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.2"/>
            <path d="M75 44 L153 44 L167 55 L161 172 C142 178, 86 178, 67 172 L61 55 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M75 44 L153 44 L167 55 L161 172 L67 172 L61 55 Z" fill="${fv}"/>
            <!-- Collar -->
            <path d="M94 38 L114 54 L94 64 L82 48 Z" fill="${light}" stroke="${strokeCol}" stroke-width="1"/>
            <path d="M134 38 L114 54 L134 64 L146 48 Z" fill="${light}" stroke="${strokeCol}" stroke-width="1"/>
            <!-- Placket -->
            <rect x="110" y="54" width="8" height="118" fill="${dark}" opacity="0.18"/>
            ${[68, 88, 108, 128, 148]
              .map(
                (cy) => `<circle cx="114" cy="${cy}" r="2.2" fill="#f7f4ee" stroke="${strokeCol}" stroke-width="0.6"/>`
              )
              .join("")}
            ${
              type === "blouse"
                ? `<path d="M114 56 L96 74 L106 82 L114 66 L122 82 L132 74 Z" fill="${light}" stroke="${strokeCol}" stroke-width="0.9"/>
                   <path d="M111 62 L104 108 M117 62 L124 108" stroke="${light}" stroke-width="4" stroke-linecap="round"/>`
                : `<path d="M128 84 L148 84 L148 103 C148 106, 128 106, 128 103 Z" fill="${dark}" opacity="0.2" stroke="${strokeCol}" stroke-width="0.9"/>`
            }
          </g>`;
        break;

      case "polo":
      case "tshirt":
        body = `
          <g transform="translate(0,${yOff})">
            <path d="M63 52 L34 96 L56 108 L76 80 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M165 52 L194 96 L172 108 L152 80 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M74 46 L154 46 L166 56 L161 164 L67 164 L62 56 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M74 46 L154 46 L166 56 L161 164 L67 164 L62 56 Z" fill="${fv}"/>
            ${
              type === "polo"
                ? `<path d="M92 40 L114 58 L95 66 L82 48 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1"/>
                   <path d="M136 40 L114 58 L133 66 L146 48 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1"/>
                   <rect x="110" y="56" width="8" height="32" fill="${dark}" opacity="0.45"/>
                   <circle cx="114" cy="66" r="2" fill="#efe9df"/>
                   <circle cx="114" cy="78" r="2" fill="#efe9df"/>`
                : `<path d="M90 46 Q114 70 138 46" fill="none" stroke="${dark}" stroke-width="5"/>`
            }
            <path d="M67 156 L161 156" stroke="${lineAccent}" stroke-width="1.2" opacity="0.45"/>
          </g>`;
        break;

      case "dress":
      case "kids_dress":
        body = `
          <g transform="translate(0,${yOff})">
            <!-- Soft short sleeves -->
            <path d="M72 52 L48 92 L67 98 L82 74 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.1"/>
            <path d="M156 52 L180 92 L161 98 L146 74 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.1"/>
            <!-- Bodice & flared skirt -->
            <path d="M78 46 Q114 66 150 46 L158 56 L142 108 L186 244 C150 258, 78 258, 42 244 L86 108 L70 56 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M78 46 Q114 66 150 46 L142 108 L186 244 C150 258, 78 258, 42 244 L86 108 Z" fill="${fv}"/>
            <!-- Pleat lines -->
            <path d="M96 114 L74 246 M114 114 L114 252 M132 114 L154 246" stroke="${deep}" stroke-width="1.4" opacity="0.32"/>
            <path d="M104 114 L92 250 M124 114 L136 250" stroke="${light}" stroke-width="1.1" opacity="0.28"/>
            <!-- Waist Belt -->
            <rect x="83" y="102" width="62" height="10" rx="4" fill="${type === "kids_dress" ? "#f4d786" : "#c9a66b"}" stroke="${deep}" stroke-width="0.9"/>
            <rect x="108" y="100" width="12" height="14" rx="2" fill="#efe2c4" stroke="${deep}" stroke-width="0.8"/>
          </g>`;
        break;

      case "trench":
        body = `
          <g transform="translate(0,${yOff})">
            <path d="M62 52 L32 152 L54 158 L76 96 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M166 52 L196 152 L174 158 L152 96 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M74 44 L154 44 L168 56 L176 238 C144 246, 84 246, 52 238 L60 56 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M74 44 L154 44 L176 238 L52 238 Z" fill="${fv}"/>
            <!-- Double lapels -->
            <path d="M92 40 L76 74 L106 88 L114 114 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1.1"/>
            <path d="M136 40 L152 74 L122 88 L114 114 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1.1"/>
            <!-- Double breasted buttons -->
            ${[108, 128, 148]
              .map(
                (cy) =>
                  `<circle cx="98" cy="${cy}" r="3" fill="#4f3723"/><circle cx="130" cy="${cy}" r="3" fill="#4f3723"/>`
              )
              .join("")}
            <path d="M114 114 L114 241" stroke="${deep}" stroke-width="1.6"/>
            <!-- Tie belt -->
            <rect x="64" y="136" width="100" height="10" rx="4" fill="${dark}" stroke="${strokeCol}" stroke-width="1"/>
            <path d="M114 146 L104 192 L112 194 L120 146 Z" fill="${light}" stroke="${strokeCol}" stroke-width="0.9"/>
          </g>`;
        break;

      case "abaya":
        body = `
          <g transform="translate(0,${yOff})">
            <path d="M62 50 L24 148 L52 162 L78 96 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M166 50 L204 148 L176 162 L150 96 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <!-- Outer flowing panels -->
            <path d="M74 42 L106 42 L104 252 L44 246 L58 54 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M154 42 L122 42 L124 252 L184 246 L170 54 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <!-- Gold embroidered trim along open front -->
            <path d="M104 42 L102 252 M124 42 L126 252" stroke="#d4b374" stroke-width="3.2" opacity="0.9"/>
            <path d="M26 148 L52 162 M202 148 L176 162" stroke="#d4b374" stroke-width="3" opacity="0.85"/>
          </g>`;
        break;

      case "pants":
        body = `
          <g transform="translate(0,${yOff + 10})">
            <path d="M72 44 L156 44 L162 232 L124 232 L114 118 L104 232 L66 232 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M72 44 L156 44 L162 232 L124 232 L114 118 L104 232 L66 232 Z" fill="${fv}"/>
            <!-- Waistband -->
            <rect x="72" y="42" width="84" height="14" rx="2" fill="${dark}" stroke="${strokeCol}" stroke-width="1"/>
            <circle cx="114" cy="49" r="2.8" fill="#d9c08a"/>
            <!-- Fly & pockets -->
            <path d="M114 56 L114 106" stroke="${deep}" stroke-width="1.6"/>
            <path d="M74 60 L90 84 M154 60 L138 84" stroke="${deep}" stroke-width="1.5"/>
            <path d="M88 58 L84 230 M140 58 L144 230" stroke="${light}" stroke-width="1.1" opacity="0.22"/>
          </g>`;
        break;

      case "skirt":
        body = `
          <g transform="translate(0,${yOff + 12})">
            <path d="M78 46 L150 46 L186 226 C146 238, 82 238, 42 226 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M78 46 L150 46 L186 226 C146 238, 82 238, 42 226 Z" fill="${fv}"/>
            <rect x="77" y="42" width="74" height="12" rx="3" fill="${dark}" stroke="${strokeCol}" stroke-width="1"/>
            ${[86, 98, 114, 130, 142]
              .map((tx, idx) => {
                const bx = [58, 84, 114, 144, 170][idx];
                return `<path d="M${tx} 54 L${bx} 228" stroke="${deep}" stroke-width="1.5" opacity="0.38"/>`;
              })
              .join("")}
          </g>`;
        break;

      default:
        body = `<rect x="64" y="48" width="100" height="120" rx="16" fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>`;
    }
    return body;
  }

  function buildBackBody(type, uid, colors, includeHanger) {
    const { light, dark, deep, strokeCol } = colors;
    const f = `url(#fabric_${uid})`;
    const fv = `url(#fabricV_${uid})`;
    const yOff = includeHanger ? 0 : -22;
    const lineAccent = isLightColor(colors.mid) ? "#7d8590" : "rgba(255,255,255,0.28)";

    switch (type) {
      case "blazer":
        return `
          <g transform="translate(0,${yOff})">
            <path d="M62 52 L34 148 L56 154 L76 92 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M166 52 L194 148 L172 154 L152 92 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M74 44 Q114 34 154 44 L168 54 L164 178 C144 184, 126 184, 114 178 C102 184, 84 184, 64 178 L60 54 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M74 44 Q114 34 154 44 L168 54 L164 178 L64 178 L60 54 Z" fill="${fv}"/>
            <!-- Back collar band -->
            <path d="M88 38 Q114 29 140 38 L138 48 Q114 41 90 48 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1.1"/>
            <!-- Tailored back center seam & princess seams -->
            <path d="M114 46 L114 148" stroke="${deep}" stroke-width="1.5" opacity="0.65"/>
            <path d="M88 52 Q94 114 84 176 M140 52 Q134 114 144 176" fill="none" stroke="${deep}" stroke-width="1.1" opacity="0.4"/>
            <!-- Back center vent -->
            <path d="M114 148 L114 180" stroke="${deep}" stroke-width="2.4"/>
            <rect x="112" y="148" width="4" height="32" fill="${dark}" opacity="0.6"/>
          </g>`;

      case "jacket":
        return `
          <g transform="translate(0,${yOff})">
            <path d="M60 54 L28 144 L51 151 L74 92 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M168 54 L200 144 L177 151 L154 92 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M76 46 L152 46 L168 56 L162 162 L66 162 L60 56 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M76 46 L152 46 L168 56 L162 162 L66 162 L60 56 Z" fill="${fv}"/>
            <!-- Back stand collar -->
            <path d="M88 36 Q114 28 140 36 L144 49 L84 49 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1.2"/>
            <!-- Back shoulder yoke -->
            <path d="M62 72 Q114 82 166 72" fill="none" stroke="${deep}" stroke-width="1.6" opacity="0.72"/>
            <!-- Subtle vertical back seams & waist adjust tabs -->
            <path d="M90 78 L86 154 M138 78 L142 154" stroke="${deep}" stroke-width="1.1" opacity="0.42"/>
            <rect x="65" y="156" width="98" height="9" rx="3" fill="${dark}"/>
            <path d="M28 144 L51 151 M200 144 L177 151" stroke="${deep}" stroke-width="6"/>
            <rect x="68" y="142" width="16" height="7" rx="3" fill="${dark}" stroke="${strokeCol}" stroke-width="0.9"/>
            <rect x="144" y="142" width="16" height="7" rx="3" fill="${dark}" stroke="${strokeCol}" stroke-width="0.9"/>
          </g>`;

      case "hoodie":
      case "kids_hoodie":
        return `
          <g transform="translate(0,${yOff})">
            <path d="M60 56 L26 148 L51 155 L74 96 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M168 56 L202 148 L177 155 L154 96 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M72 48 L156 48 L169 58 L163 168 L65 168 L59 58 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M72 48 L156 48 L169 58 L163 168 L65 168 L59 58 Z" fill="${fv}"/>
            <!-- Draped hood lying flat over upper back -->
            <path d="M84 44 C82 20, 146 20, 144 44 L148 80 C134 94, 94 94, 80 80 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M114 26 L114 90" stroke="${deep}" stroke-width="1.3" opacity="0.5"/>
            <path d="M88 72 Q114 84 140 72" fill="none" stroke="${lineAccent}" stroke-width="1.1" opacity="0.45"/>
            <rect x="65" y="160" width="98" height="10" rx="3" fill="${dark}"/>
            ${
              type === "kids_hoodie"
                ? `<circle cx="114" cy="126" r="14" fill="none" stroke="#f7d560" stroke-width="2.5" stroke-dasharray="4 3" opacity="0.8"/>`
                : `<path d="M96 122 L132 122" stroke="${lineAccent}" stroke-width="1.8" stroke-linecap="round" opacity="0.45"/>`
            }
          </g>`;

      case "kids_set":
        return `
          <g transform="translate(0,${yOff})">
            <path d="M62 56 L30 144 L52 151 L75 94 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M166 56 L198 144 L176 151 L153 94 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M74 48 L154 48 L167 58 L161 160 L67 160 L61 58 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <rect x="64" y="88" width="100" height="12" fill="#f5f0e6" opacity="0.9"/>
            <rect x="63" y="103" width="102" height="7" fill="#e6a947" opacity="0.92"/>
            <path d="M92 48 Q114 40 136 48" fill="none" stroke="${dark}" stroke-width="5"/>
            <rect x="67" y="153" width="94" height="9" rx="3" fill="${dark}"/>
          </g>`;

      case "shirt":
      case "blouse":
        return `
          <g transform="translate(0,${yOff})">
            <path d="M62 52 L32 146 L52 152 L75 92 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.2"/>
            <path d="M166 52 L196 146 L176 152 L153 92 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.2"/>
            <path d="M75 44 L153 44 L167 55 L161 172 C142 178, 86 178, 67 172 L61 55 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M75 44 L153 44 L167 55 L161 172 L67 172 L61 55 Z" fill="${fv}"/>
            <!-- Back collar band -->
            <path d="M90 38 Q114 31 138 38 L142 48 Q114 41 86 48 Z" fill="${light}" stroke="${strokeCol}" stroke-width="1"/>
            <!-- Iconic back shoulder yoke seam -->
            <path d="M62 68 Q114 74 166 68" fill="none" stroke="${deep}" stroke-width="1.6" opacity="0.65"/>
            <!-- Center back box pleat / darts -->
            <path d="M109 71 L109 168 M119 71 L119 168" stroke="${deep}" stroke-width="1" opacity="0.32"/>
            <path d="M114 71 L114 96" stroke="${lineAccent}" stroke-width="1.4" opacity="0.5"/>
            <!-- Subtle collar hanger loop -->
            <path d="M110 72 Q114 79 118 72" fill="none" stroke="${dark}" stroke-width="1.8" opacity="0.65"/>
          </g>`;

      case "polo":
      case "tshirt":
        return `
          <g transform="translate(0,${yOff})">
            <path d="M63 52 L34 96 L56 108 L76 80 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M165 52 L194 96 L172 108 L152 80 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M74 46 L154 46 L166 56 L161 164 L67 164 L62 56 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M74 46 L154 46 L166 56 L161 164 L67 164 L62 56 Z" fill="${fv}"/>
            ${
              type === "polo"
                ? `<path d="M88 38 Q114 31 140 38 L143 49 Q114 42 85 49 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1"/>`
                : `<path d="M90 46 Q114 40 138 46" fill="none" stroke="${dark}" stroke-width="5"/>`
            }
            <path d="M76 58 Q114 63 152 58" fill="none" stroke="${lineAccent}" stroke-width="1.1" opacity="0.38"/>
            <path d="M67 156 L161 156" stroke="${lineAccent}" stroke-width="1.2" opacity="0.45"/>
          </g>`;

      case "dress":
      case "kids_dress":
        return `
          <g transform="translate(0,${yOff})">
            <path d="M72 52 L48 92 L67 98 L82 74 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.1"/>
            <path d="M156 52 L180 92 L161 98 L146 74 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.1"/>
            <path d="M78 46 Q114 54 150 46 L158 56 L142 108 L186 244 C150 258, 78 258, 42 244 L86 108 L70 56 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M78 46 Q114 54 150 46 L142 108 L186 244 C150 258, 78 258, 42 244 L86 108 Z" fill="${fv}"/>
            <!-- Invisible back zipper -->
            <path d="M114 50 L114 148" stroke="${deep}" stroke-width="2" stroke-dasharray="3 2" opacity="0.72"/>
            <circle cx="114" cy="54" r="2.6" fill="#d9c08a"/>
            <!-- Back waist belt bow -->
            <rect x="83" y="102" width="62" height="10" rx="4" fill="${type === "kids_dress" ? "#f4d786" : "#c9a66b"}" stroke="${deep}" stroke-width="0.9"/>
            <path d="M114 107 L98 98 L101 114 Z M114 107 L130 98 L127 114 Z" fill="${type === "kids_dress" ? "#f9e39e" : "#dfc28c"}" stroke="${deep}" stroke-width="0.8"/>
            <path d="M96 116 L74 246 M114 116 L114 252 M132 116 L154 246" stroke="${deep}" stroke-width="1.4" opacity="0.32"/>
          </g>`;

      case "trench":
        return `
          <g transform="translate(0,${yOff})">
            <path d="M62 52 L32 152 L54 158 L76 96 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M166 52 L196 152 L174 158 L152 96 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M74 44 L154 44 L168 56 L176 238 C144 246, 84 246, 52 238 L60 56 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M74 44 L154 44 L176 238 L52 238 Z" fill="${fv}"/>
            <!-- Back collar -->
            <path d="M88 36 Q114 28 140 36 L144 48 L84 48 Z" fill="${dark}" stroke="${strokeCol}" stroke-width="1.1"/>
            <!-- Iconic trench storm flap (back cape yoke) -->
            <path d="M64 52 L164 52 L158 102 Q114 114 70 102 Z" fill="${light}" opacity="0.92" stroke="${strokeCol}" stroke-width="1.2"/>
            <circle cx="114" cy="96" r="3" fill="#4f3723"/>
            <!-- Waist belt + center vent -->
            <rect x="64" y="136" width="100" height="10" rx="4" fill="${dark}" stroke="${strokeCol}" stroke-width="1"/>
            <path d="M114 146 L114 241" stroke="${deep}" stroke-width="2.2" opacity="0.68"/>
          </g>`;

      case "abaya":
        return `
          <g transform="translate(0,${yOff})">
            <path d="M62 50 L24 148 L52 162 L78 96 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M166 50 L204 148 L176 162 L150 96 Z" fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M74 42 L154 42 L170 54 L184 246 C140 256, 88 256, 44 246 L58 54 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.3"/>
            <path d="M74 42 L154 42 L184 246 L44 246 Z" fill="${fv}"/>
            <!-- Elegant vertical gold spine seam -->
            <path d="M114 44 L114 252" stroke="#d4b374" stroke-width="2.4" opacity="0.85"/>
            <path d="M26 148 L52 162 M202 148 L176 162" stroke="#d4b374" stroke-width="3" opacity="0.85"/>
            <path d="M46 242 Q114 252 182 242" fill="none" stroke="#d4b374" stroke-width="2.4" opacity="0.72"/>
          </g>`;

      case "pants":
        return `
          <g transform="translate(0,${yOff + 10})">
            <path d="M72 44 L156 44 L162 232 L124 232 L114 118 L104 232 L66 232 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M72 44 L156 44 L162 232 L124 232 L114 118 L104 232 L66 232 Z" fill="${fv}"/>
            <!-- Waistband & belt loops -->
            <rect x="72" y="42" width="84" height="14" rx="2" fill="${dark}" stroke="${strokeCol}" stroke-width="1"/>
            ${[82, 114, 146].map((lx) => `<rect x="${lx - 2}" y="41" width="4" height="16" fill="${deep}"/>`).join("")}
            <!-- Back rise seam & yoke -->
            <path d="M114 56 L114 118" stroke="${deep}" stroke-width="1.7"/>
            <path d="M72 68 Q114 78 156 68" fill="none" stroke="${deep}" stroke-width="1.3" opacity="0.55"/>
            <!-- Two realistic back patch pockets -->
            <path d="M80 80 L106 80 L106 108 L93 116 L80 108 Z" fill="${dark}" opacity="0.38" stroke="${strokeCol}" stroke-width="1.1"/>
            <path d="M122 80 L148 80 L148 108 L135 116 L122 108 Z" fill="${dark}" opacity="0.38" stroke="${strokeCol}" stroke-width="1.1"/>
          </g>`;

      case "skirt":
        return `
          <g transform="translate(0,${yOff + 12})">
            <path d="M78 46 L150 46 L186 226 C146 238, 82 238, 42 226 Z"
                  fill="${f}" stroke="${strokeCol}" stroke-width="1.4"/>
            <path d="M78 46 L150 46 L186 226 C146 238, 82 238, 42 226 Z" fill="${fv}"/>
            <rect x="77" y="42" width="74" height="12" rx="3" fill="${dark}" stroke="${strokeCol}" stroke-width="1"/>
            <path d="M114 44 L114 118" stroke="${deep}" stroke-width="2" stroke-dasharray="3 2" opacity="0.72"/>
            ${[86, 98, 130, 142]
              .map((tx, idx) => {
                const bx = [58, 84, 144, 170][idx];
                return `<path d="M${tx} 54 L${bx} 228" stroke="${deep}" stroke-width="1.5" opacity="0.38"/>`;
              })
              .join("")}
          </g>`;

      default:
        return buildBody(type, uid, colors, includeHanger);
    }
  }

  function renderSVG(item, colorHex, opts = {}) {
    const {
      includeHanger = true,
      side = "front",
      uid = `${item.id}_${side}_${Math.floor(Math.random() * 1e6)}`,
      viewBox = "0 0 228 264"
    } = opts;
    const baseHex = colorHex || item.colors[0].hex;
    const s = sharedDefs(uid, baseHex);
    const body =
      side === "back"
        ? buildBackBody(item.type, uid, s, includeHanger)
        : buildBody(item.type, uid, s, includeHanger);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="garment-svg" role="img" aria-label="${item.name}">
      ${s.defs}
      <g filter="url(#garmentDrop_${uid})">
        ${includeHanger ? hangerSVG() : ""}
        ${body}
      </g>
    </svg>`;
  }

  function getDataURL(item, colorHex, opts = {}) {
    const svg = renderSVG(item, colorHex, {
      includeHanger: false,
      side: opts.side || "front",
      uid: `exp_${item.id}_${opts.side || "f"}_${Date.now()}`,
      viewBox: "0 0 228 264"
    });
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function getAvatarDataURL(kind) {
    const cfg = {
      man: {
        bg1: "#dfe5ec",
        bg2: "#c2ccd8",
        skin: "#d8b498",
        skinShade: "#bd9578",
        hair: "#2b241f",
        shirt: "#9aa5b1",
        pants: "#4f5966",
        scale: 1,
        shoulder: 66,
        waist: 48,
        hips: 54
      },
      woman: {
        bg1: "#ede4de",
        bg2: "#d6c3b8",
        skin: "#e1bfa3",
        skinShade: "#c7a285",
        hair: "#3a261f",
        shirt: "#cbb9b0",
        pants: "#6e625c",
        scale: 0.96,
        shoulder: 54,
        waist: 34,
        hips: 56
      },
      kid: {
        bg1: "#e3edf3",
        bg2: "#c8dce7",
        skin: "#e5c3a7",
        skinShade: "#cba386",
        hair: "#3f2e22",
        shirt: "#9ab9cc",
        pants: "#5c7486",
        scale: 0.84,
        shoulder: 44,
        waist: 36,
        hips: 39
      }
    }[kind] || null;

    if (!cfg) return "";
    const cx = 250;
    const isWoman = kind === "woman";
    const isKid = kind === "kid";
    const topHead = isKid ? 120 : 62;
    const headR = isKid ? 42 : 38;
    const neckY = topHead + headR * 2 - 4;
    const shoulderY = neckY + 26;
    const waistY = shoulderY + (isKid ? 132 : 178);
    const hipY = waistY + (isKid ? 38 : 48);
    const ankleY = isKid ? 570 : 636;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 700">
      <defs>
        <radialGradient id="studioBg" cx="50%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="55%" stop-color="${cfg.bg1}"/>
          <stop offset="100%" stop-color="${cfg.bg2}"/>
        </radialGradient>
        <linearGradient id="floorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${cfg.bg2}" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#8b8e96" stop-opacity="0.38"/>
        </linearGradient>
      </defs>
      <rect width="500" height="700" fill="url(#studioBg)"/>
      <ellipse cx="250" cy="645" rx="140" ry="22" fill="rgba(25,30,40,0.16)"/>
      <rect x="0" y="610" width="500" height="90" fill="url(#floorGrad)"/>
      <!-- Hair back -->
      ${
        isWoman
          ? `<path d="M${cx - 46} ${topHead + 34} C${cx - 56} ${topHead + 95}, ${cx - 44} ${neckY + 52}, ${cx - 32} ${neckY + 56} L${cx + 32} ${neckY + 56} C${cx + 44} ${neckY + 52}, ${cx + 56} ${topHead + 95}, ${cx + 46} ${topHead + 34} Z" fill="${cfg.hair}"/>`
          : ""
      }
      <!-- Legs -->
      <path d="M${cx - cfg.hips + 6} ${hipY} L${cx - 44} ${ankleY} L${cx - 12} ${ankleY} L${cx - 4} ${hipY + 26} L${cx + 4} ${hipY + 26} L${cx + 12} ${ankleY} L${cx + 44} ${ankleY} L${cx + cfg.hips - 6} ${hipY} Z" fill="${cfg.pants}"/>
      <!-- Shoes -->
      <ellipse cx="${cx - 28}" cy="${ankleY + 8}" rx="24" ry="11" fill="#2e3137"/>
      <ellipse cx="${cx + 28}" cy="${ankleY + 8}" rx="24" ry="11" fill="#2e3137"/>
      <!-- Arms -->
      <path d="M${cx - cfg.shoulder} ${shoulderY + 6} L${cx - cfg.shoulder - 28} ${waistY + 46} L${cx - cfg.shoulder - 8} ${waistY + 52} L${cx - cfg.shoulder + 16} ${shoulderY + 52} Z" fill="${cfg.skin}"/>
      <path d="M${cx + cfg.shoulder} ${shoulderY + 6} L${cx + cfg.shoulder + 28} ${waistY + 46} L${cx + cfg.shoulder + 8} ${waistY + 52} L${cx + cfg.shoulder - 16} ${shoulderY + 52} Z" fill="${cfg.skin}"/>
      <!-- Base neutral mannequin body -->
      <path d="M${cx - cfg.shoulder} ${shoulderY} L${cx + cfg.shoulder} ${shoulderY} L${cx + cfg.waist} ${waistY} L${cx + cfg.hips} ${hipY} L${cx - cfg.hips} ${hipY} L${cx - cfg.waist} ${waistY} Z" fill="${cfg.shirt}"/>
      <!-- Subtle guide lines -->
      <path d="M${cx} ${shoulderY} L${cx} ${hipY}" stroke="rgba(255,255,255,0.28)" stroke-dasharray="6 6" stroke-width="1.5"/>
      <!-- Neck -->
      <rect x="${cx - 14}" y="${neckY}" width="28" height="32" rx="10" fill="${cfg.skinShade}"/>
      <!-- Head -->
      <ellipse cx="${cx}" cy="${topHead + headR}" rx="${headR * 0.88}" ry="${headR}" fill="${cfg.skin}"/>
      <!-- Hair top -->
      <path d="M${cx - headR * 0.9} ${topHead + headR * 0.72} C${cx - headR} ${topHead - 8}, ${cx + headR} ${topHead - 8}, ${cx + headR * 0.9} ${topHead + headR * 0.72} C${cx + headR * 0.6} ${topHead + 18}, ${cx - headR * 0.6} ${topHead + 18}, ${cx - headR * 0.9} ${topHead + headR * 0.72} Z" fill="${cfg.hair}"/>
      <!-- Subtle label -->
      <text x="250" y="676" text-anchor="middle" fill="#4f5662" font-family="Cairo, Arial, sans-serif" font-size="16" font-weight="600">موديل استوديو للتجربة الفورية — تقدر ترفع صورتك في أي وقت</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  return {
    renderSVG,
    getDataURL,
    getAvatarDataURL
  };
})();
