document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault(); // Impede o recarregamento da página

    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    const errorMessage = document.getElementById('error-message');

    try {
        const response = await fetch('http://localhost:3000/api/admin/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, senha })
        });

        const data = await response.json();

        if (response.ok) {
            // Sucesso: armazena o token e redireciona
            localStorage.setItem('adminToken', data.token);
            window.location.href = 'dashboard.html';
        } else {
            // Erro: exibe a mensagem da API
            errorMessage.textContent = data.message || 'Erro ao fazer login.';
        }
    } catch (error) {
        console.error('Erro de conexão:', error);
        errorMessage.textContent = 'Erro de conexão com o servidor. Tente novamente mais tarde.';
    }
});