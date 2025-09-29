document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('adminToken');
    const form = document.getElementById('usuario-form');
    const tableBody = document.querySelector('#usuarios-table tbody');
    const loadingMessage = document.getElementById('loading-message');
    const noDataMessage = document.getElementById('no-data-message');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');

    // Função para buscar e listar os usuários
    const fetchUsers = async () => {
        try {
            loadingMessage.style.display = 'block';
            tableBody.innerHTML = '';
            noDataMessage.style.display = 'none';
            form.style.display = 'none';

            const response = await fetch('http://localhost:3000/api/admin/usuarios', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    window.location.href = 'login.html';
                }
                throw new Error('Erro ao carregar usuários.');
            }

            const users = await response.json();
            
            loadingMessage.style.display = 'none';

            if (users.length === 0) {
                noDataMessage.style.display = 'block';
                return;
            }

            users.forEach(user => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${user.id_usuario}</td>
                    <td>${user.nome}</td>
                    <td>${user.email}</td>
                    <td>${user.ativo ? 'Ativo' : 'Inativo'}</td>
                    <td>
                        <button class="edit-btn" data-id="${user.id_usuario}" data-nome="${user.nome}" data-email="${user.email}" data-ativo="${user.ativo}">Editar</button>
                        <button class="delete-btn" data-id="${user.id_usuario}">Excluir</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        } catch (error) {
            console.error('Erro ao buscar usuários:', error);
            loadingMessage.textContent = 'Erro ao carregar os dados.';
        }
    };

    // Lógica para preencher o formulário de edição
    tableBody.addEventListener('click', (e) => {
        if (e.target.classList.contains('edit-btn')) {
            const id = e.target.dataset.id;
            const nome = e.target.dataset.nome;
            const email = e.target.dataset.email;
            const ativo = e.target.dataset.ativo;

            document.getElementById('user-id').value = id;
            document.getElementById('nome').value = nome;
            document.getElementById('email').value = email;
            document.getElementById('ativo').value = ativo;
            form.style.display = 'block';
        }
    });

    // Função para salvar as edições
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const id = document.getElementById('user-id').value;
        const data = {
            nome: document.getElementById('nome').value,
            email: document.getElementById('email').value,
            senha: document.getElementById('senha').value,
            ativo: document.getElementById('ativo').value
        };

        // Remove a senha se o campo estiver vazio
        if (!data.senha) {
            delete data.senha;
        }

        try {
            const response = await fetch(`http://localhost:3000/api/admin/usuarios/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message);
                form.style.display = 'none';
                fetchUsers();
            } else {
                alert(`Erro: ${result.message}`);
            }
        } catch (error) {
            console.error('Erro ao editar usuário:', error);
            alert('Erro de conexão ao editar usuário.');
        }
    });

    // Função para deletar um usuário
    tableBody.addEventListener('click', async (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const id = e.target.dataset.id;
            if (confirm('Tem certeza que deseja excluir este usuário?')) {
                try {
                    const response = await fetch(`http://localhost:3000/api/admin/usuarios/${id}`, {
                        method: 'DELETE',
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });

                    const result = await response.json();

                    if (response.ok) {
                        alert(result.message);
                        fetchUsers();
                    } else {
                        alert(`Erro ao excluir: ${result.message}`);
                    }
                } catch (error) {
                    console.error('Erro ao excluir usuário:', error);
                    alert('Erro de conexão ao excluir usuário.');
                }
            }
        }
    });

    // Botão de cancelar edição
    cancelEditBtn.addEventListener('click', () => {
        form.style.display = 'none';
        form.reset();
    });

    // Inicia o carregamento dos usuários ao entrar na página
    fetchUsers();
});