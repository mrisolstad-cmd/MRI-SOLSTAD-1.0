// ==================== ESTADO GLOBAL ====================
let detalhesEPIs = {};
let decksData = {};
let todosEpis = [];
let embarcacaoAtual = null;
let areaAtiva = "all";
let epiAtivo = null;

function obterEPIsExibidos() {
  const episSet = new Set();
  let areasParaMostrar = [];

  if (epiAtivo !== null) {
    for (const [deckKey, deck] of Object.entries(decksData)) {
      let contem = false;
      if (deck.hotspots) {
        for (const hotspot of deck.hotspots) {
          if (hotspot.circles) {
            for (const circle of hotspot.circles) {
              if (circle.conteudo?.epis) {
                if (circle.conteudo.epis.some(e => e.toLowerCase() === epiAtivo.toLowerCase())) {
                  contem = true;
                  break;
                }
              }
            }
          }
          if (contem) break;
        }
      }
      if (contem) areasParaMostrar.push(deck);
    }
  } else if (areaAtiva !== "all") {
    const deckKey = Object.keys(decksData).find(key => decksData[key].nome === areaAtiva);
    if (deckKey) areasParaMostrar.push(decksData[deckKey]);
  } else {
    areasParaMostrar = Object.values(decksData);
  }

  for (const deck of areasParaMostrar) {
    if (deck.hotspots) {
      for (const hotspot of deck.hotspots) {
        if (hotspot.circles) {
          for (const circle of hotspot.circles) {
            if (circle.conteudo?.epis) {
              circle.conteudo.epis.forEach(epi => episSet.add(epi));
            }
          }
        }
      }
    }
  }
  return Array.from(episSet);
}

// ==================== PLACEHOLDERS ====================
function mostrarPlaceholders() {
  const container = document.getElementById("areas-container");
  if (!container) return;
  container.innerHTML = "";
  for (let i = 0; i < 3; i++) {
    const areaSkeleton = document.createElement("div");
    areaSkeleton.className = "area-card-skeleton";
    areaSkeleton.innerHTML = `
      <div class="area-header-skeleton">
        <div class="skeleton-title"></div>
        <div class="skeleton-stats">
          <span class="skeleton-stat"></span>
          <span class="skeleton-stat"></span>
        </div>
      </div>
      <div class="epi-list-skeleton">
        ${Array(6).fill('<div class="epi-card-skeleton"></div>').join('')}
      </div>
    `;
    container.appendChild(areaSkeleton);
  }
}

// ==================== INICIALIZAÇÃO ====================
document.addEventListener("DOMContentLoaded", function () {
  if (!verificarSessao()) {
    return;
  }
  embarcacaoAtual = obterEmbarcacaoAtiva();
  carregarDados(embarcacaoAtual);
});

// ==================== CARREGAMENTO DOS DADOS ====================
async function carregarDados(embarcacao) {
  mostrarPlaceholders();

  try {
    const epiResponse = await fetch("data/epiData.json");
    if (!epiResponse.ok) throw new Error(`HTTP ${epiResponse.status} - epiData`);
    const epiData = await epiResponse.json();
    detalhesEPIs = epiData.detalhesEPIs || {};
    todosEpis = Object.keys(detalhesEPIs).sort((a, b) => a.localeCompare(b));

    const decksResponse = await fetch(`data/barcos/${embarcacao}/decksData.json`);
    if (!decksResponse.ok) throw new Error(`HTTP ${decksResponse.status} - decksData`);
    decksData = await decksResponse.json();

    document.getElementById("conteudo-principal").style.display = "block";
    carregarNomeEmbarcacao(embarcacao);
    inicializarPaginaEPI();

  } catch (erro) {
    console.error("Erro ao carregar dados:", erro);
    document.getElementById("areas-container").innerHTML = `
      <div style="text-align:center;color:red;padding:2rem;">
        <i class="fas fa-exclamation-triangle"></i> Falha ao carregar os dados. Verifique o console.
        <br><small>Embarcação: ${embarcacao}</small>
      </div>
    `;
    sessionStorage.removeItem("barcoAtual");
    window.location.reload();
  }
}

