// ==================== ESTADO GLOBAL ====================
let areasEPIs = {}; // Dados das áreas (obrigatórios/condicionais)
let detalhesEPIs = {}; // Detalhes completos de cada EPI
let areasUnicas = []; // Nomes das áreas (ordenados)
let todosEpis = []; // Lista alfabética de todos os EPIs (chaves do detalhesEPIs)

// Estados de filtro
let areaAtiva = "all"; // Nome da área ou "all"
let epiAtivo = null; // Nome do EPI selecionado ou null

// ==================== CARREGAMENTO DOS DADOS ====================
async function carregarDadosEPI() {
  try {
    const response = await fetch("data/epiData.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    areasEPIs = data.areasEPIs;
    detalhesEPIs = data.detalhesEPIs;

    // Extrai áreas únicas ordenadas
    areasUnicas = Object.keys(areasEPIs)
      .map((key) => areasEPIs[key].nome)
      .sort();

    // Extrai todos os EPIs únicos a partir das chaves do detalhesEPIs (já normalizados)
    todosEpis = Object.keys(detalhesEPIs).sort((a, b) => a.localeCompare(b));

    inicializarPaginaEPI();
  } catch (erro) {
    console.error("Erro ao carregar epiData.json:", erro);
    const container = document.getElementById("areas-container");
    if (container) {
      container.innerHTML =
        '<div style="text-align:center;color:red;"><i class="fas fa-exclamation-triangle"></i> Falha ao carregar os dados de EPIs. Verifique o console ou contate o administrador.</div>';
    }
  }
}

// ==================== INICIALIZAÇÃO ====================
function inicializarPaginaEPI() {
  gerarOpcoesFiltroArea();
  gerarOpcoesFiltroEpi();
  renderizarAreas();
  configurarDrawers();
  configurarClearFilter();
  window.onclick = (event) => {
    const modal = document.getElementById("modal");
    if (event.target === modal) fecharModal();
  };
  console.log("✅ EPIs carregados - Filtro por Área e por EPI implementado");
}

// ==================== FILTRO POR ÁREA (drawer) ====================
function gerarOpcoesFiltroArea() {
  const container = document.getElementById("filterOptionsList");
  if (!container) return;

  let html = `<div class="filter-option active" data-area="all"><i class="fas fa-globe"></i> Todas as Áreas</div>`;
  areasUnicas.forEach((area) => {
    html += `<div class="filter-option" data-area="${area.replace(/"/g, "&quot;")}"><i class="fas fa-map-marker-alt"></i> ${area}</div>`;
  });
  container.innerHTML = html;

  document
    .querySelectorAll("#filterOptionsList .filter-option")
    .forEach((opt) => {
      opt.addEventListener("click", () => {
        const areaValue = opt.getAttribute("data-area");
        // Ao selecionar área, desativa filtro por EPI
        epiAtivo = null;
        areaAtiva = areaValue;
        atualizarUIposFiltro();
        renderizarAreas();
        fecharDrawers();
      });
    });
}

// ==================== FILTRO POR EPI (drawer) ====================
function gerarOpcoesFiltroEpi() {
  const container = document.getElementById("filterEpiOptionsList");
  if (!container) return;

  let html = `<div class="filter-option" data-epi="all"><i class="fas fa-globe"></i> Todos os EPIs (mostrar todas áreas)</div>`;
  todosEpis.forEach((epi) => {
    html += `<div class="filter-option" data-epi="${epi.replace(/"/g, "&quot;")}"><i class="fas fa-hard-hat"></i> ${epi}</div>`;
  });
  container.innerHTML = html;

  document
    .querySelectorAll("#filterEpiOptionsList .filter-option")
    .forEach((opt) => {
      opt.addEventListener("click", () => {
        const epiValue = opt.getAttribute("data-epi");
        if (epiValue === "all") {
          // Limpar filtro de EPI
          epiAtivo = null;
          areaAtiva = "all";
        } else {
          // Ativar filtro por EPI
          epiAtivo = epiValue;
          areaAtiva = "all"; // Reseta filtro de área
        }
        atualizarUIposFiltro();
        renderizarAreas();
        fecharDrawers();
      });
    });
}

// ==================== FUNÇÃO PRINCIPAL DE RENDERIZAÇÃO ====================
function renderizarAreas() {
  const container = document.getElementById("areas-container");
  if (!container) return;

  // Determina quais áreas devem ser exibidas
  let areasParaMostrar = [];

  if (epiAtivo !== null) {
    // FILTRO POR EPI: exibir apenas áreas que contêm este EPI (obrigatório ou condicional)
    const keysComEpi = [];
    for (let key in areasEPIs) {
      const area = areasEPIs[key];
      const contem =
        area.obrigatorios.includes(epiAtivo) ||
        area.condicionais.includes(epiAtivo);
      if (contem) keysComEpi.push(key);
    }
    areasParaMostrar = keysComEpi;
  } else if (areaAtiva !== "all") {
    // FILTRO POR ÁREA específica
    const areaKey = Object.keys(areasEPIs).find(
      (key) => areasEPIs[key].nome === areaAtiva,
    );
    if (areaKey) areasParaMostrar = [areaKey];
    else areasParaMostrar = [];
  } else {
    // SEM FILTRO: todas as áreas (primeiro a chave "todas" se existir, depois as demais)
    const todasKey = "todas";
    const outrasKeys = Object.keys(areasEPIs).filter((key) => key !== todasKey);
    areasParaMostrar = [todasKey, ...outrasKeys];
  }

  // Gera HTML dos cards
  let html = "";
  for (let key of areasParaMostrar) {
    const area = areasEPIs[key];
    if (!area) continue;
    const obrigCount = area.obrigatorios.length;
    const condCount = area.condicionais.length;

    html += `
      <div class="area-card">
        <div class="area-header">
          <div class="area-title">${area.nome}</div>
          <div class="area-stats">
            <span class="obrigatorio-badge">${obrigCount} obrigatório(s)</span> • 
            <span class="condicional-badge">${condCount} condicional(is)</span>
          </div>
        </div>
        <div class="epi-list">
    `;

    // Obrigatórios
    area.obrigatorios.forEach((epi) => {
      html += `<div class="epi-item obrigatorio" onclick="abrirModal('${escapeAspas(epi)}', '${escapeAspas(area.nome)}')" style="cursor: pointer;">
        <i class="fas fa-check-circle"></i> ${epi}
      </div>`;
    });

    // Condicionais
    area.condicionais.forEach((epi) => {
      html += `<div class="epi-item condicional" onclick="abrirModal('${escapeAspas(epi)}', '${escapeAspas(area.nome)}')" style="cursor: pointer;">
        <i class="fas fa-exclamation-triangle"></i> ${epi}
      </div>`;
    });

    html += `</div></div>`;
  }

  if (areasParaMostrar.length === 0) {
    html = `<div class="aviso" style="text-align:center;"><i class="fas fa-info-circle"></i> Nenhuma área encontrada com o filtro selecionado.</div>`;
  }

  container.innerHTML = html;
}

// Função auxiliar para escapar aspas em strings usadas no onclick
function escapeAspas(str) {
  return str.replace(/'/g, "\\'").replace(/"/g, "&quot;");
}

// ==================== MODAL COM FALLBACK SEGURO ====================
function abrirModal(nomeEpi, nomeArea) {
  // Busca case-insensitive e com trim
  const nomeNormalizado = nomeEpi.trim();
  let detalhe = null;

  // Tenta encontrar a chave exata (case-insensitive)
  const chaveEncontrada = Object.keys(detalhesEPIs).find(
    (chave) => chave.toLowerCase() === nomeNormalizado.toLowerCase(),
  );

  if (chaveEncontrada) {
    detalhe = detalhesEPIs[chaveEncontrada];
  }

  // Se não encontrou, cria fallback automático
  if (!detalhe) {
    console.warn(
      `EPI "${nomeEpi}" não encontrado em detalhesEPIs. Usando fallback.`,
    );
    detalhe = {
      tipo: "condicional",
      descricao:
        "Equipamento de Proteção Individual obrigatório ou recomendado conforme a Análise Provisória de Riscos (APR) do setor.",
      areas: [nomeArea || "Área não especificada"],
      instrucoes: [
        "Inspecione o equipamento antes do uso.",
        "Solicite a substituição ao SESMT em caso de avaria.",
        "Siga as orientações da liderança local.",
      ],
    };
  }

  const tipoTexto =
    detalhe.tipo === "obrigatorio" ? "Obrigatório" : "Condicional";
  const tipoClass =
    detalhe.tipo === "obrigatorio" ? "obrigatorio" : "condicional";

  const areasHtml = `<div class="modal-areas"><strong>Áreas de Uso:</strong><br>${detalhe.areas.join(", ")}</div>`;
  const instrucoesHtml = `<div class="modal-instrucoes"><strong><i class="fas fa-info-circle"></i> Instruções de Uso / Manutenção:</strong><ul>${detalhe.instrucoes.map((i) => `<li>${i}</li>`).join("")}</ul></div>`;

  const modalBody = `
    <div class="modal-title">
      <i class="fas fa-hard-hat"></i> ${nomeEpi}
      <span class="modal-tipo ${tipoClass}">${tipoTexto}</span>
    </div>
    <div class="modal-desc">${detalhe.descricao}</div>
    ${areasHtml}
    ${instrucoesHtml}
  `;
  document.getElementById("modal-body").innerHTML = modalBody;
  document.getElementById("modal").style.display = "flex";
}

function fecharModal() {
  document.getElementById("modal").style.display = "none";
}

// ==================== ATUALIZAÇÃO DA INTERFACE (labels, botões, active) ====================
function atualizarUIposFiltro() {
  const currentLabel = document.getElementById("currentFilterLabel");
  const clearBtn = document.getElementById("clearFilter");

  if (epiAtivo !== null) {
    currentLabel.innerText = `EPI: ${epiAtivo}`;
    clearBtn.style.display = "inline-block";
    // Remove destaque visual do filtro de área
    document
      .querySelectorAll("#filterOptionsList .filter-option")
      .forEach((opt) => {
        opt.classList.remove("active");
      });
    // Marca o EPI ativo no drawer de EPIs
    document
      .querySelectorAll("#filterEpiOptionsList .filter-option")
      .forEach((opt) => {
        const epiVal = opt.getAttribute("data-epi");
        if (epiVal === epiAtivo) opt.classList.add("active");
        else if (epiVal === "all") opt.classList.remove("active");
      });
  } else if (areaAtiva !== "all") {
    currentLabel.innerText = `Área: ${areaAtiva}`;
    clearBtn.style.display = "inline-block";
    // Marca a área ativa
    document
      .querySelectorAll("#filterOptionsList .filter-option")
      .forEach((opt) => {
        const areaVal = opt.getAttribute("data-area");
        if (areaVal === areaAtiva) opt.classList.add("active");
        else opt.classList.remove("active");
      });
    // Remove destaque dos EPIs
    document
      .querySelectorAll("#filterEpiOptionsList .filter-option")
      .forEach((opt) => {
        opt.classList.remove("active");
      });
  } else {
    currentLabel.innerText = "Todas as Áreas";
    clearBtn.style.display = "none";
    // Marca "Todas as Áreas" como ativo
    document
      .querySelectorAll("#filterOptionsList .filter-option")
      .forEach((opt) => {
        if (opt.getAttribute("data-area") === "all")
          opt.classList.add("active");
        else opt.classList.remove("active");
      });
    // Marca "Todos os EPIs" no drawer de EPI
    document
      .querySelectorAll("#filterEpiOptionsList .filter-option")
      .forEach((opt) => {
        if (opt.getAttribute("data-epi") === "all") opt.classList.add("active");
        else opt.classList.remove("active");
      });
  }
}

function configurarClearFilter() {
  const clearBtn = document.getElementById("clearFilter");
  clearBtn.addEventListener("click", () => {
    epiAtivo = null;
    areaAtiva = "all";
    atualizarUIposFiltro();
    renderizarAreas();
  });
}

// ==================== CONFIGURAÇÃO DOS DRAWERS ====================
function configurarDrawers() {
  // Drawer de Área
  const filterBtn = document.getElementById("filterBtn");
  const filterDrawer = document.getElementById("filterDrawer");
  const closeDrawer = document.getElementById("closeDrawer");

  // Drawer de EPI
  const filterEpiBtn = document.getElementById("filterEpiBtn");
  const filterEpiDrawer = document.getElementById("filterEpiDrawer");
  const closeEpiDrawer = document.getElementById("closeEpiDrawer");

  // Abrir/fechar drawer de Área
  filterBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    filterDrawer.classList.toggle("show");
    filterEpiDrawer.classList.remove("show");
  });
  closeDrawer.addEventListener("click", () => {
    filterDrawer.classList.remove("show");
  });

  // Abrir/fechar drawer de EPI
  filterEpiBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    filterEpiDrawer.classList.toggle("show");
    filterDrawer.classList.remove("show");
  });
  closeEpiDrawer.addEventListener("click", () => {
    filterEpiDrawer.classList.remove("show");
  });

  // Fecha drawers ao clicar fora
  document.addEventListener("click", (e) => {
    if (!filterBtn.contains(e.target) && !filterDrawer.contains(e.target)) {
      filterDrawer.classList.remove("show");
    }
    if (
      !filterEpiBtn.contains(e.target) &&
      !filterEpiDrawer.contains(e.target)
    ) {
      filterEpiDrawer.classList.remove("show");
    }
  });
}

function fecharDrawers() {
  document.getElementById("filterDrawer").classList.remove("show");
  document.getElementById("filterEpiDrawer").classList.remove("show");
}

// ==================== INICIALIZAÇÃO GLOBAL ====================
carregarDadosEPI();
