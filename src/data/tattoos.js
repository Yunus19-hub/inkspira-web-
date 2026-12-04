// Arka plansız, yüksek çözünürlüklü vektör dövme şablonları (stencil) — V2 (12 tasarım)

export const TATTOO_STYLES = [
  'Tümü',
  'Blackwork',
  'Geometrik',
  'Fine-Line',
  'Minimalist',
  'Neo-Traditional',
];

export const SKIN_TONES = [
  { id: 'light', name: 'Açık Ten', color: '#e6c7b2', roughness: 0.68 },
  { id: 'medium', name: 'Buğday Ten', color: '#cca082', roughness: 0.66 },
  { id: 'tan', name: 'Bronz Ten', color: '#9c6c4d', roughness: 0.64 },
  { id: 'clay', name: 'Stüdyo Mermer', color: '#c8c4bc', roughness: 0.75 },
];

export const INK_COLORS = [
  { id: 'black', name: 'Siyah Mürekkep', hex: '#111111' },
  { id: 'healed', name: 'İyileşmiş Füme', hex: '#28313b' },
  { id: 'crimson', name: 'Kırmızı Mürekkep', hex: '#8c1818' },
  { id: 'navy', name: 'Koyu Lacivert', hex: '#15253d' },
];

export const LIGHTING_PRESETS = [
  { id: 'studio', name: 'Stüdyo' },
  { id: 'daylight', name: 'Gün Işığı' },
  { id: 'dramatic', name: 'Gece' },
];

