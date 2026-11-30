// ======================================================
// IMPORTAÇÃO DAS FERRAMENTAS DE TESTE
// ======================================================

const assert = require('assert');


// ======================================================
// IMPORTAÇÃO DAS ESTRUTURAS DE DADOS
// ======================================================

const estruturas = require('../js/structures.js');

// Disponibiliza as estruturas no ambiente global,
// pois a classe SIGAE utiliza essas classes.
Object.assign(global, estruturas);


// ======================================================
// IMPORTAÇÃO DA CLASSE PRINCIPAL
// ======================================================

const { SIGAE } = require('../js/sigae.js');


// ======================================================
// SIMULAÇÃO DO LOCALSTORAGE
// ======================================================

// O Node.js não possui localStorage.
// Esta classe simula o armazenamento do navegador.

class Memoria {

    constructor() {
        this.valores = {};
    }


    getItem(chave) {
        return this.valores[chave] || null;
    }


    setItem(chave, valor) {
        this.valores[chave] = valor;
    }


    removeItem(chave) {
        delete this.valores[chave];
    }
}


// ======================================================
// CRIAÇÃO DE UM SISTEMA NOVO PARA TESTES
// ======================================================

function criarSistemaNovo() {
    const armazenamento = new Memoria();

    return new SIGAE(armazenamento);
}


// ======================================================
// TESTE 1: BUSCA NA ÁRVORE BINÁRIA
// ======================================================

// Cria uma árvore binária de busca.

const arvore = new ArvoreBusca();


// Insere 100 IDs em ordem crescente.
//
// Este é um caso adverso porque a árvore binária
// comum pode ficar degenerada quando recebe
// valores já ordenados.

for (let id = 1; id <= 100; id++) {
    arvore.inserir(
        id,
        `P${id}`
    );
}


// Verifica se o registro 100 foi encontrado.

assert.equal(
    arvore.buscar(100),
    'P100'
);


// Verifica se um registro inexistente retorna null.

assert.equal(
    arvore.buscar(999),
    null
);


// ======================================================
// TESTE 2: CRIAÇÃO DO SISTEMA
// ======================================================

let sistema = criarSistemaNovo();


// ======================================================
// TESTE 3: CADASTRO DE PACIENTES FORA DA ORDEM
// ======================================================

// Paciente ID 1:
// risco 3 e chegada às 10:00.

sistema.cadastrarPaciente(
    'Mais tarde risco 3',
    3,
    '2026-01-01T10:00:00Z'
);


// Paciente ID 2:
// risco 3 e chegada às 08:00.

sistema.cadastrarPaciente(
    'Mais cedo risco 3',
    3,
    '2026-01-01T08:00:00Z'
);


// Paciente ID 3:
// risco 1 e chegada às 11:00.
//
// Mesmo chegando depois, deverá ser o primeiro,
// pois possui o risco mais urgente.

sistema.cadastrarPaciente(
    'Risco um',
    1,
    '2026-01-01T11:00:00Z'
);


// Paciente ID 4:
// risco 3 e mesmo horário do paciente ID 2.
//
// Como o ID 2 é menor, o paciente ID 2
// deverá aparecer antes do paciente ID 4.

sistema.cadastrarPaciente(
    'Mesmo horário menor ID',
    3,
    '2026-01-01T08:00:00Z'
);


// ======================================================
// TESTE 4: PRIORIDADE DA FILA DE PACIENTES
// ======================================================

const ordemFilaPacientes = sistema.fila
    .paraArrayOrdenado()
    .map(paciente => paciente.id);


// Ordem esperada:
//
// 1º: ID 3
//     Possui risco 1.
//
// 2º: ID 2
//     Risco 3 e chegada às 08:00.
//     Possui ID menor que o paciente ID 4.
//
// 3º: ID 4
//     Risco 3 e chegada às 08:00.
//
// 4º: ID 1
//     Risco 3 e chegada às 10:00.

