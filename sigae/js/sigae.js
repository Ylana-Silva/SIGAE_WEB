class SIGAE {

    // ==================================================
    // INICIALIZAÇÃO DO SISTEMA
    // ==================================================

    constructor(armazenamento) {
        this.chave = 'sigae_dados_v2';

        this.armazenamento =
            armazenamento ||
            (
                typeof localStorage !== 'undefined'
                    ? localStorage
                    : null
            );

        this.dados = this.carregar();

        this.reconstruir();
    }


    // ==================================================
    // ESTRUTURA INICIAL DOS DADOS
    // ==================================================

    vazio() {
        return {
            pacientes: [],
            medicos: [],
            atendimentos: [],

            proximoPacienteId: 1,
            proximoMedicoId: 1,
            proximoAtendimentoId: 1
        };
    }


    // ==================================================
    // CARREGAMENTO DOS DADOS
    // ==================================================

    carregar() {
        try {
            let textoSalvo = null;

            if (this.armazenamento) {
                textoSalvo =
                    this.armazenamento.getItem(
                        this.chave
                    );
            }

            if (textoSalvo) {
                return JSON.parse(textoSalvo);
            }

            return this.vazio();
        } catch (erro) {
            return this.vazio();
        }
    }


    // ==================================================
    // SALVAMENTO DOS DADOS
    // ==================================================

    salvar() {
        if (this.armazenamento) {
            const dadosEmTexto =
                JSON.stringify(this.dados);

            this.armazenamento.setItem(
                this.chave,
                dadosEmTexto
            );
        }

        this.reconstruir();
    }


    // ==================================================
    // RECONSTRUÇÃO DAS ESTRUTURAS DE DADOS
    // ==================================================

    reconstruir() {
        // Árvores para busca por ID.

        this.pacientesPorId =
            new ArvoreBusca();

        this.medicosPorId =
            new ArvoreBusca();

        this.atendimentosPorId =
            new ArvoreBusca();


        // Lista para ordem cronológica.

        this.ordemChegada =
            new ListaDupla();


        // Heap para a prioridade dos pacientes.

        this.fila =
            new HeapManual(
                prioridadePaciente
            );


        // Árvore para a prioridade dos médicos.

        this.medicosDisponiveis =
            new ArvorePrioridadeMedicos(
                prioridadeMedico
            );


        // Cria uma cópia dos pacientes.
        //
        // A cópia evita alterar diretamente
        // a ordem do vetor salvo.

        const pacientesOrdenados = [
            ...this.dados.pacientes
        ];


        // Ordena os pacientes por:
        //
        // 1. Horário de chegada;
        // 2. Menor ID.

        pacientesOrdenados.sort(
            (pacienteA, pacienteB) => {
                const comparacaoChegada =
                    pacienteA.chegada.localeCompare(
                        pacienteB.chegada
                    );

                if (comparacaoChegada !== 0) {
                    return comparacaoChegada;
                }

                return pacienteA.id - pacienteB.id;
            }
        );


        // Reconstrói as estruturas de pacientes.

        for (
            const paciente
            of pacientesOrdenados
        ) {
            this.pacientesPorId.inserir(
                paciente.id,
                paciente
            );

            this.ordemChegada.adicionar(
                paciente
            );

            if (
                paciente.situacao ===
                'aguardando'
            ) {
                this.fila.inserir(
                    paciente
                );
            }
        }


        // Reconstrói as estruturas de médicos.

        for (
            const medico
            of this.dados.medicos
        ) {
            this.medicosPorId.inserir(
                medico.id,
                medico
            );

            if (
                medico.estado ===
                'disponivel'
            ) {
                this.medicosDisponiveis.inserir(
                    medico
                );
            }
        }


        // Reconstrói a árvore de atendimentos.

        for (
            const atendimento
            of this.dados.atendimentos
        ) {
            this.atendimentosPorId.inserir(
                atendimento.id,
                atendimento
            );
        }
    }


    // ==================================================
    // CADASTRO DE PACIENTE
    // ==================================================

    cadastrarPaciente(
        nome,
        risco,
        chegada
    ) {
        nome = String(
            nome || ''
        ).trim();

        risco = Number(risco);


        // Validação do nome.

        if (nome.length < 3) {
            throw Error(
                'Informe um nome com pelo menos ' +
                '3 caracteres.'
            );
        }


        // Validação do nível de risco.

        if (
            !Number.isInteger(risco) ||
            risco < 1 ||
            risco > 5
        ) {
            throw Error(
                'Classificação de risco inválida.'
            );
        }


        const paciente = {
            id:
                this.dados.proximoPacienteId++,

            nome: nome,

            chegada:
                chegada ||
                new Date().toISOString(),

            risco: risco,

            situacao: 'aguardando'
        };


        this.dados.pacientes.push(
            paciente
        );

        this.salvar();

        return paciente;
    }


    // ==================================================
    // CADASTRO DE MÉDICO
    // ==================================================

    cadastrarMedico(
        nome,
        registro,
        estado = 'disponivel'
    ) {
        nome = String(
            nome || ''
        ).trim();

        registro = String(
            registro || ''
        ).trim();


        // Validação do nome e do registro.

        if (
            nome.length < 3 ||
            registro.length < 3
        ) {
            throw Error(
                'Preencha nome e registro fictício.'
            );
        }


        // Validação da disponibilidade.

        const estadosPermitidos = [
            'disponivel',
            'indisponivel'
        ];

        if (
            !estadosPermitidos.includes(
                estado
            )
        ) {
            throw Error(
                'Disponibilidade inválida.'
            );
        }


        const medico = {
            id:
                this.dados.proximoMedicoId++,

            nome: nome,
            registro: registro,
            estado: estado,

            consultasConcluidas: 0,
            ultimaAtribuicao: 0
        };


        this.dados.medicos.push(
            medico
        );

        this.salvar();

        return medico;
    }


    // ==================================================
    // BUSCA POR ID
    // ==================================================

    buscarPaciente(id) {
        const idNumerico = Number(id);

        return this.pacientesPorId.buscar(
            idNumerico
        );
    }


    buscarMedico(id) {
        const idNumerico = Number(id);

        return this.medicosPorId.buscar(
            idNumerico
        );
    }


    buscarAtendimento(id) {
        const idNumerico = Number(id);

        return this.atendimentosPorId.buscar(
            idNumerico
        );
    }


    // ==================================================
    // RECLASSIFICAÇÃO DO PACIENTE
    // ==================================================

    reclassificar(id, risco) {
        const paciente =
            this.buscarPaciente(id);

        risco = Number(risco);


        if (!paciente) {
            throw Error(
                'Paciente não encontrado.'
            );
        }


        if (
            paciente.situacao !==
            'aguardando'
        ) {
            throw Error(
                'Somente pacientes aguardando ' +
                'podem ser reclassificados.'
            );
        }


        if (
            !Number.isInteger(risco) ||
            risco < 1 ||
            risco > 5
        ) {
            throw Error(
                'Risco inválido.'
            );
        }


        paciente.risco = risco;

        this.salvar();

        return paciente;
    }


    // ==================================================
    // CANCELAMENTO DO PACIENTE
    // ==================================================

    cancelarPaciente(id) {
        const paciente =
            this.buscarPaciente(id);


        if (
            !paciente ||
            paciente.situacao !==
                'aguardando'
        ) {
            throw Error(
                'Paciente aguardando não encontrado.'
            );
        }


        paciente.situacao =
            'cancelado';

        this.salvar();
    }


    // ==================================================
    // ALTERAÇÃO DA DISPONIBILIDADE DO MÉDICO
    // ==================================================

    alterarMedico(id) {
        const medico =
            this.buscarMedico(id);


        if (!medico) {
            throw Error(
                'Médico não encontrado.'
            );
        }


        if (
            medico.estado ===
            'ocupado'
        ) {
            throw Error(
                'Médico em atendimento ' +
                'não pode ser alterado.'
            );
        }


        if (
            medico.estado ===
            'disponivel'
        ) {
            medico.estado =
                'indisponivel';
        } else {
            medico.estado =
                'disponivel';
        }


        this.salvar();
    }


    // ==================================================
    // CHAMADA DO PRÓXIMO PACIENTE
    // ==================================================

    chamarProximo() {
        // Primeiro verifica se existe paciente.

        if (
            this.fila.tamanho() === 0
        ) {
            throw Error(
                'Não há pacientes aguardando.'
            );
        }


        // Depois verifica se existe médico.
        //
        // O paciente só será retirado da fila
        // depois das duas verificações.

        if (
            this.medicosDisponiveis.tamanho()
            === 0
        ) {
            throw Error(
                'Não há médicos disponíveis.'
            );
        }


        // Retira o paciente prioritário do heap.

        const paciente =
            this.fila.removerTopo();


        // Retira o médico prioritário da árvore.

        const medico =
            this.medicosDisponiveis
                .removerMenor();


        // Atualiza as situações.

        paciente.situacao =
            'em atendimento';

        medico.estado =
            'ocupado';

        medico.ultimaAtribuicao =
            Date.now();


        // Cria o atendimento.

        const atendimento = {
            id:
                this.dados
                    .proximoAtendimentoId++,

            pacienteId: paciente.id,
            medicoId: medico.id,

            inicio:
                new Date().toISOString(),

            fim: null,

            status:
                'em atendimento',

            observacao: ''
        };


        this.dados.atendimentos.push(
            atendimento
        );

        this.salvar();

        return atendimento;
    }


    // ==================================================
    // FINALIZAÇÃO OU CANCELAMENTO
    // ==================================================

    finalizar(
        id,
        status,
        observacao = ''
    ) {
        const statusPermitidos = [
            'concluido',
            'cancelado'
        ];


        if (
            !statusPermitidos.includes(
                status
            )
        ) {
            throw Error(
                'Status de finalização inválido.'
            );
        }


        const atendimento =
            this.buscarAtendimento(id);


        if (
            !atendimento ||
            atendimento.status !==
                'em atendimento'
        ) {
            throw Error(
                'Atendimento ativo não encontrado.'
            );
        }


        const paciente =
            this.buscarPaciente(
                atendimento.pacienteId
            );

        const medico =
            this.buscarMedico(
                atendimento.medicoId
            );


        // Atualiza o atendimento.

        atendimento.status = status;

        atendimento.fim =
            new Date().toISOString();

        atendimento.observacao =
            String(
                observacao || ''
            ).trim();


        // Atualiza o paciente.

        paciente.situacao =
            status;


        // Libera o médico.

        medico.estado =
            'disponivel';


        // Somente consultas concluídas
        // aumentam o contador.

        if (
            status === 'concluido'
        ) {
            medico.consultasConcluidas++;
        }


        this.salvar();

        return atendimento;
    }


    // ==================================================
    // DESFAZER CHAMADA
    // ==================================================

    desfazer(id) {
        const idNumerico = Number(id);


        const indiceAtendimento =
            this.dados.atendimentos.findIndex(
                atendimento =>
                    atendimento.id ===
                    idNumerico
            );


        const atendimento =
            this.dados.atendimentos[
                indiceAtendimento
            ];


        if (
            !atendimento ||
            atendimento.status !==
                'em atendimento'
        ) {
            throw Error(
                'Atendimento ativo não encontrado.'
            );
        }


        const paciente =
            this.buscarPaciente(
                atendimento.pacienteId
            );

        const medico =
            this.buscarMedico(
                atendimento.medicoId
            );


        // Devolve o paciente para a fila.

        paciente.situacao =
            'aguardando';


        // Libera o médico.

        medico.estado =
            'disponivel';


        // Remove o atendimento criado.

        this.dados.atendimentos.splice(
            indiceAtendimento,
            1
        );


        this.salvar();
    }


    // ==================================================
    // CONCLUIR E CHAMAR O PRÓXIMO
    // ==================================================

    concluirEChamarProximo(
        id,
        observacao = ''
    ) {
        // Conclui o atendimento atual.

        this.finalizar(
            id,
            'concluido',
            observacao
        );


        const existePaciente =
            this.fila.tamanho() > 0;

        const existeMedico =
            this.medicosDisponiveis
                .tamanho() > 0;


        // Só realiza uma nova chamada se houver
        // paciente e médico disponíveis.

        if (
            existePaciente &&
            existeMedico
        ) {
            return this.chamarProximo();
        }


        return null;
    }


    // ==================================================
    // INDICADORES DO PAINEL
    // ==================================================

    indicadores() {
        const contar = (
            lista,
            campo,
            valor
        ) => {
            return lista.filter(
                item =>
                    item[campo] === valor
            ).length;
        };


        return {
            aguardando: contar(
                this.dados.pacientes,
                'situacao',
                'aguardando'
            ),

            emAtendimento: contar(
                this.dados.pacientes,
                'situacao',
                'em atendimento'
            ),

            concluidos: contar(
                this.dados.pacientes,
                'situacao',
                'concluido'
            ),

            cancelados: contar(
                this.dados.pacientes,
                'situacao',
                'cancelado'
            ),

            medicosDisponiveis: contar(
                this.dados.medicos,
                'estado',
                'disponivel'
            ),

            medicosOcupados: contar(
                this.dados.medicos,
                'estado',
                'ocupado'
            ),

            medicosIndisponiveis: contar(
                this.dados.medicos,
                'estado',
                'indisponivel'
            )
        };
    }


    // ==================================================
    // DADOS FICTÍCIOS PARA DEMONSTRAÇÃO
    // ==================================================

    carregarDadosDemo() {
        // Reinicia os dados.

        this.dados = this.vazio();


        // Cadastra três médicos fictícios.

        this.cadastrarMedico(
            'Juliano',
            'REG-FICT-001',
            'disponivel'
        );

        this.cadastrarMedico(
            'Alex',
            'REG-FICT-002',
            'disponivel'
        );

        this.cadastrarMedico(
            'Julia',
            'REG-FICT-003',
            'disponivel'
        );


        const horarioAtual =
            Date.now();

        const minuto =
            60 * 1000;


        // Paciente azul:
        // chegou há 50 minutos.

        this.cadastrarPaciente(
            'Paciente Azul',
            5,
            new Date(
                horarioAtual -
                50 * minuto
            ).toISOString()
        );


        // Paciente vermelho:
        // chegou há 10 minutos.
        //
        // Mesmo tendo chegado depois,
        // deverá possuir prioridade.

        this.cadastrarPaciente(
            'Paciente Vermelho',
            1,
            new Date(
                horarioAtual -
                10 * minuto
            ).toISOString()
        );


        // Dois pacientes amarelos
        // com o mesmo horário.
        //
        // O menor ID será usado
        // como desempate.

        this.cadastrarPaciente(
            'Paciente Amarelo A',
            3,
            new Date(
                horarioAtual -
                40 * minuto
            ).toISOString()
        );

        this.cadastrarPaciente(
            'Paciente Amarelo B',
            3,
            new Date(
                horarioAtual -
                40 * minuto
            ).toISOString()
        );
    }


    // ==================================================
    // LIMPEZA DOS DADOS
    // ==================================================

    limparDados() {
        this.dados =
            this.vazio();


        if (this.armazenamento) {
            this.armazenamento.removeItem(
                this.chave
            );
        }


        this.reconstruir();
    }
}


// ======================================================
// EXPORTAÇÃO PARA OS TESTES COM NODE.JS
// ======================================================

if (
    typeof module !== 'undefined'
) {
    module.exports = {
        SIGAE
    };
}