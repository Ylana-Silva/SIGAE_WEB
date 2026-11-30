// ======================================================
// INICIALIZAÇÃO DO SISTEMA
// ======================================================

const sistema = new SIGAE();

const $ = id => document.getElementById(id);


// ======================================================
// CLASSIFICAÇÕES DE RISCO
// ======================================================

const nomesRisco = [
    '',
    'Vermelho - Emergência',
    'Laranja - Muito urgente',
    'Amarelo - Urgente',
    'Verde - Pouco urgente',
    'Azul - Não urgente'
];


// ======================================================
// FUNÇÕES AUXILIARES
// ======================================================

function formatarDataHora(valor) {
    if (!valor) {
        return '-';
    }

    return new Date(valor).toLocaleString('pt-BR');
}


function criarEtiquetaRisco(nivel) {
    return `
        <span class="risco r${nivel}">
            ${nomesRisco[nivel]}
        </span>
    `;
}


function aviso(texto) {
    const elementoMensagem = $('mensagem');

    elementoMensagem.textContent = texto;
    elementoMensagem.style.display = 'block';

    clearTimeout(aviso.temporizador);

    aviso.temporizador = setTimeout(() => {
        elementoMensagem.style.display = 'none';
    }, 3500);
}


function nomePaciente(id) {
    const pacienteEncontrado =
        sistema.buscarPaciente(id);

    if (!pacienteEncontrado) {
        return '-';
    }

    return (
        `${pacienteEncontrado.nome} ` +
        `(#${pacienteEncontrado.id})`
    );
}


function nomeMedico(id) {
    const medicoEncontrado =
        sistema.buscarMedico(id);

    if (!medicoEncontrado) {
        return '-';
    }

    return (
        `${medicoEncontrado.nome} ` +
        `(#${medicoEncontrado.id})`
    );
}


// ======================================================
// NAVEGAÇÃO ENTRE AS PÁGINAS
// ======================================================

function abrir(id) {
    const paginas =
        document.querySelectorAll('.page');

    paginas.forEach(pagina => {
        pagina.classList.remove('active');
    });

    const paginaSelecionada = $(id);

    if (paginaSelecionada) {
        paginaSelecionada.classList.add('active');
    }
}


const botoesNavegacao =
    document.querySelectorAll('nav button');

botoesNavegacao.forEach(botao => {
    botao.onclick = () => {
        abrir(botao.dataset.page);
    };
});


// ======================================================
// CHAMADA DO PRÓXIMO PACIENTE
// ======================================================

function chamar() {
    const confirmou = confirm(
        'Confirmar chamada do paciente prioritário ' +
        'e atribuição automática do médico?'
    );

    if (!confirmou) {
        return;
    }

    try {
        const atendimento =
            sistema.chamarProximo();

        render();

        abrir('atendimentos');

        aviso(
            `Paciente ${
                nomePaciente(atendimento.pacienteId)
            } chamado.`
        );
    } catch (erro) {
        aviso(erro.message);
    }
}


// ======================================================
// RENDERIZAÇÃO PRINCIPAL
// ======================================================

function render() {
    renderizarIndicadores();
    renderizarPacientes();
    renderizarMedicos();
    renderizarFilaMedicos();
    renderizarFilaPacientes();
    renderizarAtendimentos();
    renderizarHistorico();
    renderizarQuantidadeMedicos();
}


// ======================================================
// INDICADORES DO PAINEL
// ======================================================

function renderizarIndicadores() {
    const indicadores = sistema.indicadores();

    const dadosIndicadores = {
        'Aguardando':
            indicadores.aguardando,

        'Em atendimento':
            indicadores.emAtendimento,

        'Concluídos':
            indicadores.concluidos,

        'Cancelados':
            indicadores.cancelados,

        'Médicos disponíveis':
            indicadores.medicosDisponiveis,

        'Médicos ocupados':
            indicadores.medicosOcupados,

        'Médicos indisponíveis':
            indicadores.medicosIndisponiveis
    };

    $('indicadores').innerHTML =
        Object.entries(dadosIndicadores)
            .map(([titulo, quantidade]) => {
                return `
                    <div class="card">
                        ${titulo}

                        <strong>
                            ${quantidade}
                        </strong>
                    </div>
                `;
            })
            .join('');
}


// ======================================================
// TABELA DE PACIENTES
// ======================================================

