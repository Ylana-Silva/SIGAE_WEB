// ======================================================
// NÓ DA ÁRVORE BINÁRIA DE BUSCA
// ======================================================

class NoABB {

    constructor(chave, valor) {
        this.chave = chave;
        this.valor = valor;

        this.esquerda = null;
        this.direita = null;
    }
}


// ======================================================
// ÁRVORE BINÁRIA DE BUSCA
// ======================================================

class ArvoreBusca {

    constructor() {
        this.raiz = null;
    }


    // Insere um novo valor na árvore.
    //
    // Chaves menores são colocadas à esquerda.
    // Chaves maiores são colocadas à direita.
    // Se a chave já existir, o valor será atualizado.

    inserir(chave, valor) {
        const novoNo = new NoABB(
            chave,
            valor
        );


        // Se a árvore estiver vazia,
        // o novo nó será a raiz.

        if (!this.raiz) {
            this.raiz = novoNo;

            return;
        }


        let noAtual = this.raiz;


        while (true) {

            // Se a chave já existir,
            // atualiza o valor do nó.

            if (chave === noAtual.chave) {
                noAtual.valor = valor;

                return;
            }


            // Se a chave for menor,
            // percorre o lado esquerdo.

            if (chave < noAtual.chave) {

                // Se não existir filho à esquerda,
                // coloca o novo nó nessa posição.

                if (!noAtual.esquerda) {
                    noAtual.esquerda = novoNo;

                    return;
                }


                noAtual = noAtual.esquerda;

            } else {

                // Se a chave for maior,
                // percorre o lado direito.

                if (!noAtual.direita) {
                    noAtual.direita = novoNo;

                    return;
                }


                noAtual = noAtual.direita;
            }
        }
    }


    // Busca um valor usando sua chave.

    buscar(chave) {
        let noAtual = this.raiz;


        while (noAtual) {

            // Se encontrou a chave,
            // devolve o valor armazenado.

            if (chave === noAtual.chave) {
                return noAtual.valor;
            }


            // Decide se a busca continuará
            // pela esquerda ou pela direita.

            if (chave < noAtual.chave) {
                noAtual = noAtual.esquerda;
            } else {
                noAtual = noAtual.direita;
            }
        }


        // Se terminar o percurso sem encontrar,
        // devolve null.

        return null;
    }
}


// ======================================================
// NÓ DA LISTA DUPLAMENTE ENCADEADA
// ======================================================

class NoLista {

    constructor(valor) {
        this.valor = valor;

        this.anterior = null;
        this.proximo = null;
    }
}


// ======================================================
// LISTA DUPLAMENTE ENCADEADA
// ======================================================

class ListaDupla {

    constructor() {
        this.inicio = null;
        this.fim = null;

        this.quantidade = 0;
    }


    // Adiciona um novo valor no final da lista.

    adicionar(valor) {
        const novoNo =
            new NoLista(valor);


        // Se a lista estiver vazia,
        // o novo nó será o início e o fim.

        if (!this.inicio) {
            this.inicio = novoNo;
            this.fim = novoNo;
        } else {

            // O novo nó aponta para o antigo último nó.

            novoNo.anterior = this.fim;


            // O antigo último nó aponta
            // para o novo nó.

            this.fim.proximo = novoNo;


            // O novo nó passa a ser
            // o final da lista.

            this.fim = novoNo;
        }


        this.quantidade++;
    }


    // Percorre a lista do início ao fim
    // e devolve seus valores em um array.

    paraArray() {
        const resultado = [];

        let noAtual = this.inicio;


        while (noAtual) {
            resultado.push(
                noAtual.valor
            );

            noAtual = noAtual.proximo;
        }


        return resultado;
    }
}


// ======================================================
// HEAP BINÁRIO MÍNIMO MANUAL
// ======================================================

class HeapManual {

    constructor(comparador) {
        this.itens = [];

        this.comparador = comparador;
    }


    // Retorna a quantidade de itens do heap.

    tamanho() {
        return this.itens.length;
    }


    // Insere um valor no final do array
    // e depois o faz subir.

