document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('adminToken');

    // Se não houver token, redireciona para a página de login
    if (!token) {
        window.location.href = 'login.html';
    }
    // Você pode adicionar mais verificações aqui, como a validade do token
});