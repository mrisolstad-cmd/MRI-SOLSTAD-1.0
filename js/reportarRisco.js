// ============================================================
// DEPENDÊNCIAS E REFERÊNCIAS DOM
// ============================================================
const form = document.getElementById('formRisco');
const btnLimpar = document.getElementById('btnLimpar');
const btnSubmit = document.getElementById('btnSubmit');
const toast = document.getElementById('toast');
const toastMsg = document.getElementById('toastMsg');

const selectSetor = document.getElementById('setor');
const selectNivel = document.getElementById('nivelRisco');

let embarcacaoAtual = null;
let setoresCarregados = [];

// ============================================================
// LOGGER
// ============================================================
const logger = {
  info: (context, data) => console.log(`[INFO] [${context}]`, data),
  warn: (context, data) => console.warn(`[WARN] [${context}]`, data),
  error: (context, error, meta) => {
    console.error(`[ERROR] [${context}]`, {
      message: error?.message || error,
      stack: error?.stack,
      meta
    });
  }
};

// ============================================================
// TOAST
// ============================================================
function showToast(message, isError = false) {
  toastMsg.innerText = message;
  toast.className = isError ? 'toast-message error' : 'toast-message';
  toast.style.display = 'flex';
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.style.display = 'none';
  }, 4000);
}

// ============================================================
// PARTÍCULAS (CONFETES)
// ============================================================
function launchConfetti(originElement) {
  const rect = originElement.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#FF9F1C', '#B980F0', '#FF85A1', '#00D2FF'];

  const container = document.createElement('div');
  container.className = 'confetti-container';
  document.body.appendChild(container);

  const count = 80;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti';
    const size = 6 + Math.random() * 10;
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.left = (centerX + (Math.random() - 0.5) * 200) + 'px';
    el.style.top = (centerY + (Math.random() - 0.5) * 100) + 'px';
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    const duration = 1.2 + Math.random() * 1.5;
    const delay = Math.random() * 0.8;
    el.style.animationDuration = duration + 's';
    el.style.animationDelay = delay + 's';
    el.style.transform = `rotate(${Math.random() * 360}deg)`;
    container.appendChild(el);
  }

  setTimeout(() => {
    container.remove();
  }, 4000);
}

// ============================================================
// EXIBIR NOME DA EMBARCAÇÃO NO BADGE
// ============================================================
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

// ============================================================
// CARREGAR SETORES DA EMBARCAÇÃO ATIVA
// ============================================================
async function carregarSetores(boatId) {
  selectSetor.innerHTML = '<option value="">Carregando setores...</option>';
  selectSetor.disabled = true;

  try {
    const response = await fetch(`data/barcos/${boatId}/decksData.json`);
    if (response.status === 404) {
      logger.warn('SECTOR_FETCH_NOT_FOUND', { boatId });
      selectSetor.innerHTML = '<option value="">Nenhum setor disponível</option>';
      selectSetor.disabled = true;
      return;
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    let setores = [];

    if (Array.isArray(data)) {
      setores = data;
    } else if (typeof data === 'object' && data !== null) {
      setores = Object.keys(data).map(key => ({
        id: key,
        nome: data[key].nome || key
      }));
    } else {
      setores = data.setores || data.decks || [];
      if (!Array.isArray(setores)) setores = [];
    }

    if (setores.length === 0) {
      selectSetor.innerHTML = '<option value="">Nenhum setor disponível</option>';
      selectSetor.disabled = true;
      return;
    }

    const setoresNormalizados = setores.map(item => {
      if (typeof item === 'string') return { id: item, nome: item };
      return {
        id: item.id || item.nome || item,
        nome: item.nome || item.id || item
      };
    });

    selectSetor.innerHTML = '<option value="">Selecione o setor</option>';
    setoresNormalizados.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.nome;
      selectSetor.appendChild(opt);
    });
    selectSetor.disabled = false;
    setoresCarregados = setoresNormalizados;

    logger.info('SECTOR_FETCH_SUCCESS', { boatId, count: setoresNormalizados.length });
  } catch (error) {
    logger.error('SECTOR_FETCH_ERROR', error, { boatId });
    selectSetor.innerHTML = '<option value="">Erro ao carregar setores</option>';
    selectSetor.disabled = true;
    showToast('Erro ao carregar setores da embarcação.', true);
  }
}