assert.deepEqual(
    ordemFilaPacientes,
    [
        3,
        2,
        4,
        1
    ]
);


// ======================================================
// TESTE 5: ORDEM CRONOLÓGICA DOS PACIENTES
// ======================================================

const ordemCronologica = sistema.ordemChegada
    .paraArray()
    .map(paciente => paciente.id);


// Ordem esperada pelo horário:
//
// ID 2: 08:00
// ID 4: 08:00, mas possui ID maior
// ID 1: 10:00
// ID 3: 11:00

assert.deepEqual(
    ordemCronologica,
    [
        2,
        4,
        1,
        3
    ]
);


// ======================================================
// TESTE 6: CADASTRO DE MÉDICOS
// ======================================================

sistema.cadastrarMedico(
    'Médico Um',
    'REG1'
);

sistema.cadastrarMedico(
    'Médico Dois',
    'REG2'
);

sistema.cadastrarMedico(
    'Médico Três',
    'REG3'
);


// ======================================================
// TESTE 7: DESEMPATE INICIAL DOS MÉDICOS
// ======================================================

// Os três médicos começam com:
//
// consultas concluídas = 0
// última atribuição = 0
//
// Portanto, o desempate deverá ocorrer pelo ID.

const ordemInicialMedicos = sistema.medicosDisponiveis
    .paraArrayOrdenado()
    .map(medico => medico.id);


assert.deepEqual(
    ordemInicialMedicos,
    [
        1,
        2,
        3
    ]
);


// ======================================================
// TESTE 8: ATENDIMENTOS SIMULTÂNEOS
// ======================================================

// Primeira chamada:
// deverá selecionar o paciente prioritário e o médico 1.

const atendimentoUm =
    sistema.chamarProximo();


// Segunda chamada:
// deverá selecionar outro paciente e o médico 2.

const atendimentoDois =
    sistema.chamarProximo();


// Terceira chamada:
// deverá selecionar outro paciente e o médico 3.

const atendimentoTres =
    sistema.chamarProximo();


// ======================================================
// TESTE 9: MÉDICO NÃO PODE ATENDER DOIS PACIENTES
// ======================================================

// Cria um conjunto com os IDs dos médicos chamados.
//
// O Set não participa da lógica do sistema.
// Ele é usado somente no teste para verificar
// se os três IDs são diferentes.

const medicosChamados = new Set([
    atendimentoUm.medicoId,
    atendimentoDois.medicoId,
    atendimentoTres.medicoId
]);


// O conjunto deve possuir três médicos diferentes.

assert.equal(
    medicosChamados.size,
    3
);


// ======================================================
// TESTE 10: PACIENTE PRIORITÁRIO FOI CHAMADO
// ======================================================

// O paciente ID 3 possui risco 1.
// Portanto, deve participar da primeira chamada.

assert.equal(
    atendimentoUm.pacienteId,
    3
);


// ======================================================
// TESTE 11: CONSULTA CONCLUÍDA AUMENTA O CONTADOR
// ======================================================

sistema.finalizar(
    atendimentoUm.id,
    'concluido'
);


// Busca o médico responsável pelo primeiro atendimento.

const medicoAtendimentoUm =
    sistema.buscarMedico(
        atendimentoUm.medicoId
    );


// O médico deve possuir uma consulta concluída.

assert.equal(
    medicoAtendimentoUm.consultasConcluidas,
    1
);


// ======================================================
// TESTE 12: CANCELAMENTO NÃO AUMENTA O CONTADOR
// ======================================================

sistema.finalizar(
    atendimentoDois.id,
    'cancelado'
);


// Busca o médico responsável pelo atendimento cancelado.

const medicoAtendimentoDois =
    sistema.buscarMedico(
        atendimentoDois.medicoId
    );


// O contador deverá continuar igual a zero.

assert.equal(
    medicoAtendimentoDois.consultasConcluidas,
    0
);