    inserir(valor) {
        this.itens.push(valor);

        const indiceInserido =
            this.itens.length - 1;

        this.subir(indiceInserido);
    }


    // Faz um item subir no heap
    // até encontrar sua posição correta.

    subir(indice) {

        while (indice > 0) {

            const indicePai = Math.floor(
                (indice - 1) / 2
            );


            const itemAtual =
                this.itens[indice];

            const itemPai =
                this.itens[indicePai];


            const atualTemPrioridade =
                this.comparador(
                    itemAtual,
                    itemPai
                );


            // Se o item atual não tiver prioridade
            // sobre o pai, já está na posição correta.

            if (!atualTemPrioridade) {
                break;
            }


            // Troca o item atual com o pai.

            [
                this.itens[indice],
                this.itens[indicePai]
            ] = [
                this.itens[indicePai],
                this.itens[indice]
            ];


            indice = indicePai;
        }
    }


    // Remove e devolve o item do topo.

    removerTopo() {

        if (this.itens.length === 0) {
            return null;
        }


        const topo = this.itens[0];

        const ultimoItem =
            this.itens.pop();


        // Se ainda houver itens,
        // coloca o antigo último item no topo.

        if (this.itens.length > 0) {
            this.itens[0] = ultimoItem;

            this.descer(0);
        }


        return topo;
    }


    // Faz um item descer até encontrar
    // sua posição correta no heap.

    descer(indice) {

        while (true) {
            let indicePrioritario = indice;

            const indiceEsquerdo =
                indice * 2 + 1;

            const indiceDireito =
                indiceEsquerdo + 1;


            // Compara com o filho esquerdo.

            if (
                indiceEsquerdo <
                    this.itens.length
                &&
                this.comparador(
                    this.itens[indiceEsquerdo],
                    this.itens[indicePrioritario]
                )
            ) {
                indicePrioritario =
                    indiceEsquerdo;
            }


            // Compara com o filho direito.

            if (
                indiceDireito <
                    this.itens.length
                &&
                this.comparador(
                    this.itens[indiceDireito],
                    this.itens[indicePrioritario]
                )
            ) {
                indicePrioritario =
                    indiceDireito;
            }


            // Se nenhum filho tiver prioridade,
            // o item já está no lugar correto.

            if (indicePrioritario === indice) {
                break;
            }


            // Troca o item atual com
            // o filho prioritário.

            [
                this.itens[indice],
                this.itens[indicePrioritario]
            ] = [
                this.itens[indicePrioritario],
                this.itens[indice]
            ];


            indice = indicePrioritario;
        }
    }


    // Devolve os itens na ordem de prioridade
    // sem modificar o heap original.

    paraArrayOrdenado() {
        const copia =
            new HeapManual(
                this.comparador
            );


        // Copia todos os itens
        // para um novo heap.

        for (const item of this.itens) {
            copia.inserir(item);
        }


        const resultado = [];


        // Remove os itens da cópia
        // pela ordem de prioridade.

        while (copia.tamanho() > 0) {
            resultado.push(
                copia.removerTopo()
            );
        }


        return resultado;
    }
}


// ======================================================
// NÓ DA ÁRVORE DE PRIORIDADE DOS MÉDICOS
// ======================================================

class NoArvorePrioridade {

    constructor(valor) {
        this.valor = valor;

        this.esquerda = null;
        this.direita = null;
    }
}


// ======================================================
// ÁRVORE BINÁRIA DE PRIORIDADE DOS MÉDICOS
// ======================================================

class ArvorePrioridadeMedicos {

    constructor(comparador) {
        this.raiz = null;
        this.quantidade = 0;

        this.comparador = comparador;
    }


    // Retorna a quantidade de médicos
    // armazenados na árvore.

    tamanho() {
        return this.quantidade;
    }


    // Insere um médico de acordo
    // com os critérios de prioridade.