// ============================================================
// INICIALIZAÇÃO
// ============================================================
document.addEventListener('DOMContentLoaded', function () {
  // 1. Verifica sessão
  if (!verificarSessao()) return;

  // 2. Obtém a embarcação ativa e exibe no badge
  embarcacaoAtual = obterEmbarcacaoAtiva();
  carregarNomeEmbarcacao(embarcacaoAtual);

  // 3. Carrega os setores da embarcação ativa
  carregarSetores(embarcacaoAtual);
});

// ============================================================
// LIMPAR FORMULÁRIO
// ============================================================
function limparFormulario() {
  form.reset();
  // Mantém os setores carregados, apenas reseta o select para o placeholder
  selectSetor.value = '';
  selectNivel.style.borderColor = '#e0e6ed';
  logger.info('FORM_CLEAR', {});
}

// ============================================================
// SUBMISSÃO
// ============================================================
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const setor = selectSetor.value.trim();
  const tipo = document.getElementById('tipoRisco').value.trim();
  const nivel = selectNivel.value;
  const descricao = document.getElementById('descricao').value.trim();
  const nome = document.getElementById('nome').value.trim();
  const email = document.getElementById('email').value.trim();

  // Validação
  if (!embarcacaoAtual || !setor || !tipo || !nivel || !descricao || !nome) {
    showToast('Preencha todos os campos obrigatórios (*)', true);
    logger.warn('FORM_SUBMIT_VALIDATION', { embarcacaoAtual, setor, tipo, nivel, descricao, nome, email });
    return;
  }

  // Payload com embarcação automática
  const payload = {
    embarcacao: embarcacaoAtual,
    setor,
    tipo,
    nivel,
    descricao,
    nome,
    email
  };

  logger.info('FORM_SUBMIT_SUCCESS', payload);
  console.log('Dados do risco:', payload);

  // Efeitos visuais
  launchConfetti(btnSubmit);
  btnSubmit.classList.add('success');
  btnSubmit.innerHTML = '<i class="fas fa-check"></i> Enviado!';
  showToast(`Risco "${tipo}" reportado com sucesso!`);

  // Limpa o formulário
  limparFormulario();

  // Restaura o botão após 3s
  setTimeout(() => {
    btnSubmit.classList.remove('success');
    btnSubmit.innerHTML = '<i class="fas fa-paper-plane"></i> Reportar Risco';
  }, 3000);
});

// ============================================================
// BOTÃO LIMPAR
// ============================================================
btnLimpar.addEventListener('click', () => {
  limparFormulario();
  showToast('Formulário limpo!');
  setTimeout(() => {
    if (toast.style.display === 'flex') toast.style.display = 'none';
  }, 2000);
});

// ============================================================
// VALIDAÇÃO VISUAL DO NÍVEL
// ============================================================
selectNivel.addEventListener('change', () => {
  selectNivel.style.borderColor = selectNivel.value ? '#e0e6ed' : '#e30613';
});

// ============================================================
// MODAL DE AJUDA
// ============================================================
const btnAjuda = document.getElementById('btnAjuda');
const modalAjuda = document.getElementById('modalAjuda');
const fecharAjuda = document.getElementById('fecharAjuda');

function abrirModal() {
  modalAjuda.classList.add('aberto');
}
function fecharModal() {
  modalAjuda.classList.remove('aberto');
}

btnAjuda.addEventListener('click', abrirModal);
fecharAjuda.addEventListener('click', fecharModal);
modalAjuda.addEventListener('click', (e) => {
  if (e.target === modalAjuda) fecharModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalAjuda.classList.contains('aberto')) fecharModal();
});