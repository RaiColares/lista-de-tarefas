/**
 * TaskFlow - Gerenciador de Tarefas Premium
 * Código desenvolvido para fins educacionais e práticos.
 * Todas as funções contêm explicações detalhadas em português.
 */

// ==========================================================================
// SELEÇÃO DE ELEMENTOS DO DOM (DOCUMENT OBJECT MODEL)
// ==========================================================================
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const clearAllBtn = document.getElementById('clear-all-btn');

// Elementos de Estatísticas
const totalTasksEl = document.getElementById('total-tasks');
const completedTasksEl = document.getElementById('completed-tasks');
const pendingTasksEl = document.getElementById('pending-tasks');

// Filtros
const filterButtons = document.querySelectorAll('.filter-btn');

// ==========================================================================
// ESTADO DA APLICAÇÃO (STATE)
// ==========================================================================
// Array global que armazena todas as tarefas e filtro atual
let tasks = [];
let currentFilter = 'all'; // Pode ser: 'all', 'active' ou 'completed'

// ==========================================================================
// FUNÇÕES PRINCIPAIS E LÓGICA DE NEGÓCIO
// ==========================================================================

/**
 * Função inicializadora da aplicação.
 * Configura os escutadores de eventos (event listeners) e carrega os dados salvos.
 */
function inicializarApp() {
    // Carrega as tarefas salvas no localStorage assim que a página é aberta
    carregarTarefasDoLocalStorage();

    // Evento de envio do formulário (submissão) para adicionar nova tarefa
    todoForm.addEventListener('submit', adicionarTarefa);

    // Evento para limpar todas as tarefas de uma vez
    clearAllBtn.addEventListener('clear-all-click', limparTodasTarefas); // Adicionando suporte para clique direto ou customizado
    clearAllBtn.addEventListener('click', limparTodasTarefas);

    // Configura os botões de filtro
    filterButtons.forEach(btn => {
        btn.addEventListener('click', alterarFiltro);
    });

    // Renderiza (desenha) as tarefas na tela pela primeira vez
    renderizarTarefas();
}

/**
 * Carrega as tarefas previamente salvas no LocalStorage do navegador.
 * Caso não existam dados salvos, inicializa o array como vazio.
 */
function carregarTarefasDoLocalStorage() {
    // Busca os dados da chave 'taskflow_tasks' no localStorage
    const dadosSalvos = localStorage.getItem('taskflow_tasks');
    
    // Se houver dados salvos, converte a string JSON de volta para array
    if (dadosSalvos) {
        tasks = JSON.parse(dadosSalvos);
    } else {
        tasks = [];
    }
}

/**
 * Salva o estado atual do array de tarefas no LocalStorage do navegador.
 * Converte o array para string no formato JSON para permitir o armazenamento.
 */
function salvarNoLocalStorage() {
    localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
}

/**
 * Atualiza o painel de estatísticas (Total, Concluídas, Pendentes).
 * Filtra dinamicamente as tarefas baseado em seu status para calcular os valores.
 */
function atualizarEstatisticas() {
    const total = tasks.length;
    const concluidas = tasks.filter(task => task.completed).length;
    const pendentes = total - concluidas;

    // Atualiza o texto dos elementos HTML na tela com efeito de transição suave
    totalTasksEl.textContent = total;
    completedTasksEl.textContent = concluidas;
    pendingTasksEl.textContent = pendentes;
}

/**
 * Adiciona uma nova tarefa à lista.
 * Captura o valor digitado pelo usuário, faz a validação e insere no array principal.
 * 
 * @param {Event} event - O objeto do evento de submissão do formulário.
 */
function adicionarTarefa(event) {
    // Evita o comportamento padrão do formulário de recarregar a página ao enviar
    event.preventDefault();

    // Captura o valor do input e remove espaços em branco extras nas pontas
    const textoTarefa = todoInput.value.trim();

    // Validação básica: se o campo estiver vazio, não faz nada
    if (textoTarefa === '') return;

    // Cria um objeto de tarefa com ID único (usando timestamp atual), o texto e status 'completed' falso
    const novaTarefa = {
        id: Date.now(),
        text: textoTarefa,
        completed: false
    };

    // Adiciona o novo objeto no topo da nossa lista de tarefas
    tasks.unshift(novaTarefa);

    // Limpa o campo de texto do input para a próxima digitação
    todoInput.value = '';

    // Salva o novo estado no navegador
    salvarNoLocalStorage();

    // Atualiza a visualização das tarefas e as estatísticas na tela
    renderizarTarefas();
}

/**
 * Altera o status de conclusão da tarefa (concluída / pendente).
 * Procura a tarefa pelo ID e inverte o valor booleano do campo 'completed'.
 * 
 * @param {number} id - O ID identificador único da tarefa.
 */
function alternarConclusao(id) {
    // Mapeia o array de tarefas, invertendo o status 'completed' da tarefa correspondente ao ID informado
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });

    // Salva no LocalStorage as modificações feitas
    salvarNoLocalStorage();

    // Redesenha a lista na tela para aplicar o novo estilo de concluído
    renderizarTarefas();
}

