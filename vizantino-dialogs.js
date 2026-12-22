/**
 * VIZANTINO PIEL — Sistema de Ventanas Emergentes de Marca
 * Reemplaza alert(), confirm() y prompt() nativos del navegador por modales
 * estilizados con el logotipo oficial y la estética de Vizantino Piel.
 */
(function () {
  'use strict';

  function getLogoPath() {
    const p = window.location.pathname || '';
    if (p.includes('/caja') || p.includes('/system')) {
      return '../logo-gold.png';
    }
    return 'logo-gold.png';
  }

  function ensureDialogDOM() {
    let modal = document.getElementById('vpBrandedDialogModal');
    if (modal) return modal;

    const html = `
      <div id="vpBrandedDialogModal" class="fixed inset-0 z-[100] hidden bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="relative w-full max-w-sm bg-[#18110c] border border-[#c6a477]/50 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4 text-left animate-[fadeIn_0.15s_ease-out]">
          <div class="flex items-center gap-3 border-b border-[#33231a] pb-3">
            <img id="vpDialogLogo" src="${getLogoPath()}" alt="Vizantino Piel" class="h-8 w-auto object-contain" onerror="this.style.display='none'">
            <div class="min-w-0">
              <span class="text-[9px] uppercase tracking-[0.22em] text-[#c6a477] font-bold block">Vizantino Piel</span>
              <h4 id="vpDialogTitle" class="font-serif font-bold text-base text-white leading-tight truncate">Confirmación</h4>
            </div>
          </div>

          <p id="vpDialogMessage" class="text-xs sm:text-sm text-[#f5ebe1]/90 leading-relaxed whitespace-pre-line"></p>

          <div id="vpDialogInputWrapper" class="hidden">
            <input type="text" id="vpDialogInput"
                   class="w-full bg-[#0d0907] border border-[#4d3629] focus:border-[#c6a477] rounded-xl px-3 py-2.5 text-xs text-white outline-none transition">
          </div>

          <div class="flex items-center justify-end gap-2 pt-2 border-t border-[#33231a]">
            <button type="button" id="vpDialogCancelBtn"
                    class="px-4 py-2 rounded-xl bg-[#120c09] hover:bg-white/10 border border-[#33231a] text-zinc-300 text-xs font-semibold transition cursor-pointer">
              Cancelar
            </button>
            <button type="button" id="vpDialogConfirmBtn"
                    class="px-5 py-2 rounded-xl bg-[#c6a477] hover:bg-[#d8b68a] text-[#0d0907] text-xs font-bold transition shadow-lg cursor-pointer">
              Aceptar
            </button>
          </div>
        </div>
      </div>`;

    document.body.insertAdjacentHTML('beforeend', html);
    return document.getElementById('vpBrandedDialogModal');
  }

  function showDialog({ title, message, mode = 'alert', defaultValue = '', confirmText = 'Aceptar', cancelText = 'Cancelar' }) {
    return new Promise((resolve) => {
      const modal = ensureDialogDOM();
      const titleEl = document.getElementById('vpDialogTitle');
      const msgEl = document.getElementById('vpDialogMessage');
      const inputWrap = document.getElementById('vpDialogInputWrapper');
      const inputEl = document.getElementById('vpDialogInput');
      const cancelBtn = document.getElementById('vpDialogCancelBtn');
      const confirmBtn = document.getElementById('vpDialogConfirmBtn');

      titleEl.textContent = title || 'Vizantino Piel';
      msgEl.textContent = message || '';
      confirmBtn.textContent = confirmText;
      cancelBtn.textContent = cancelText;

      if (mode === 'alert') {
        cancelBtn.classList.add('hidden');
      } else {
        cancelBtn.classList.remove('hidden');
      }

      if (mode === 'prompt') {
        inputWrap.classList.remove('hidden');
        inputEl.value = defaultValue || '';
      } else {
        inputWrap.classList.add('hidden');
      }

      modal.classList.remove('hidden');

      if (mode === 'prompt') {
        setTimeout(() => inputEl.focus(), 50);
      } else {
        setTimeout(() => confirmBtn.focus(), 50);
      }

      function cleanup(result) {
        modal.classList.add('hidden');
        confirmBtn.removeEventListener('click', onConfirm);
        cancelBtn.removeEventListener('click', onCancel);
        document.removeEventListener('keydown', onKeyDown);
        resolve(result);
      }

      function onConfirm() {
        if (mode === 'prompt') cleanup(inputEl.value);
        else cleanup(true);
      }

      function onCancel() {
        if (mode === 'prompt') cleanup(null);
        else cleanup(false);
      }

      function onKeyDown(e) {
        if (e.key === 'Escape') onCancel();
        else if (e.key === 'Enter') {
          e.preventDefault();
          onConfirm();
        }
      }

      confirmBtn.addEventListener('click', onConfirm);
      cancelBtn.addEventListener('click', onCancel);
      document.addEventListener('keydown', onKeyDown);
    });
  }

  window.vpAlert = function (message, title = 'Aviso del Sistema') {
    return showDialog({ title, message, mode: 'alert', confirmText: 'Entendido' });
  };

  window.vpConfirm = function (message, title = 'Confirmar Acción', confirmText = 'Aceptar', cancelText = 'Cancelar') {
    return showDialog({ title, message, mode: 'confirm', confirmText, cancelText });
  };

  window.vpPrompt = function (message, defaultValue = '', title = 'Ingresar Información') {
    return showDialog({ title, message, mode: 'prompt', defaultValue, confirmText: 'Continuar', cancelText: 'Cancelar' });
  };
})();