function renderizarPacientes() {
    const pacientes =
        sistema.ordemChegada.paraArray();

    $('tabPacientes').innerHTML = pacientes
        .map(paciente => {
            let botoes = '';

            if (paciente.situacao === 'aguardando') {
                botoes = `
                    <button
                        onclick="reclassificar(${paciente.id})"
                    >
                        Reclassificar
                    </button>

                    <button
                        class="danger"
                        onclick="cancelarPaciente(${paciente.id})"
                    >
                        Cancelar
                    </button>
                `;
            }

            return `
                <tr>
                    <td>${paciente.id}</td>

                    <td>${paciente.nome}</td>

                    <td>
                        ${formatarDataHora(
                            paciente.chegada
                        )}
                    </td>

                    <td>
                        ${criarEtiquetaRisco(
                            paciente.risco
                        )}
                    </td>

                    <td>${paciente.situacao}</td>

                    <td class="acoes">
                        ${botoes}
                    </td>
                </tr>
            `;
        })
        .join('');
}


// ======================================================
// TABELA DE MÉDICOS
// ======================================================

function renderizarMedicos() {
    const medicos = sistema.dados.medicos;

    $('tabMedicos').innerHTML = medicos
        .map(medico => {
            let botaoDisponibilidade = '';

            if (medico.estado !== 'ocupado') {
                botaoDisponibilidade = `
                    <button
                        onclick="alterarMedico(${medico.id})"
                    >
                        Alterar disponibilidade
                    </button>
                `;
            }

            return `
                <tr>
                    <td>${medico.id}</td>

                    <td>${medico.nome}</td>

                    <td>${medico.registro}</td>

                    <td>${medico.estado}</td>

                    <td>
                        ${medico.consultasConcluidas}
                    </td>

                    <td>
                        ${botaoDisponibilidade}
                    </td>
                </tr>
            `;
        })
        .join('');
}


// ======================================================
// ORDEM DOS MÉDICOS DISPONÍVEIS
// ======================================================

function renderizarFilaMedicos() {
    const medicosDisponiveis =
        sistema.medicosDisponiveis
            .paraArrayOrdenado();

    $('tabFilaMedicos').innerHTML =
        medicosDisponiveis
            .map((medico, indice) => {
                let ultimaAtribuicao = 'Nunca';

                if (medico.ultimaAtribuicao) {
                    ultimaAtribuicao =
                        formatarDataHora(
                            medico.ultimaAtribuicao
                        );
                }

                return `
                    <tr>
                        <td>${indice + 1}</td>

                        <td>
                            ${medico.nome}
                            (#${medico.id})
                        </td>

                        <td>
                            ${medico.consultasConcluidas}
                        </td>

                        <td>
                            ${ultimaAtribuicao}
                        </td>
                    </tr>
                `;
            })
            .join('');
}


// ======================================================
// FILA PRIORITÁRIA DOS PACIENTES
// ======================================================

function renderizarFilaPacientes() {
    const pacientesOrdenados =
        sistema.fila.paraArrayOrdenado();

    $('tabFila').innerHTML =
        pacientesOrdenados
            .map((paciente, indice) => {
                return `
                    <tr>
                        <td>${indice + 1}</td>

                        <td>${paciente.id}</td>

                        <td>${paciente.nome}</td>

                        <td>
                            ${formatarDataHora(
                                paciente.chegada
                            )}
                        </td>

                        <td>
                            ${criarEtiquetaRisco(
                                paciente.risco
                            )}
                        </td>
                    </tr>
                `;
            })
            .join('');
}


// ======================================================
// ATENDIMENTOS EM ANDAMENTO
// ======================================================

function renderizarAtendimentos() {
    const atendimentosAtivos =
        sistema.dados.atendimentos.filter(
            atendimento =>
                atendimento.status ===
                'em atendimento'
        );

    if (atendimentosAtivos.length === 0) {
        $('ativos').innerHTML = `
            <div class="resultado">
                Nenhum atendimento em andamento.
            </div>
        `;

        return;
    }

    $('ativos').innerHTML = atendimentosAtivos
        .map(atendimento => {
            const pacienteEncontrado =
                sistema.buscarPaciente(
                    atendimento.pacienteId
                );

            const medicoEncontrado =
                sistema.buscarMedico(
                    atendimento.medicoId
                );

            return `
                <article class="atendimento">

                    <h4>
                        Atendimento #${atendimento.id}
                    </h4>

                    <p>
                        <b>Paciente:</b>

                        ${pacienteEncontrado.nome}
                        (#${pacienteEncontrado.id})
                    </p>

                    <p>
                        <b>Classificação de risco:</b>

                        ${criarEtiquetaRisco(
                            pacienteEncontrado.risco
                        )}
                    </p>

                    <p>
                        <b>Médico responsável:</b>

                        ${medicoEncontrado.nome}
                        (#${medicoEncontrado.id})
                    </p>

                    <p>
                        <b>Início:</b>

                        ${formatarDataHora(
                            atendimento.inicio
                        )}
                    </p>

                    <textarea
                        id="obs${atendimento.id}"
                        maxlength="500"
                        placeholder="Observação fictícia"
                    >${atendimento.observacao || ''}</textarea>

                    <div class="acoes">

                        <button
                            class="success"
                            onclick="concluirProximo(
                                ${atendimento.id}
                            )"
                        >
                            Concluir e chamar próximo
                        </button>

                        <button
                            onclick="finalizar(
                                ${atendimento.id},
                                'concluido'
                            )"
                        >
                            Concluir
                        </button>

                        <button
                            class="danger"
                            onclick="finalizar(
                                ${atendimento.id},
                                'cancelado'
                            )"
                        >
                            Cancelar
                        </button>

                        <button
                            class="secondary"
                            onclick="desfazer(
                                ${atendimento.id}
                            )"
                        >
                            Desfazer
                        </button>

                    </div>

                </article>
            `;
        })
        .join('');
}


