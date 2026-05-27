const form = document.getElementById('formRisco');
        const btnLimpar = document.getElementById('btnLimpar');
        const toast = document.getElementById('toast');
        const toastMsg = document.getElementById('toastMsg');

        function showToast(message, isError = false) {
            toastMsg.innerText = message;
            toast.className = isError ? 'toast-message error' : 'toast-message';
            toast.style.display = 'flex';
            setTimeout(() => {
                toast.style.display = 'none';
            }, 4000);
        }

        function limparFormulario() {
            form.reset();
        }

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Capturar valores
            const tipo = document.getElementById('tipoRisco').value.trim();
            const nivel = document.getElementById('nivelRisco').value;
            const descricao = document.getElementById('descricao').value.trim();
            const nome = document.getElementById('nome').value.trim();
            const email = document.getElementById('email').value.trim();

            // Validação simples
            if (!tipo || !nivel || !descricao || !nome) {
                showToast('Preencha todos os campos obrigatórios (*)', true);
                return;
            }

            // Simulação de envio (aqui você poderia integrar com backend)
            console.log('Dados do risco reportado:', { tipo, nivel, descricao, nome, email });

            // Exibir mensagem de sucesso
            showToast(`Risco "${tipo}" reportado com sucesso! O setor de segurança foi notificado.`);

            // Opcional: limpar formulário após envio? Vamos manter preenchido para o usuário visualizar, mas pode limpar.
            // Melhor dar opção: limpar após 2 segundos? Vou deixar a critério do usuário (botão limpar).
            // Mas por usabilidade, manter os dados para que o usuário veja o que foi enviado.
            // Se quiser limpar após envio automático, descomente a linha abaixo:
            // form.reset();
        });

        btnLimpar.addEventListener('click', () => {
            limparFormulario();
            showToast('Formulário limpo com sucesso!', false);
            setTimeout(() => {
                if (toast.style.display === 'flex') toast.style.display = 'none';
            }, 2000);
        });

        // Validação visual no select (caso não selecionado)
        const selectNivel = document.getElementById('nivelRisco');
        selectNivel.addEventListener('change', () => {
            if (selectNivel.value) selectNivel.style.borderColor = '#e0e6ed';
            else selectNivel.style.borderColor = '#e30613';
        });