/**
 * Habilita o modo de edição em uma tarefa específica diretamente na interface.
 * Transforma o texto da tarefa em um campo de input de texto editável.
 * 
 * @param {number} id - O ID identificador da tarefa que será alterada.
 * @param {HTMLElement} liElement - O elemento de lista HTML (<li>) que contém a tarefa.
 */
function iniciarEdicao(id, liElement) {
    // Procura o objeto de tarefa dentro do array correspondente ao ID
    const tarefa = tasks.find(task => task.id === id);
    if (!tarefa) return;

    // Seleciona a div wrapper que contém o texto da tarefa
    const textWrapper = liElement.querySelector('.todo-text-wrapper');
    const textElement = liElement.querySelector('.todo-text');
    
    // Seleciona o botão de edição atual para transformá-lo em botão de salvar
    const editBtn = liElement.querySelector('.btn-edit');

    // Cria um elemento de input HTML dinamicamente para permitir a edição
    const inputEdicao = document.createElement('input');
    inputEdicao.type = 'text';
    inputEdicao.className = 'edit-input';
    inputEdicao.value = tarefa.text;
    inputEdicao.maxLength = 100;

    // Substitui o elemento de texto estático pelo novo input de edição
    textWrapper.replaceChild(inputEdicao, textElement);
    
    // Foca automaticamente o cursor no input criado e seleciona todo o texto
    inputEdicao.focus();
    inputEdicao.select();

    // Altera o visual do botão para salvar (ícone de check/disquete e cor específica)
    editBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i>';
    editBtn.classList.add('btn-save');
    editBtn.title = 'Salvar Alteração';

    // Cria uma função auxiliar interna para salvar a edição
    const salvarAlteracao = () => {
        const novoTexto = inputEdicao.value.trim();
        
        // Se o usuário apagar todo o texto, mantemos o texto original da tarefa
        if (novoTexto !== '') {
            salvarEdicao(id, novoTexto);
        } else {
            renderizarTarefas(); // Apenas redesenha para restaurar o estado anterior
        }
    };

    // Salva as alterações ao apertar a tecla 'Enter'
    inputEdicao.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            salvarAlteracao();
        }
        // Cancela a edição se o usuário apertar 'Escape'
        if (e.key === 'Escape') {
            renderizarTarefas();
        }
    });

    // Remove a escuta padrão do clique de edição para evitar duplicidades e associa ao salvamento
    editBtn.replaceWith(editBtn.cloneNode(true));
    const novoEditBtn = liElement.querySelector('.btn-edit');
    novoEditBtn.addEventListener('click', salvarAlteracao);
}

/**
 * Atualiza o texto da tarefa editada no array de tarefas e salva as modificações.
 * 
 * @param {number} id - O ID identificador da tarefa.
 * @param {string} novoTexto - O novo texto digitado pelo usuário.
 */
function salvarEdicao(id, novoTexto) {
    // Altera o texto da tarefa mapeando o array principal
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, text: novoTexto };
        }
        return task;
    });

    // Salva a alteração no LocalStorage do navegador
    salvarNoLocalStorage();

    // Redesenha a lista de tarefas atualizada na tela
    renderizarTarefas();
}

/**
 * Exclui uma tarefa com efeito de animação de saída.
 * Adiciona uma classe CSS temporária para rodar a animação e depois remove o item do array.
 * 
 * @param {number} id - O ID identificador da tarefa a ser excluída.
 * @param {HTMLElement} liElement - O elemento de lista HTML correspondente à tarefa no DOM.
 */
function excluirTarefa(id, liElement) {
    // Adiciona a classe de animação de saída (fade-out/slide-out) definida no CSS
    liElement.classList.add('removing');

    // Aguarda o término da animação (300ms) antes de efetuar a exclusão no DOM e no Array
    liElement.addEventListener('animationend', () => {
        // Filtra o array, mantendo apenas as tarefas que tenham ID diferente do excluído
        tasks = tasks.filter(task => task.id !== id);

        // Salva a nova lista sem a tarefa excluída no LocalStorage
        salvarNoLocalStorage();

        // Atualiza a visualização final na tela e reconstrói as estatísticas
        renderizarTarefas();
    });
}

/**
 * Remove todas as tarefas de uma única vez após a confirmação do usuário.
 */
function limparTodasTarefas() {
    // Se o usuário não tiver tarefas, não executa nenhuma ação
    if (tasks.length === 0) return;

    // Exibe um prompt de confirmação simples do navegador
    const confirmar = confirm("Tem certeza de que deseja excluir TODAS as tarefas da lista?");

    // Se confirmado, esvazia o array de tarefas, atualiza o localStorage e redesenha a tela
    if (confirmar) {
        tasks = [];
        salvarNoLocalStorage();
        renderizarTarefas();
    }
}

/**
 * Altera a visualização das tarefas com base no botão de filtro clicado (Todas, Pendentes, Concluídas).
 * 
 * @param {Event} event - O objeto do evento de clique no botão de filtro.
 */
