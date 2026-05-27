let decksData = {};
async function carregarDados() {
  try {
    const response = await fetch("data/decksData.json");
    if (!response.ok)
      throw new Error(`HTTP ${response.status} - ${response.statusText}`);
    decksData = await response.json();

    // Após carregar os dados, executa a renderização e outras inicializações
    inicializarAplicacao();
  } catch (erro) {
    console.error("Erro ao carregar decksData.json:", erro);
    const grid = document.getElementById("decksGrid");
    if (grid)
      grid.innerHTML =
        '<div style="text-align:center;color:red;"><i class="fas fa-exclamation-triangle"></i> Falha ao carregar os dados do mapa. Verifique o console ou contate o administrador.</div>';
  }
}

function inicializarAplicacao() {
  renderDeckButtons();
  // Se houver outras chamadas de inicialização que dependem de decksData, coloque-as aqui
}

function getCircleStyle(slices) {
  let gradient = "conic-gradient(from 0deg";
  let start = 0;
  slices.forEach((slice) => {
    const angle = (slice.percent / 100) * 360;
    gradient += `, ${slice.cor} ${start}deg ${start + angle}deg`;
    start += angle;
  });
  gradient += ")";
  return gradient;
}

function renderDeckButtons() {
  const grid = document.getElementById("decksGrid");
  if (!grid) return;
  let html = "";
  for (const [key, deck] of Object.entries(decksData)) {
    html += `
      <div class="deck-button" data-deck="${key}">
        <i class="fas fa-ship"></i>
        <h3>${deck.nome}</h3>
        <p>Clique para abrir o mapa de riscos</p>
      </div>
    `;
  }
  grid.innerHTML = html;
  document.querySelectorAll(".deck-button").forEach((btn) => {
    btn.addEventListener("click", () =>
      openModal(btn.getAttribute("data-deck")),
    );
  });
}

let currentDeckId = null;
const modalOverlay = document.getElementById("modalOverlay");
const modalContainer = document.getElementById("modalContainer");
const modalImageArea = document.getElementById("modalImageArea");
const modalSidebar = document.getElementById("modalSidebar");
const sidebarContentDiv = document.getElementById("sidebarContent");
const sidebarTitle = document.getElementById("sidebarTitle");
let resizeListenerActive = false;

function reposicionarHotspotsDinamicamente() {
  const img = modalImageArea.querySelector(".planta-vessel-img");
  if (!img || !currentDeckId) return;
  const larguraAtualImagem = img.clientWidth;
  const alturaAtualImagem = img.clientHeight;
  if (larguraAtualImagem === 0 || alturaAtualImagem === 0) return;

  const deck = decksData[currentDeckId];
  const gruposHotspots = modalImageArea.querySelectorAll(".hotspot-marcador");
  if (gruposHotspots.length !== deck.hotspots.length) return;

  deck.hotspots.forEach((group, index) => {
    const groupDiv = gruposHotspots[index];
    if (groupDiv) {
      const percentLeft = parseFloat(group.left);
      const percentTop = parseFloat(group.top);
      const pixelLeft = (larguraAtualImagem * percentLeft) / 100;
      const pixelTop = (alturaAtualImagem * percentTop) / 100;
      groupDiv.style.left = `${pixelLeft}px`;
      groupDiv.style.top = `${pixelTop}px`;
    }
  });
}

function renderSidebarWithCircles(circles, riscosArray, episArray, areaTitle) {
  sidebarTitle.innerText = areaTitle;
  if (!circles.length) {
    sidebarContentDiv.innerHTML = `<div class="empty-message"><i class="fas fa-map-marker-alt"></i> Nenhum dado disponível para esta área.</div>`;
    return;
  }

  let html = `<div class="circles-sidebar-container">`;
  circles.forEach((circle) => {
    let sizeClass = "circle-medium";
    if (circle.size === "small") sizeClass = "circle-small";
    if (circle.size === "large") sizeClass = "circle-large";

    let legendaTexto = "";
    if (circle.size === "small") legendaTexto = "Risco Baixo";
    else if (circle.size === "medium") legendaTexto = "Risco Médio";
    else if (circle.size === "large") legendaTexto = "Risco Alto";

    html += `
      <div class="circle-item">
        <div class="hotspot-circle ${sizeClass}" style="background: ${getCircleStyle(circle.slices)};"></div>
        <div class="circle-legend">${legendaTexto}</div>
      </div>
    `;
  });
  html += `</div>`;

  if (riscosArray.length) {
    riscosArray.forEach((riskGroup) => {
      const cor = riskGroup.cor || "#210954";
      html += `<div class="risk-group-sidebar">
        <h3><i class="fas fa-circle" style="color:${cor};"></i> ${riskGroup.grupo}</h3>`;
      riskGroup.itens.forEach((item) => {
        html += `<div class="risk-card-sidebar" style="border-left-color:${cor};">
          <strong>⚠️ Aspecto:</strong> <p>${item.aspecto}</p>
          <strong>💥 Impacto:</strong> <p>${item.impacto}</p>
          <strong>🛡️ Bloqueio:</strong> <p>${item.bloqueio}</p>
        </div>`;
      });
      html += `</div>`;
    });
  } else {
    html += `<div class="empty-message"><i class="fas fa-info-circle"></i> Nenhum risco específico registrado.</div>`;
  }

  if (episArray && episArray.length) {
    const distinctEpis = [...new Set(episArray)];
    html += `<div class="epi-section-sidebar">
      <strong><i class="fas fa-hard-hat"></i> EPIs Recomendados:</strong>
      <div class="epi-list-sidebar">`;
    distinctEpis.forEach((epi) => {
      html += `<span class="epi-badge">${epi}</span>`;
    });
    html += `</div></div>`;
  }

  sidebarContentDiv.innerHTML = html;
}

