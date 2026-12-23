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

  function ensureBrotherModal() {
    if (modalReady && document.getElementById('brotherLabelModal')) return;

    const html = `
    <div id="brotherLabelModal" class="fixed inset-0 z-50 hidden bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div class="bg-[#1c1511] border border-[#c6a477]/50 rounded-2xl w-full max-w-2xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[93dvh] overflow-y-auto text-xs">
        <div class="flex items-center justify-between border-b border-[#3d2e23] pb-3">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-[#c6a477]/15 border border-[#c6a477]/40 flex items-center justify-center text-[#c6a477]">
              <i class="fa-solid fa-barcode text-base"></i>
            </div>
            <div>
              <h3 class="font-serif font-bold text-lg text-white leading-tight">Etiquetas Brother QL-800</h3>
              <p class="text-[11px] text-[#9e8c7e]">Genera e imprime etiquetas con código de barras compatible con /caja</p>
            </div>
          </div>
          <button type="button" onclick="closeBrotherLabelModal()" class="text-[#9e8c7e] hover:text-white p-1.5 cursor-pointer">
            <i class="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Configuración -->
          <div class="space-y-3 bg-[#120d0a] p-4 rounded-xl border border-[#3d2e23]">
            <div>
              <label class="block text-[10px] uppercase tracking-wider text-[#9e8c7e] mb-1 font-semibold">Producto</label>
              <select id="qlProductSelect" onchange="updateBrotherLabelPreview()"
                      class="w-full bg-[#1c1511] border border-[#3d2e23] focus:border-[#c6a477] rounded-lg px-3 py-2 text-white outline-none cursor-pointer"></select>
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

            <div class="space-y-1.5 pt-1">
              <label class="flex items-center gap-2 text-zinc-200 cursor-pointer select-none">
                <input type="checkbox" id="qlShowBrand" checked onchange="updateBrotherLabelPreview()" class="accent-amber-500">
                <span>Mostrar marca "VIZANTINO PIEL"</span>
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
    if (prod.barcode && String(prod.barcode).trim()) return String(prod.barcode).trim();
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

    return `
      <div style="width:${preset.widthMm - 4}mm;height:${preset.heightMm - 2}mm;display:flex;flex-direction:column;justify-content:space-between;align-items:center;text-align:center;font-family:Arial,Helvetica,sans-serif;color:#000;font-weight:700;overflow:hidden;box-sizing:border-box;padding:0.5mm 1mm;">
        <div style="width:100%;display:flex;justify-content:space-between;align-items:center;font-size:${isMini ? 6.5 : 7.5}px;line-height:1.1;">
          <span>${showBrand ? 'VIZANTINO PIEL' : sku}</span>
          <span>${showPrice ? priceText : ''}</span>
        </div>
        <div style="width:100%;font-size:${preset.fontSizeName}px;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${String(prod.name || '')}
        </div>
        <div style="width:100%;display:flex;justify-content:center;align-items:center;">
          ${barcodeSvg}
        </div>
      </div>`;
  }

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
    const customInp = document.getElementById('qlCustomBarcodeInput');
    if (customInp) customInp.value = '';
    updateBrotherLabelPreview();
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
    const select = document.getElementById('qlProductSelect');
    const presetKey = document.getElementById('qlPresetSelect')?.value || 'DK-11209';
    const preset = QL800_PRESETS[presetKey] || QL800_PRESETS['DK-11209'];
    const prod = list.find(p => String(p.id) === String(select?.value)) || list[0];
    if (!prod) return;

    const copies = Math.max(1, Math.min(100, parseInt(document.getElementById('qlCopiesInput')?.value, 10) || 1));
    const customCode = document.getElementById('qlCustomBarcodeInput')?.value.trim();
    const showBrand = !!document.getElementById('qlShowBrand')?.checked;
    const showPrice = !!document.getElementById('qlShowPrice')?.checked;

    const labelInner = buildSingleLabelHTML(prod, preset, customCode, showBrand, showPrice);
    let pagesHtml = '';
    for (let i = 0; i < copies; i++) {
      pagesHtml += `<div style="page-break-after:${i < copies - 1 ? 'always' : 'auto'};display:flex;align-items:center;justify-content:center;width:${preset.widthMm}mm;height:${preset.heightMm}mm;">${labelInner}</div>`;
    }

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
