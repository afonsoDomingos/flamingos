(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const total = slides.length;
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const dotsWrap = document.getElementById('dots');
  const pageCounterTop = document.getElementById('pageCounterTop');
  const arrowPrev = document.getElementById('arrowPrev');
  const arrowNext = document.getElementById('arrowNext');
  const bottomAdvanceBtn = document.getElementById('bottomAdvanceBtn');
  const bottomPillText = document.getElementById('bottomPillText');
  const progressBar = document.getElementById('progressBar');
  const toast = document.getElementById('toast');
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerClose = document.getElementById('drawerClose');
  const mobileDrawerLinks = document.getElementById('mobileDrawerLinks');
  const stage = document.getElementById('stage');

  let current = 1;
  let toastTimer = null;
  let captionTimer = null;

  // Criar links do menu mobile dinamicamente
  const drawerButtons = slides.map((slide, idx) => {
    const num = idx + 1;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'drawer-link';
    btn.innerHTML = `<span class="drawer-num">${pad(num)}</span><span>${slide.dataset.title || `Página ${num}`}</span>`;
    btn.addEventListener('click', () => {
      goTo(num);
      closeDrawer();
    });
    if (mobileDrawerLinks) mobileDrawerLinks.appendChild(btn);
    return btn;
  });

  function openDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle) menuToggle.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

  // Criar pontos de paginação dinamicamente
  const dotButtons = slides.map((_, idx) => {
    const num = idx + 1;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dot-btn';
    btn.setAttribute('aria-label', `Ir para página ${num}`);
    btn.addEventListener('click', () => goTo(num));
    dotsWrap.appendChild(btn);
    return btn;
  });

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2000);
  }

  function render() {
    slides.forEach((slide) => {
      const n = Number(slide.dataset.page);
      slide.classList.remove('is-active', 'is-prev', 'is-next');
      if (n === current) {
        slide.classList.add('is-active');
        slide.scrollTop = 0;
      } else if (n < current) {
        slide.classList.add('is-prev');
      } else {
        slide.classList.add('is-next');
      }
    });

    if (progressBar) {
      progressBar.style.width = `${(current / total) * 100}%`;
    }

    navLinks.forEach((link) => {
      link.classList.toggle('is-active', Number(link.dataset.goto) === current);
    });

    drawerButtons.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx + 1 === current);
    });

    dotButtons.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx + 1 === current);
    });

    pageCounterTop.textContent = `${pad(current)} / ${pad(total)}`;
    arrowPrev.disabled = current === 1;
    arrowNext.disabled = current === total;

    if (current < total) {
      bottomPillText.textContent = `Página ${current} de ${total} · Avançar para Página ${current + 1} →`;
    } else {
      bottomPillText.textContent = `Página ${total} de ${total} · Voltar à Página 1 ↺`;
    }

    if (window.location.hash !== `#pagina-${current}`) {
      history.replaceState(null, '', `#pagina-${current}`);
    }
  }

  function goTo(num) {
    const target = Math.max(1, Math.min(total, Number(num) || 1));
    current = target;
    render();
  }

  arrowPrev.addEventListener('click', () => goTo(current - 1));
  arrowNext.addEventListener('click', () => goTo(current + 1));

  bottomAdvanceBtn.addEventListener('click', () => {
    goTo(current < total ? current + 1 : 1);
  });

  document.querySelectorAll('[data-next]').forEach((el) => {
    el.addEventListener('click', () => goTo(current + 1));
  });

  document.querySelectorAll('[data-prev]').forEach((el) => {
    el.addEventListener('click', () => goTo(current - 1));
  });

  document.querySelectorAll('[data-goto]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      goTo(Number(el.dataset.goto));
    });
  });

  // Impressão / PDF
  ['btnPrint', 'btnPrintEnd'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', () => window.print());
  });

  // Teclado
  document.addEventListener('keydown', (e) => {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
    if (e.key === 'Escape') {
      closeDrawer();
      if (typeof closeSeriesEditor === 'function') closeSeriesEditor();
      if (typeof closeLightbox === 'function') closeLightbox();
      return;
    }
    if (['ArrowRight', 'PageDown'].includes(e.key)) {
      e.preventDefault();
      goTo(current + 1);
    } else if (['ArrowLeft', 'PageUp'].includes(e.key)) {
      e.preventDefault();
      goTo(current - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(1);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(total);
    }
  });

  // Página 5: Planta interativa enxuta
  const zoneNotes = {
    projection: '<strong>Projeção Panorâmica:</strong> Tela de fundo com a fila de flamingos e a canoa em escala humana.',
    center: '<strong>Flamingo Central:</strong> Escultura em tranças negras, panos rosa e marfim sob luz focal quente.',
    columns: '<strong>Colunas de Tranças:</strong> Conjuntos verticais suspensos do teto ao chão para criar ritmo espacial.',
    trails: '<strong>Trilhas no Chão:</strong> Caminhos sinuosos de tranças que orientam o fluxo sem barreiras.',
    entrance: '<strong>Entrada:</strong> Transição de penumbra com texto curatorial de Chonga Pessana.',
  };

  const zoneNodes = Array.from(document.querySelectorAll('.zone-node'));
  const zoneCaption = document.getElementById('zoneCaption');

  zoneNodes.forEach((node) => {
    const activate = () => {
      const key = node.dataset.zone;
      zoneNodes.forEach((n) => n.classList.toggle('is-selected', n === node));
      if (zoneNotes[key]) {
        zoneCaption.classList.add('is-updating');
        clearTimeout(captionTimer);
        captionTimer = setTimeout(() => {
          zoneCaption.innerHTML = zoneNotes[key];
          zoneCaption.classList.remove('is-updating');
        }, 160);
      }
    };
    node.addEventListener('click', activate);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  // Página 6: Copiar HEX
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const hex = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(hex);
        showToast(`Copiado: ${hex}`);
      } catch {
        showToast(`Cor: ${hex}`);
      }
    });
  });

  // Página 8: Checklist persistente
  const STORAGE_KEY = 'chonga_flamingos_clean_v1';
  const checks = Array.from(document.querySelectorAll('#prodChecklist input[type="checkbox"]'));
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    checks.forEach((cb) => {
      cb.checked = Boolean(saved[cb.dataset.check]);
    });
  } catch {
    // ignora
  }

  checks.forEach((cb) => {
    cb.addEventListener('change', () => {
      const state = {};
      checks.forEach((item) => {
        state[item.dataset.check] = item.checked;
      });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        // ignora
      }
    });
  });

  // Gesto swipe em ecrãs tácteis
  if (stage) {
    let touchStartX = 0;
    let touchStartY = 0;
    stage.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    stage.addEventListener('touchend', (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        if (dx < 0) goTo(current + 1);
        else goTo(current - 1);
      }
    }, { passive: true });
  }

  // Sincronizar com botão Voltar/Avançar do browser
  window.addEventListener('hashchange', () => {
    const m = window.location.hash.match(/^#pagina-(\d+)$/);
    if (m) {
      const n = Number(m[1]);
      if (n >= 1 && n <= total && n !== current) {
        current = n;
        render();
      }
    }
  });

  // ==========================================================================
  // Página 4: Série em Leque 3D (Editável + persistente em localStorage)
  // ==========================================================================
  const SERIES_STORAGE_KEY = 'chonga_flamingo_series_v1';
  const defaultSeries = Array.isArray(window.FLAMINGO_SERIES) ? window.FLAMINGO_SERIES : [];

  function loadSeries() {
    try {
      const raw = localStorage.getItem(SERIES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignora
    }
    return defaultSeries.map((item) => ({ ...item }));
  }

  let seriesItems = loadSeries();
  let fanActive = Math.floor(seriesItems.length / 2);

  function saveSeries() {
    try {
      localStorage.setItem(SERIES_STORAGE_KEY, JSON.stringify(seriesItems));
    } catch {
      showToast('Limite do navegador atingido - use caminhos em assets/');
    }
  }

  const fanDeck = document.getElementById('fanDeck');
  const fanTitle = document.getElementById('fanTitle');
  const fanCaption = document.getElementById('fanCaption');
  const fanCount = document.getElementById('fanCount');
  const fanPrev = document.getElementById('fanPrev');
  const fanNext = document.getElementById('fanNext');

  function updateFanPositions() {
    if (!fanDeck) return;
    const cards = Array.from(fanDeck.querySelectorAll('.fan-card'));
    const totalCards = cards.length;
    if (!totalCards) return;

    fanActive = Math.max(0, Math.min(totalCards - 1, fanActive));
    const isNarrow = window.innerWidth <= 640;
    const isMid = window.innerWidth <= 960;
    const stepX = isNarrow ? 76 : isMid ? 112 : 140;
    const maxVisible = isNarrow ? 2 : isMid ? 3 : 4;

    cards.forEach((card, idx) => {
      const offset = idx - fanActive;
      const abs = Math.abs(offset);
      const x = offset * stepX;
      const y = abs * abs * (isNarrow ? 6 : 8);
      const rot = offset * (isNarrow ? 3.5 : 2.8);
      const scale = Math.max(0.68, 1 - abs * 0.085);
      const opacity = abs > maxVisible ? 0 : Math.max(0.42, 1 - abs * 0.14);
      const bright = Math.max(0.5, 1 - abs * 0.12);

      card.classList.toggle('is-center', offset === 0);
      card.style.zIndex = String(100 - abs);
      card.style.opacity = String(opacity);
      card.style.pointerEvents = abs > maxVisible ? 'none' : 'auto';
      card.style.filter = `brightness(${bright})`;
      card.style.transform = `translate3d(${x}px, ${y}px, 0) rotateZ(${rot}deg) scale(${scale})`;
    });

    const activeItem = seriesItems[fanActive];
    if (activeItem) {
      if (fanTitle) fanTitle.textContent = activeItem.title || `Imagem ${fanActive + 1}`;
      if (fanCaption) fanCaption.textContent = activeItem.caption || '';
    }
    if (fanCount) fanCount.textContent = `${pad(fanActive + 1)} / ${pad(totalCards)}`;
  }

  function renderFanDeck() {
    if (!fanDeck) return;
    fanDeck.innerHTML = '';
    seriesItems.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fan-card';
      btn.setAttribute('aria-label', item.title || `Imagem ${idx + 1}`);
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.title || `Flamingo ${idx + 1}`;
      if (item.pos) img.style.objectPosition = item.pos;
      btn.appendChild(img);
      btn.addEventListener('click', () => {
        if (fanActive !== idx) {
          fanActive = idx;
          updateFanPositions();
        }
      });
      fanDeck.appendChild(btn);
    });
    updateFanPositions();
  }

  if (fanPrev) {
    fanPrev.addEventListener('click', () => {
      if (!seriesItems.length) return;
      fanActive = (fanActive - 1 + seriesItems.length) % seriesItems.length;
      updateFanPositions();
    });
  }

  if (fanNext) {
    fanNext.addEventListener('click', () => {
      if (!seriesItems.length) return;
      fanActive = (fanActive + 1) % seriesItems.length;
      updateFanPositions();
    });
  }

  // Swipe independente dentro do leque de imagens
  const fanViewport = document.querySelector('.fan-viewport');
  if (fanViewport) {
    let fStartX = 0;
    let fStartY = 0;
    fanViewport.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      fStartX = e.touches[0].clientX;
      fStartY = e.touches[0].clientY;
    }, { passive: true });
    fanViewport.addEventListener('touchend', (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - fStartX;
      const dy = e.changedTouches[0].clientY - fStartY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
        e.stopPropagation();
        if (dx < 0) fanActive = Math.min(seriesItems.length - 1, fanActive + 1);
        else fanActive = Math.max(0, fanActive - 1);
        updateFanPositions();
      }
    }, { passive: true });
  }

  window.addEventListener('resize', updateFanPositions);

  // Modal Editor da Série
  const seriesEditorModal = document.getElementById('seriesEditorModal');
  const openSeriesEditorBtn = document.getElementById('openSeriesEditor');
  const closeSeriesEditorBtn = document.getElementById('closeSeriesEditor');
  const editorBackdrop = document.getElementById('editorBackdrop');
  const seriesAddForm = document.getElementById('seriesAddForm');
  const newImgSrc = document.getElementById('newImgSrc');
  const newImgFile = document.getElementById('newImgFile');
  const newImgTitle = document.getElementById('newImgTitle');
  const newImgCaption = document.getElementById('newImgCaption');
  const seriesEditorList = document.getElementById('seriesEditorList');
  const resetSeriesBtn = document.getElementById('resetSeriesBtn');
  const copySeriesCodeBtn = document.getElementById('copySeriesCodeBtn');

  let pendingUploadedDataUrl = '';

  function openSeriesEditor() {
    if (!seriesEditorModal) return;
    renderEditorList();
    seriesEditorModal.classList.add('is-open');
    seriesEditorModal.setAttribute('aria-hidden', 'false');
  }

  function closeSeriesEditor() {
    if (!seriesEditorModal) return;
    seriesEditorModal.classList.remove('is-open');
    seriesEditorModal.setAttribute('aria-hidden', 'true');
  }

  function renderEditorList() {
    if (!seriesEditorList) return;
    seriesEditorList.innerHTML = '';
    seriesItems.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'editor-item';

      const thumb = document.createElement('img');
      thumb.src = item.src;
      thumb.alt = item.title || '';

      const fields = document.createElement('div');
      fields.className = 'editor-item-fields';
      const titleInput = document.createElement('input');
      titleInput.type = 'text';
      titleInput.value = item.title || '';
      titleInput.placeholder = 'Título';
      titleInput.addEventListener('input', () => {
        seriesItems[idx].title = titleInput.value;
        saveSeries();
        updateFanPositions();
      });

      const capInput = document.createElement('input');
      capInput.type = 'text';
      capInput.value = item.caption || '';
      capInput.placeholder = 'Legenda';
      capInput.addEventListener('input', () => {
        seriesItems[idx].caption = capInput.value;
        saveSeries();
        updateFanPositions();
      });

      fields.appendChild(titleInput);
      fields.appendChild(capInput);

      const actions = document.createElement('div');
      actions.className = 'editor-item-actions';

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'editor-mini-btn';
      upBtn.textContent = '↑';
      upBtn.title = 'Mover para cima';
      upBtn.disabled = idx === 0;
      upBtn.addEventListener('click', () => {
        if (idx === 0) return;
        const [moved] = seriesItems.splice(idx, 1);
        seriesItems.splice(idx - 1, 0, moved);
        saveSeries();
        renderFanDeck();
        renderEditorList();
      });

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'editor-mini-btn';
      downBtn.textContent = '↓';
      downBtn.title = 'Mover para baixo';
      downBtn.disabled = idx === seriesItems.length - 1;
      downBtn.addEventListener('click', () => {
        if (idx >= seriesItems.length - 1) return;
        const [moved] = seriesItems.splice(idx, 1);
        seriesItems.splice(idx + 1, 0, moved);
        saveSeries();
        renderFanDeck();
        renderEditorList();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'editor-mini-btn editor-mini-btn--danger';
      delBtn.textContent = '✕';
      delBtn.title = 'Remover imagem';
      delBtn.addEventListener('click', () => {
        if (seriesItems.length <= 1) {
          showToast('Mantenha pelo menos 1 imagem na série');
          return;
        }
        seriesItems.splice(idx, 1);
        if (fanActive >= seriesItems.length) fanActive = seriesItems.length - 1;
        saveSeries();
        renderFanDeck();
        renderEditorList();
      });

      actions.appendChild(upBtn);
      actions.appendChild(downBtn);
      actions.appendChild(delBtn);

      row.appendChild(thumb);
      row.appendChild(fields);
      row.appendChild(actions);
      seriesEditorList.appendChild(row);
    });
  }

  if (openSeriesEditorBtn) openSeriesEditorBtn.addEventListener('click', openSeriesEditor);
  if (closeSeriesEditorBtn) closeSeriesEditorBtn.addEventListener('click', closeSeriesEditor);
  if (editorBackdrop) editorBackdrop.addEventListener('click', closeSeriesEditor);

  if (newImgFile) {
    newImgFile.addEventListener('change', () => {
      const file = newImgFile.files && newImgFile.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        pendingUploadedDataUrl = String(reader.result || '');
        if (newImgSrc) newImgSrc.value = file.name;
        if (newImgTitle && !newImgTitle.value) {
          newImgTitle.value = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
        }
        showToast('Imagem pronta para adicionar');
      };
      reader.readAsDataURL(file);
    });
  }

  if (seriesAddForm) {
    seriesAddForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      let src = pendingUploadedDataUrl || (newImgSrc ? newImgSrc.value.trim() : '');
      const title = newImgTitle ? newImgTitle.value.trim() : '';
      const caption = newImgCaption ? newImgCaption.value.trim() : '';
      if (!src) {
        showToast('Escolha um ficheiro ou indique o caminho da imagem');
        return;
      }

      const submitBtn = seriesAddForm.querySelector('button[type="submit"]');
      if (pendingUploadedDataUrl) {
        if (submitBtn) submitBtn.disabled = true;
        showToast('A enviar para o Cloudinary...');
        try {
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ file: pendingUploadedDataUrl })
          });
          if (res.ok) {
            const data = await res.json();
            if (data && data.url) {
              src = data.url;
              showToast('Imagem enviada para o Cloudinary');
            }
          } else {
            showToast('Guardada localmente (API disponível na Vercel)');
          }
        } catch {
          showToast('Guardada localmente (API disponível na Vercel)');
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      }

      seriesItems.push({ src, title: title || 'Nova Imagem', caption, pos: 'center center' });
      fanActive = seriesItems.length - 1;
      pendingUploadedDataUrl = '';
      seriesAddForm.reset();
      saveSeries();
      renderFanDeck();
      renderEditorList();
      if (!src.includes('res.cloudinary.com')) {
        showToast('Imagem adicionada à série');
      }
    });
  }

  if (resetSeriesBtn) {
    resetSeriesBtn.addEventListener('click', () => {
      localStorage.removeItem(SERIES_STORAGE_KEY);
      seriesItems = defaultSeries.map((item) => ({ ...item }));
      fanActive = Math.floor(seriesItems.length / 2);
      renderFanDeck();
      renderEditorList();
      showToast('Série reposta para o padrão');
    });
  }

  if (copySeriesCodeBtn) {
    copySeriesCodeBtn.addEventListener('click', async () => {
      const code = `window.FLAMINGO_SERIES = ${JSON.stringify(seriesItems, null, 2)};\n`;
      try {
        await navigator.clipboard.writeText(code);
        showToast('Código copiado para gallery-data.js');
      } catch {
        showToast('Não foi possível copiar automaticamente');
      }
    });
  }

  renderFanDeck();

  // Lightbox para ampliar prints de feedback (Página 12)
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src, alt) {
    if (!lightboxModal || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightboxModal.classList.add('is-open');
    lightboxModal.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.remove('is-open');
    lightboxModal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-lightbox]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox(btn.dataset.lightbox, btn.dataset.lightboxAlt);
    });
  });

  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

  // Hash inicial
  const match = window.location.hash.match(/^#pagina-(\d+)$/);
  if (match) {
    const n = Number(match[1]);
    if (n >= 1 && n <= total) current = n;
  }

  render();
})();