function openModal(deckId) {
  currentDeckId = deckId;
  const deck = decksData[deckId];
  if (!deck) return;

  modalImageArea.innerHTML = `
    <div class="planta-vessel-container">
      <img src="${deck.imagem}" alt="${deck.nome}" class="planta-vessel-img">
    </div>
  `;
  const container = modalImageArea.querySelector(".planta-vessel-container");
  const img = container.querySelector(".planta-vessel-img");

  deck.hotspots.forEach((group, idx) => {
    const markerDiv = document.createElement("div");
    markerDiv.className = "hotspot-marcador";
    markerDiv.setAttribute("data-nome-area", group.nomeArea || "Área de Risco");

    const icon = document.createElement("i");
    icon.className = "fas fa-chart-pie";
    markerDiv.appendChild(icon);

    markerDiv.hotspotData = {
      circles: group.circles,
      nomeArea: group.nomeArea || "Área de Risco",
    };

    container.appendChild(markerDiv);

    markerDiv.addEventListener("click", (e) => {
      e.stopPropagation();
      const activeMarkers = document.querySelectorAll(
        ".hotspot-marcador.active",
      );
      activeMarkers.forEach((am) => {
        if (am !== markerDiv) am.classList.remove("active");
      });
      markerDiv.classList.add("active");

      if (modalContainer.classList.contains("sidebar-hidden")) {
        modalContainer.classList.remove("sidebar-hidden");
      }

      const data = markerDiv.hotspotData;
      const circles = data.circles;
      const areaTitle = data.nomeArea;

      let allRiscos = [],
        allEpis = [];
      circles.forEach((circle) => {
        if (circle.conteudo && circle.conteudo.riscos)
          allRiscos.push(...circle.conteudo.riscos);
        if (circle.conteudo && circle.conteudo.epis)
          allEpis.push(...circle.conteudo.epis);
      });
      renderSidebarWithCircles(circles, allRiscos, allEpis, areaTitle);
    });
  });

  img.onload = function () {
    reposicionarHotspotsDinamicamente();
  };
  if (img.complete) reposicionarHotspotsDinamicamente();

  sidebarTitle.innerText = deck.nome;
  sidebarContentDiv.innerHTML = `<div class="empty-message"><i class="fas fa-info-circle"></i> Clique em um marcador na planta para ver os riscos.</div>`;
  modalOverlay.style.display = "flex";
  modalContainer.classList.remove("sidebar-hidden");

  if (!resizeListenerActive) {
    window.addEventListener("resize", () => {
      if (modalOverlay.style.display === "flex")
        reposicionarHotspotsDinamicamente();
    });
    resizeListenerActive = true;
  }
}

function closeModal() {
  const activeMarker = document.querySelector(".hotspot-marcador.active");
  if (activeMarker) activeMarker.classList.remove("active");
  modalOverlay.style.display = "none";
  modalImageArea.innerHTML = "";
  sidebarContentDiv.innerHTML = `<div class="empty-message"><i class="fas fa-info-circle"></i> Clique em um marcador na planta para ver os riscos.</div>`;
  modalContainer.classList.remove("sidebar-hidden");
}

document.getElementById("closeSidebarIcon").addEventListener("click", () => {
  modalContainer.classList.add("sidebar-hidden");
  const activeMarker = document.querySelector(".hotspot-marcador.active");
  if (activeMarker) activeMarker.classList.remove("active");
});

document
  .getElementById("globalCloseModal")
  .addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeModal();
});

// Inicia o carregamento dos dados
carregarDados();