function alterarFiltro(event) {
    // Remove a classe 'active' de todos os botões de filtro
    filterButtons.forEach(btn => btn.classList.remove('active'));

    // Adiciona a classe 'active' apenas no botão que foi clicado
    event.target.classList.add('active');

    // Captura o tipo de filtro a partir do atributo customizado 'data-filter'
    currentFilter = event.target.getAttribute('data-filter');

    // Renderiza a lista de tarefas aplicando as regras do novo filtro selecionado
    renderizarTarefas();
}

/**
 * Filtra o array global de tarefas com base na categoria ativa de visualização.
 * 
 * @returns {Array} Array contendo apenas as tarefas que correspondem ao filtro ativo.
 */
function obterTarefasFiltradas() {
    switch (currentFilter) {
        case 'active':
            // Retorna apenas as tarefas pendentes (completed === false)
            return tasks.filter(task => !task.completed);
        case 'completed':
            // Retorna apenas as tarefas concluídas (completed === true)
            return tasks.filter(task => task.completed);
        case 'all':
        default:
            // Retorna a lista inteira sem filtros de status
            return tasks;
    }
}

/**
 * Cria dinamicamente toda a estrutura HTML de cada tarefa e insere no DOM.
 * Gerencia a visibilidade do 'empty state' caso não existam tarefas.
 */
function renderizarTarefas() {
    // Limpa os elementos antigos contidos dentro da lista HTML (<ul>)
    todoList.innerHTML = '';

    // Obtém as tarefas conforme o filtro selecionado no momento
    const tarefasFiltradas = obterTarefasFiltradas();

    // Controle de Exibição da tela vazia (Empty State)
    // Se não houver tarefas correspondentes ao filtro atual, exibe a mensagem amigável
    if (tarefasFiltradas.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
    }

    // Percorre cada uma das tarefas filtradas para construir os elementos na página
    tarefasFiltradas.forEach(task => {
        // 1. Cria a tag de lista <li> e define suas classes
        const li = document.createElement('li');
        li.className = `todo-item ${task.completed ? 'completed' : ''}`;
        li.setAttribute('data-id', task.id);

        // 2. Cria a div interna de wrapper para a área de texto da tarefa
        const textWrapper = document.createElement('div');
        textWrapper.className = 'todo-text-wrapper';

        // 3. Cria o elemento contendo o texto da tarefa
        const textSpan = document.createElement('span');
        textSpan.className = 'todo-text';
        textSpan.textContent = task.text;

        // Anexa o texto no wrapper
        textWrapper.appendChild(textSpan);

        // 4. Cria a div agrupando os botões de ação na direita do item
        const actionsGroup = document.createElement('div');
        actionsGroup.className = 'actions-group';

        // 5. Botão "Concluir" com ícone de checkmark
        const completeBtn = document.createElement('button');
        completeBtn.className = 'action-btn btn-complete';
        completeBtn.title = task.completed ? 'Desmarcar como concluída' : 'Concluir Tarefa';
        completeBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
        // Evento de clique para concluir/pendenciar tarefa
        completeBtn.addEventListener('click', () => alternarConclusao(task.id));

        // 6. Botão "Alterar" com ícone de lápis para edição
        const editBtn = document.createElement('button');
        editBtn.className = 'action-btn btn-edit';
        editBtn.title = 'Editar Tarefa';
        editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
        // Evento de clique para abrir o editor
        editBtn.addEventListener('click', () => iniciarEdicao(task.id, li));

        // Desabilita a edição se a tarefa já estiver concluída para manter consistência lógica
        if (task.completed) {
            editBtn.disabled = true;
            editBtn.style.opacity = '0.3';
            editBtn.style.cursor = 'not-allowed';
            editBtn.title = 'Não é possível alterar tarefas concluídas';
        }

        // 7. Botão "Excluir" com ícone de lixeira
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'action-btn btn-delete';
        deleteBtn.title = 'Excluir Tarefa';
        deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
        // Evento de clique para acionar a exclusão
        deleteBtn.addEventListener('click', () => excluirTarefa(task.id, li));

        // Agrupa os botões criados dentro do grupo de ações
        actionsGroup.appendChild(completeBtn);
        actionsGroup.appendChild(editBtn);
        actionsGroup.appendChild(deleteBtn);

        // Agrupa a área de texto e as ações dentro da tag de lista (<li>)
        li.appendChild(textWrapper);
        li.appendChild(actionsGroup);

        // Insere o item de lista (<li>) completo no contêiner principal da lista (<ul>)
        todoList.appendChild(li);
    });

    // Atualiza as estatísticas globais da tela toda vez que a lista for redesenhada
    atualizarEstatisticas();
}

// ==========================================================================
// INICIALIZAÇÃO AUTOMÁTICA
// ==========================================================================
// Aguarda o carregamento completo do DOM da página antes de inicializar o app
document.addEventListener('DOMContentLoaded', inicializarApp);
