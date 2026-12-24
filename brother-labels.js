/**
 * VIZANTINO PIEL — Generador de Etiquetas por Producto para Brother QL-800
 * Formatos compatibles con rollos DK de Brother QL-800 (DK-11201, DK-11209, DK-11204, DK-22205)
 * Genera códigos de barras Code128 compatibles con el lector de /caja.
 */
(function () {
  'use strict';

  const QL800_PRESETS = {
    'DK-11201': { name: 'DK-11201 (90 × 29 mm · Estándar)', widthMm: 90, heightMm: 29, fontSizeName: 10.5, fontSizePrice: 12, barcodeHeight: 28, barcodeWidth: 1.6 },
    'DK-11209': { name: 'DK-11209 (62 × 29 mm · Compacta)', widthMm: 62, heightMm: 29, fontSizeName: 9, fontSizePrice: 10.5, barcodeHeight: 26, barcodeWidth: 1.3 },
    'DK-11204': { name: 'DK-11204 (54 × 17 mm · Mini)', widthMm: 54, heightMm: 17, fontSizeName: 7.5, fontSizePrice: 8.5, barcodeHeight: 16, barcodeWidth: 1.1 },
    'DK-22205': { name: 'DK-22205 (62 × 40 mm · Rollo Continuo)', widthMm: 62, heightMm: 40, fontSizeName: 10, fontSizePrice: 12, barcodeHeight: 34, barcodeWidth: 1.4 }
  };

  let modalReady = false;
  let qlPrintMode = 'single'; // 'single' | 'bulk'

  function ensureBrotherModal() {
    if (modalReady && document.getElementById('brotherLabelModal')) return;

    const html = `
    <div id="brotherLabelModal" class="fixed inset-0 z-50 hidden bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div class="bg-[#1c1511] border border-[#c6a477]/50 rounded-2xl w-full max-w-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[93dvh] overflow-y-auto text-xs">
        <div class="flex items-center justify-between border-b border-[#3d2e23] pb-3">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-[#c6a477]/15 border border-[#c6a477]/40 flex items-center justify-center text-[#c6a477]">
              <i class="fa-solid fa-barcode text-base"></i>
            </div>
            <div>
              <h3 class="font-serif font-bold text-lg text-white leading-tight">Etiquetas Brother QL-800</h3>
              <p class="text-[11px] text-[#9e8c7e]">Genera e imprime etiquetas individuales o masivas compatibles con /caja</p>
            </div>
          </div>
          <button type="button" onclick="closeBrotherLabelModal()" class="text-[#9e8c7e] hover:text-white p-1.5 cursor-pointer">
            <i class="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <!-- Selector de Modo: Individual vs Masiva -->
        <div class="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#120d0a] border border-[#3d2e23]">
          <button type="button" id="qlTabSingle" onclick="switchBrotherLabelMode('single')"
                  class="py-2 px-3 rounded-lg bg-[#c6a477] text-[#120d0a] font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5">
            <i class="fa-solid fa-tag"></i> Un Producto
          </button>
          <button type="button" id="qlTabBulk" onclick="switchBrotherLabelMode('bulk')"
                  class="py-2 px-3 rounded-lg text-[#9e8c7e] hover:text-white font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-1.5">
            <i class="fa-solid fa-layer-group"></i> Impresión Masiva
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Configuración -->
          <div class="space-y-3 bg-[#120d0a] p-4 rounded-xl border border-[#3d2e23]">
            <!-- Panel Individual -->
            <div id="qlSingleModeBox" class="space-y-3">
              <div>
                <label class="block text-[10px] uppercase tracking-wider text-[#9e8c7e] mb-1 font-semibold">Producto</label>
                <select id="qlProductSelect" onchange="updateBrotherLabelPreview()"
                        class="w-full bg-[#1c1511] border border-[#3d2e23] focus:border-[#c6a477] rounded-lg px-3 py-2 text-white outline-none cursor-pointer"></select>
              </div>

              <div class="grid grid-cols-2 gap-2.5">
                <div>
                  <label class="block text-[10px] uppercase tracking-wider text-[#9e8c7e] mb-1 font-semibold">Copias</label>
                  <input type="number" id="qlCopiesInput" value="1" min="1" max="100"
                         class="w-full bg-[#1c1511] border border-[#3d2e23] focus:border-[#c6a477] rounded-lg px-3 py-2 text-white font-mono outline-none">
                </div>
                <div>
                  <label class="block text-[10px] uppercase tracking-wider text-[#9e8c7e] mb-1 font-semibold">Código</label>
                  <input type="text" id="qlCustomBarcodeInput" oninput="updateBrotherLabelPreview()" placeholder="Auto"
                         class="w-full bg-[#1c1511] border border-[#3d2e23] focus:border-[#c6a477] rounded-lg px-3 py-2 text-white font-mono outline-none">
                </div>
              </div>
            </div>

            <!-- Panel Masivo -->
            <div id="qlBulkModeBox" class="hidden space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <input type="text" id="qlBulkSearchInput" oninput="filterBrotherBulkList()" placeholder="Buscar producto o SKU..."
                       class="flex-1 bg-[#1c1511] border border-[#3d2e23] focus:border-[#c6a477] rounded-lg px-2.5 py-1.5 text-white text-xs outline-none">
              </div>
              <div class="flex flex-wrap gap-1.5">
                <button type="button" onclick="selectAllBrotherBulk(1)" class="px-2 py-1 rounded bg-[#1c1511] hover:bg-[#c6a477]/20 border border-[#3d2e23] text-[#c6a477] text-[10px] font-semibold cursor-pointer">Todos (1 c/u)</button>
                <button type="button" onclick="selectAllBrotherBulk('stock')" class="px-2 py-1 rounded bg-[#1c1511] hover:bg-emerald-500/20 border border-[#3d2e23] text-emerald-400 text-[10px] font-semibold cursor-pointer">Según Stock</button>
                <button type="button" onclick="selectAllBrotherBulk(0)" class="px-2 py-1 rounded bg-[#1c1511] hover:bg-rose-500/20 border border-[#3d2e23] text-zinc-400 text-[10px] font-semibold cursor-pointer">Limpiar</button>
              </div>
              <div id="qlBulkProductsList" class="max-h-48 overflow-y-auto space-y-1.5 pr-1 border border-[#3d2e23]/70 rounded-lg p-2 bg-[#0a0705]"></div>
              <div id="qlBulkSummaryText" class="text-[11px] font-semibold text-[#c6a477]">0 productos · 0 etiquetas</div>
            </div>

            <div>
              <label class="block text-[10px] uppercase tracking-wider text-[#9e8c7e] mb-1 font-semibold">Medida de Rollo Brother QL-800</label>
              <select id="qlPresetSelect" onchange="updateBrotherLabelPreview()"
                      class="w-full bg-[#1c1511] border border-[#3d2e23] focus:border-[#c6a477] rounded-lg px-3 py-2 text-white outline-none cursor-pointer">
                <option value="DK-11201">DK-11201 (90 × 29 mm · Estándar)</option>
                <option value="DK-11209" selected>DK-11209 (62 × 29 mm · Compacta)</option>
                <option value="DK-11204">DK-11204 (54 × 17 mm · Mini)</option>
                <option value="DK-22205">DK-22205 (62 × 40 mm · Rollo Continuo)</option>
              </select>
            </div>

            <div class="space-y-1.5 pt-1">
              <label class="flex items-center gap-2 text-zinc-200 cursor-pointer select-none">
                <input type="checkbox" id="qlShowBrand" checked onchange="updateBrotherLabelPreview()" class="accent-amber-500">
                <span>Mostrar logotipo de Vizantino Piel</span>
              </label>
              <label class="flex items-center gap-2 text-zinc-200 cursor-pointer select-none">
                <input type="checkbox" id="qlShowPrice" checked onchange="updateBrotherLabelPreview()" class="accent-amber-500">
                <span>Mostrar precio en la etiqueta</span>
              </label>
            </div>
          </div>

          <!-- Vista Previa Real -->
          <div class="flex flex-col justify-between bg-[#120d0a] p-4 rounded-xl border border-[#3d2e23] space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-[10px] uppercase tracking-wider text-[#c6a477] font-bold">Vista Previa de Etiqueta</span>
              <span id="qlSizeBadge" class="text-[10px] font-mono text-[#9e8c7e]">62 × 29 mm</span>
            </div>

            <div class="flex-1 flex items-center justify-center py-3 bg-[#0a0705] rounded-xl border border-dashed border-[#3d2e23]">
              <div id="qlLabelPreviewBox" class="bg-white text-black rounded shadow-lg p-2 flex flex-col justify-between overflow-hidden" style="width: 235px; min-height: 110px;">
              </div>
            </div>

            <p class="text-[10px] text-[#9e8c7e] leading-snug">
              En el diálogo de impresión selecciona tu impresora <b>Brother QL-800</b> y el tamaño de papel correspondiente (sin márgenes).
            </p>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-3 border-t border-[#3d2e23]">
          <button type="button" onclick="closeBrotherLabelModal()" class="w-full sm:w-auto px-4 py-2.5 text-[#9e8c7e] hover:text-white cursor-pointer">Cancelar</button>
          <button type="button" onclick="printBrotherQL800Labels()"
                  class="w-full sm:w-auto px-6 py-2.5 bg-[#c6a477] hover:bg-[#d8b98d] text-[#120d0a] font-bold rounded-xl transition shadow flex items-center justify-center gap-2 cursor-pointer">
            <i class="fa-solid fa-print"></i> Imprimir en Brother QL-800
          </button>
        </div>
      </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', html);
    modalReady = true;
  }

  function getErpProductsList() {
    if (typeof erpState !== 'undefined' && Array.isArray(erpState.products)) {
      return erpState.products;
    }
    return [];
  }

  function getProductBarcodeValue(prod) {
    if (!prod) return '750100100001';
    const bc = String(prod.barcode || '').trim();
    const isInvalidBc = !bc || /^(featured|null|undefined|n\/a|na|-)$/i.test(bc);
    if (!isInvalidBc) return bc;
    if (prod.sku && String(prod.sku).trim()) return String(prod.sku).trim();
    return '75010010' + String(prod.id || 1).padStart(4, '0');
  }

  function buildBarcodeSvg(code, preset) {
    if (typeof window.JsBarcode !== 'function' || !code) return '';
    try {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      window.JsBarcode(svg, String(code), {
        format: 'CODE128',
        width: preset.barcodeWidth,
        height: preset.barcodeHeight,
        displayValue: true,
        fontSize: 9,
        fontOptions: 'bold',
        margin: 1,
        lineColor: '#000000',
        background: '#ffffff'
      });
      svg.style.maxWidth = '100%';
      svg.style.height = 'auto';
      svg.style.display = 'block';
      svg.style.margin = '0 auto';
      return svg.outerHTML;
    } catch (e) {
      return `<div style="font-family:monospace;font-size:10px;font-weight:bold;">${code}</div>`;
    }
  }

  function buildSingleLabelHTML(prod, preset, customCode, showBrand, showPrice) {
    const code = customCode || getProductBarcodeValue(prod);
    const barcodeSvg = buildBarcodeSvg(code, preset);
    const sku = prod.sku || ('VZ-' + prod.id);
    const priceText = `$${Number(prod.price || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}`;
    const isMini = preset.heightMm <= 18;
    const logoUrl = new URL('/logo-gold.png', window.location.origin).href;
    const logoHtml = showBrand
      ? `<img src="${logoUrl}" alt="Vizantino Piel" style="height:${isMini ? 12 : 18}px;max-width:75%;object-fit:contain;display:block;margin:0 auto;filter:grayscale(100%) contrast(500%) brightness(0.08);" onerror="this.outerHTML='<span style=&quot;letter-spacing:1px;font-size:9px;&quot;>VIZANTINO PIEL</span>'">`
      : `<span style="font-size:8px;letter-spacing:0.6px;">${sku}</span>`;

    return `
      <div style="width:${preset.widthMm - 6}mm;height:${preset.heightMm - 2}mm;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center;font-family:Arial,Helvetica,sans-serif;color:#000;font-weight:700;overflow:hidden;box-sizing:border-box;padding:1mm 1.5mm;">
        <div style="width:100%;border-bottom:1px solid #000;padding-bottom:1.5px;display:flex;justify-content:center;align-items:center;">
          ${logoHtml}
        </div>
        <div style="width:100%;display:flex;justify-content:space-between;align-items:center;gap:4px;padding:1px 0;">
          <span style="font-size:${preset.fontSizeName}px;line-height:1.1;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;min-width:0;">${String(prod.name || '')}</span>
          ${showPrice ? `<span style="font-size:${preset.fontSizePrice}px;line-height:1;background:#000;color:#fff;padding:2px 5px;border-radius:3px;white-space:nowrap;flex-shrink:0;">${priceText}</span>` : ''}
        </div>
        <div style="width:100%;display:flex;justify-content:center;align-items:center;">
          ${barcodeSvg}
        </div>
      </div>`;
  }

  function renderBrotherBulkList() {
    const container = document.getElementById('qlBulkProductsList');
    if (!container) return;
    const list = getErpProductsList();
    container.innerHTML = list.map(p => {
      const sku = p.sku || ('VZ-' + p.id);
      const stock = Math.max(0, Number(p.stock) || 0);
      return `
        <div class="ql-bulk-row flex items-center justify-between gap-2 p-1.5 rounded-lg bg-[#150f0c] border border-[#3d2e23]/60"
             data-name="${String(p.name || '').toLowerCase()}" data-sku="${String(sku).toLowerCase()}" data-stock="${stock}">
          <label class="flex items-center gap-2 flex-1 min-w-0 cursor-pointer">
            <input type="checkbox" class="ql-bulk-chk accent-amber-500 shrink-0" data-id="${p.id}" onchange="updateBrotherBulkSummary()">
            <div class="min-w-0">
              <div class="text-[11px] font-semibold text-white truncate">${String(p.name || '')}</div>
              <div class="text-[9px] text-[#9e8c7e] font-mono">${sku} · Stock: ${stock} · $${Number(p.price || 0).toLocaleString('es-MX')}</div>
            </div>
          </label>
          <input type="number" class="ql-bulk-qty w-14 bg-[#1c1511] border border-[#3d2e23] rounded px-1.5 py-1 text-center text-white font-mono text-[11px] outline-none focus:border-[#c6a477]"
                 data-id="${p.id}" value="1" min="1" max="100" oninput="onBrotherBulkQtyInput(this)">
        </div>`;
    }).join('');
    updateBrotherBulkSummary();
  }

  window.onBrotherBulkQtyInput = function (inp) {
    const id = inp.getAttribute('data-id');
    const chk = document.querySelector(`.ql-bulk-chk[data-id="${id}"]`);
    if (chk && (parseInt(inp.value, 10) || 0) > 0) chk.checked = true;
    updateBrotherBulkSummary();
  };

  window.filterBrotherBulkList = function () {
    const q = (document.getElementById('qlBulkSearchInput')?.value || '').trim().toLowerCase();
    document.querySelectorAll('.ql-bulk-row').forEach(row => {
      const name = row.getAttribute('data-name') || '';
      const sku = row.getAttribute('data-sku') || '';
      row.classList.toggle('hidden', q && !name.includes(q) && !sku.includes(q));
    });
  };

  window.selectAllBrotherBulk = function (mode) {
    document.querySelectorAll('.ql-bulk-row').forEach(row => {
      if (row.classList.contains('hidden')) return;
      const chk = row.querySelector('.ql-bulk-chk');
      const qty = row.querySelector('.ql-bulk-qty');
      const stock = parseInt(row.getAttribute('data-stock'), 10) || 0;
      if (!chk || !qty) return;
      if (mode === 0) {
        chk.checked = false;
      } else if (mode === 'stock') {
        chk.checked = stock > 0;
        qty.value = Math.max(1, Math.min(100, stock || 1));
      } else {
        chk.checked = true;
        qty.value = 1;
      }
    });
    updateBrotherBulkSummary();
  };

  window.updateBrotherBulkSummary = function () {
    let prodCount = 0;
    let labelCount = 0;
    let firstCheckedId = null;
    document.querySelectorAll('.ql-bulk-chk:checked').forEach(chk => {
      const id = chk.getAttribute('data-id');
      if (!firstCheckedId) firstCheckedId = id;
      const qtyInp = document.querySelector(`.ql-bulk-qty[data-id="${id}"]`);
      const qty = Math.max(1, Math.min(100, parseInt(qtyInp?.value, 10) || 1));
      prodCount++;
      labelCount += qty;
    });
    const el = document.getElementById('qlBulkSummaryText');
    if (el) el.textContent = `${prodCount} producto(s) · ${labelCount} etiqueta(s) en total`;
    if (qlPrintMode === 'bulk' && firstCheckedId) {
      const select = document.getElementById('qlProductSelect');
      if (select) select.value = String(firstCheckedId);
      updateBrotherLabelPreview();
    }
  };

  window.switchBrotherLabelMode = function (mode) {
    qlPrintMode = mode === 'bulk' ? 'bulk' : 'single';
    const tabSingle = document.getElementById('qlTabSingle');
    const tabBulk = document.getElementById('qlTabBulk');
    const boxSingle = document.getElementById('qlSingleModeBox');
    const boxBulk = document.getElementById('qlBulkModeBox');
    if (qlPrintMode === 'single') {
      if (tabSingle) tabSingle.className = 'py-2 px-3 rounded-lg bg-[#c6a477] text-[#120d0a] font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5';
      if (tabBulk) tabBulk.className = 'py-2 px-3 rounded-lg text-[#9e8c7e] hover:text-white font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-1.5';
      if (boxSingle) boxSingle.classList.remove('hidden');
      if (boxBulk) boxBulk.classList.add('hidden');
    } else {
      if (tabBulk) tabBulk.className = 'py-2 px-3 rounded-lg bg-[#c6a477] text-[#120d0a] font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5';
      if (tabSingle) tabSingle.className = 'py-2 px-3 rounded-lg text-[#9e8c7e] hover:text-white font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-1.5';
      if (boxBulk) boxBulk.classList.remove('hidden');
      if (boxSingle) boxSingle.classList.add('hidden');
      updateBrotherBulkSummary();
    }
    updateBrotherLabelPreview();
  };

  window.openBrotherLabelModal = function (productId = null) {
    ensureBrotherModal();
    const list = getErpProductsList();
    const select = document.getElementById('qlProductSelect');
    if (select) {
      select.innerHTML = list.map(p => `<option value="${p.id}">${p.name} (${p.sku || 'VZ-' + p.id})</option>`).join('');
      if (productId !== null && productId !== undefined) {
        select.value = String(productId);
      }
    }
    renderBrotherBulkList();
    const customInp = document.getElementById('qlCustomBarcodeInput');
    if (customInp) customInp.value = '';
    switchBrotherLabelMode(productId === null ? 'bulk' : 'single');
    document.getElementById('brotherLabelModal').classList.remove('hidden');
  };

  window.closeBrotherLabelModal = function () {
    const modal = document.getElementById('brotherLabelModal');
    if (modal) modal.classList.add('hidden');
  };

  window.updateBrotherLabelPreview = function () {
    const list = getErpProductsList();
    const select = document.getElementById('qlProductSelect');
    const presetKey = document.getElementById('qlPresetSelect')?.value || 'DK-11209';
    const preset = QL800_PRESETS[presetKey] || QL800_PRESETS['DK-11209'];
    const prod = list.find(p => String(p.id) === String(select?.value)) || list[0];
    if (!prod) return;

    const customCode = document.getElementById('qlCustomBarcodeInput')?.value.trim();
    const showBrand = !!document.getElementById('qlShowBrand')?.checked;
    const showPrice = !!document.getElementById('qlShowPrice')?.checked;

    const sizeBadge = document.getElementById('qlSizeBadge');
    if (sizeBadge) sizeBadge.textContent = `${preset.widthMm} × ${preset.heightMm} mm`;

    const previewBox = document.getElementById('qlLabelPreviewBox');
    if (previewBox) {
      previewBox.style.width = Math.min(310, preset.widthMm * 3.6) + 'px';
      previewBox.style.minHeight = Math.max(64, preset.heightMm * 3.3) + 'px';
      previewBox.innerHTML = buildSingleLabelHTML(prod, preset, customCode, showBrand, showPrice);
    }
  };

  window.printBrotherQL800Labels = function () {
    const list = getErpProductsList();
    const presetKey = document.getElementById('qlPresetSelect')?.value || 'DK-11209';
    const preset = QL800_PRESETS[presetKey] || QL800_PRESETS['DK-11209'];
    const showBrand = !!document.getElementById('qlShowBrand')?.checked;
    const showPrice = !!document.getElementById('qlShowPrice')?.checked;

    const jobs = [];
    if (qlPrintMode === 'bulk') {
      document.querySelectorAll('.ql-bulk-chk:checked').forEach(chk => {
        const id = chk.getAttribute('data-id');
        const prod = list.find(p => String(p.id) === String(id));
        const qtyInp = document.querySelector(`.ql-bulk-qty[data-id="${id}"]`);
        const copies = Math.max(1, Math.min(100, parseInt(qtyInp?.value, 10) || 1));
        if (prod) jobs.push({ prod, copies, customCode: '' });
      });
      if (jobs.length === 0) {
        if (typeof vpAlert === 'function') vpAlert('Selecciona al menos un producto para imprimir etiquetas.', 'Impresión Masiva', 'warning');
        return;
      }
    } else {
      const select = document.getElementById('qlProductSelect');
      const prod = list.find(p => String(p.id) === String(select?.value)) || list[0];
      if (!prod) return;
      const copies = Math.max(1, Math.min(100, parseInt(document.getElementById('qlCopiesInput')?.value, 10) || 1));
      const customCode = document.getElementById('qlCustomBarcodeInput')?.value.trim() || '';
      jobs.push({ prod, copies, customCode });
    }

    const labelPages = [];
    jobs.forEach(job => {
      const labelInner = buildSingleLabelHTML(job.prod, preset, job.customCode, showBrand, showPrice);
      for (let i = 0; i < job.copies; i++) {
        labelPages.push(labelInner);
      }
    });

    const pagesHtml = labelPages.map((inner, idx) =>
      `<div style="page-break-after:${idx < labelPages.length - 1 ? 'always' : 'auto'};display:flex;align-items:center;justify-content:center;width:${preset.widthMm}mm;height:${preset.heightMm}mm;">${inner}</div>`
    ).join('');

    let iframe = document.getElementById('brotherLabelPrintFrame');
    if (iframe) iframe.remove();
    iframe = document.createElement('iframe');
    iframe.id = 'brotherLabelPrintFrame';
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
      @page { size: ${preset.widthMm}mm ${preset.heightMm}mm; margin: 0mm; }
      html, body { margin: 0; padding: 0; background: #fff; color: #000; -webkit-print-color-adjust: exact; }
    </style></head><body>${pagesHtml}</body></html>`);
    doc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch (e) {}
    }, 200);
  };
})();