async function carregarNomeEmbarcacao(boatId) {
  try {
    const data = await carregarJSON("data/barcos/barcos.json");
    const barcos = data.barcos || [];
    const barco = barcos.find(b => b.id === boatId);
    const nome = barco ? barco.nome : boatId;
    document.getElementById("nomeEmbarcacao").textContent = nome;
  } catch (err) {
    console.warn("Não foi possível carregar o nome:", err);
    document.getElementById("nomeEmbarcacao").textContent = boatId;
  }
}

// ==================== INICIALIZAÇÃO DA PÁGINA ====================
function inicializarPaginaEPI() {
  // Garante estado inicial limpo
  epiAtivo = null;
  areaAtiva = "all";

  gerarOpcoesFiltroArea();
  gerarOpcoesFiltroEpi();
  renderizarAreas();
  configurarDrawers();

  document.getElementById("clearFilterBtn").addEventListener("click", limparFiltros);

  // Atualiza a UI (sem botão)
  atualizarUIposFiltro();

  window.onclick = function(event) {
    const modal = document.getElementById("modal");
    if (event.target === modal) {
      fecharModal();
    }
  };

  console.log(`✅ EPIs carregados para a embarcação: ${embarcacaoAtual}`);
}

// ==================== FILTRO POR ÁREA ====================
function gerarOpcoesFiltroArea() {
  const container = document.getElementById("filterOptionsList");
  if (!container) return;

  const areaNames = Object.values(decksData).map(area => area.nome).sort();

  let html = `<div class="filter-option active" data-area="all"><i class="fas fa-globe"></i> Todas as Áreas</div>`;
  areaNames.forEach(area => {
    html += `<div class="filter-option" data-area="${area.replace(/"/g, '&quot;')}"><i class="fas fa-map-marker-alt"></i> ${area}</div>`;
  });
  container.innerHTML = html;

  document.querySelectorAll("#filterOptionsList .filter-option").forEach(opt => {
    opt.addEventListener("click", () => {
      const areaValue = opt.getAttribute("data-area");
      document.querySelectorAll("#filterOptionsList .filter-option").forEach(el => el.classList.remove("active"));
      if (areaValue !== "all") opt.classList.add("active");

      epiAtivo = null;
      areaAtiva = areaValue;
      atualizarUIposFiltro();
      renderizarAreas();
      fecharDrawers();
    });
  });
}

// ==================== FILTRO POR EPI ====================
function gerarOpcoesFiltroEpi() {
  const container = document.getElementById("filterEpiOptionsList");
  if (!container) return;

  let html = `<div class="filter-option active" data-epi="all"><i class="fas fa-globe"></i> Todos os EPIs</div>`;
  todosEpis.forEach(epi => {
    html += `<div class="filter-option" data-epi="${epi.replace(/"/g, '&quot;')}"><i class="fas fa-hard-hat"></i> ${epi}</div>`;
  });
  container.innerHTML = html;

  document.querySelectorAll("#filterEpiOptionsList .filter-option").forEach(opt => {
    opt.addEventListener("click", () => {
      const epiValue = opt.getAttribute("data-epi");
      document.querySelectorAll("#filterEpiOptionsList .filter-option").forEach(el => el.classList.remove("active"));

      if (epiValue === "all") {
        epiAtivo = null;
        areaAtiva = "all";
      } else {
        opt.classList.add("active");
        epiAtivo = epiValue;
        areaAtiva = "all";
      }

      atualizarUIposFiltro();
      renderizarAreas();
      fecharDrawers();
    });
  });
}

