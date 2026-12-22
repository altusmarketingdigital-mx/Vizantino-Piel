/**
 * VIZANTINO PIEL — Customizer Studio & Dynamic Color Engine
 * Editor visual interactivo multicapa (múltiples textos, imágenes y logos PNG),
 * con soporte para arrastrar, redimensionar, rotar, ajustar tamaño de fuente en tiempo real,
 * y gestión dinámica de colores por producto.
 */

(function () {
  'use strict';

  // ==========================================
  // 1. PALETA OFICIAL Y MOTOR DE COLORES
  // ==========================================
  const VIZANTINO_LEATHER_PALETTE = {
    'Negro Ónix': {
      name: 'Negro Ónix',
      hex: '#1a1a1a',
      tint: 'rgba(18, 18, 20, 0.58)',
      blend: 'multiply',
      filter: 'brightness(0.84) contrast(1.12) saturate(0.25)'
    },
    'Café Tabaco': {
      name: 'Café Tabaco',
      hex: '#4a2e18',
      tint: 'rgba(74, 46, 24, 0.45)',
      blend: 'color',
      filter: 'sepia(0.35) brightness(0.92) contrast(1.06)'
    },
    'Miel Silvestre': {
      name: 'Miel Silvestre',
      hex: '#a86527',
      tint: 'rgba(184, 112, 42, 0.42)',
      blend: 'color',
      filter: 'sepia(0.28) saturate(1.28) brightness(1.04)'
    },
    'Vino Cherry': {
      name: 'Vino Cherry',
      hex: '#54121d',
      tint: 'rgba(102, 18, 34, 0.52)',
      blend: 'color',
      filter: 'sepia(0.2) saturate(1.25) brightness(0.9)'
    },
    'Chocolate': {
      name: 'Chocolate',
      hex: '#3b2214',
      tint: 'rgba(59, 34, 20, 0.50)',
      blend: 'multiply',
      filter: 'sepia(0.3) brightness(0.88) contrast(1.08)'
    },
    'Coñac': {
      name: 'Coñac',
      hex: '#8b4513',
      tint: 'rgba(139, 69, 19, 0.42)',
      blend: 'color',
      filter: 'sepia(0.32) saturate(1.22) brightness(0.98)'
    },
    'Camel': {
      name: 'Camel',
      hex: '#c19a6b',
      tint: 'rgba(193, 154, 107, 0.36)',
      blend: 'color',
      filter: 'sepia(0.22) brightness(1.08) saturate(0.95)'
    },
    'Natural Vaqueta': {
      name: 'Natural Vaqueta',
      hex: '#d2a679',
      tint: 'rgba(210, 166, 121, 0.34)',
      blend: 'color',
      filter: 'sepia(0.25) brightness(1.1)'
    },
    'Azul Marino': {
      name: 'Azul Marino',
      hex: '#1b2a4a',
      tint: 'rgba(27, 42, 74, 0.52)',
      blend: 'color',
      filter: 'hue-rotate(190deg) saturate(1.1) brightness(0.9)'
    },
    'Verde Olivo': {
      name: 'Verde Olivo',
      hex: '#3f4d36',
      tint: 'rgba(63, 77, 54, 0.48)',
      blend: 'color',
      filter: 'hue-rotate(70deg) saturate(0.9) brightness(0.94)'
    },
    'Pelo de Vaca': {
      name: 'Pelo de Vaca',
      hex: '#5c4632',
      tint: 'rgba(92, 70, 50, 0.15)',
      blend: 'normal',
      filter: 'contrast(1.05)'
    }
  };

  window.VIZANTINO_LEATHER_PALETTE = VIZANTINO_LEATHER_PALETTE;

  function resolvePaletteEntry(colorName, customHex) {
    if (!colorName) return VIZANTINO_LEATHER_PALETTE['Negro Ónix'];
    if (VIZANTINO_LEATHER_PALETTE[colorName]) {
      const base = VIZANTINO_LEATHER_PALETTE[colorName];
      return customHex ? { ...base, hex: customHex } : base;
    }
    const lower = String(colorName).toLowerCase();
    for (const key of Object.keys(VIZANTINO_LEATHER_PALETTE)) {
      if (key.toLowerCase() === lower || lower.includes(key.toLowerCase().split(' ')[0])) {
        const base = VIZANTINO_LEATHER_PALETTE[key];
        return { ...base, name: colorName, hex: customHex || base.hex };
      }
    }
    const hex = customHex || '#4a2e18';
    return {
      name: colorName,
      hex,
      tint: hex + '70',
      blend: 'color',
      filter: 'contrast(1.05)'
    };
  }

  /**
   * Determina si un producto permite personalización.
   * Habilita por defecto todas las piezas de piel del catálogo salvo que se desactive explícitamente.
   */
  window.isProductCustomizable = function (product) {
    if (!product) return false;
    if (product.active === false) return false;
    if (product.isCustomizable === false || product.is_customizable === false) return false;
    return true;
  };

  /**
   * Normaliza un producto para garantizar `isCustomizable` y `colors` dinámicos.
   */
  window.normalizeVizantinoProduct = function (product) {
    if (!product) return product;
    const copy = { ...product };
    if (typeof copy.isCustomizable === 'undefined') {
      copy.isCustomizable = copy.is_customizable !== false;
    }
    copy.colors = window.getProductColors(copy);
    return copy;
  };

  /**
   * Obtiene los colores reales disponibles para un producto según su configuración/inventario.
   */
  window.getProductColors = function (product) {
    if (!product) return [VIZANTINO_LEATHER_PALETTE['Negro Ónix']];

    // 1. Si el producto tiene `variants` reales desde Supabase / admin
    if (Array.isArray(product.variants) && product.variants.length > 0) {
      const valid = product.variants
        .filter(v => v && (v.color || v.name) && (typeof v.stock === 'undefined' || Number(v.stock) > 0))
        .map(v => {
          const cName = v.color || v.name;
          const entry = resolvePaletteEntry(cName, v.hex);
          return {
            ...entry,
            image: v.image || null,
            stock: typeof v.stock !== 'undefined' ? Number(v.stock) : product.stock
          };
        });
      if (valid.length > 0) return valid;
    }

    // 2. Si el producto tiene `colors` explícitos (array de strings u objetos)
    if (Array.isArray(product.colors) && product.colors.length > 0) {
      const valid = product.colors
        .filter(c => c && (typeof c === 'string' || (typeof c.stock === 'undefined' || Number(c.stock) > 0)))
        .map(c => {
          if (typeof c === 'string') return { ...resolvePaletteEntry(c), image: null };
          const cName = c.name || c.color;
          return { ...resolvePaletteEntry(cName, c.hex), image: c.image || null, stock: c.stock };
        });
      if (valid.length > 0) return valid;
    }

    // 3. Derivación inteligente según nombre, descripción y categoría real del producto
    const text = `${product.name || ''} ${product.description || ''} ${product.category || ''}`.toLowerCase();
    const list = [];

    if (text.includes('pelo de vaca') || text.includes('pelito de vaca')) {
      list.push(resolvePaletteEntry('Pelo de Vaca'));
      list.push(resolvePaletteEntry('Negro Ónix'));
      list.push(resolvePaletteEntry('Café Tabaco'));
    } else if (text.includes('vaqueta') || text.includes('cincelad')) {
      list.push(resolvePaletteEntry('Natural Vaqueta'));
      list.push(resolvePaletteEntry('Miel Silvestre'));
      list.push(resolvePaletteEntry('Café Tabaco'));
      list.push(resolvePaletteEntry('Negro Ónix'));
    } else if (text.includes('crazy')) {
      list.push(resolvePaletteEntry('Café Tabaco'));
      list.push(resolvePaletteEntry('Coñac'));
      list.push(resolvePaletteEntry('Negro Ónix'));
      list.push(resolvePaletteEntry('Chocolate'));
    } else if (product.category === 'Bolsos' || product.category === 'Crossbody') {
      list.push(resolvePaletteEntry('Negro Ónix'));
      list.push(resolvePaletteEntry('Café Tabaco'));
      list.push(resolvePaletteEntry('Miel Silvestre'));
      list.push(resolvePaletteEntry('Vino Cherry'));
      list.push(resolvePaletteEntry('Camel'));
    } else if (product.category === 'Carteras' || product.category === 'Mochilas') {
      list.push(resolvePaletteEntry('Negro Ónix'));
      list.push(resolvePaletteEntry('Café Tabaco'));
      list.push(resolvePaletteEntry('Chocolate'));
      list.push(resolvePaletteEntry('Miel Silvestre'));
    } else {
      list.push(resolvePaletteEntry('Negro Ónix'));
      list.push(resolvePaletteEntry('Café Tabaco'));
      list.push(resolvePaletteEntry('Miel Silvestre'));
    }

    return list.map(c => ({ ...c, image: null, stock: product.stock }));
  };

  /**
   * Aplica visualmente el color seleccionado sobre el mockup/imagen del producto.
   */
  window.applyColorMockupEffect = function (imgEl, tintOverlayEl, colorObj, product, isDefaultFirstColor) {
    if (!imgEl) return;

    // Si la variante tiene foto propia, mostrarla directamente sin filtro artificial
    if (colorObj && colorObj.image) {
      imgEl.src = colorObj.image;
      imgEl.style.filter = '';
      if (tintOverlayEl) {
        tintOverlayEl.style.opacity = '0';
        tintOverlayEl.style.backgroundColor = 'transparent';
      }
      return;
    }

    if (product && product.image) {
      imgEl.src = product.image;
    }

    // Si no hay color o es el tono natural original de la foto (sin filtro agresivo si es el primero y no se ha cambiado)
    if (!colorObj) {
      imgEl.style.filter = '';
      if (tintOverlayEl) tintOverlayEl.style.opacity = '0';
      return;
    }

    imgEl.style.filter = colorObj.filter || '';
    if (tintOverlayEl) {
      tintOverlayEl.style.backgroundColor = colorObj.tint || 'transparent';
      tintOverlayEl.style.mixBlendMode = colorObj.blend || 'color';
      tintOverlayEl.style.opacity = isDefaultFirstColor ? '0.28' : '0.85';
    }
  };

  // ==========================================
  // 2. SILUETAS VECTORIALES CAD
  // ==========================================
  const SILHOUETTES_SVG = {
    'Bolsos': `<svg viewBox="0 0 200 200" class="w-full h-full max-h-[260px] stroke-gold-400/90 fill-gold-500/10" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 65 95 C 65 35, 135 35, 135 95" fill="none" stroke-dasharray="3 3"/>
      <path d="M 75 95 C 75 48, 125 48, 125 95" fill="none"/>
      <path d="M 40 95 L 160 95 L 175 180 L 25 180 Z"/>
      <path d="M 40 95 Q 100 125 160 95" fill="none" stroke-width="1.2"/>
      <rect x="90" y="105" width="20" height="14" rx="2" fill="none" stroke-width="1.5"/>
      <circle cx="100" cy="112" r="2" fill="currentColor"/>
    </svg>`,
    'Mochilas': `<svg viewBox="0 0 200 200" class="w-full h-full max-h-[260px] stroke-gold-400/90 fill-gold-500/10" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 80 45 C 80 25, 120 25, 120 45" fill="none"/>
      <path d="M 45 180 L 45 85 C 45 45, 155 45, 155 85 L 155 180 Z"/>
      <rect x="58" y="115" width="84" height="55" rx="6" fill="none"/>
      <line x1="58" y1="125" x2="142" y2="125" stroke-dasharray="2 2"/>
    </svg>`,
    'Carteras': `<svg viewBox="0 0 200 200" class="w-full h-full max-h-[260px] stroke-gold-400/90 fill-gold-500/10" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="30" y="60" width="140" height="90" rx="6"/>
      <path d="M 30 60 L 100 105 L 170 60" fill="none"/>
      <circle cx="100" cy="110" r="4" fill="currentColor"/>
      <line x1="35" y1="145" x2="165" y2="145" stroke-dasharray="2 2" stroke-width="1"/>
    </svg>`,
    'Crossbody': `<svg viewBox="0 0 200 200" class="w-full h-full max-h-[260px] stroke-gold-400/90 fill-gold-500/10" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 20 20 L 55 90 M 180 20 L 145 90" fill="none" stroke-dasharray="3 3"/>
      <rect x="45" y="85" width="110" height="85" rx="10"/>
      <path d="M 45 85 L 45 125 Q 100 145 155 125 L 155 85 Z"/>
      <circle cx="100" cy="130" r="3" fill="currentColor"/>
    </svg>`,
    'Accesorios': `<svg viewBox="0 0 200 200" class="w-full h-full max-h-[260px] stroke-gold-400/90 fill-gold-500/10" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="45" y="50" width="110" height="110" rx="6"/>
      <line x1="45" y1="80" x2="155" y2="80"/>
      <line x1="45" y1="105" x2="155" y2="105"/>
      <line x1="45" y1="130" x2="155" y2="130"/>
      <path d="M 47 52 L 153 158" stroke-dasharray="2 2" stroke-width="0.8" fill="none"/>
    </svg>`
  };

  // ==========================================
  // 3. ESTADO DEL EDITOR VISUAL MULTICAPA
  // ==========================================
  let currentSimulatedProduct = null;
  let currentSimulatedColor = null;
  let currentSimulatorViewMode = 'photo';
  let layers = [];
  let activeLayerId = null;
  let nextLayerSeq = 1;
  let modalInjected = false;

  // Estado de interacción sobre el lienzo (drag / resize / rotate)
  let interaction = null; // { type: 'drag'|'resize'|'rotate', layerId, startX, startY, origX, origY, origSize, origFontSize, origAngle, centerX, centerY, startAngle }

  function createDefaultTextLayer(text = 'MIRIAM') {
    return {
      id: 'layer_' + nextLayerSeq++,
      type: 'text',
      text: text,
      font: 'serif',
      fontSize: 20,
      finish: 'gold', // 'gold' | 'burn' | 'silver'
      x: 50,
      y: 54,
      rotation: 0
    };
  }

  function ensureModalDOM() {
    if (modalInjected && document.getElementById('simulatorModal')) return;

    // Eliminar cualquier versión legacy del modal si existiera
    const existing = document.getElementById('simulatorModal');
    if (existing) existing.remove();

    const modalHtml = `
    <div id="simulatorModal" class="fixed inset-0 z-50 hidden flex items-center justify-center p-2 sm:p-5">
      <div class="absolute inset-0 bg-black/90 backdrop-blur-md modal-backdrop" onclick="closeSimulatorModal()"></div>

      <div class="relative bg-[#17110d] border border-gold-500/50 rounded-2xl max-w-5xl w-full p-4 sm:p-7 z-10 max-h-[94dvh] overflow-y-auto shadow-2xl space-y-5 text-left">
        <button type="button" onclick="closeSimulatorModal()" class="absolute top-4 right-4 text-zinc-400 hover:text-white p-2 z-20 cursor-pointer" title="Cerrar editor">
          <i class="fa-solid fa-xmark text-xl"></i>
        </button>

        <!-- Cabecera -->
        <div class="border-b border-cardBorder pb-3 pr-8">
          <div class="flex items-center gap-2 text-gold-400 text-[11px] font-semibold tracking-[0.22em] uppercase mb-1">
            <i class="fa-solid fa-compass-drafting"></i> Estudio de Personalización · Taller Tlaquepaque
          </div>
          <h3 class="font-serif text-2xl sm:text-3xl text-white font-bold leading-tight">
            Personaliza Tu Pieza en Piel
          </h3>
          <p class="text-zinc-400 text-xs sm:text-sm mt-0.5">
            Sube múltiples imágenes o logos PNG transparentes, agrega textos, arrastra, rota y redimensiona libremente sobre tu pieza.
          </p>
        </div>

        <div class="flex flex-col-reverse lg:grid lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          <!-- Columna Izquierda: Controles (5 cols) -->
          <div class="w-full lg:col-span-5 space-y-4">
            <!-- 1. Modelo y Color -->
            <div class="bg-[#100b08] p-3.5 rounded-xl border border-gold-500/25 space-y-3">
              <div>
                <label class="block text-zinc-200 text-xs uppercase tracking-wider font-semibold mb-1.5 flex items-center justify-between">
                  <span>1. Modelo</span>
                  <span id="simProductPriceTag" class="text-gold-400 font-serif font-bold text-sm">$0 MXN</span>
                </label>
                <select id="simProductSelect" onchange="onSimulatorProductChange()"
                        class="w-full bg-[#17110d] border border-gold-500/40 focus:border-gold-400 rounded-lg px-3 py-2 text-zinc-100 text-xs focus:outline-none cursor-pointer">
                </select>
                <p id="simProductDesc" class="text-[11px] text-zinc-400 mt-1 italic line-clamp-1"></p>
              </div>

              <!-- Colores dinámicos del producto -->
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <span class="text-[11px] uppercase tracking-wider text-zinc-300 font-semibold">
                    Color de Piel: <strong id="simSelectedColorName" class="text-gold-400">Negro Ónix</strong>
                  </span>
                </div>
                <div id="simColorSwatches" class="flex flex-wrap items-center gap-2"></div>
              </div>
            </div>

            <!-- 2. Capas: Agregar Textos e Imágenes/Logos -->
            <div class="bg-[#100b08] p-3.5 rounded-xl border border-gold-500/25 space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs uppercase tracking-wider font-semibold text-zinc-200">
                  2. Capas de Diseño
                </span>
                <div class="flex items-center gap-1.5">
                  <button type="button" onclick="simAddTextLayer()"
                          class="px-2.5 py-1.5 rounded-md bg-gold-500/20 hover:bg-gold-500/35 border border-gold-500/50 text-gold-300 text-[11px] font-semibold transition flex items-center gap-1 cursor-pointer">
                    <i class="fa-solid fa-font"></i> + Texto
                  </button>
                  <label class="px-2.5 py-1.5 rounded-md bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-500/50 text-emerald-300 text-[11px] font-semibold transition flex items-center gap-1 cursor-pointer">
                    <i class="fa-solid fa-image"></i> + Imagen / Logo
                    <input type="file" id="simImageUploadInput" accept="image/png,image/jpeg,image/webp,image/svg+xml" multiple class="hidden" onchange="simHandleImageUpload(event)">
                  </label>
                </div>
              </div>

              <!-- Lista de capas activas -->
              <div id="simLayersList" class="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto"></div>

              <!-- Panel de propiedades de la capa seleccionada -->
              <div id="simActiveLayerControls" class="pt-2.5 border-t border-white/10 space-y-3">
                <!-- Controles específicos de TEXTO -->
                <div id="simTextControls" class="space-y-2.5">
                  <div>
                    <label class="block text-zinc-300 text-[11px] uppercase tracking-wider font-semibold mb-1">Texto o Iniciales</label>
                    <input type="text" id="simLayerTextInput" maxlength="32" placeholder="Ej. MIRIAM / M & R"
                           oninput="simUpdateActiveLayer({ text: this.value })"
                           class="w-full bg-[#17110d] border border-gold-500/40 focus:border-gold-400 rounded-lg px-3 py-2 text-zinc-100 text-xs focus:outline-none">
                  </div>

                  <div class="grid grid-cols-2 gap-2.5">
                    <div>
                      <label class="block text-zinc-300 text-[11px] uppercase tracking-wider font-semibold mb-1">Tipografía</label>
                      <select id="simLayerFontSelect" onchange="simUpdateActiveLayer({ font: this.value })"
                              class="w-full bg-[#17110d] border border-gold-500/40 rounded-lg px-2 py-1.5 text-zinc-200 text-xs focus:outline-none cursor-pointer">
                        <option value="serif">Cormorant (Serif)</option>
                        <option value="sans">Montserrat (Sans)</option>
                        <option value="cursive">Cursiva Artesanal</option>
                        <option value="mono">Monospace (Técnico)</option>
                      </select>
                    </div>
                    <div>
                      <label class="block text-zinc-300 text-[11px] uppercase tracking-wider font-semibold mb-1">Acabado</label>
                      <select id="simLayerFinishSelect" onchange="simUpdateActiveLayer({ finish: this.value })"
                              class="w-full bg-[#17110d] border border-gold-500/40 rounded-lg px-2 py-1.5 text-zinc-200 text-xs focus:outline-none cursor-pointer">
                        <option value="gold">Dorado Foil</option>
                        <option value="burn">Quemado Láser</option>
                        <option value="silver">Plateado Foil</option>
                      </select>
                    </div>
                  </div>

                  <!-- Tamaño de fuente en tiempo real -->
                  <div>
                    <div class="flex items-center justify-between text-[11px] text-zinc-300 mb-1">
                      <span class="uppercase tracking-wider font-semibold">Tamaño de Letra</span>
                      <span id="simFontSizeValue" class="font-mono text-gold-400 font-bold">20 px</span>
                    </div>
                    <input type="range" id="simLayerFontSizeSlider" min="10" max="64" step="1" value="20"
                           oninput="simUpdateActiveLayer({ fontSize: Number(this.value) })"
                           class="w-full accent-amber-500 cursor-pointer">
                  </div>
                </div>

                <!-- Controles específicos de IMAGEN / LOGO -->
                <div id="simImageControls" class="hidden space-y-2.5">
                  <div>
                    <div class="flex items-center justify-between text-[11px] text-zinc-300 mb-1">
                      <span class="uppercase tracking-wider font-semibold">Tamaño de Imagen / Logo</span>
                      <span id="simImageSizeValue" class="font-mono text-gold-400 font-bold">28%</span>
                    </div>
                    <input type="range" id="simLayerImageSizeSlider" min="8" max="75" step="1" value="28"
                           oninput="simUpdateActiveLayer({ sizePercent: Number(this.value) })"
                           class="w-full accent-amber-500 cursor-pointer">
                  </div>

                  <div class="flex items-center justify-between">
                    <label class="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer select-none">
                      <input type="checkbox" id="simLayerEngraveMode" onchange="simUpdateActiveLayer({ engraveEffect: this.checked })" class="accent-amber-500 rounded">
                      <span>Simular grabado láser monocromo</span>
                    </label>
                  </div>
                </div>

                <!-- Control común de Rotación y Eliminación -->
                <div class="pt-2 border-t border-white/10 space-y-2">
                  <div>
                    <div class="flex items-center justify-between text-[11px] text-zinc-300 mb-1">
                      <span class="uppercase tracking-wider font-semibold">Rotación</span>
                      <span id="simRotationValue" class="font-mono text-gold-400 font-bold">0°</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <input type="range" id="simLayerRotationSlider" min="-180" max="180" step="1" value="0"
                             oninput="simUpdateActiveLayer({ rotation: Number(this.value) })"
                             class="flex-1 accent-amber-500 cursor-pointer">
                      <button type="button" onclick="simUpdateActiveLayer({ rotation: 0 })" class="px-2 py-0.5 text-[10px] bg-white/5 hover:bg-white/15 text-zinc-300 rounded border border-white/10 cursor-pointer">
                        0°
                      </button>
                    </div>
                  </div>

                  <div class="flex items-center justify-between gap-2 pt-1">
                    <button type="button" onclick="simCenterActiveLayer()" class="flex-1 py-1.5 text-[11px] bg-white/5 hover:bg-white/10 text-zinc-200 rounded border border-white/10 transition cursor-pointer">
                      <i class="fa-solid fa-crosshairs mr-1 text-gold-400"></i> Centrar
                    </button>
                    <button type="button" onclick="simDeleteActiveLayer()" class="flex-1 py-1.5 text-[11px] bg-red-950/50 hover:bg-red-900/60 text-red-300 rounded border border-red-500/30 transition cursor-pointer">
                      <i class="fa-solid fa-trash-can mr-1"></i> Eliminar Capa
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Nota informativa -->
            <div class="p-3 rounded-lg bg-gold-500/10 border border-gold-500/20 text-[11px] text-zinc-300 flex items-start gap-2.5">
              <i class="fa-solid fa-bolt text-amber-400 text-sm mt-0.5"></i>
              <div>
                <span class="font-semibold text-gold-300">Grabado láser HD sin costo</span>
                <p class="text-zinc-400 text-[10.5px]">Acepta logos PNG con fondo transparente. Arrastra desde el centro, redimensiona desde la esquina inferior derecha o rota desde el círculo superior.</p>
              </div>
            </div>
          </div>

          <!-- Columna Derecha: Lienzo Interactivo (7 cols) -->
          <div class="w-full lg:col-span-7 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="flex items-center gap-1.5 text-gold-400 text-xs uppercase tracking-wider font-semibold">
                <i class="fa-solid fa-hand-pointer text-xs"></i> Lienzo Interactivo (Arrastra, Rota y Redimensiona)
              </span>
              <div class="flex items-center gap-1.5 bg-[#100b08] p-1 rounded-lg border border-gold-500/30">
                <button type="button" id="btnViewPhoto" onclick="setSimulatorViewMode('photo')"
                        class="py-1 px-2.5 rounded text-[11px] font-semibold transition flex items-center gap-1 bg-gold-500 text-carbon shadow cursor-pointer">
                  <i class="fa-solid fa-image text-[10px]"></i> Foto Real
                </button>
                <button type="button" id="btnViewBlueprint" onclick="setSimulatorViewMode('blueprint')"
                        class="py-1 px-2.5 rounded text-[11px] font-semibold transition flex items-center gap-1 text-zinc-400 hover:text-white cursor-pointer">
                  <i class="fa-solid fa-vector-square text-[10px]"></i> Silueta CAD
                </button>
              </div>
            </div>

            <!-- Escenario / Canvas -->
            <div id="simProductStage"
                 class="relative w-full aspect-square max-h-[290px] sm:max-h-[380px] lg:max-h-[430px] bg-[#0c0806] rounded-xl overflow-hidden border border-gold-500/40 shadow-2xl flex items-center justify-center select-none touch-none">

              <!-- Cuadrícula técnica -->
              <div class="absolute inset-0 bg-[radial-gradient(#3a291e_1px,transparent_1px)] [background-size:16px_16px] opacity-40 pointer-events-none"></div>

              <!-- Capa A: Fotografía del Producto + Tint de Color -->
              <div id="simLayerPhoto" class="absolute inset-0 flex items-center justify-center p-6 pointer-events-none">
                <div class="relative max-w-full max-h-full flex items-center justify-center">
                  <img id="simProductMainImage"
                       src=""
                       alt="Producto Seleccionado"
                       class="max-w-full max-h-[370px] object-contain filter drop-shadow-[0_15px_25px_rgba(0,0,0,0.9)] transition-all duration-300">
                  <div id="simProductColorOverlay" class="absolute inset-0 rounded-lg pointer-events-none transition-all duration-300 opacity-0"></div>
                </div>
              </div>

              <!-- Capa B: Silueta Vectorial CAD -->
              <div id="simLayerBlueprint" class="absolute inset-0 hidden flex items-center justify-center p-8 pointer-events-none">
                <div id="simBlueprintSvgContainer" class="w-full h-full flex items-center justify-center text-gold-400"></div>
              </div>

              <!-- Contenedor de Capas Interactivas -->
              <div id="simCanvasLayersContainer" class="absolute inset-0 z-20 overflow-hidden"></div>

              <!-- Etiqueta inferior izquierda -->
              <div class="absolute bottom-2.5 left-3 z-30 text-[10px] text-zinc-200 bg-black/80 px-2.5 py-1 rounded border border-gold-500/30 backdrop-blur-sm pointer-events-none flex items-center gap-2">
                <span id="simColorDotBadge" class="w-2.5 h-2.5 rounded-full border border-white/40 inline-block"></span>
                <span id="simProductBadgeName">Pieza Vizantino</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Botones de Acción Finales -->
        <div class="pt-3 border-t border-cardBorder flex flex-col sm:flex-row gap-3">
          <button type="button" onclick="sendHeroCustomizationWhatsApp()"
                  class="flex-1 py-3.5 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-bold text-xs tracking-wider uppercase rounded-lg transition text-center shadow-lg flex items-center justify-center gap-2 cursor-pointer">
            <i class="fa-brands fa-whatsapp text-base"></i>
            <span>Pedir Esta Pieza Personalizada por WhatsApp</span>
          </button>

          <button type="button" onclick="addSimulatedProductToCart()"
                  class="flex-1 py-3.5 bg-gradient-to-r from-gold-500 to-amber-500 hover:from-gold-400 hover:to-amber-400 text-carbon font-bold text-xs tracking-wider uppercase rounded-lg transition text-center shadow-lg flex items-center justify-center gap-2 cursor-pointer">
            <i class="fa-solid fa-cart-shopping text-xs"></i>
            <span>Agregar al Carrito con Este Diseño</span>
          </button>
        </div>
      </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    modalInjected = true;
    setupStageInteractions();
  }

  function getSimulatorProductList() {
    let list = [];
    if (typeof products !== 'undefined' && Array.isArray(products) && products.length > 0) {
      list = products;
    } else if (typeof INITIAL_PRODUCTS !== 'undefined' && Array.isArray(INITIAL_PRODUCTS)) {
      list = INITIAL_PRODUCTS;
    }
    return list.filter(p => p && p.active !== false && p.image && window.isProductCustomizable(p));
  }

  function initSimulatorProductsDropdown(preferredProductId, preferredColorName) {
    const select = document.getElementById('simProductSelect');
    if (!select) return;

    const prods = getSimulatorProductList();
    select.innerHTML = '';

    if (prods.length === 0) {
      select.innerHTML = '<option value="">No hay productos personalizables disponibles</option>';
      return;
    }

    prods.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.category || 'Piel'}) - $${Number(p.price || 0).toLocaleString('es-MX')} MXN`;
      select.appendChild(opt);
    });

    let target = null;
    if (preferredProductId !== undefined && preferredProductId !== null) {
      target = prods.find(p => String(p.id) === String(preferredProductId));
    }
    if (!target) {
      target = currentSimulatedProduct
        ? (prods.find(p => String(p.id) === String(currentSimulatedProduct.id)) || prods[0])
        : prods[0];
    }

    currentSimulatedProduct = target;
    select.value = target.id;
    applySimulatedProduct(target, preferredColorName);
  }

  function renderSimulatorColorSwatches(prod, preferredColorName) {
    const container = document.getElementById('simColorSwatches');
    const label = document.getElementById('simSelectedColorName');
    if (!container) return;

    const colors = window.getProductColors(prod);
    let selected = colors[0];
    if (preferredColorName) {
      const match = colors.find(c => c.name.toLowerCase() === String(preferredColorName).toLowerCase());
      if (match) selected = match;
    }
    currentSimulatedColor = selected;

    container.innerHTML = colors.map((c, idx) => {
      const isSelected = selected && c.name === selected.name;
      return `
        <button type="button"
                onclick="simSelectColor('${c.name.replace(/'/g, "\\'")}')"
                title="${c.name}"
                style="background-color: ${c.hex};"
                class="w-7 h-7 rounded-full transition transform cursor-pointer ${isSelected ? 'border-2 border-gold-400 scale-110 ring-2 ring-gold-500/40' : 'border border-white/25 opacity-80 hover:opacity-100 hover:scale-105'}">
        </button>`;
    }).join('');

    if (label && selected) label.textContent = selected.name;
    updateSimulatedProductMockup();
  }

  function updateSimulatedProductMockup() {
    if (!currentSimulatedProduct) return;
    const img = document.getElementById('simProductMainImage');
    const overlay = document.getElementById('simProductColorOverlay');
    const dot = document.getElementById('simColorDotBadge');
    const badgeName = document.getElementById('simProductBadgeName');
    const colors = window.getProductColors(currentSimulatedProduct);
    const isDefault = colors.length > 0 && currentSimulatedColor && colors[0].name === currentSimulatedColor.name;

    window.applyColorMockupEffect(img, overlay, currentSimulatedColor, currentSimulatedProduct, isDefault);

    if (dot && currentSimulatedColor) {
      dot.style.backgroundColor = currentSimulatedColor.hex;
    }
    if (badgeName) {
      badgeName.textContent = `${currentSimulatedProduct.name}${currentSimulatedColor ? ' · ' + currentSimulatedColor.name : ''}`;
    }
  }

  window.simSelectColor = function (colorName) {
    if (!currentSimulatedProduct) return;
    const colors = window.getProductColors(currentSimulatedProduct);
    const found = colors.find(c => c.name === colorName);
    if (!found) return;
    currentSimulatedColor = found;
    renderSimulatorColorSwatches(currentSimulatedProduct, colorName);
  };

  function applySimulatedProduct(prod, preferredColorName) {
    if (!prod) return;
    const priceTag = document.getElementById('simProductPriceTag');
    const descTag = document.getElementById('simProductDesc');
    const bpContainer = document.getElementById('simBlueprintSvgContainer');

    if (priceTag) priceTag.innerText = `$${Number(prod.price || 0).toLocaleString('es-MX')} MXN`;
    if (descTag) descTag.innerText = prod.description || prod.name || 'Piel corte vacuno legítima.';
    if (bpContainer) {
      const cat = prod.category || 'Bolsos';
      bpContainer.innerHTML = SILHOUETTES_SVG[cat] || SILHOUETTES_SVG['Bolsos'];
    }

    renderSimulatorColorSwatches(prod, preferredColorName);
    renderCanvasLayers();
  }

  // ==========================================
  // 4. RENDERIZADO Y GESTIÓN DE CAPAS
  // ==========================================
  function renderLayersListUI() {
    const listEl = document.getElementById('simLayersList');
    if (!listEl) return;

    if (layers.length === 0) {
      listEl.innerHTML = '<span class="text-[11px] text-zinc-500 italic">Sin capas aún. Agrega texto o sube una imagen/logo.</span>';
    } else {
      listEl.innerHTML = layers.map((l, idx) => {
        const isActive = l.id === activeLayerId;
        const label = l.type === 'text'
          ? (l.text ? `"${l.text.substring(0, 12)}${l.text.length > 12 ? '…' : ''}"` : 'Texto vacío')
          : (l.name ? l.name.substring(0, 14) : `Logo ${idx + 1}`);
        const icon = l.type === 'text' ? 'fa-font' : 'fa-image';
        return `
          <button type="button" onclick="simSelectLayer('${l.id}')"
                  class="px-2.5 py-1 rounded text-[11px] flex items-center gap-1.5 border transition cursor-pointer ${isActive ? 'bg-gold-500 text-carbon border-gold-400 font-bold' : 'bg-[#17110d] text-zinc-300 border-white/15 hover:border-gold-500/50'}">
            <i class="fa-solid ${icon} text-[10px]"></i>
            <span>${escapeHtml(label)}</span>
          </button>`;
      }).join('');
    }

    syncSidebarControls();
  }

  function syncSidebarControls() {
    const active = layers.find(l => l.id === activeLayerId);
    const panel = document.getElementById('simActiveLayerControls');
    const textControls = document.getElementById('simTextControls');
    const imageControls = document.getElementById('simImageControls');

    if (!panel) return;
    if (!active) {
      panel.classList.add('opacity-40', 'pointer-events-none');
      return;
    }
    panel.classList.remove('opacity-40', 'pointer-events-none');

    if (active.type === 'text') {
      textControls.classList.remove('hidden');
      imageControls.classList.add('hidden');
      const textInp = document.getElementById('simLayerTextInput');
      const fontSel = document.getElementById('simLayerFontSelect');
      const finishSel = document.getElementById('simLayerFinishSelect');
      const sizeSlider = document.getElementById('simLayerFontSizeSlider');
      const sizeVal = document.getElementById('simFontSizeValue');

      if (textInp && textInp.value !== active.text) textInp.value = active.text || '';
      if (fontSel) fontSel.value = active.font || 'serif';
      if (finishSel) finishSel.value = active.finish || 'gold';
      if (sizeSlider) sizeSlider.value = active.fontSize || 20;
      if (sizeVal) sizeVal.textContent = `${Math.round(active.fontSize || 20)} px`;
    } else {
      textControls.classList.add('hidden');
      imageControls.classList.remove('hidden');
      const imgSlider = document.getElementById('simLayerImageSizeSlider');
      const imgVal = document.getElementById('simImageSizeValue');
      const engraveChk = document.getElementById('simLayerEngraveMode');

      if (imgSlider) imgSlider.value = active.sizePercent || 28;
      if (imgVal) imgVal.textContent = `${Math.round(active.sizePercent || 28)}%`;
      if (engraveChk) engraveChk.checked = !!active.engraveEffect;
    }

    const rotSlider = document.getElementById('simLayerRotationSlider');
    const rotVal = document.getElementById('simRotationValue');
    if (rotSlider) rotSlider.value = active.rotation || 0;
    if (rotVal) rotVal.textContent = `${Math.round(active.rotation || 0)}°`;
  }

  function renderCanvasLayers() {
    const container = document.getElementById('simCanvasLayersContainer');
    if (!container) return;

    container.innerHTML = layers.map(layer => {
      const isActive = layer.id === activeLayerId;
      const boxBorder = isActive
        ? 'border: 1.5px dashed rgba(212, 175, 55, 0.95); background: rgba(212, 175, 55, 0.06);'
        : 'border: 1.5px dashed transparent;';

      let innerHtml = '';
      if (layer.type === 'text') {
        let fontFamily = "'Cormorant Garamond', Georgia, serif";
        let fontStyle = 'italic';
        let textTransform = 'none';
        if (layer.font === 'sans') {
          fontFamily = "'Montserrat', sans-serif";
          fontStyle = 'normal';
          textTransform = 'uppercase';
        } else if (layer.font === 'cursive') {
          fontFamily = "'Cormorant Garamond', cursive, serif";
          fontStyle = 'italic';
        } else if (layer.font === 'mono') {
          fontFamily = "monospace";
          fontStyle = 'normal';
        }

        let colorStyle = 'color: #fde68a; text-shadow: 0 2px 6px rgba(0,0,0,0.95);';
        if (layer.finish === 'burn') {
          colorStyle = 'color: #24150e; text-shadow: 0 1px 1px rgba(255,220,180,0.28); mix-blend-mode: multiply;';
        } else if (layer.finish === 'silver') {
          colorStyle = 'color: #e4e4e7; text-shadow: 0 2px 6px rgba(0,0,0,0.95);';
        }

        innerHtml = `
          <div style="font-family: ${fontFamily}; font-style: ${fontStyle}; text-transform: ${textTransform}; font-size: ${layer.fontSize}px; ${colorStyle} font-weight: 700; letter-spacing: 0.06em; white-space: nowrap; line-height: 1.15; padding: 4px 8px;" class="pointer-events-none select-none">
            ${escapeHtml(layer.text || 'Tu Grabado')}
          </div>`;
      } else {
        const imgFilter = layer.engraveEffect
          ? 'filter: grayscale(100%) contrast(160%) brightness(0.75) drop-shadow(0 1px 2px rgba(0,0,0,0.7)); opacity: 0.88;'
          : 'filter: drop-shadow(0 3px 8px rgba(0,0,0,0.65));';
        innerHtml = `
          <img src="${layer.src}" alt="${escapeHtml(layer.name || 'Logo')}"
               draggable="false"
               style="width: 100%; height: auto; display: block; object-fit: contain; ${imgFilter}"
               class="pointer-events-none select-none">`;
      }

      const handlesHtml = isActive ? `
        <!-- Control de Rotación (arriba) -->
        <div data-action="rotate" data-layer-id="${layer.id}" title="Arrastra para rotar"
             style="position: absolute; top: -26px; left: 50%; transform: translateX(-50%); width: 20px; height: 20px; border-radius: 9999px; background: #d4af37; color: #120d0a; display: flex; align-items: center; justify-content: center; cursor: grab; box-shadow: 0 2px 6px rgba(0,0,0,0.6);">
          <i class="fa-solid fa-rotate-right text-[10px] pointer-events-none"></i>
        </div>
        <div style="position: absolute; top: -8px; left: 50%; width: 1.5px; height: 8px; background: rgba(212,175,55,0.85); pointer-events: none;"></div>
        <!-- Control de Redimensionar (esquina inferior derecha) -->
        <div data-action="resize" data-layer-id="${layer.id}" title="Arrastra para redimensionar"
             style="position: absolute; bottom: -7px; right: -7px; width: 16px; height: 16px; border-radius: 3px; background: #d4af37; border: 1.5px solid #120d0a; cursor: nwse-resize; box-shadow: 0 2px 5px rgba(0,0,0,0.6);">
        </div>
        <!-- Botón rápido eliminar (esquina superior derecha) -->
        <button type="button" onclick="event.stopPropagation(); simDeleteLayer('${layer.id}')" title="Eliminar capa"
                style="position: absolute; top: -9px; right: -9px; width: 18px; height: 18px; border-radius: 9999px; background: #991b1b; color: #fff; font-size: 10px; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,0.4); cursor: pointer;">
          ×
        </button>
      ` : '';

      const widthStyle = layer.type === 'image' ? `width: ${layer.sizePercent}%;` : 'width: auto;';

      return `
        <div data-layer-id="${layer.id}" data-action="drag"
             style="position: absolute; left: ${layer.x}%; top: ${layer.y}%; ${widthStyle} transform: translate(-50%, -50%) rotate(${layer.rotation || 0}deg); ${boxBorder} border-radius: 6px; cursor: grab; touch-action: none; z-index: ${isActive ? 25 : 20};">
          ${innerHtml}
          ${handlesHtml}
        </div>`;
    }).join('');

    renderLayersListUI();
  }

  // ==========================================
  // 5. ACCIONES DE CAPAS Y SUBIDA MÚLTIPLE
  // ==========================================
  window.simSelectLayer = function (id) {
    activeLayerId = id;
    renderCanvasLayers();
  };

  window.simAddTextLayer = function () {
    const newLayer = createDefaultTextLayer('NUEVO TEXTO');
    newLayer.y = Math.min(78, 35 + (layers.length * 8) % 40);
    layers.push(newLayer);
    activeLayerId = newLayer.id;
    renderCanvasLayers();
  };

  window.simHandleImageUpload = function (event) {
    const files = event.target && event.target.files ? Array.from(event.target.files) : [];
    if (files.length === 0) return;

    files.forEach((file, idx) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = function (e) {
        const layer = {
          id: 'layer_' + nextLayerSeq++,
          type: 'image',
          name: file.name,
          src: e.target.result,
          x: 50 + (idx * 4),
          y: 48 + (idx * 4),
          sizePercent: 28,
          rotation: 0,
          engraveEffect: false
        };
        layers.push(layer);
        activeLayerId = layer.id;
        renderCanvasLayers();
      };
      reader.readAsDataURL(file);
    });

    // Permitir volver a subir el mismo archivo si se desea
    event.target.value = '';
  };

  window.simUpdateActiveLayer = function (patch) {
    const layer = layers.find(l => l.id === activeLayerId);
    if (!layer) return;
    Object.assign(layer, patch);
    renderCanvasLayers();
  };

  window.simCenterActiveLayer = function () {
    simUpdateActiveLayer({ x: 50, y: 50 });
  };

  window.simDeleteActiveLayer = function () {
    if (!activeLayerId) return;
    window.simDeleteLayer(activeLayerId);
  };

  window.simDeleteLayer = function (id) {
    layers = layers.filter(l => l.id !== id);
    if (activeLayerId === id) {
      activeLayerId = layers.length > 0 ? layers[layers.length - 1].id : null;
    }
    renderCanvasLayers();
  };

  // ==========================================
  // 6. INTERACCIONES EN EL LIENZO (MOUSE/TOUCH)
  // ==========================================
  function setupStageInteractions() {
    const stage = document.getElementById('simProductStage');
    if (!stage) return;

    function getClientCoords(e) {
      if (e.touches && e.touches.length > 0) {
        return { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
      return { x: e.clientX, y: e.clientY };
    }

    function onPointerDown(e) {
      const target = e.target.closest('[data-action]');
      if (!target) {
        // Clic fuera de capas: deseleccionar
        if (e.target === stage || e.target.id === 'simCanvasLayersContainer') {
          activeLayerId = null;
          renderCanvasLayers();
        }
        return;
      }

      e.preventDefault();
      const action = target.getAttribute('data-action');
      const layerId = target.getAttribute('data-layer-id');
      const layer = layers.find(l => l.id === layerId);
      if (!layer) return;

      if (activeLayerId !== layerId) {
        activeLayerId = layerId;
        renderCanvasLayers();
      }

      const stageRect = stage.getBoundingClientRect();
      const pt = getClientCoords(e);
      const centerX = stageRect.left + (layer.x / 100) * stageRect.width;
      const centerY = stageRect.top + (layer.y / 100) * stageRect.height;

      interaction = {
        type: action,
        layerId,
        startX: pt.x,
        startY: pt.y,
        origX: layer.x,
        origY: layer.y,
        origSize: layer.sizePercent || 28,
        origFontSize: layer.fontSize || 20,
        origAngle: layer.rotation || 0,
        centerX,
        centerY,
        startAngle: Math.atan2(pt.y - centerY, pt.x - centerX) * (180 / Math.PI)
      };
    }

    function onPointerMove(e) {
      if (!interaction) return;
      const layer = layers.find(l => l.id === interaction.layerId);
      if (!layer) return;

      e.preventDefault();
      const stageRect = stage.getBoundingClientRect();
      const pt = getClientCoords(e);

      if (interaction.type === 'drag') {
        const dxPercent = ((pt.x - interaction.startX) / stageRect.width) * 100;
        const dyPercent = ((pt.y - interaction.startY) / stageRect.height) * 100;
        layer.x = Math.max(8, Math.min(92, interaction.origX + dxPercent));
        layer.y = Math.max(8, Math.min(92, interaction.origY + dyPercent));
      } else if (interaction.type === 'rotate') {
        const currentAngle = Math.atan2(pt.y - interaction.centerY, pt.x - interaction.centerX) * (180 / Math.PI);
        let nextRot = Math.round(interaction.origAngle + (currentAngle - interaction.startAngle));
        if (nextRot > 180) nextRot -= 360;
        if (nextRot < -180) nextRot += 360;
        layer.rotation = nextRot;
      } else if (interaction.type === 'resize') {
        const deltaPx = (pt.x - interaction.startX) + (pt.y - interaction.startY);
        if (layer.type === 'text') {
          layer.fontSize = Math.max(10, Math.min(64, Math.round(interaction.origFontSize + deltaPx * 0.2)));
        } else {
          const deltaPct = (deltaPx / stageRect.width) * 100;
          layer.sizePercent = Math.max(8, Math.min(75, Math.round(interaction.origSize + deltaPct)));
        }
      }

      renderCanvasLayers();
    }

    function onPointerUp() {
      interaction = null;
    }

    stage.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);

    stage.addEventListener('touchstart', onPointerDown, { passive: false });
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('touchend', onPointerUp);

    // Drag & drop de archivos directamente sobre el lienzo
    stage.addEventListener('dragover', e => {
      e.preventDefault();
      stage.classList.add('ring-2', 'ring-gold-400');
    });
    stage.addEventListener('dragleave', () => {
      stage.classList.remove('ring-2', 'ring-gold-400');
    });
    stage.addEventListener('drop', e => {
      e.preventDefault();
      stage.classList.remove('ring-2', 'ring-gold-400');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        simHandleImageUpload({ target: { files: e.dataTransfer.files, value: '' } });
      }
    });
  }

  // ==========================================
  // 7. FUNCIONES GLOBALES DEL MODAL
  // ==========================================
  window.setSimulatorViewMode = function (mode) {
    currentSimulatorViewMode = mode;
    const photoLayer = document.getElementById('simLayerPhoto');
    const bpLayer = document.getElementById('simLayerBlueprint');
    const btnPhoto = document.getElementById('btnViewPhoto');
    const btnBp = document.getElementById('btnViewBlueprint');

    if (mode === 'blueprint') {
      if (photoLayer) photoLayer.classList.add('hidden');
      if (bpLayer) bpLayer.classList.remove('hidden');
      if (btnBp) btnBp.className = 'py-1 px-2.5 rounded text-[11px] font-semibold transition flex items-center gap-1 bg-gold-500 text-carbon shadow cursor-pointer';
      if (btnPhoto) btnPhoto.className = 'py-1 px-2.5 rounded text-[11px] font-semibold transition flex items-center gap-1 text-zinc-400 hover:text-white cursor-pointer';
    } else {
      if (photoLayer) photoLayer.classList.remove('hidden');
      if (bpLayer) bpLayer.classList.add('hidden');
      if (btnPhoto) btnPhoto.className = 'py-1 px-2.5 rounded text-[11px] font-semibold transition flex items-center gap-1 bg-gold-500 text-carbon shadow cursor-pointer';
      if (btnBp) btnBp.className = 'py-1 px-2.5 rounded text-[11px] font-semibold transition flex items-center gap-1 text-zinc-400 hover:text-white cursor-pointer';
    }
  };

  window.onSimulatorProductChange = function () {
    const select = document.getElementById('simProductSelect');
    if (!select) return;
    const prods = getSimulatorProductList();
    const found = prods.find(p => String(p.id) === String(select.value));
    if (found) {
      currentSimulatedProduct = found;
      applySimulatedProduct(found);
    }
  };

  window.openSimulatorModal = function (productId = null, colorName = null) {
    ensureModalDOM();
    if (layers.length === 0) {
      const def = createDefaultTextLayer('MIRIAM');
      layers.push(def);
      activeLayerId = def.id;
    }
    initSimulatorProductsDropdown(productId, colorName);
    const modal = document.getElementById('simulatorModal');
    if (modal) {
      modal.classList.remove('hidden');
      document.body.classList.add('overflow-hidden');
    }
  };

  window.closeSimulatorModal = function () {
    const modal = document.getElementById('simulatorModal');
    if (modal) {
      modal.classList.add('hidden');
      document.body.classList.remove('overflow-hidden');
    }
  };

  function buildCustomizationSummary() {
    const textLayers = layers.filter(l => l.type === 'text' && l.text && l.text.trim());
    const imgLayers = layers.filter(l => l.type === 'image');
    const textsDesc = textLayers.map(l => `"${l.text.trim()}" (${l.font}, ${l.fontSize}px, ${l.rotation || 0}°)`).join(' + ');
    const imgsDesc = imgLayers.length > 0 ? `${imgLayers.length} imagen(es)/logo(s)` : '';
    return {
      textsDesc: textsDesc || 'Sin texto',
      imgsDesc,
      colorName: currentSimulatedColor ? currentSimulatedColor.name : 'Estándar',
      summary: [textsDesc, imgsDesc].filter(Boolean).join(' | ') || 'Personalización visual'
    };
  }

  window.sendHeroCustomizationWhatsApp = function () {
    const prodName = currentSimulatedProduct ? currentSimulatedProduct.name : 'Artículo de Piel';
    const prodPrice = currentSimulatedProduct ? `$${Number(currentSimulatedProduct.price).toLocaleString('es-MX')} MXN` : '';
    const info = buildCustomizationSummary();

    const waMsg = encodeURIComponent(
      `Hola Vizantino Piel, deseo cotizar y apartar esta pieza personalizada:\n\n` +
      `• Producto: *${prodName}* (${prodPrice})\n` +
      `• Color seleccionado: ${info.colorName}\n` +
      `• Diseño de grabado: ${info.summary}\n\n` +
      `¿Me confirman tiempo de entrega para este modelo?`
    );
    window.open(`https://wa.me/523329089920?text=${waMsg}`, '_blank');
  };

  window.addSimulatedProductToCart = function () {
    if (!currentSimulatedProduct) return;
    const info = buildCustomizationSummary();

    if (typeof currentSelectedColor !== 'undefined' && currentSimulatedColor) {
      try { currentSelectedColor = currentSimulatedColor.name; } catch (e) {}
    }

    if (typeof addToCart === 'function') {
      addToCart(currentSimulatedProduct.id);
      try {
        localStorage.setItem('vizantino_hero_customization', JSON.stringify({
          productId: currentSimulatedProduct.id,
          color: info.colorName,
          text: info.textsDesc,
          imagesCount: layers.filter(l => l.type === 'image').length,
          summary: info.summary
        }));
        const cText = document.getElementById('customText');
        if (cText) cText.value = info.textsDesc !== 'Sin texto' ? info.textsDesc : '';
        const cLogo = document.getElementById('customLogoNote');
        if (cLogo && info.imgsDesc) cLogo.value = info.imgsDesc;
      } catch (e) {}

      closeSimulatorModal();
      if (typeof toggleCartDrawer === 'function') {
        toggleCartDrawer(true);
      }
    } else {
      window.location.href = `catalogo.html?personalizar=${currentSimulatedProduct.id}`;
    }
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Abrir automáticamente si viene ?personalizar=<id>&color=<color> en la URL
  window.addEventListener('DOMContentLoaded', () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const pid = params.get('personalizar');
      const color = params.get('color');
      if (pid) {
        setTimeout(() => {
          if (typeof window.openSimulatorModal === 'function') {
            window.openSimulatorModal(pid, color);
          }
        }, 500);
      }
    } catch (e) {}
  });
})();