// ======================================================
// HISTÓRICO DE ATENDIMENTOS
// ======================================================

function renderizarHistorico() {
    const historico =
        sistema.dados.atendimentos.filter(
            atendimento =>
                atendimento.status !==
                'em atendimento'
        );

    $('tabHistorico').innerHTML = historico
        .map(atendimento => {
            return `
                <tr>
                    <td>${atendimento.id}</td>

                    <td>
                        ${nomePaciente(
                            atendimento.pacienteId
                        )}
                    </td>

                    <td>
                        ${nomeMedico(
                            atendimento.medicoId
                        )}
                    </td>

                    <td>
                        ${formatarDataHora(
                            atendimento.inicio
                        )}
                    </td>

                    <td>
                        ${formatarDataHora(
                            atendimento.fim
                        )}
                    </td>

                    <td>${atendimento.status}</td>
                </tr>
            `;
        })
        .join('');
}


// ======================================================
// QUANTIDADE CONCLUÍDA POR MÉDICO
// ======================================================

function renderizarQuantidadeMedicos() {
    const medicos = sistema.dados.medicos;

    $('quantidadeMedicos').innerHTML = medicos
        .map(medico => {
            return `
                <div class="card">
                    ${medico.nome}

                    <strong>
                        ${medico.consultasConcluidas}
                    </strong>

                    concluída(s)
                </div>
            `;
        })
        .join('');
}


// ======================================================
// CADASTRO DE PACIENTES
// ======================================================

$('formPaciente').onsubmit = evento => {
    evento.preventDefault();

    try {
        sistema.cadastrarPaciente(
            $('pacienteNome').value,
            $('pacienteRisco').value
        );

        evento.target.reset();

        render();

        aviso('Paciente cadastrado.');
    } catch (erro) {
        aviso(erro.message);
    }
};


// ======================================================
// CADASTRO DE MÉDICOS
// ======================================================

$('formMedico').onsubmit = evento => {
    evento.preventDefault();

    try {
        sistema.cadastrarMedico(
            $('medicoNome').value,
            $('medicoRegistro').value,
            $('medicoEstado').value
        );

        evento.target.reset();

        render();

        aviso('Médico cadastrado.');
    } catch (erro) {
        aviso(erro.message);
    }
};


// ======================================================
// BUSCA DE PACIENTE POR ID
// ======================================================

$('buscarPaciente').onclick = () => {
    const pacienteEncontrado =
        sistema.buscarPaciente(
            $('buscaPaciente').value
        );

    let resultado =
        'Paciente não encontrado.';

    if (pacienteEncontrado) {
        resultado = `
            ${pacienteEncontrado.nome},
            ${nomesRisco[pacienteEncontrado.risco]},
            ${pacienteEncontrado.situacao}
        `;
    }

    $('resultadoPaciente').innerHTML = `
        <div class="resultado">
            ${resultado}
        </div>
    `;
};


// ======================================================
// BUSCA DE MÉDICO POR ID
// ======================================================

$('buscarMedico').onclick = () => {
    const medicoEncontrado =
        sistema.buscarMedico(
            $('buscaMedico').value
        );

    let resultado =
        'Médico não encontrado.';

    if (medicoEncontrado) {
        resultado = `
            ${medicoEncontrado.nome},
            ${medicoEncontrado.registro},
            ${medicoEncontrado.estado},
            ${medicoEncontrado.consultasConcluidas}
            concluída(s)
        `;
    }

    $('resultadoMedico').innerHTML = `
        <div class="resultado">
            ${resultado}
        </div>
    `;
};


// ======================================================
// BUSCA DE ATENDIMENTO POR ID
// ======================================================