// ==================== RENDERIZAÇÃO DAS ÁREAS ====================
function renderizarAreas() {
  const container = document.getElementById("areas-container");
  if (!container) return;

  let areasParaMostrar = [];

  if (epiAtivo !== null) {
    for (const [deckKey, deck] of Object.entries(decksData)) {
      let contem = false;
      if (deck.hotspots) {
        for (const hotspot of deck.hotspots) {
          if (hotspot.circles) {
            for (const circle of hotspot.circles) {
              if (circle.conteudo?.epis) {
                if (circle.conteudo.epis.some(e => e.toLowerCase() === epiAtivo.toLowerCase())) {
                  contem = true;
                  break;
                }
              }
            }
          }
          if (contem) break;
        }
      }
      if (contem) areasParaMostrar.push({ key: deckKey, nome: deck.nome, dados: deck });
    }
  } else if (areaAtiva !== "all") {
    const deckKey = Object.keys(decksData).find(key => decksData[key].nome === areaAtiva);
    if (deckKey) {
      areasParaMostrar.push({ key: deckKey, nome: decksData[deckKey].nome, dados: decksData[deckKey] });
    }
  } else {
    for (const [key, deck] of Object.entries(decksData)) {
      areasParaMostrar.push({ key, nome: deck.nome, dados: deck });
    }
  }

  if (areasParaMostrar.length === 0) {
    container.innerHTML = `<div class="aviso" style="text-align:center;"><i class="fas fa-info-circle"></i> Nenhuma área encontrada com o filtro selecionado.</div>`;
    return;
  }

  let html = "";
  let areaIndex = 0;

  for (const area of areasParaMostrar) {
    const deck = area.dados;
    const episSet = new Set();
    if (deck.hotspots) {
      for (const hotspot of deck.hotspots) {
        if (hotspot.circles) {
          for (const circle of hotspot.circles) {
            if (circle.conteudo?.epis) {
              circle.conteudo.epis.forEach(epi => episSet.add(epi));
            }
          }
        }
      }
    }
    const episList = Array.from(episSet);
    const obrigatorios = [];
    const condicionais = [];
    for (const epi of episList) {
      const detalhe = detalhesEPIs[epi];
      if (detalhe && detalhe.tipo === "obrigatorio") {
        obrigatorios.push(epi);
      } else {
        condicionais.push(epi);
      }
    }

    const delayArea = areaIndex * 0.05;
    html += `
      <div class="area-card" style="animation-delay: ${delayArea}s;">
        <div class="area-header">
          <div class="area-title">${area.nome}</div>
          <div class="area-stats">
            <span class="stat-item"><i class="fas fa-circle stat-icon" style="color:#e30613;"></i> <span class="stat-count">${obrigatorios.length}</span> Obrigatórios</span>
            <span class="stat-item"><i class="fas fa-circle stat-icon" style="color:#ff8c00;"></i> <span class="stat-count">${condicionais.length}</span> Condicionais</span>
          </div>
        </div>
        <div class="epi-list">
    `;

    let epiIndex = 0;
    obrigatorios.forEach(epi => {
      const delayEpi = delayArea + epiIndex * 0.02;
      html += `<div class="epi-card obrigatorio" style="animation-delay: ${delayEpi}s;" onclick="abrirModal('${escapeAspas(epi)}')">
        <i class="fas fa-check-circle"></i>
        <div class="epi-nome">${epi}</div>
        <span class="epi-tipo obrigatorio">Obrigatório</span>
      </div>`;
      epiIndex++;
    });

    condicionais.forEach(epi => {
      const delayEpi = delayArea + epiIndex * 0.02;
      html += `<div class="epi-card condicional" style="animation-delay: ${delayEpi}s;" onclick="abrirModal('${escapeAspas(epi)}')">
        <i class="fas fa-exclamation-triangle"></i>
        <div class="epi-nome">${epi}</div>
        <span class="epi-tipo condicional">Condicional</span>
      </div>`;
      epiIndex++;
    });

    html += `</div></div>`;
    areaIndex++;
  }

  container.innerHTML = html;
}

// ==================== CONSULTA DINÂMICA DE ÁREAS PARA UM EPI ====================
function obterAreasPorEPI(nomeEPI) {
  const areas = [];
  for (const [deckKey, deck] of Object.entries(decksData)) {
    let encontrado = false;
    if (deck.hotspots) {
      for (const hotspot of deck.hotspots) {
        if (hotspot.circles) {
          for (const circle of hotspot.circles) {
            if (circle.conteudo?.epis) {
              if (circle.conteudo.epis.some(e => e.toLowerCase() === nomeEPI.toLowerCase())) {
                encontrado = true;
                break;
              }
            }
          }
        }
        if (encontrado) break;
      }
    }
    if (encontrado) areas.push(deck.nome);
  }
  return areas;
}

