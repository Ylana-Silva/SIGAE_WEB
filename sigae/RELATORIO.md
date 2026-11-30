# Relatório de decisões arquiteturais

## Arquitetura
Interface (`index.html`/`style.css`), controle da interface (`app.js`), regras de negócio (`sigae.js`), estruturas manuais (`structures.js`) e testes (`tests.js`). O localStorage apenas persiste JSON; após cada alteração, os índices manuais são reconstruídos.

## Estruturas, custos e alternativas
### Árvore binária de busca por ID
Inserção e busca médias O(log n), pior caso O(n) em árvore degenerada. Atualização por chave média O(log n). Não há remoção física porque o sistema preserva histórico e muda estados. Alternativa AVL foi descartada pela maior complexidade de rotações; tabela hash foi descartada porque esconde colisões e não oferece ordenação.

### Lista duplamente encadeada cronológica
Inserção no fim O(1), percurso O(n), remoção O(1) quando o nó é conhecido e busca O(n). O projeto reconstrói a lista já ordenada por chegada. Array foi descartado como estrutura principal porque inserções/remoções intermediárias exigem deslocamento O(n).

### Heap binário mínimo dos pacientes
Consulta do topo O(1), inserção e remoção O(log n), atualização por reconstrução O(n log n). Empates: risco, chegada, ID. Lista ordenada foi descartada por inserção O(n).

### Árvore binária de prioridade dos médicos
Inserção e remoção do menor médias O(log n), pior caso O(n); percurso ordenado O(n). Empates: consultas concluídas, última atribuição mais antiga, menor ID. Ordenar todos a cada chamada foi descartado por O(n log n) por chamada.

## Consistência
Médico ocupado não entra no índice de disponíveis. Paciente só sai da espera após confirmar existência de médico. Consulta concluída incrementa carga; cancelamento e desfazimento não. Reclassificação altera o mesmo objeto e reconstrói o heap, sem duplicação.

## Caso adverso
IDs crescentes degeneram a ABB, levando a busca O(n). O teste insere 100 IDs ordenados e documenta a limitação.