$('buscarAtendimento').onclick = () => {
    const atendimentoEncontrado =
        sistema.buscarAtendimento(
            $('buscaAtendimento').value
        );

    let resultado =
        'Atendimento não encontrado.';

    if (atendimentoEncontrado) {
        resultado = `
            Atendimento #${atendimentoEncontrado.id}:
            ${nomePaciente(
                atendimentoEncontrado.pacienteId
            )}
            /
            ${nomeMedico(
                atendimentoEncontrado.medicoId
            )}
            /
            ${atendimentoEncontrado.status}
        `;
    }

    $('resultadoAtendimento').innerHTML = `
        <div class="resultado">
            ${resultado}
        </div>
    `;
};


// ======================================================
// BOTÕES PARA CHAMAR PACIENTE
// ======================================================

$('chamarFila').onclick = chamar;

$('chamarAtendimento').onclick = chamar;


// ======================================================
// RECLASSIFICAÇÃO DE PACIENTE
// ======================================================

function reclassificar(id) {
    const novoRisco = prompt(
        'Novo risco de 1 a 5:'
    );

    if (novoRisco === null) {
        return;
    }

    try {
        sistema.reclassificar(
            id,
            novoRisco
        );

        render();

        aviso('Paciente reclassificado.');
    } catch (erro) {
        aviso(erro.message);
    }
}


// ======================================================
// CANCELAMENTO DE PACIENTE
// ======================================================

function cancelarPaciente(id) {
    const confirmou = confirm(
        'Cancelar paciente?'
    );

    if (!confirmou) {
        return;
    }

    try {
        sistema.cancelarPaciente(id);

        render();

        aviso('Paciente cancelado.');
    } catch (erro) {
        aviso(erro.message);
    }
}


// ======================================================
// ALTERAÇÃO DA DISPONIBILIDADE DO MÉDICO
// ======================================================

function alterarMedico(id) {
    const confirmou = confirm(
        'Alterar disponibilidade?'
    );

    if (!confirmou) {
        return;
    }

    try {
        sistema.alterarMedico(id);

        render();

        aviso('Disponibilidade alterada.');
    } catch (erro) {
        aviso(erro.message);
    }
}


// ======================================================
// CONCLUSÃO OU CANCELAMENTO DO ATENDIMENTO
// ======================================================

function finalizar(id, status) {
    let operacao = 'cancelamento';

    if (status === 'concluido') {
        operacao = 'conclusão';
    }

    const confirmou = confirm(
        `Confirmar ${operacao} do atendimento?`
    );

    if (!confirmou) {
        return;
    }

    try {
        const campoObservacao =
            $(`obs${id}`);

        const observacao =
            campoObservacao
                ? campoObservacao.value
                : '';

        sistema.finalizar(
            id,
            status,
            observacao
        );

        render();

        aviso('Atendimento atualizado.');
    } catch (erro) {
        aviso(erro.message);
    }
}


// ======================================================
// DESFAZER CHAMADA
// ======================================================

function desfazer(id) {
    const confirmou = confirm(
        'Desfazer chamada?'
    );

    if (!confirmou) {
        return;
    }

    try {
        sistema.desfazer(id);

        render();

        aviso(
            'Paciente devolvido à fila.'
        );
    } catch (erro) {
        aviso(erro.message);
    }
}


// ======================================================
// CONCLUIR E CHAMAR O PRÓXIMO
// ======================================================

function concluirProximo(id) {
    const confirmou = confirm(
        'Concluir e chamar o próximo?'
    );

    if (!confirmou) {
        return;
    }

    try {
        const campoObservacao =
            $(`obs${id}`);

        const observacao =
            campoObservacao
                ? campoObservacao.value
                : '';

        const proximoAtendimento =
            sistema.concluirEChamarProximo(
                id,
                observacao
            );

        render();

        if (proximoAtendimento) {
            aviso(
                `Próximo: ${
                    nomePaciente(
                        proximoAtendimento.pacienteId
                    )
                }`
            );
        } else {
            aviso(
                'Concluído. Não há nova ' +
                'chamada possível.'
            );
        }
    } catch (erro) {
        aviso(erro.message);
    }
}


// ======================================================
// CARREGAMENTO DOS DADOS FICTÍCIOS
// ======================================================

$('demo').onclick = () => {
    const confirmou = confirm(
        'Substituir dados atuais por dados fictícios?'
    );

    if (!confirmou) {
        return;
    }

    sistema.carregarDadosDemo();

    render();

    aviso(
        'Dados fictícios carregados.'
    );
};


// ======================================================
// LIMPEZA DOS DADOS
// ======================================================

$('limpar').onclick = () => {
    const confirmou = confirm(
        'Apagar todos os dados?'
    );

    if (!confirmou) {
        return;
    }

    sistema.limparDados();

    render();

    aviso('Dados apagados.');
};


// ======================================================
// INICIALIZAÇÃO DA INTERFACE
// ======================================================

render();