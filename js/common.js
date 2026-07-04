// js/common.js

function adicionarBotaoTrocar() {
    // Só adiciona se ainda não existir
    if (document.getElementById('btnTrocarEmbarcacao')) return;

    const botao = document.createElement('div');
    botao.id = 'btnTrocarEmbarcacao';
    botao.style.position = 'fixed';
    botao.style.top = '10px';
    botao.style.right = '10px';
    botao.style.zIndex = '9999';
    botao.style.background = '#2c3e50';
    botao.style.color = '#fff';
    botao.style.padding = '8px 16px';
    botao.style.borderRadius = '20px';
    botao.style.cursor = 'pointer';
    botao.style.fontSize = '14px';
    botao.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
    botao.style.display = 'flex';
    botao.style.alignItems = 'center';
    botao.style.gap = '6px';
    botao.innerHTML = '🚢 Trocar embarcação';
    botao.addEventListener('click', function() {
        if (confirm('Deseja trocar de embarcação? A sessão atual será encerrada.')) {
            trocarEmbarcacao(); // função de auth.js
        }
    });
    document.body.appendChild(botao);
}

function inicializarPagina() {
    // Se não houver sessão, exibe o modal (auth.js já faz isso via verificarSessao)
    // Mas aqui garantimos que só adicionamos o botão se houver sessão
    if (sessionStorage.getItem('barcoAtual')) {
        adicionarBotaoTrocar();
    }
}