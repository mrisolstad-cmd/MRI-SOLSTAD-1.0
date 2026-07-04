// js/index.js
document.addEventListener("DOMContentLoaded", function () {
  // 1. Verifica se já há sessão ativa
  const barcoSalvo = sessionStorage.getItem('barcoAtual');
  if (barcoSalvo) {
    // Usuário já autenticado – exibe conteúdo principal e chip
    exibirConteudoPrincipal(barcoSalvo);
    return;
  }

  // 2. Se não há sessão, exibe o card de seleção e carrega a lista de barcos
  carregarListaBarcos();
  configurarEventosSelecao();
});

// ========== EXIBIR CONTEÚDO PRINCIPAL ==========
async function exibirConteudoPrincipal(barcoId) {
  // Oculta o card de seleção
  document.getElementById('selecao-wrapper').style.display = 'none';
  // Mostra o conteúdo principal
  document.getElementById('conteudo-principal').style.display = 'block';

  // Cria o chip flutuante com o nome do barco
  criarChipEmbarcacao();

  // Busca o nome amigável e atualiza o chip
  try {
    const data = await carregarJSON('data/barcos/barcos.json');
    const barcos = data.barcos || [];
    const barco = barcos.find(b => b.id === barcoId);
    const nome = barco ? barco.nome : barcoId;
    atualizarChip(nome);
  } catch {
    atualizarChip(barcoId);
  }

  // Animações dos cards (já existentes)
  inicializarAnimacoes();
}

// ========== CARREGAR LISTA DE BARCOS NO CARD ==========
async function carregarListaBarcos() {
  const container = document.getElementById('lista-barcos');
  try {
    const data = await carregarJSON('data/barcos/barcos.json');
    const barcos = data.barcos || [];
    if (!Array.isArray(barcos)) throw new Error('Formato inválido');

    container.innerHTML = '';
    barcos.forEach(barco => {
      const btn = document.createElement('button');
      btn.className = 'btn-barco';
      btn.textContent = barco.nome || barco.id;
      btn.dataset.id = barco.id;
      btn.addEventListener('click', () => selecionarBarco(barco.id, btn));
      container.appendChild(btn);
    });
  } catch (erro) {
    console.error('Erro ao carregar barcos:', erro);
    container.innerHTML = '<p style="color:red;">Erro ao carregar lista de barcos.</p>';
  }
}

// ========== SELEÇÃO DE BARCO ==========
let barcoSelecionado = null;

function selecionarBarco(id, btn) {
  document.querySelectorAll('.btn-barco').forEach(b => b.classList.remove('selecionado'));
  btn.classList.add('selecionado');
  barcoSelecionado = id;
  document.getElementById('btn-entrar').disabled = false;
}

// ========== CONFIGURAR EVENTOS DO CARD ==========
function configurarEventosSelecao() {
  const btnEntrar = document.getElementById('btn-entrar');
  const senhaInput = document.getElementById('senha-input');
  const erroSenha = document.getElementById('erro-senha');

  async function fazerLogin() {
    if (!barcoSelecionado) return;

    const senha = senhaInput.value.trim();
    if (!senha) {
      erroSenha.textContent = 'Digite a senha.';
      erroSenha.style.display = 'block';
      return;
    }

    try {
      const acessos = await carregarJSON('data/acessos.json');
      const credencial = acessos.find(item => item.id === barcoSelecionado);
      if (credencial && credencial.senha === senha) {
        // Sucesso – armazena sessão e recarrega a página
        sessionStorage.setItem('barcoAtual', barcoSelecionado);
        window.location.reload(); // recarrega para exibir o conteúdo
      } else {
        erroSenha.textContent = 'Senha inválida para esta embarcação.';
        erroSenha.style.display = 'block';
      }
    } catch (erro) {
      console.error('Erro no login:', erro);
      erroSenha.textContent = 'Erro ao validar. Tente novamente.';
      erroSenha.style.display = 'block';
    }
  }

  btnEntrar.addEventListener('click', fazerLogin);
  senhaInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fazerLogin();
  });

  // Limpa erro ao digitar
  senhaInput.addEventListener('input', () => {
    erroSenha.style.display = 'none';
  });
}

// ========== CHIP FLUTUANTE ==========
function criarChipEmbarcacao() {
  const existente = document.getElementById('chipEmbarcacao');
  if (existente) existente.remove();

  const chip = document.createElement('div');
  chip.id = 'chipEmbarcacao';

  const icone = document.createElement('i');
  icone.className = 'fas fa-ship';

  const nomeSpan = document.createElement('span');
  nomeSpan.id = 'chipNome';
  nomeSpan.textContent = 'Carregando...';

  const iconeRecarregar = document.createElement('i');
  iconeRecarregar.className = 'fas fa-sync-alt';

  chip.appendChild(icone);
  chip.appendChild(nomeSpan);
  chip.appendChild(iconeRecarregar);

  // Clique no chip inteiro para trocar de embarcação
  chip.addEventListener('click', function () {
    if (confirm('Deseja trocar de embarcação? A sessão atual será encerrada.')) {
      sessionStorage.removeItem('barcoAtual');
      window.location.reload();
    }
  });

  document.body.appendChild(chip);
}

function atualizarChip(nome) {
  const span = document.getElementById('chipNome');
  if (span) span.textContent = nome;
}

// ========== ANIMAÇÕES DOS CARDS (já existentes) ==========
function inicializarAnimacoes() {
  const cards = document.querySelectorAll(".card");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add("card-visible");
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });
  cards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.1}s`;
    observer.observe(card);
  });

  cards.forEach(card => {
    card.addEventListener("click", function (e) {
      if (!e.target.closest("a")) {
        this.style.transform = "scale(0.95)";
        setTimeout(() => this.style.transform = "", 150);
      }
    });
  });

  const navbar = document.querySelector(".navbar");
  window.addEventListener("scroll", () => {
    navbar.style.boxShadow = window.scrollY > 100
      ? "0 8px 20px rgba(0,0,0,0.2)"
      : "0 4px 12px rgba(0,0,0,0.15)";
  });
}