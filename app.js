(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = themeToggle?.querySelector('.theme-icon');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  // Tema claro / escuro
  const savedTheme = localStorage.getItem('ag-guide-theme');
  if (savedTheme === 'dark') {
    root.setAttribute('data-theme', 'dark');
    if (themeIcon) themeIcon.textContent = '☀';
  }

  themeToggle?.addEventListener('click', () => {
    const isDark = root.getAttribute('data-theme') === 'dark';
    if (isDark) {
      root.removeAttribute('data-theme');
      localStorage.setItem('ag-guide-theme', 'light');
      if (themeIcon) themeIcon.textContent = '☾';
    } else {
      root.setAttribute('data-theme', 'dark');
      localStorage.setItem('ag-guide-theme', 'dark');
      if (themeIcon) themeIcon.textContent = '☀';
    }
  });

  // Menu mobile
  menuToggle?.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  mobileNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('is-open');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Filtro de comandos
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cmdCards = document.querySelectorAll('.cmd-card');
  let activeFilter = 'all';

  function applyFilters() {
    const query = (searchInput?.value || '').trim().toLowerCase();
    let visibleCount = 0;

    document.querySelectorAll('.searchable').forEach((el) => {
      const text = (el.textContent + ' ' + (el.dataset.keywords || '')).toLowerCase();
      const matchesSearch = !query || text.includes(query);
      const isCmd = el.classList.contains('cmd-card');
      const matchesCat = !isCmd || activeFilter === 'all' || el.dataset.category === activeFilter;

      const show = matchesSearch && matchesCat;
      el.classList.toggle('is-hidden', !show);
      if (show && query) visibleCount += 1;
    });

    if (searchStatus) {
      if (!query) {
        searchStatus.textContent = '';
      } else if (visibleCount === 0) {
        searchStatus.textContent = 'Nenhum cartão encontrado para "' + searchInput.value.trim() + '". Tente outra palavra.';
      } else {
        searchStatus.textContent = visibleCount + ' item(ns) encontrado(s) no guia.';
      }
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeFilter = btn.dataset.filter || 'all';
      applyFilters();
    });
  });

  // Busca rápida
  const searchInput = document.getElementById('guide-search');
  const clearSearch = document.getElementById('clear-search');
  const searchStatus = document.getElementById('search-status');

  searchInput?.addEventListener('input', () => {
    if (clearSearch) clearSearch.hidden = !searchInput.value;
    applyFilters();
  });

  clearSearch?.addEventListener('click', () => {
    searchInput.value = '';
    clearSearch.hidden = true;
    applyFilters();
    searchInput.focus();
  });

  // Copiar comandos
  async function copyText(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
      const original = btn.textContent;
      btn.textContent = 'Copiado!';
      setTimeout(() => {
        btn.textContent = original;
      }, 1500);
    } catch {
      btn.textContent = 'Selecione manual';
    }
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      copyText(btn.dataset.copy || '', btn);
    });
  });

  // Comparador de prompts
  const promptExamples = {
    site: {
      bad: '“Cria um site legal sobre jornalismo para mim.”',
      good: '“Crie uma página leve para ler no celular explicando os 5 passos da apuração jornalística. Use fundo claro, letras grandes, linguagem direta e sem jargão técnico. No final, confira no navegador se nada ficou cortado na tela pequena.”',
      why: 'Por que funciona: define público, formato (celular), estilo visual e pede conferência no final.'
    },
    texto: {
      bad: '“Resume esse texto para redes sociais.”',
      good: '“Leia o arquivo @pauta.txt e crie 3 opções de legenda para Instagram e 1 resumo curto para WhatsApp. Use frases curtas, tom informativo e neutro, sem inventar dados que não estejam no texto.”',
      why: 'Por que funciona: aponta a fonte com @, define o formato de saída e protege a precisão factual.'
    },
    revisao: {
      bad: '“O site está feio, arruma.”',
      good: '“Abra o site com /browser no tamanho de celular. Verifique se algum título quebrou errado ou se sobrou espaço vazio no rodapé e ajuste só esses dois pontos, sem mudar as cores já aprovadas.”',
      why: 'Por que funciona: diz exatamente o que conferir e protege o que já está aprovado.'
    },
    pesquisa: {
      bad: '“Olha os arquivos dessa pasta.”',
      good: '“Liste os arquivos da pasta atual e faça uma tabela simples mostrando o assunto de cada um e o que falta completar. Ainda não edite nada.”',
      why: 'Por que funciona: deixa claro que é só leitura/diagnóstico antes de mexer em qualquer coisa.'
    }
  };

  const tabBtns = document.querySelectorAll('.tab-btn');
  const badEl = document.getElementById('bad-prompt');
  const goodEl = document.getElementById('good-prompt');
  const whyEl = document.getElementById('prompt-why');
  const copyGoodBtn = document.getElementById('copy-good-prompt');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.tab;
      const data = promptExamples[key];
      if (!data) return;

      tabBtns.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      if (badEl) badEl.textContent = data.bad;
      if (goodEl) goodEl.textContent = data.good;
      if (whyEl) whyEl.innerHTML = '<strong>' + data.why.split(':')[0] + ':</strong>' + data.why.split(':').slice(1).join(':');
    });
  });

  copyGoodBtn?.addEventListener('click', () => {
    const clean = (goodEl?.textContent || '').replace(/^“|”$/g, '');
    copyText(clean, copyGoodBtn);
  });

  // Checklist persistido
  const checkboxes = document.querySelectorAll('#checklist-items input[type="checkbox"]');
  const progressText = document.getElementById('progress-text');
  const progressBar = document.getElementById('progress-bar');
  const resetChecklist = document.getElementById('reset-checklist');
  const storageKey = 'ag-guide-checklist';

  function loadChecklist() {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '{}');
    } catch {
      return {};
    }
  }

  function updateProgress() {
    const total = checkboxes.length;
    const done = Array.from(checkboxes).filter((c) => c.checked).length;
    if (progressText) progressText.textContent = `${done} de ${total} concluídos`;
    if (progressBar) progressBar.style.width = `${Math.round((done / total) * 100)}%`;
  }

  const savedSteps = loadChecklist();
  checkboxes.forEach((cb) => {
    const id = cb.dataset.step;
    if (id && savedSteps[id]) cb.checked = true;

    cb.addEventListener('change', () => {
      const state = loadChecklist();
      if (id) state[id] = cb.checked;
      localStorage.setItem(storageKey, JSON.stringify(state));
      updateProgress();
    });
  });

  resetChecklist?.addEventListener('click', () => {
    checkboxes.forEach((cb) => {
      cb.checked = false;
    });
    localStorage.removeItem(storageKey);
    updateProgress();
  });

  updateProgress();
})();
