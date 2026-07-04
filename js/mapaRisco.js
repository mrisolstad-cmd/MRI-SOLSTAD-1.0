// ========== VARIÁVEIS GLOBAIS ==========
let dadosBarcosCache = {};
let deckIdAtual = null;
let dadosBarcoAtual = null;
let currentBoatId = null;
let currentDeckNome = '';

// ========== INICIALIZAÇÃO ==========
document.addEventListener("DOMContentLoaded", function () {
    if (!verificarSessao()) return;

    try {
        currentBoatId = obterEmbarcacaoAtiva();
        carregarNomeEmbarcacao(currentBoatId);
        carregarDecks(currentBoatId);
    } catch (e) {
        console.error('Erro ao obter embarcação ativa:', e);
        document.getElementById('decksContainer').innerHTML =
            `<div style="color:red; padding:1rem; text-align:center;">
                <i class="fas fa-exclamation-triangle"></i> Erro ao carregar dados.
             </div>`;
    }
});

// ========== EXIBIR NOME DA EMBARCAÇÃO NO BADGE ==========
async function carregarNomeEmbarcacao(boatId) {
    try {
        const data = await carregarJSON('data/barcos/barcos.json');
        const barcos = data.barcos || [];
        const barco = barcos.find(b => b.id === boatId);
        const nome = barco ? barco.nome : boatId;
        document.getElementById('nomeEmbarcacao').textContent = nome;
    } catch (err) {
        console.warn('Não foi possível carregar o nome:', err);
        document.getElementById('nomeEmbarcacao').textContent = boatId;
    }
}

