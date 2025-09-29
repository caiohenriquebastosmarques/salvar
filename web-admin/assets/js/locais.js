document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('adminToken');
    const form = document.getElementById('local-form');
    const formTitle = document.querySelector('#local-form h3');
    const tableBody = document.querySelector('#locais-table tbody');
    const loadingMessage = document.getElementById('loading-message');
    const noDataMessage = document.getElementById('no-data-message');

    // Função para buscar e listar os locais
    const fetchLocais = async () => {
        try {
            loadingMessage.style.display = 'block';
            tableBody.innerHTML = '';
            noDataMessage.style.display = 'none';

            const response = await fetch('http://localhost:3000/api/admin/locais', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    window.location.href = 'login.html'; // Redireciona se o token for inválido
                }
                throw new Error('Erro ao carregar locais.');
            }

            const locais = await response.json();
            
            loadingMessage.style.display = 'none';

            if (locais.length === 0) {
                noDataMessage.style.display = 'block';
                return;
            }

            locais.forEach(local => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${local.nome}</td>
                    <td>${local.telefone || 'N/A'}</td>
                    <td>${local.cidade}, ${local.estado}</td>
                    <td>
                        <button class="edit-btn" data-id="${local.id_local}">Editar</button>
                        <button class="delete-btn" data-id="${local.id_local}">Excluir</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        } catch (error) {
            console.error('Erro ao buscar locais:', error);
            loadingMessage.textContent = 'Erro ao carregar os dados.';
        }
    };

    // Função para limpar o formulário e resetar o título
    const resetForm = () => {
        form.reset();
        document.getElementById('local-id').value = '';
        formTitle.textContent = 'Adicionar Novo Local';
    };

    // Função para adicionar ou editar um local
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const localId = document.getElementById('local-id').value;
        
        const data = {
            nome: document.getElementById('nome').value,
            telefone: document.getElementById('telefone').value,
            descricao: document.getElementById('descricao').value,
            latitude: document.getElementById('latitude').value,
            longitude: document.getElementById('longitude').value,
            funcionamento: document.getElementById('funcionamento').value,
            rua: document.getElementById('rua').value,
            numero: document.getElementById('numero').value,
            bairro: document.getElementById('bairro').value,
            cidade: document.getElementById('cidade').value,
            estado: document.getElementById('estado').value,
            pais: document.getElementById('pais').value,
            cep: document.getElementById('cep').value,
            complemento: document.getElementById('complemento').value
        };

        const method = localId ? 'PUT' : 'POST';
        const url = localId ? `http://localhost:3000/api/admin/locais/${localId}` : 'http://localhost:3000/api/admin/locais';
        
        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                alert(result.message);
                resetForm();
                fetchLocais(); // Recarrega a lista
            } else {
                alert(`Erro: ${result.message}`);
            }
        } catch (error) {
            console.error('Erro ao salvar local:', error);
            alert('Erro de conexão ao salvar local.');
        }
    });

    // Lógica para preencher o formulário para edição
    tableBody.addEventListener('click', async (e) => {
        if (e.target.classList.contains('edit-btn')) {
            const localId = e.target.dataset.id;
            try {
                const response = await fetch(`http://localhost:3000/api/admin/locais/${localId}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const local = await response.json();

                if (response.ok) {
                    // Preenche o formulário com os dados do local
                    document.getElementById('local-id').value = local.id_local;
                    document.getElementById('nome').value = local.nome;
                    document.getElementById('telefone').value = local.telefone;
                    document.getElementById('descricao').value = local.descricao;
                    document.getElementById('latitude').value = local.latitude;
                    document.getElementById('longitude').value = local.longitude;
                    document.getElementById('funcionamento').value = local.funcionamento;
                    document.getElementById('rua').value = local.rua;
                    document.getElementById('numero').value = local.numero;
                    document.getElementById('bairro').value = local.bairro;
                    document.getElementById('cidade').value = local.cidade;
                    document.getElementById('estado').value = local.estado;
                    document.getElementById('pais').value = local.pais;
                    document.getElementById('cep').value = local.cep;
                    document.getElementById('complemento').value = local.complemento;

                    formTitle.textContent = 'Editar Local';
                } else {
                    alert(`Erro ao carregar dados para edição: ${local.message}`);
                }
            } catch (error) {
                console.error('Erro ao carregar dados para edição:', error);
                alert('Erro de conexão ao carregar dados.');
            }
        } else if (e.target.classList.contains('delete-btn')) {
            const localId = e.target.dataset.id;
            if (confirm('Tem certeza que deseja excluir este local?')) {
                try {
                    const response = await fetch(`http://localhost:3000/api/admin/locais/${localId}`, {
                        method: 'DELETE',
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });

                    const result = await response.json();

                    if (response.ok) {
                        alert(result.message);
                        fetchLocais();
                    } else {
                        alert(`Erro ao excluir: ${result.message}`);
                    }
                } catch (error) {
                    console.error('Erro ao excluir local:', error);
                    alert('Erro de conexão ao excluir local.');
                }
            }
        }
    });

    // Inicia o carregamento dos locais ao entrar na página
    fetchLocais();
});