# SIGAE WEB
Aplicação acadêmica executável no navegador, criada com HTML, CSS, JavaScript puro e localStorage.

## Executar
Abra `index.html`. Se o navegador bloquear arquivos locais, na pasta execute `python -m http.server 8000` e abra `http://localhost:8000`.

## Testes
Com Node.js: `node tests/tests.js`.

## Estruturas manuais
- `ArvoreBusca`: índice por ID de pacientes, médicos e atendimentos.
- `ListaDupla`: percurso cronológico de pacientes.
- `HeapManual`: paciente prioritário por risco, chegada e ID.
- `ArvorePrioridadeMedicos`: médico disponível com menor carga, atribuição mais antiga e menor ID.

## Fluxo
Cadastre médicos e pacientes, consulte a fila, chame o prioritário, conclua/cancele/desfaça e consulte o histórico. O botão de dados fictícios cria registros para demonstração.
