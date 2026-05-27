let procedimentos = [];

async function carregarProcedimentos() {
  try {
    const response = await fetch("data/procedimentosData.json"); // Ajuste o caminho conforme sua estrutura
    if (!response.ok)
      throw new Error(`HTTP ${response.status} - ${response.statusText}`);
    procedimentos = await response.json();
    inicializarPaginaProcedimentos();
  } catch (erro) {
    console.error("Erro ao carregar procedimentosData.json:", erro);
    const container = document.getElementById("procedimentos-container");
    if (container) {
      container.innerHTML =
        '<div style="text-align:center;padding:3rem;background:white;border-radius:20px;color:red;"><i class="fas fa-exclamation-triangle"></i> Falha ao carregar os procedimentos. Verifique o console ou contate o administrador.</div>';
    }
  }
}

function inicializarPaginaProcedimentos() {
  gerarFiltros();
  renderizarProcedimentos();
  window.onclick = function (event) {
    const modal = document.getElementById("modal");
    if (event.target === modal) fecharModal();
  };
  console.log("✅ Procedimentos carregados com sucesso.");
}

function gerarFiltros() {
  const container = document.getElementById("filters-container");
  if (!container) return;

  const categorias = [...new Set(procedimentos.map((p) => p.categoria))];
  let html = `<button class="filter-btn active" data-cat="all">Todos</button>`;
  categorias.forEach((cat) => {
    let nome = "";
    switch (cat) {
      case "emergencia":
        nome = "Emergência";
        break;
      case "operacao":
        nome = "Operações";
        break;
      case "seguranca":
        nome = "Segurança";
        break;
      case "meioambiente":
        nome = "Meio Ambiente";
        break;
      default:
        nome = cat;
    }
    html += `<button class="filter-btn" data-cat="${cat}">${nome}</button>`;
  });
  container.innerHTML = html;

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      document
        .querySelectorAll(".filter-btn")
        .forEach((b) => b.classList.remove("active"));
      this.classList.add("active");
      categoriaAtiva = this.getAttribute("data-cat");
      renderizarProcedimentos();
    });
  });
}

let categoriaAtiva = "all";

function renderizarProcedimentos() {
  const container = document.getElementById("procedimentos-container");
  if (!container) return;

  let filtrados = procedimentos;
  if (categoriaAtiva !== "all") {
    filtrados = procedimentos.filter((p) => p.categoria === categoriaAtiva);
  }

  if (filtrados.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding:3rem; background:white; border-radius:20px;">
      <i class="fas fa-folder-open" style="font-size:3rem; color:#210954;"></i>
      <h3>Nenhum procedimento nesta categoria</h3>
    </div>`;
    return;
  }

  let html = "";
  filtrados.forEach((proc) => {
    let categoriaTexto = "";
    switch (proc.categoria) {
      case "emergencia":
        categoriaTexto = "Emergência";
        break;
      case "operacao":
        categoriaTexto = "Operações";
        break;
      case "seguranca":
        categoriaTexto = "Segurança";
        break;
      case "meioambiente":
        categoriaTexto = "Meio Ambiente";
        break;
    }
    html += `
      <div class="card-procedimento">
        <div class="card-header">
          <span class="card-categoria"><i class="fas fa-tag"></i> ${categoriaTexto}</span>
        </div>
        <div class="card-titulo">${proc.titulo}</div>
        <div class="card-descricao">${proc.resumo}</div>
        <button class="btn-procedimento" onclick="abrirModal(${proc.id})">
          <i class="fas fa-eye"></i> Visualizar Procedimento
        </button>
      </div>
    `;
  });
  container.innerHTML = html;
}

function abrirModal(id) {
  const proc = procedimentos.find((p) => p.id === id);
  if (!proc) return;

  let categoriaTexto = "";
  switch (proc.categoria) {
    case "emergencia":
      categoriaTexto = "Emergência";
      break;
    case "operacao":
      categoriaTexto = "Operações";
      break;
    case "seguranca":
      categoriaTexto = "Segurança";
      break;
    case "meioambiente":
      categoriaTexto = "Meio Ambiente";
      break;
  }

  const modalBody = `
    <div class="modal-title">
      <i class="fas fa-clipboard-list"></i> ${proc.titulo}
      <span class="modal-categoria">${categoriaTexto}</span>
    </div>
    <div class="modal-objetivo">
      <strong><i class="fas fa-bullseye"></i> Objetivo:</strong> ${proc.objetivo}
    </div>
    <div class="modal-etapas">
      <strong><i class="fas fa-list-ol"></i> Procedimento passo a passo:</strong>
      <ol>
        ${proc.etapas.map((etapa) => `<li>${etapa}</li>`).join("")}
      </ol>
    </div>
    <div style="margin-top:1rem; font-size:0.85rem; background:#f0f0f0; padding:0.6rem; border-radius:12px;">
      <i class="fas fa-exclamation-triangle"></i> Compromisso SIFO: O direito de recusa (Stop Work Authority) deve ser exercido caso identifique um desvio nestes procedimentos.
    </div>
  `;
  document.getElementById("modal-body").innerHTML = modalBody;
  document.getElementById("modal").style.display = "flex";
}

function fecharModal() {
  document.getElementById("modal").style.display = "none";
}

// Inicia o carregamento
carregarProcedimentos();