export const TATTOO_CATALOG = [
  {
    id: 'dragon-spirit',
    name: 'Ejderha Ruhu',
    style: 'Blackwork',
    defaultSize: 0.24,
    description: 'Kıvrımlı doğu ejderhası kompozisyonu — kol, omuz ve sırt için ideal.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <g fill="none" stroke="#111111" stroke-linecap="round" stroke-linejoin="round">
        <path d="M160 88 C235 60, 345 90, 355 162 C365 230, 175 235, 168 310 C162 380, 325 385, 342 440" stroke-width="26"/>
        <path d="M160 88 C235 60, 345 90, 355 162 C365 230, 175 235, 168 310 C162 380, 325 385, 342 440" stroke="#f5f5f5" stroke-width="5" stroke-dasharray="10 14"/>
        <path d="M166 86 L122 68 L108 94 L132 114 L168 106 Z" fill="#111111" stroke-width="6"/>
        <path d="M150 74 C156 44, 184 30, 208 26" stroke-width="8"/>
        <path d="M138 78 C128 52, 140 34, 158 24" stroke-width="6"/>
        <path d="M114 96 C82 104, 68 134, 92 152 C110 164, 128 148, 120 132" stroke-width="5"/>
        <path d="M116 86 C78 72, 62 48, 84 36" stroke-width="4.5"/>
        <path d="M214 68 L226 42 L238 69 M262 72 L280 48 L286 78 M312 92 L338 74 L334 108 M360 138 L392 132 L372 162 M344 190 L376 202 L338 214" fill="#111111" stroke-width="4"/>
        <path d="M240 232 L220 208 L212 242 M182 266 L152 254 L166 286 M158 318 L128 326 L158 344 M202 368 L186 398 L224 382 M278 394 L274 426 L304 404" fill="#111111" stroke-width="4"/>
        <path d="M294 176 L326 204 M326 204 L344 196 M326 204 L342 218 M326 204 L322 226" stroke-width="6"/>
        <path d="M214 334 L254 322 M254 322 L274 312 M254 322 L276 330 M254 322 L262 344" stroke-width="6"/>
        <path d="M342 440 L374 470 L328 468 L342 440 Z" fill="#111111" stroke-width="4"/>
        <path d="M250 130 C276 116, 304 134, 294 158" stroke-width="4"/>
        <path d="M216 286 C248 268, 286 286, 272 312" stroke-width="4"/>
        <circle cx="136" cy="88" r="3.5" fill="#ffffff" stroke="none"/>
      </g>
    </svg>`,
  },
  {
    id: 'sacred-geometry',
    name: 'Kutsal Geometri',
    style: 'Geometrik',
    defaultSize: 0.22,
    description: 'Simetrik mandala ve lotus geometrisi — sırt ortası ve göğüs için dengeli.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <g fill="none" stroke="#111111" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="256" cy="256" r="196" stroke-width="4" stroke-dasharray="6 8"/>
        <circle cx="256" cy="256" r="172" stroke-width="6"/>
        <circle cx="256" cy="256" r="124" stroke-width="4"/>
        <circle cx="256" cy="256" r="68" stroke-width="5"/>
        <circle cx="256" cy="256" r="18" fill="#111111"/>
        <polygon points="256,48 312,188 456,256 312,324 256,464 200,324 56,256 200,188" stroke-width="5.5"/>
        <polygon points="108,108 256,160 404,108 352,256 404,404 256,352 108,404 160,256" stroke-width="4.5"/>
        <path d="M256 84 C290 156, 290 198, 256 256 C222 198, 222 156, 256 84 Z" stroke-width="4"/>
        <path d="M256 428 C290 356, 290 314, 256 256 C222 314, 222 356, 256 428 Z" stroke-width="4"/>
        <path d="M84 256 C156 222, 198 222, 256 256 C198 290, 156 290, 84 256 Z" stroke-width="4"/>
        <path d="M428 256 C356 222, 314 222, 256 256 C314 290, 356 290, 428 256 Z" stroke-width="4"/>
        <path d="M134 134 C198 164, 224 190, 256 256 C190 224, 164 198, 134 134 Z" stroke-width="3.5"/>
        <path d="M378 134 C314 164, 288 190, 256 256 C322 224, 348 198, 378 134 Z" stroke-width="3.5"/>
        <path d="M134 378 C198 348, 224 322, 256 256 C190 288, 164 314, 134 378 Z" stroke-width="3.5"/>
        <path d="M378 378 C314 348, 288 322, 256 256 C322 288, 348 314, 378 378 Z" stroke-width="3.5"/>
        <circle cx="256" cy="30" r="7" fill="#111111"/>
        <circle cx="256" cy="482" r="7" fill="#111111"/>
        <circle cx="30" cy="256" r="7" fill="#111111"/>
        <circle cx="482" cy="256" r="7" fill="#111111"/>
      </g>
    </svg>`,
  },
  {
    id: 'ornate-botanicals',
    name: 'Botanik Gül',
    style: 'Fine-Line',
    defaultSize: 0.21,
    description: 'İnce çizgili botanik dal ve çiçek buketi — ön kol ve bilek için zarif.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <g fill="none" stroke="#111111" stroke-linecap="round" stroke-linejoin="round">
        <path d="M256 462 C252 380, 266 310, 256 218" stroke-width="6"/>
        <path d="M256 320 C210 296, 174 260, 152 214" stroke-width="4.5"/>
        <path d="M258 292 C306 270, 342 238, 366 196" stroke-width="4.5"/>
        <circle cx="256" cy="156" r="56" stroke-width="5"/>
        <path d="M256 100 C292 106, 304 148, 278 176 C252 204, 210 186, 214 150 C218 122, 254 114, 270 136 C282 152, 264 174, 246 164 C236 158, 242 142, 256 144" stroke-width="4.5"/>
        <path d="M214 118 C184 94, 198 62, 240 82" stroke-width="4.5"/>
        <path d="M298 118 C328 94, 314 62, 272 82" stroke-width="4.5"/>
        <path d="M202 172 C164 180, 166 222, 212 208" stroke-width="4.5"/>
        <path d="M310 172 C348 180, 346 222, 300 208" stroke-width="4.5"/>
        <path d="M152 214 C122 198, 120 156, 150 152 C176 150, 180 190, 152 214 Z" stroke-width="4.5"/>
        <path d="M366 196 C396 180, 398 140, 368 136 C342 134, 338 174, 366 196 Z" stroke-width="4.5"/>
        <path d="M252 372 C196 376, 158 342, 162 308 C206 306, 242 332, 252 372 Z" stroke-width="4.5"/>
        <path d="M250 370 L176 320" stroke-width="2.5"/>
        <path d="M260 356 C318 360, 356 326, 352 292 C308 290, 272 316, 260 356 Z" stroke-width="4.5"/>
        <path d="M262 354 L338 304" stroke-width="2.5"/>
        <path d="M254 424 C216 428, 194 406, 202 384 C230 384, 248 400, 254 424 Z" stroke-width="4"/>
        <path d="M258 416 C298 420, 320 398, 312 376 C284 376, 266 392, 258 416 Z" stroke-width="4"/>
        <circle cx="256" cy="56" r="4" fill="#111111"/>
        <circle cx="256" cy="38" r="2.5" fill="#111111"/>
        <circle cx="256" cy="482" r="3.5" fill="#111111"/>
      </g>
    </svg>`,
  },
  {
    id: 'geometric-wolf',
    name: 'Geometrik Kurt',
    style: 'Geometrik',
    defaultSize: 0.21,
    description: 'Keskin çokgen çizgilerle kurt başı — omuz ve göğüs için karakteristik.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <g fill="none" stroke="#111111" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="256,456 154,344 106,220 144,64 218,144 256,128 294,144 368,64 406,220 358,344" stroke-width="7"/>
        <polygon points="150,96 144,186 206,154" stroke-width="4.5"/>
        <polygon points="362,96 368,186 306,154" stroke-width="4.5"/>
        <polygon points="256,128 206,196 256,246 306,196" stroke-width="5"/>
        <polygon points="106,220 206,196 184,264" stroke-width="4.5"/>
        <polygon points="406,220 306,196 328,264" stroke-width="4.5"/>
        <polygon points="172,226 216,236 196,254" fill="#111111" stroke-width="3"/>
        <polygon points="340,226 296,236 316,254" fill="#111111" stroke-width="3"/>
        <line x1="256" y1="246" x2="256" y2="352" stroke-width="5"/>
        <polyline points="184,264 222,356 256,386 290,356 328,264" stroke-width="4.5"/>
        <polyline points="154,344 222,356 256,456 290,356 358,344" stroke-width="4.5"/>
        <polygon points="232,348 280,348 256,380" fill="#111111" stroke-width="4"/>
        <line x1="256" y1="456" x2="256" y2="492" stroke-width="4"/>
        <circle cx="256" cy="492" r="5" fill="#111111"/>
      </g>
    </svg>`,
  },
  {
    id: 'nordic-compass',
    name: 'Kuzey Pusulası',
    style: 'Minimalist',
    defaultSize: 0.19,
    description: 'Keskin yön yıldızı ve ince çember detayları — ön kol veya ense için.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <g fill="none" stroke="#111111" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="256" cy="256" r="146" stroke-width="5"/>
        <circle cx="256" cy="256" r="130" stroke-width="2.5" stroke-dasharray="4 8"/>
        <circle cx="256" cy="256" r="34" stroke-width="4"/>
        <polygon points="256,36 280,232 256,256 232,232" fill="#111111"/>
        <polygon points="256,476 280,280 256,256 232,280" stroke-width="5"/>
        <polygon points="476,256 280,280 256,256 280,232" fill="#111111"/>
        <polygon points="36,256 232,280 256,256 232,232" stroke-width="5"/>
        <polygon points="122,122 246,232 232,246" stroke-width="4"/>
        <polygon points="390,122 280,246 266,232" fill="#111111"/>
        <polygon points="390,390 266,280 280,266" stroke-width="4"/>
        <polygon points="122,390 232,266 246,280" fill="#111111"/>
        <circle cx="256" cy="256" r="12" fill="#ffffff" stroke="#111111" stroke-width="4"/>
      </g>
    </svg>`,
  },
  {
    id: 'lunar-eclipse',
    name: 'Hilal & Yıldızlar',
    style: 'Minimalist',
    defaultSize: 0.16,
    description: 'Zarif hilal, ince gezegen yörüngeleri ve yıldız dokunuşları.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <g fill="none" stroke="#111111" stroke-linecap="round" stroke-linejoin="round">
        <path d="M312 108 A148 148 0 1 0 312 404 A112 112 0 1 1 312 108 Z" fill="#111111" stroke-width="5"/>
        <circle cx="272" cy="256" r="174" stroke-width="3" stroke-dasharray="5 10"/>
        <line x1="256" y1="36" x2="256" y2="476" stroke-width="2.5"/>
        <path d="M330 220 L340 248 L368 258 L340 268 L330 296 L320 268 L292 258 L320 248 Z" fill="#111111"/>
        <path d="M388 158 L393 172 L407 177 L393 182 L388 196 L383 182 L369 177 L383 172 Z" fill="#111111"/>
        <path d="M372 332 L376 344 L388 348 L376 352 L372 364 L368 352 L356 348 L368 344 Z" fill="#111111"/>
        <circle cx="256" cy="54" r="7" fill="#111111"/>
        <circle cx="256" cy="458" r="7" fill="#111111"/>
      </g>
    </svg>`,
  },
  {
    id: 'cyber-sigilism',
    name: 'Siber Mühür',
    style: 'Blackwork',
    defaultSize: 0.25,
    description: 'Keskin, simetrik cyber-sigilism kanat formu — bel, sırt ve köprücük kemiği.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <g fill="#111111" stroke="#111111" stroke-linejoin="round">
        <polygon points="256,52 272,226 256,464 240,226"/>
        <path d="M244 218 C176 154, 98 122, 34 140 C104 166, 152 198, 212 244 C138 228, 86 244, 48 286 C110 274, 168 268, 232 274 C178 302, 134 338, 114 392 C164 352, 206 322, 246 306 Z"/>
        <path d="M268 218 C336 154, 414 122, 478 140 C408 166, 360 198, 300 244 C374 228, 426 244, 464 286 C402 274, 344 268, 280 274 C334 302, 378 338, 398 392 C348 352, 306 322, 266 306 Z"/>
        <polygon points="256,196 270,256 256,316 242,256" fill="#ffffff" stroke="none"/>
      </g>
    </svg>`,
  },
  {
    id: 'serpent-dagger',
    name: 'Kılıç & Yılan',
    style: 'Neo-Traditional',
    defaultSize: 0.24,
    description: 'Kılıca dolanmış klasik yılan motifi — ön kol, baldır ve sırt çizgisi için.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <g fill="none" stroke="#111111" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="256,464 232,164 256,136 280,164" stroke-width="6"/>
        <line x1="256" y1="142" x2="256" y2="454" stroke-width="3.5"/>
        <path d="M184 156 C216 140, 296 140, 328 156 C300 174, 212 174, 184 156 Z" fill="#111111" stroke-width="4"/>
        <rect x="242" y="72" width="28" height="74" rx="8" stroke-width="5"/>
        <circle cx="256" cy="56" r="16" fill="#111111"/>
        <path d="M224 196 C152 214, 152 278, 256 278 C354 278, 354 344, 256 356 C188 364, 188 416, 256 426" stroke-width="20"/>
        <path d="M224 196 C152 214, 152 278, 256 278 C354 278, 354 344, 256 356 C188 364, 188 416, 256 426" stroke="#f4f4f5" stroke-width="4" stroke-dasharray="8 12"/>
        <ellipse cx="222" cy="196" rx="22" ry="13" fill="#111111" transform="rotate(-18 222 196)"/>
        <path d="M196 202 L166 212 M176 208 L162 200 M176 208 L168 222" stroke-width="4"/>
        <circle cx="218" cy="192" r="3" fill="#ffffff" stroke="none"/>
      </g>
    </svg>`,
  },
  // V2 YENİ TASARIMLAR
  {
    id: 'phoenix-wings',
    name: 'Anka Kuşu',
    style: 'Neo-Traditional',
    defaultSize: 0.27,
    description: 'Geniş açılmış alev kanatlı Anka — sırt, göğüs ve omuz için güçlü silüet.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <g fill="none" stroke="#111111" stroke-linecap="round" stroke-linejoin="round">
        <!-- Gövde ve baş -->
        <path d="M256 76 C242 92, 240 120, 256 142 C272 120, 270 92, 256 76 Z" fill="#111111"/>
        <path d="M256 76 L246 48 L256 62 L268 46 L256 76 Z" fill="#111111"/>
        <path d="M256 142 C238 196, 238 258, 256 320 C274 258, 274 196, 256 142 Z" fill="#111111"/>
        <!-- Sol kanat tüyleri -->
        <path d="M244 172 C176 112, 92 98, 42 132 C98 152, 148 178, 206 212" stroke-width="10"/>
        <path d="M236 204 C162 178, 96 184, 58 224 C112 224, 168 232, 224 242" stroke-width="8"/>
        <path d="M238 240 C176 244, 128 268, 102 308 C154 294, 198 282, 240 272" stroke-width="7"/>
        <!-- Sağ kanat tüyleri -->
        <path d="M268 172 C336 112, 420 98, 470 132 C414 152, 364 178, 306 212" stroke-width="10"/>
        <path d="M276 204 C350 178, 416 184, 454 224 C400 224, 344 232, 288 242" stroke-width="8"/>
        <path d="M274 240 C336 244, 384 268, 410 308 C358 294, 314 282, 272 272" stroke-width="7"/>
        <!-- Kuyruk alevleri -->
        <path d="M256 318 C222 368, 198 418, 214 468 C236 432, 246 392, 256 356 C266 392, 276 432, 298 468 C314 418, 290 368, 256 318 Z" stroke-width="6"/>
        <path d="M256 336 L256 482" stroke-width="5"/>
      </g>
    </svg>`,
  },
  {
    id: 'lunar-moth',
    name: 'Ay Güvesi',
    style: 'Fine-Line',
    defaultSize: 0.22,
    description: 'İnce çizgili gece güvesi ve hilal detayları — göğüs ortası ve ense için zarif.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <g fill="none" stroke="#111111" stroke-linecap="round" stroke-linejoin="round">
        <!-- Gövde ve antenler -->
        <ellipse cx="256" cy="264" rx="18" ry="86" fill="#111111"/>
        <path d="M248 180 C230 144, 208 134, 190 138" stroke-width="4"/>
        <path d="M264 180 C282 144, 304 134, 322 138" stroke-width="4"/>
        <!-- Üst kanatlar -->
        <path d="M242 214 C166 132, 72 138, 54 206 C42 254, 118 286, 238 268 Z" stroke-width="5.5"/>
        <path d="M270 214 C346 132, 440 138, 458 206 C470 254, 394 286, 274 268 Z" stroke-width="5.5"/>
        <!-- Alt kanatlar -->
        <path d="M240 274 C156 286, 108 338, 128 386 C144 424, 186 410, 198 456 C214 414, 236 376, 246 338 Z" stroke-width="5"/>
        <path d="M272 274 C356 286, 404 338, 384 386 C368 424, 326 410, 314 456 C298 414, 276 376, 266 338 Z" stroke-width="5"/>
        <!-- Kanat gözleri ve hilaller -->
        <circle cx="144" cy="214" r="26" stroke-width="4"/>
        <circle cx="144" cy="214" r="10" fill="#111111"/>
        <circle cx="368" cy="214" r="26" stroke-width="4"/>
        <circle cx="368" cy="214" r="10" fill="#111111"/>
        <path d="M268 78 A32 32 0 1 0 268 136 A24 24 0 1 1 268 78 Z" fill="#111111"/>
        <circle cx="174" cy="346" r="12" stroke-width="3.5"/>
        <circle cx="338" cy="346" r="12" stroke-width="3.5"/>
      </g>
    </svg>`,
  },
  {
    id: 'celestial-sun',
    name: 'Güneş & Ay',
    style: 'Geometrik',
    defaultSize: 0.2,
    description: 'Dengeli güneş ışınları ve iç içe hilal — omuz başı ve sırt için zamansız.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <g fill="none" stroke="#111111" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="256" cy="256" r="108" stroke-width="6"/>
        <circle cx="256" cy="256" r="88" stroke-width="3" stroke-dasharray="5 7"/>
        <path d="M286 184 A76 76 0 1 0 286 328 A56 56 0 1 1 286 184 Z" fill="#111111"/>
        <!-- Uzun ışınlar -->
        <polygon points="256,30 272,144 240,144" fill="#111111"/>
        <polygon points="256,482 272,368 240,368" fill="#111111"/>
        <polygon points="30,256 144,240 144,272" fill="#111111"/>
        <polygon points="482,256 368,240 368,272" fill="#111111"/>
        <!-- Çapraz ince ışınlar -->
        <line x1="98" y1="98" x2="178" y2="178" stroke-width="6"/>
        <line x1="414" y1="98" x2="334" y2="178" stroke-width="6"/>
        <line x1="98" y1="414" x2="178" y2="334" stroke-width="6"/>
        <line x1="414" y1="414" x2="334" y2="334" stroke-width="6"/>
        <circle cx="98" cy="98" r="8" fill="#111111"/>
        <circle cx="414" cy="98" r="8" fill="#111111"/>
        <circle cx="98" cy="414" r="8" fill="#111111"/>
        <circle cx="414" cy="414" r="8" fill="#111111"/>
      </g>
    </svg>`,
  },
  {
    id: 'oni-mask',
    name: 'Oni Maskesi',
    style: 'Blackwork',
    defaultSize: 0.22,
    description: 'Geleneksel Japon Oni maskesi — omuz, üst kol ve baldır için çarpıcı kontrast.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
      <g fill="none" stroke="#111111" stroke-linecap="round" stroke-linejoin="round">
        <!-- Boynuzlar -->
        <path d="M188 156 C158 106, 152 62, 182 36 C192 78, 206 112, 224 142 Z" fill="#111111"/>
        <path d="M324 156 C354 106, 360 62, 330 36 C320 78, 306 112, 288 142 Z" fill="#111111"/>
        <!-- Yüz konturu -->
        <path d="M138 186 C146 138, 366 138, 374 186 C386 260, 368 342, 326 402 C292 448, 220 448, 186 402 C144 342, 126 260, 138 186 Z" stroke-width="8"/>
        <!-- Kaşlar ve gözler -->
        <path d="M158 214 L232 238 L216 254 L164 238 Z" fill="#111111"/>
        <path d="M354 214 L280 238 L296 254 L348 238 Z" fill="#111111"/>
        <ellipse cx="200" cy="256" rx="22" ry="11" stroke-width="5"/>
        <circle cx="200" cy="256" r="6" fill="#111111"/>
        <ellipse cx="312" cy="256" rx="22" ry="11" stroke-width="5"/>
        <circle cx="312" cy="256" r="6" fill="#111111"/>
        <!-- Burun -->
        <path d="M256 244 L236 302 L256 312 L276 302 Z" stroke-width="5"/>
        <!-- Ağız ve keskin dişler -->
        <path d="M178 342 C216 322, 296 322, 334 342 C316 392, 196 392, 178 342 Z" fill="#111111"/>
        <polygon points="196,342 214,342 205,374" fill="#ffffff" stroke="none"/>
        <polygon points="298,342 316,342 307,374" fill="#ffffff" stroke="none"/>
        <polygon points="228,376 244,376 236,348" fill="#ffffff" stroke="none"/>
        <polygon points="268,376 284,376 276,348" fill="#ffffff" stroke="none"/>
        <!-- Alın işareti -->
        <polygon points="256,162 270,192 256,214 242,192" fill="#111111"/>
      </g>
    </svg>`,
  },
];

export function svgToDataUrl(svgString) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
}
