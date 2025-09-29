document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('adminToken');
    const tableBody = document.querySelector('#avaliacoes-table tbody');
    const loadingMessage = document.getElementById('loading-message');
    const noDataMessage = document.getElementById('no-data-message');

    // Função para buscar e listar as avaliações
    const fetchAvaliations = async () => {
        try {
            loadingMessage.style.display = 'block';
            tableBody.innerHTML = '';
            noDataMessage.style.display = 'none';

            const response = await fetch('http://localhost:3000/api/admin/avaliacoes', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    window.location.href = 'login.html';
                }
                throw new Error('Erro ao carregar avaliações.');
            }

            const avaliacoes = await response.json();
            
            loadingMessage.style.display = 'none';

            if (avaliacoes.length === 0) {
                noDataMessage.style.display = 'block';
                return;
            }

            avaliacoes.forEach(avaliacao => {
                const row = document.createElement('tr');
                const dataFormatada = new Date(avaliacao.data_avaliacao).toLocaleDateString('pt-BR');
                row.innerHTML = `
                    <td>${avaliacao.id_avaliacao}</td>
                    <td>${avaliacao.nome_local}</td>
                    <td>${avaliacao.nome_usuario}</td>
                    <td>${avaliacao.nota}</td>
                    <td>${avaliacao.comentario || 'Sem comentário'}</td>
                    <td>${dataFormatada}</td>
                    <td>
                        <button class="delete-btn" data-id="${avaliacao.id_avaliacao}">Excluir</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        } catch (error) {
            console.error('Erro ao buscar avaliações:', error);
            loadingMessage.textContent = 'Erro ao carregar os dados.';
        }
    };

    // Lógica para deletar uma avaliação
    tableBody.addEventListener('click', async (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const id = e.target.dataset.id;
            if (confirm('Tem certeza que deseja excluir esta avaliação?')) {
                try {
                    const response = await fetch(`http://localhost:3000/api/admin/avaliacoes/${id}`, {
                        method: 'DELETE',
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });

                    const result = await response.json();

                    if (response.ok) {
                        alert(result.message);
                        fetchAvaliations(); // Recarrega a lista
                    } else {
                        alert(`Erro ao excluir: ${result.message}`);
                    }
                } catch (error) {
                    console.error('Erro ao excluir avaliação:', error);
                    alert('Erro de conexão ao excluir avaliação.');
                }
            }
        }
    });

    // Inicia o carregamento das avaliações ao entrar na página
    fetchAvaliations();
});