    inserir(valor) {
        const novoNo =
            new NoArvorePrioridade(valor);


        // Se a árvore estiver vazia,
        // o novo nó será a raiz.

        if (!this.raiz) {
            this.raiz = novoNo;
            this.quantidade++;

            return;
        }


        let noAtual = this.raiz;


        while (true) {

            const novoTemPrioridade =
                this.comparador(
                    valor,
                    noAtual.valor
                );


            // Médicos com maior prioridade
            // ficam à esquerda.

            if (novoTemPrioridade) {

                if (!noAtual.esquerda) {
                    noAtual.esquerda = novoNo;

                    break;
                }


                noAtual = noAtual.esquerda;

            } else {

                // Médicos com menor prioridade
                // ficam à direita.

                if (!noAtual.direita) {
                    noAtual.direita = novoNo;

                    break;
                }


                noAtual = noAtual.direita;
            }
        }


        this.quantidade++;
    }


    // Remove e devolve o médico
    // com a maior prioridade.
    //
    // O médico prioritário fica
    // no ponto mais à esquerda.

    removerMenor() {

        if (!this.raiz) {
            return null;
        }


        let noPai = null;
        let noAtual = this.raiz;


        // Procura o nó mais à esquerda.

        while (noAtual.esquerda) {
            noPai = noAtual;
            noAtual = noAtual.esquerda;
        }


        // Se não existe pai,
        // a raiz era o menor elemento.

        if (!noPai) {
            this.raiz = noAtual.direita;
        } else {

            // O filho direito do nó removido
            // assume a posição anterior.

            noPai.esquerda =
                noAtual.direita;
        }


        this.quantidade--;


        return noAtual.valor;
    }


    // Percorre a árvore em ordem:
    //
    // 1. Esquerda;
    // 2. Nó atual;
    // 3. Direita.
    //
    // Esse percurso devolve os médicos
    // na ordem de prioridade.

    paraArrayOrdenado() {
        const resultado = [];


        function percorrerEmOrdem(no) {

            if (!no) {
                return;
            }


            percorrerEmOrdem(
                no.esquerda
            );


            resultado.push(
                no.valor
            );


            percorrerEmOrdem(
                no.direita
            );
        }


        percorrerEmOrdem(
            this.raiz
        );


        return resultado;
    }
}


// ======================================================
// PRIORIDADE DOS PACIENTES
// ======================================================

function prioridadePaciente(
    pacienteA,
    pacienteB
) {

    // Primeiro critério:
    // menor número de risco.
    //
    // Risco 1 tem prioridade
    // sobre risco 2, 3, 4 e 5.

    if (
        pacienteA.risco !==
        pacienteB.risco
    ) {
        return (
            pacienteA.risco <
            pacienteB.risco
        );
    }


    // Segundo critério:
    // menor horário de chegada.

    if (
        pacienteA.chegada !==
        pacienteB.chegada
    ) {
        return (
            pacienteA.chegada <
            pacienteB.chegada
        );
    }


    // Terceiro critério:
    // menor ID.

    return (
        pacienteA.id <
        pacienteB.id
    );
}


// ======================================================
// PRIORIDADE DOS MÉDICOS
// ======================================================

function prioridadeMedico(
    medicoA,
    medicoB
) {

    // Primeiro critério:
    // menor quantidade de consultas concluídas.

    if (
        medicoA.consultasConcluidas !==
        medicoB.consultasConcluidas
    ) {
        return (
            medicoA.consultasConcluidas <
            medicoB.consultasConcluidas
        );
    }


    // Segundo critério:
    // médico há mais tempo sem receber paciente.
    //
    // Um valor menor de última atribuição
    // representa um horário mais antigo.

    if (
        medicoA.ultimaAtribuicao !==
        medicoB.ultimaAtribuicao
    ) {
        return (
            medicoA.ultimaAtribuicao <
            medicoB.ultimaAtribuicao
        );
    }


    // Terceiro critério:
    // menor ID.

    return (
        medicoA.id <
        medicoB.id
    );
}


// ======================================================
// EXPORTAÇÃO PARA OS TESTES COM NODE.JS
// ======================================================

if (typeof module !== 'undefined') {
    module.exports = {
        ArvoreBusca,
        ListaDupla,
        HeapManual,
        ArvorePrioridadeMedicos,
        prioridadePaciente,
        prioridadeMedico
    };
}