// ======================================================
// TESTE 13: DESFAZER CHAMADA
// ======================================================

sistema.desfazer(
    atendimentoTres.id
);


// Busca o paciente que teve a chamada desfeita.

const pacienteDevolvido =
    sistema.buscarPaciente(
        atendimentoTres.pacienteId
    );


// O paciente deverá voltar para a fila de espera.

assert.equal(
    pacienteDevolvido.situacao,
    'aguardando'
);


// Busca o médico que estava nesse atendimento.

const medicoLiberado =
    sistema.buscarMedico(
        atendimentoTres.medicoId
    );


// Desfazer a chamada não deve aumentar o contador.

assert.equal(
    medicoLiberado.consultasConcluidas,
    0
);


// ======================================================
// TESTE 14: AUSÊNCIA DE MÉDICOS DISPONÍVEIS
// ======================================================

// Altera todos os médicos que não estão ocupados
// para a situação indisponível.

sistema.dados.medicos.forEach(medico => {
    if (medico.estado !== 'ocupado') {
        medico.estado = 'indisponivel';
    }
});


// Salva a alteração e reconstrói as estruturas.

sistema.salvar();


// Guarda a quantidade de pacientes aguardando
// antes da tentativa de chamada.

const quantidadeAntes =
    sistema.fila.tamanho();


// A tentativa de chamada deve gerar um erro,
// porque não existem médicos disponíveis.

assert.throws(
    () => {
        sistema.chamarProximo();
    },
    /Não há médicos/
);


// A quantidade da fila deve continuar igual.
//
// Isso prova que o paciente não foi removido
// quando não havia médico disponível.

assert.equal(
    sistema.fila.tamanho(),
    quantidadeAntes
);


// ======================================================
// TESTE 15: RECLASSIFICAÇÃO SEM DUPLICAÇÃO
// ======================================================

// Cadastra um paciente com risco 5.

const pacienteReclassificado =
    sistema.cadastrarPaciente(
        'Paciente reclassificado',
        5
    );

const idPacienteReclassificado =
    pacienteReclassificado.id;


// Guarda a quantidade de pacientes antes
// da reclassificação.

const totalAntesDaReclassificacao =
    sistema.dados.pacientes.length;


// Altera o risco do paciente de 5 para 1.

sistema.reclassificar(
    idPacienteReclassificado,
    1
);


// A quantidade de pacientes deve continuar igual.

assert.equal(
    sistema.dados.pacientes.length,
    totalAntesDaReclassificacao
);


// O mesmo paciente deve possuir agora risco 1.

assert.equal(
    sistema.buscarPaciente(
        idPacienteReclassificado
    ).risco,
    1
);


// ======================================================
// TESTE 16: CANCELAMENTO REMOVE PACIENTE DA FILA
// ======================================================

sistema.cancelarPaciente(
    idPacienteReclassificado
);


// Verifica a nova situação do paciente.

assert.equal(
    sistema.buscarPaciente(
        idPacienteReclassificado
    ).situacao,
    'cancelado'
);


// Verifica que o paciente cancelado
// não aparece mais na fila de prioridade.

const pacientePermaneceNaFila =
    sistema.fila
        .paraArrayOrdenado()
        .some(
            paciente =>
                paciente.id ===
                idPacienteReclassificado
        );


assert.equal(
    pacientePermaneceNaFila,
    false
);


// Também poderia ser escrito como:
//
// assert(
//     !pacientePermaneceNaFila
// );


// ======================================================
// TESTE 17: BUSCA DE ATENDIMENTO POR ID
// ======================================================

const atendimentoEncontrado =
    sistema.buscarAtendimento(
        atendimentoUm.id
    );


// O primeiro atendimento foi concluído anteriormente.

assert.equal(
    atendimentoEncontrado.status,
    'concluido'
);


// ======================================================
// MENSAGEM FINAL
// ======================================================

console.log(
    'Todos os testes obrigatórios passaram.'
);