// ==================== MODAL ====================
function abrirModal(nomeEpi) {
  const nomeNormalizado = nomeEpi.trim();
  let detalhe = detalhesEPIs[nomeNormalizado];

  if (!detalhe) {
    console.warn(`EPI "${nomeEpi}" não encontrado. Usando fallback.`);
    detalhe = {
      tipo: "condicional",
      descricao: "Equipamento de Proteção Individual obrigatório ou recomendado conforme a APR.",
      instrucoes: [
        "Inspecione o equipamento antes do uso.",
        "Solicite a substituição ao SESMT em caso de avaria.",
        "Siga as orientações da liderança local.",
      ],
      protecao: ["Proteção geral contra riscos ocupacionais."],
    };
  }

  const areasDoEpi = obterAreasPorEPI(nomeNormalizado);
  const areasTexto = areasDoEpi.length > 0 ? areasDoEpi.join(", ") : "Nenhuma área específica cadastrada.";

  const tipoTexto = detalhe.tipo === "obrigatorio" ? "Obrigatório" : "Condicional";
  const tipoClass = detalhe.tipo === "obrigatorio" ? "obrigatorio" : "condicional";

  const areasHtml = `<div class="modal-areas"><strong>Áreas de Uso:</strong><br>${areasTexto}</div>`;
  const protecaoHtml = detalhe.protecao?.length > 0
    ? `<div class="modal-protecao"><strong>Protege contra:</strong><ul>${detalhe.protecao.map(p => `<li>${p}</li>`).join("")}</ul></div>`
    : "";
  const instrucoesHtml = `<div class="modal-instrucoes"><strong><i class="fas fa-info-circle"></i> Instruções de Uso / Manutenção:</strong><ul>${detalhe.instrucoes.map(i => `<li>${i}</li>`).join("")}</ul></div>`;

  const modalBody = `
    <div class="modal-title">
      <i class="fas fa-hard-hat"></i> ${nomeEpi}
      <span class="modal-tipo ${tipoClass}">${tipoTexto}</span>
    </div>
    <div class="modal-desc">${detalhe.descricao}</div>
    ${areasHtml}
    ${protecaoHtml}
    ${instrucoesHtml}
    <button class="btn-mapa" onclick="verAreasRelacionadas('${escapeAspas(nomeEpi)}')"><i class="fas fa-map-marked-alt"></i> Ver áreas relacionadas no Mapa de Riscos</button>
  `;

  document.getElementById("modal-body").innerHTML = modalBody;
  const modal = document.getElementById("modal");
  modal.classList.add("aberto");
}

function fecharModal() {
  const modal = document.getElementById("modal");
  modal.classList.remove("aberto");
}

function verAreasRelacionadas(nomeEPI) {
  window.location.href = `mapaRisco.html?epi=${encodeURIComponent(nomeEPI)}`;
}

// ==================== ATUALIZAÇÃO DE FILTROS ====================
function atualizarUIposFiltro() {
  const currentLabel = document.getElementById("currentFilterLabel");
  const clearBtn = document.getElementById("clearFilterBtn");
  const episExibidos = obterEPIsExibidos();
  const count = episExibidos.length;

  let labelText = "";
  if (epiAtivo !== null) {
    labelText = `EPI: ${epiAtivo} (${count} ${count === 1 ? 'EPI' : 'EPIs'})`;
    document.querySelectorAll("#filterOptionsList .filter-option").forEach(el => el.classList.remove("active"));
    document.querySelectorAll("#filterEpiOptionsList .filter-option").forEach(el => {
      const epiVal = el.getAttribute("data-epi");
      if (epiVal === epiAtivo) el.classList.add("active");
      else el.classList.remove("active");
    });
  } else if (areaAtiva !== "all") {
    labelText = `Área: ${areaAtiva} (${count} ${count === 1 ? 'EPI' : 'EPIs'})`;
    document.querySelectorAll("#filterEpiOptionsList .filter-option").forEach(el => el.classList.remove("active"));
    document.querySelectorAll("#filterOptionsList .filter-option").forEach(el => {
      const areaVal = el.getAttribute("data-area");
      if (areaVal === areaAtiva) el.classList.add("active");
      else el.classList.remove("active");
    });
  } else {
    labelText = `Todos os EPIs (${count})`;
    document.querySelectorAll("#filterOptionsList .filter-option, #filterEpiOptionsList .filter-option").forEach(el => el.classList.remove("active"));
    document.querySelector("#filterOptionsList .filter-option[data-area='all']")?.classList.add("active");
    document.querySelector("#filterEpiOptionsList .filter-option[data-epi='all']")?.classList.add("active");
  }

  currentLabel.innerText = labelText;

  // Mostrar ou esconder o botão "Limpar Filtro"
  if (epiAtivo !== null || areaAtiva !== "all") {
    clearBtn.style.display = "inline-block";
  } else {
    clearBtn.style.display = "none";
  }
}

