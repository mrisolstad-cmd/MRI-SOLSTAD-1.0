// js/auth.js

// ========== FUNÇÕES DE SESSÃO ==========
function verificarSessao() {
    const barco = sessionStorage.getItem('barcoAtual');
    if (!barco) {
        exibirModalLogin();
        return false;
    }
    return true;
}

function obterEmbarcacaoAtiva() {
    const barco = sessionStorage.getItem('barcoAtual');
    if (!barco) throw new Error('Nenhuma embarcação ativa.');
    return barco;
}

function trocarEmbarcacao() {
    sessionStorage.removeItem('barcoAtual');
    // Recarrega para exibir o modal novamente
    window.location.reload();
}

// ========== UTILITÁRIO PARA CARREGAR JSON ==========
async function carregarJSON(caminho) {
    const response = await fetch(caminho);
    if (!response.ok) throw new Error(`HTTP ${response.status} – ${caminho}`);
    return await response.json();
}

// ========== MODAL DE LOGIN ==========
function exibirModalLogin() {
    const modal = document.getElementById('loginModal');
    if (!modal) {
        console.error('Modal #loginModal não encontrado!');
        return;
    }
    modal.style.display = 'flex';
    carregarBarcosModal();
    document.getElementById('errorMsgModal').style.display = 'none';
    document.getElementById('senhaModal').value = '';
}

async function carregarBarcosModal() {
    const select = document.getElementById('embarcacaoModal');
    try {
        const data = await carregarJSON('data/barcos/barcos.json');
        // A estrutura tem uma chave "barcos" que é o array
        const barcos = data.barcos || [];
        if (!Array.isArray(barcos)) throw new Error('barcos.json não contém um array em "barcos"');

        select.innerHTML = '<option value="">Selecione uma embarcação</option>';
        barcos.forEach(barco => {
            const option = document.createElement('option');
            option.value = barco.id;
            option.textContent = barco.nome || barco.id;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Erro ao carregar barcos:', error);
        select.innerHTML = '<option value="">Erro ao carregar barcos</option>';
    }
}

function configurarLoginModal() {
    const form = document.getElementById('loginFormModal');
    if (!form) return;

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        const embarcacao = document.getElementById('embarcacaoModal').value;
        const senha = document.getElementById('senhaModal').value;
        const errorMsg = document.getElementById('errorMsgModal');

        if (!embarcacao || !senha) {
            errorMsg.textContent = 'Preencha todos os campos.';
            errorMsg.style.display = 'block';
            return;
        }

        try {
            const acessos = await carregarJSON('data/acessos.json');
            // acessos é um array direto (conforme especificação)
            const credencial = acessos.find(item => item.id === embarcacao);
            if (credencial && credencial.senha === senha) {
                sessionStorage.setItem('barcoAtual', embarcacao);
                document.getElementById('loginModal').style.display = 'none';
                // Recarrega para exibir o conteúdo da página autenticada
                window.location.reload();
            } else {
                errorMsg.textContent = 'Senha inválida para esta embarcação.';
                errorMsg.style.display = 'block';
            }
        } catch (error) {
            console.error('Erro no login:', error);
            errorMsg.textContent = 'Erro ao validar. Tente novamente.';
            errorMsg.style.display = 'block';
        }
    });
}

// Inicializa quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', configurarLoginModal);