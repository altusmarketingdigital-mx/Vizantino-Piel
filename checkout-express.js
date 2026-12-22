/**
 * VIZANTINO PIEL — Nuevo Flujo Express (3 Pasos Simples)
 * Simplifica el proceso de compra:
 *   Paso 1: Entrega Rápida (5 campos esenciales o Recoger en Tienda sin domicilio)
 *   Paso 2: Personalización Opcional (resumen automático si viene del editor) + Cupón/Factura colapsados
 *   Paso 3: Pago en 1 Clic (Mercado Pago o Pedido Rápido por WhatsApp)
 */
(function () {
  'use strict';

  const EXPRESS_CUSTOMER_KEY = 'vizantino_express_customer_v1';
  let currentStep = 1;
  let deliveryMode = 'shipping'; // 'shipping' | 'pickup'

  function getShippingThreshold() {
    return typeof FREE_SHIPPING_THRESHOLD !== 'undefined' ? FREE_SHIPPING_THRESHOLD : 1800;
  }

  function getStandardShipping() {
    return typeof SHIPPING_COST_STANDARD !== 'undefined' ? SHIPPING_COST_STANDARD : 250;
  }

  window.setExpressDeliveryMode = function (mode) {
    deliveryMode = mode === 'pickup' ? 'pickup' : 'shipping';
    const btnShip = document.getElementById('btnDeliveryShipping');
    const btnPick = document.getElementById('btnDeliveryPickup');
    const addrBox = document.getElementById('expressShippingFields');
    const pickupBox = document.getElementById('expressPickupInfo');

    if (deliveryMode === 'pickup') {
      if (btnPick) btnPick.className = 'py-2.5 px-3 rounded-lg border-2 border-gold-400 bg-gold-500/15 text-gold-300 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer';
      if (btnShip) btnShip.className = 'py-2.5 px-3 rounded-lg border border-cardBorder bg-cardBg text-zinc-400 hover:text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer';
      if (addrBox) addrBox.classList.add('hidden');
      if (pickupBox) pickupBox.classList.remove('hidden');

      // Rellenar campos ocultos/retrocompatibles para no romper handleCheckoutSubmit
      setVal('custZip', '45500');
      setVal('custStreet', 'Recoger en Sucursal Tlaquepaque');
      setVal('custNumExt', 'S/N');
      setVal('custColonia', 'Centro');
      setVal('custMunicipio', 'San Pedro Tlaquepaque');
      setVal('custState', 'Jalisco');
    } else {
      if (btnShip) btnShip.className = 'py-2.5 px-3 rounded-lg border-2 border-gold-400 bg-gold-500/15 text-gold-300 font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer';
      if (btnPick) btnPick.className = 'py-2.5 px-3 rounded-lg border border-cardBorder bg-cardBg text-zinc-400 hover:text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer';
      if (addrBox) addrBox.classList.remove('hidden');
      if (pickupBox) pickupBox.classList.add('hidden');
    }

    syncExpressTotals();
  };

  function setVal(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val;
  }

  function getVal(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  // Sincroniza el campo único "Calle, número y colonia" con los campos retrocompatibles
  window.syncSimpleAddressToLegacy = function () {
    if (deliveryMode === 'pickup') return;
    const raw = getVal('custSimpleAddress');
    const zip = getVal('custZip');
    const muni = getVal('custMunicipio') || 'Ciudad';
    const state = getVal('custState') || 'Jalisco';

    // Intentar extraer número si existe, si no usar S/N
    const numMatch = raw.match(/#?\s*(\d+[A-Za-z]?)/);
    setVal('custStreet', raw || 'Domicilio');
    setVal('custNumExt', numMatch ? numMatch[1] : 'S/N');
    setVal('custColonia', getVal('custColonia') || 'Centro');
    setVal('custMunicipio', muni);
    setVal('custCity', `${muni}, ${state}`);
    setVal('custAddress', `${raw}, C.P. ${zip}`);
  };

  // Autocompletado ligero de Estado/Municipio por prefijo de Código Postal en México
  window.onExpressZipInput = function (zipVal) {
    const clean = (zipVal || '').replace(/\D/g, '').slice(0, 5);
    const zipEl = document.getElementById('custZip');
    if (zipEl && zipEl.value !== clean) zipEl.value = clean;

    if (clean.length === 5) {
      const prefix2 = parseInt(clean.substring(0, 2), 10);
      let inferredState = '';
      let inferredCity = '';
      if (prefix2 >= 44 && prefix2 <= 49) {
        inferredState = 'Jalisco';
        inferredCity = prefix2 === 45 ? 'Tlaquepaque / Zapopan' : 'Guadalajara';
      } else if (prefix2 >= 1 && prefix2 <= 16) {
        inferredState = 'Ciudad de México';
        inferredCity = 'CDMX';
      } else if (prefix2 >= 50 && prefix2 <= 57) {
        inferredState = 'Estado de México';
        inferredCity = 'Área Metropolitana';
      } else if (prefix2 >= 64 && prefix2 <= 67) {
        inferredState = 'Nuevo León';
        inferredCity = 'Monterrey';
      } else if (prefix2 >= 20 && prefix2 <= 20) {
        inferredState = 'Aguascalientes';
        inferredCity = 'Aguascalientes';
      } else if (prefix2 >= 37 && prefix2 <= 38) {
        inferredState = 'Guanajuato';
        inferredCity = 'León';
      } else if (prefix2 >= 76 && prefix2 <= 76) {
        inferredState = 'Querétaro';
        inferredCity = 'Querétaro';
      } else if (prefix2 >= 72 && prefix2 <= 75) {
        inferredState = 'Puebla';
        inferredCity = 'Puebla';
      }

      if (inferredState) setVal('custState', inferredState);
      if (inferredCity && !getVal('custMunicipio')) setVal('custMunicipio', inferredCity);

      const zipHint = document.getElementById('expressZipHint');
      if (zipHint) {
        zipHint.textContent = inferredState ? `✓ ${inferredCity}, ${inferredState}` : '✓ C.P. registrado';
        zipHint.classList.remove('hidden');
      }
    }
    syncSimpleAddressToLegacy();
  };

  window.toggleExpressCustomFields = function (enabled) {
    const box = document.getElementById('expressCustomFieldsBox');
    const placementEl = document.getElementById('customPlacement');
    if (box) {
      if (enabled) {
        box.classList.remove('hidden');
        if (placementEl && placementEl.value === 'Sin Personalización') {
          placementEl.value = 'Frente Inferior Derecho';
        }
      } else {
        box.classList.add('hidden');
        if (placementEl) placementEl.value = 'Sin Personalización';
        setVal('customText', '');
        setVal('customLogoNote', '');
      }
    }
  };

  window.toggleExpressOptionalBox = function (boxId) {
    const el = document.getElementById(boxId);
    if (el) el.classList.toggle('hidden');
  };

  function loadExpressCustomizationSummary() {
    const autoSummaryBox = document.getElementById('expressAutoCustomSummary');
    const autoTextEl = document.getElementById('expressAutoCustomText');
    const toggleChk = document.getElementById('expressWantCustomToggle');
    let hasStudioCustom = false;

    try {
      const saved = localStorage.getItem('vizantino_hero_customization');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && (parsed.summary || parsed.text)) {
          hasStudioCustom = true;
          if (autoSummaryBox) autoSummaryBox.classList.remove('hidden');
          if (autoTextEl) {
            autoTextEl.textContent = parsed.summary || `${parsed.text}${parsed.color ? ' · Color ' + parsed.color : ''}`;
          }
          if (parsed.text) setVal('customText', parsed.text);
          if (toggleChk) toggleChk.checked = true;
          const placementEl = document.getElementById('customPlacement');
          if (placementEl && placementEl.value === 'Sin Personalización') {
            placementEl.value = 'Frente Inferior Derecho';
          }
        }
      }
    } catch (e) {}

    if (!hasStudioCustom) {
      if (autoSummaryBox) autoSummaryBox.classList.add('hidden');
    }
  }

  function syncExpressTotals() {
    const activeCart = typeof cart !== 'undefined' && Array.isArray(cart) ? cart : [];
    const subtotal = activeCart.reduce((acc, i) => acc + (i.price * i.qty), 0);
    let promoDiscount = 0;
    if (typeof calculateCartDiscounts === 'function') {
      const d = calculateCartDiscounts();
      promoDiscount = d ? d.totalPromoDiscount : 0;
    }
    const netSubtotal = Math.max(0, subtotal - promoDiscount);
    const isFree = deliveryMode === 'pickup' || netSubtotal >= getShippingThreshold();
    const shipping = isFree ? 0 : getStandardShipping();
    const total = netSubtotal + shipping;

    const elSub = document.getElementById('expressSummarySubtotal');
    const elShip = document.getElementById('expressSummaryShipping');
    const elTot = document.getElementById('checkoutTotalAmount');
    const elItemsCount = document.getElementById('expressSummaryItemsCount');
    const elMsi = document.getElementById('expressSummaryMsi');

    if (elItemsCount) {
      const qty = activeCart.reduce((acc, i) => acc + i.qty, 0);
      elItemsCount.textContent = `${qty} artículo${qty === 1 ? '' : 's'}`;
    }
    if (elSub) elSub.textContent = `$${netSubtotal.toLocaleString('es-MX')} MXN`;
    if (elShip) {
      elShip.textContent = deliveryMode === 'pickup'
        ? 'GRATIS (Recoger en tienda)'
        : (shipping === 0 ? 'GRATIS' : `$${shipping.toLocaleString('es-MX')} MXN`);
    }
    if (elTot) elTot.textContent = `$${total.toLocaleString('es-MX')} MXN`;
    if (elMsi) elMsi.textContent = `3 MSI de $${(total / 3).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  window.goToCheckoutStep = function (step) {
    if (step > 1 && currentStep === 1) {
      // Validar campos esenciales del Paso 1
      const name = getVal('custName');
      const phone = getVal('custPhone');
      const email = getVal('custEmail');
      if (!name || !phone || !email) {
        if (typeof showToast === 'function') showToast('Completa tu nombre, WhatsApp y correo para continuar', 'warning');
        else if (typeof vpAlert === 'function') vpAlert('Completa tu nombre, WhatsApp y correo para continuar.', 'Datos Incompletos');
        return;
      }
      if (deliveryMode === 'shipping') {
        const zip = getVal('custZip');
        const simpleAddr = getVal('custSimpleAddress');
        if (!zip || zip.length < 5 || !simpleAddr) {
          if (typeof showToast === 'function') showToast('Ingresa tu Código Postal y dirección de entrega', 'warning');
          else if (typeof vpAlert === 'function') vpAlert('Ingresa tu Código Postal y dirección de entrega.', 'Dirección Requerida');
          return;
        }
        syncSimpleAddressToLegacy();
      }
      saveExpressCustomer();
    }

    currentStep = step;
    [1, 2, 3].forEach(n => {
      const pane = document.getElementById(`checkoutStepPane-${n}`);
      const pill = document.getElementById(`checkoutStepPill-${n}`);
      const numBadge = document.getElementById(`checkoutStepNum-${n}`);
      if (pane) {
        if (n === step) pane.classList.remove('hidden');
        else pane.classList.add('hidden');
      }
      if (pill && numBadge) {
        if (n === step) {
          pill.className = 'flex items-center gap-2 text-gold-300 font-bold transition';
          numBadge.className = 'w-6 h-6 rounded-full bg-gold-500 text-carbon font-bold flex items-center justify-center text-xs shadow';
        } else if (n < step) {
          pill.className = 'flex items-center gap-2 text-emerald-400 font-semibold transition cursor-pointer';
          numBadge.className = 'w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-bold flex items-center justify-center text-xs';
        } else {
          pill.className = 'flex items-center gap-2 text-zinc-500 transition';
          numBadge.className = 'w-6 h-6 rounded-full bg-cardBg border border-cardBorder text-zinc-500 font-bold flex items-center justify-center text-xs';
        }
      }
    });

    if (step === 3) {
      syncExpressTotals();
      renderExpressStep3Summary();
    }
  };

  function renderExpressStep3Summary() {
    const destEl = document.getElementById('expressSummaryDest');
    const customEl = document.getElementById('expressSummaryCustom');
    if (destEl) {
      destEl.textContent = deliveryMode === 'pickup'
        ? 'Recoger en Sucursal Tlaquepaque'
        : `${getVal('custSimpleAddress')}, C.P. ${getVal('custZip')}`;
    }
    if (customEl) {
      const want = document.getElementById('expressWantCustomToggle')?.checked;
      const txt = getVal('customText');
      const autoTxt = document.getElementById('expressAutoCustomText')?.textContent;
      if (want && txt) customEl.textContent = `Grabado: "${txt}"`;
      else if (autoTxt && !document.getElementById('expressAutoCustomSummary')?.classList.contains('hidden')) customEl.textContent = autoTxt;
      else customEl.textContent = 'Sin grabado';
    }
  }

  function saveExpressCustomer() {
    try {
      localStorage.setItem(EXPRESS_CUSTOMER_KEY, JSON.stringify({
        name: getVal('custName'),
        phone: getVal('custPhone'),
        email: getVal('custEmail'),
        zip: getVal('custZip'),
        simpleAddress: getVal('custSimpleAddress'),
        municipio: getVal('custMunicipio'),
        state: getVal('custState'),
        references: getVal('custReferences')
      }));
    } catch (e) {}
  }

  function prefillExpressCustomer() {
    try {
      const saved = localStorage.getItem(EXPRESS_CUSTOMER_KEY);
      if (!saved) return;
      const data = JSON.parse(saved);
      if (data.name && !getVal('custName')) setVal('custName', data.name);
      if (data.phone && !getVal('custPhone')) setVal('custPhone', data.phone);
      if (data.email && !getVal('custEmail')) setVal('custEmail', data.email);
      if (data.zip && !getVal('custZip')) setVal('custZip', data.zip);
      if (data.simpleAddress && !getVal('custSimpleAddress')) setVal('custSimpleAddress', data.simpleAddress);
      if (data.municipio && !getVal('custMunicipio')) setVal('custMunicipio', data.municipio);
      if (data.state && !getVal('custState')) setVal('custState', data.state);
      if (data.references && !getVal('custReferences')) setVal('custReferences', data.references);
      if (data.zip) onExpressZipInput(data.zip);
    } catch (e) {}
  }

  window.sendExpressCartWhatsApp = function () {
    const activeCart = typeof cart !== 'undefined' && Array.isArray(cart) ? cart : [];
    if (activeCart.length === 0) {
      if (typeof showToast === 'function') showToast('Tu bolsa de compras está vacía', 'warning');
      return;
    }
    const subtotal = activeCart.reduce((acc, i) => acc + (i.price * i.qty), 0);
    const lines = activeCart.map(i => `• ${i.name} (x${i.qty}) - $${(i.price * i.qty).toLocaleString('es-MX')} MXN`).join('\n');
    const name = getVal('custName');
    const zip = getVal('custZip');
    const custom = getVal('customText');

    const msg =
      `Hola Vizantino Piel, quiero hacer un *Pedido Rápido*:\n\n` +
      `${lines}\n\n` +
      `*Total estimado:* $${subtotal.toLocaleString('es-MX')} MXN\n` +
      (name ? `*Cliente:* ${name}\n` : '') +
      (deliveryMode === 'pickup' ? `*Entrega:* Recoger en Tienda\n` : (zip ? `*C.P.:* ${zip}\n` : '')) +
      (custom ? `*Grabado deseado:* "${custom}"\n` : '') +
      `\n¿Me ayudan a finalizar mi compra?`;

    window.open(`https://wa.me/523329089920?text=${encodeURIComponent(msg)}`, '_blank');
  };

  // Envolver openCheckoutModal para inicializar el flujo de 3 pasos al abrir
  window.addEventListener('DOMContentLoaded', () => {
    const origOpen = window.openCheckoutModal;
    if (typeof origOpen === 'function') {
      window.openCheckoutModal = function () {
        origOpen.apply(this, arguments);
        prefillExpressCustomer();
        loadExpressCustomizationSummary();
        setExpressDeliveryMode('shipping');
        goToCheckoutStep(1);
      };
    }

    const origUpdateTotals = window.updateCheckoutTotalsWithShipping;
    if (typeof origUpdateTotals === 'function') {
      window.updateCheckoutTotalsWithShipping = function () {
        origUpdateTotals.apply(this, arguments);
        syncExpressTotals();
      };
    }
  });
})();