// ==================== LIMPAR FILTROS ====================
// (Função mantida, mas sem botão para acioná-la – pode ser chamada programaticamente se necessário)
function limparFiltros() {
  console.log("🧹 Limpando todos os filtros...");

  epiAtivo = null;
  areaAtiva = "all";

  document.querySelectorAll("#filterOptionsList .filter-option").forEach(el => el.classList.remove("active"));
  document.querySelectorAll("#filterEpiOptionsList .filter-option").forEach(el => el.classList.remove("active"));

  const allArea = document.querySelector("#filterOptionsList .filter-option[data-area='all']");
  if (allArea) allArea.classList.add("active");
  const allEpi = document.querySelector("#filterEpiOptionsList .filter-option[data-epi='all']");
  if (allEpi) allEpi.classList.add("active");

  atualizarUIposFiltro();
  renderizarAreas();
  fecharDrawers();
}

document.addEventListener('DOMContentLoaded', function() {
  const clearBtn = document.getElementById('clearFilterBtn');
  if (clearBtn) {
    clearBtn.addEventListener('click', limparFiltros);
  } else {
    console.warn('Botão "Limpar Filtro" não encontrado.');
  }
});

// ==================== CONFIGURAR DRAWERS ====================
function configurarDrawers() {
  const filterBtn = document.getElementById("filterBtn");
  const filterDrawer = document.getElementById("filterDrawer");
  const closeDrawer = document.getElementById("closeDrawer");
  const filterEpiBtn = document.getElementById("filterEpiBtn");
  const filterEpiDrawer = document.getElementById("filterEpiDrawer");
  const closeEpiDrawer = document.getElementById("closeEpiDrawer");

  if (filterBtn && filterDrawer && closeDrawer) {
    filterBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      filterDrawer.classList.toggle("show");
      if (filterEpiDrawer) filterEpiDrawer.classList.remove("show");
    });
    closeDrawer.addEventListener("click", () => filterDrawer.classList.remove("show"));
  }

  if (filterEpiBtn && filterEpiDrawer && closeEpiDrawer) {
    filterEpiBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      filterEpiDrawer.classList.toggle("show");
      if (filterDrawer) filterDrawer.classList.remove("show");
    });
    closeEpiDrawer.addEventListener("click", () => filterEpiDrawer.classList.remove("show"));
  }

  document.addEventListener("click", (e) => {
    if (filterBtn && filterDrawer && !filterBtn.contains(e.target) && !filterDrawer.contains(e.target)) {
      filterDrawer.classList.remove("show");
    }
    if (filterEpiBtn && filterEpiDrawer && !filterEpiBtn.contains(e.target) && !filterEpiDrawer.contains(e.target)) {
      filterEpiDrawer.classList.remove("show");
    }
  });
}

function fecharDrawers() {
  const filterDrawer = document.getElementById("filterDrawer");
  const filterEpiDrawer = document.getElementById("filterEpiDrawer");
  if (filterDrawer) filterDrawer.classList.remove("show");
  if (filterEpiDrawer) filterEpiDrawer.classList.remove("show");
}

function escapeAspas(str) {
  return str.replace(/'/g, "\\'").replace(/"/g, "&quot;");
}