// ========== CARREGAR DECKS ==========
async function carregarDecks(boatId) {
    const container = document.getElementById('decksContainer');
    mostrarPlaceholders(container);

    try {
        if (!dadosBarcosCache[boatId]) {
            const response = await fetch(`data/barcos/${boatId}/decksData.json`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            dadosBarcosCache[boatId] = await response.json();
        }

        const dados = dadosBarcosCache[boatId];
        dadosBarcoAtual = dados;
        const deckIds = Object.keys(dados);

        if (deckIds.length === 0) {
            container.innerHTML = `<div class="sem-setores">Este barco não possui setores cadastrados.</div>`;
            return;
        }

        container.innerHTML = '';
        deckIds.forEach((deckId) => {
            const deck = dados[deckId];
            if (!deck) {
                const div = document.createElement('div');
                div.className = 'setor-item';
                div.innerHTML = `
                    <i class="fas fa-exclamation-triangle" style="color:#e30613;"></i>
                    <span class="setor-nome">Setor não encontrado: ${deckId}</span>
                `;
                container.appendChild(div);
                return;
            }

            const div = document.createElement('div');
            div.className = 'setor-item';
            div.innerHTML = `
                <i class="fas fa-layer-group"></i>
                <span class="setor-nome">${deck.nome || deckId}</span>
                <i class="fas fa-chevron-right setor-icone"></i>
            `;
            div.addEventListener('click', function () {
                openModal(deckId, dados, boatId);
            });
            container.appendChild(div);
        });

        container.classList.add('carregado');

    } catch (erro) {
        console.error(`Erro ao carregar dados do barco ${boatId}:`, erro);
        container.innerHTML = `
            <div style="color:red; padding:1rem; text-align:center;">
                <i class="fas fa-exclamation-triangle"></i> Falha ao carregar dados. Verifique se o arquivo decksData.json existe.
            </div>
        `;
    }
}

function mostrarPlaceholders(container) {
    container.innerHTML = '';
    for (let i = 0; i < 3; i++) {
        const skeleton = document.createElement('div');
        skeleton.className = 'skeleton-item';
        container.appendChild(skeleton);
    }
}

// ================================================================
// FUNÇÕES DO MODAL
// ================================================================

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

function buildContentHTML(circles, riscosArray, episArray, deckId, boatId) {
    let html = "";
    if (!circles || circles.length === 0) {
        html = `<div class="empty-message"><i class="fas fa-map-marker-alt"></i> Nenhum dado disponível.</div>`;
    } else {
        html = `<div class="circles-sidebar-container">`;
        circles.forEach((circle) => {
            let sizeClass = "circle-medium";
            if (circle.size === "small") sizeClass = "circle-small";
            else if (circle.size === "large") sizeClass = "circle-large";
            let legenda = "Risco Médio";
            if (circle.size === "small") legenda = "Risco Baixo";
            else if (circle.size === "large") legenda = "Risco Alto";
            html += `
                <div class="circle-item">
                    <div class="hotspot-circle ${sizeClass}" style="background: ${getCircleStyle(circle.slices)};"></div>
                    <div class="circle-legend">${legenda}</div>
                </div>
            `;
        });
        html += `</div>`;

        if (riscosArray && riscosArray.length) {
            const gruposMap = new Map();
            riscosArray.forEach((item) => {
                const grupo = item.grupo || 'Grupo não definido';
                const cor = item.cor || '#210954';
                const key = grupo + '|' + cor;
                if (!gruposMap.has(key)) {
                    gruposMap.set(key, { grupo, cor, itens: [] });
                }
                const grupoObj = gruposMap.get(key);
                const existe = grupoObj.itens.some(
                    (i) => i.aspecto === (item.aspecto || '') &&
                           i.impacto === (item.impacto || '') &&
                           i.bloqueio === (item.bloqueio || '')
                );
                if (!existe) {
                    grupoObj.itens.push({
                        aspecto: item.aspecto || 'Não informado',
                        impacto: item.impacto || 'Não informado',
                        bloqueio: item.bloqueio || 'Não informado'
                    });
                }
            });

            gruposMap.forEach((grupo) => {
                const cor = grupo.cor;
                html += `<div class="risk-group-sidebar">
                    <h3><i class="fas fa-circle" style="color:${cor};"></i> ${grupo.grupo}</h3>`;
                grupo.itens.forEach((item) => {
                    html += `
                        <div class="risk-card-sidebar" style="border-left-color:${cor};">
                            <strong>Aspecto</strong>
                            <p>${item.aspecto}</p>
                            <strong>Impacto</strong>
                            <p>${item.impacto}</p>
                            <strong>Bloqueio / Controle</strong>
                            <p>${item.bloqueio}</p>
                        </div>
                    `;
                });
                html += `</div>`;
            });
        } else {
            html += `<div class="empty-message"><i class="fas fa-info-circle"></i> Nenhum risco específico.</div>`;
        }

        if (episArray && episArray.length) {
            const distinct = [...new Set(episArray)];
            html += `<div class="epi-section-sidebar">
                <strong><i class="fas fa-hard-hat"></i> EPIs Recomendados</strong>
                <div class="epi-list-sidebar">`;
            distinct.forEach((epi) => {
                html += `<span class="epi-badge">${epi}</span>`;
            });
            html += `</div>`;

            const barcoNome = document.getElementById('nomeEmbarcacao').textContent || boatId;
            html += `
                <div style="margin-top: 1.2rem; text-align: center;">
                    <button class="btn-navegar-epi" 
                            data-boat-id="${boatId}" 
                            data-boat-nome="${barcoNome}"
                            data-deck-id="${deckId}"
                            data-deck-nome="${currentDeckNome || deckId}"
                            style="background: #210954; color: #fffef1; border: none; padding: 0.7rem 1.5rem; border-radius: 50px; font-weight: 600; font-size: 0.95rem; cursor: pointer; transition: all 0.2s; display: inline-flex; align-items: center; gap: 0.6rem; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                        <i class="fas fa-hard-hat"></i> Mais detalhes
                    </button>
                </div>
            `;
        }
    }
    return html;
}

function loadMarker(markerElement) {
    if (markerElement.classList.contains("active")) return;

    const data = markerElement.hotspotData;
    const circles = data.circles || [];
    const nomeArea = data.nomeArea || "Área de Risco";

    let allRiscos = [], allEpis = [];
    circles.forEach((c) => {
        if (c.conteudo?.riscos) {
            c.conteudo.riscos.forEach((grupoRisco) => {
                const grupo = grupoRisco.grupo || 'Grupo não definido';
                const cor = grupoRisco.cor || '#210954';
                if (grupoRisco.itens && grupoRisco.itens.length) {
                    grupoRisco.itens.forEach((item) => {
                        allRiscos.push({
                            grupo,
                            cor,
                            aspecto: item.aspecto || 'Não informado',
                            impacto: item.impacto || 'Não informado',
                            bloqueio: item.bloqueio || 'Não informado'
                        });
                    });
                }
            });
        }
        if (c.conteudo?.epis) {
            allEpis.push(...c.conteudo.epis);
        }
    });

    const html = buildContentHTML(circles, allRiscos, allEpis, deckIdAtual, currentBoatId);

    const activeMarker = document.querySelector(".hotspot-marcador.active");
    if (activeMarker && activeMarker !== markerElement) {
        activeMarker.classList.remove("active");
        markerElement.classList.add("active");
        document.getElementById("btnVoltarModal").style.display = "flex";
        animateOut(() => {
            animateIn(html, nomeArea);
            adicionarEventoBotaoEpi();
        });
    } else {
        document.querySelectorAll(".hotspot-marcador.active").forEach(m => m.classList.remove("active"));
        markerElement.classList.add("active");
        document.getElementById("btnVoltarModal").style.display = "flex";
        animateIn(html, nomeArea);
        adicionarEventoBotaoEpi();
    }
}

function adicionarEventoBotaoEpi() {
    const btn = document.querySelector('.btn-navegar-epi');
    if (!btn) return;
    btn.removeEventListener('click', navegarParaEPIs);
    btn.addEventListener('click', navegarParaEPIs);
}

function navegarParaEPIs(e) {
    const btn = e.currentTarget;
    const boatId = btn.dataset.boatId;
    const boatNome = btn.dataset.boatNome;
    const deckId = btn.dataset.deckId;
    const deckNome = btn.dataset.deckNome;

    localStorage.setItem('embarcacao', boatId);
    localStorage.setItem('embarcacaoNome', boatNome);
    localStorage.setItem('setorContexto', deckNome);

    window.location.href = 'epi.html';
}

function animateOut(callback) {
    const sidebarContent = document.getElementById("sidebarContent");
    sidebarContent.style.transition = "opacity 0.2s ease, transform 0.2s ease";
    sidebarContent.style.opacity = "0";
    sidebarContent.style.transform = "translateX(20px)";

    setTimeout(() => {
        if (callback) callback();
    }, 200);
}

function animateIn(html, title) {
    const sidebarTitle = document.getElementById("sidebarTitle");
    const sidebarContent = document.getElementById("sidebarContent");

    sidebarTitle.innerText = title;
    sidebarContent.innerHTML = html;

    sidebarContent.style.transition = "opacity 0.15s ease, transform 0.15s ease";
    sidebarContent.style.opacity = "0";
    sidebarContent.style.transform = "translateY(-10px)";

    void sidebarContent.offsetWidth;
    sidebarContent.style.opacity = "1";
    sidebarContent.style.transform = "translateY(0)";
}

function restoreInitialState() {
    const sidebarTitle = document.getElementById("sidebarTitle");
    const sidebarContent = document.getElementById("sidebarContent");
    sidebarTitle.innerText = currentDeckNome || "Detalhes";
    sidebarContent.innerHTML = `
        <div class="empty-message">
            <i class="fas fa-info-circle"></i> Clique em um marcador na planta para ver os riscos.
        </div>
    `;
    sidebarContent.style.transition = "none";
    sidebarContent.style.opacity = "1";
    sidebarContent.style.transform = "translateY(0)";
    void sidebarContent.offsetWidth;
    sidebarContent.style.transition = "opacity 0.15s ease, transform 0.15s ease";
}

function deselectMarker() {
    const activeMarker = document.querySelector(".hotspot-marcador.active");
    if (!activeMarker) return;

    activeMarker.classList.remove("active");
    document.getElementById("btnVoltarModal").style.display = "none";

    animateOut(() => {
        restoreInitialState();
    });
}

// ================================================================
// CONTROLES DO MODAL
// ================================================================

const modalOverlay = document.getElementById("modalOverlay");
const modalContainer = document.getElementById("modalContainer");
const modalImageArea = document.getElementById("modalImageArea");
let resizeListenerActive = false;

function reposicionarHotspotsDinamicamente() {
    const img = modalImageArea.querySelector(".planta-vessel-img");
    if (!img || !deckIdAtual || !dadosBarcoAtual) return;
    const largura = img.clientWidth;
    const altura = img.clientHeight;
    if (largura === 0 || altura === 0) return;

    const deck = dadosBarcoAtual[deckIdAtual];
    const markers = modalImageArea.querySelectorAll(".hotspot-marcador");
    if (markers.length !== deck.hotspots.length) return;

    deck.hotspots.forEach((group, idx) => {
        const marker = markers[idx];
        if (marker) {
            const left = (largura * parseFloat(group.left)) / 100;
            const top = (altura * parseFloat(group.top)) / 100;
            marker.style.left = `${left}px`;
            marker.style.top = `${top}px`;
        }
    });
}

function openModal(deckId, dadosBarco, boatId) {
    deckIdAtual = deckId;
    dadosBarcoAtual = dadosBarco;
    currentBoatId = boatId;
    const deck = dadosBarco[deckId];
    if (!deck) {
        console.warn(`Deck "${deckId}" não encontrado.`);
        return;
    }

    currentDeckNome = deck.nome;

    let imagemPath = deck.imagem || 'placeholder.png';
    if (!/^https?:\/\//i.test(imagemPath) && !imagemPath.startsWith('/')) {
        imagemPath = `data/barcos/${boatId}/${imagemPath}`;
    }

    modalImageArea.innerHTML = `
        <div class="planta-vessel-container">
            <img src="${imagemPath}" 
                 alt="${deck.nome}" 
                 class="planta-vessel-img"
                 onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22300%22%3E%3Crect width=%22300%22 height=%22300%22 fill=%22%23f0f0f0%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 font-family=%22Arial%22 font-size=%2220%22 text-anchor=%22middle%22 dy=%22.3em%22 fill=%22%23999%22%3EImagem não encontrada%3C/text%3E%3C/svg%3E';">
        </div>
    `;
    const container = modalImageArea.querySelector(".planta-vessel-container");
    const img = container.querySelector(".planta-vessel-img");

    deck.hotspots.forEach((group) => {
        const marker = document.createElement("div");
        marker.className = "hotspot-marcador";
        marker.innerHTML = `<i class="fas fa-chart-pie"></i>`;
        marker.hotspotData = {
            circles: group.circles,
            nomeArea: group.nomeArea || "Área de Risco",
        };
        container.appendChild(marker);

        marker.addEventListener("click", function (e) {
            e.stopPropagation();
            if (modalContainer.classList.contains("sidebar-hidden")) {
                modalContainer.classList.remove("sidebar-hidden");
            }
            loadMarker(this);
        });
    });

    img.onload = function () {
        reposicionarHotspotsDinamicamente();
    };
    if (img.complete) reposicionarHotspotsDinamicamente();

    const sidebarTitle = document.getElementById("sidebarTitle");
    sidebarTitle.innerText = deck.nome;
    const sidebarContent = document.getElementById("sidebarContent");
    sidebarContent.innerHTML = `<div class="empty-message"><i class="fas fa-info-circle"></i> Selecione um ponto destacado no mapa para visualizar os riscos.</div>`;
    sidebarContent.style.transition = "opacity 0.15s ease, transform 0.15s ease";
    sidebarContent.style.opacity = "1";
    sidebarContent.style.transform = "translateY(0)";

    document.getElementById("btnVoltarModal").style.display = "none";

    modalOverlay.style.display = "flex";
    void modalOverlay.offsetWidth;
    modalOverlay.classList.add("visivel");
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
    modalOverlay.classList.remove("visivel");
    setTimeout(() => {
        modalOverlay.style.display = "none";
        document.querySelectorAll(".hotspot-marcador.active").forEach((m) => m.classList.remove("active"));
        modalImageArea.innerHTML = "";
        const sidebarContent = document.getElementById("sidebarContent");
        sidebarContent.innerHTML = `<div class="empty-message"><i class="fas fa-info-circle"></i> Selecione um ponto destacado no mapa para visualizar os riscos.</div>`;
        sidebarContent.style.opacity = "1";
        sidebarContent.style.transform = "translateY(0)";
        modalContainer.classList.remove("sidebar-hidden");
        document.getElementById("btnVoltarModal").style.display = "none";
        dadosBarcoAtual = null;
    }, 250);
}

// ==================== EVENTOS ====================

modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) {
        const activeMarker = document.querySelector(".hotspot-marcador.active");
        if (activeMarker) {
            deselectMarker();
        } else {
            closeModal();
        }
    }
});

document.getElementById("closeSidebarIcon").addEventListener("click", function () {
    closeModal();
});

document.getElementById("btnVoltarModal").addEventListener("click", function () {
    deselectMarker();
});