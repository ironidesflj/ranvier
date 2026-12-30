# Saúde do banco · GET e HEAD

As duas operações de `/api/health` consultam o banco a cada requisição. Uma única consulta fixa retorna as contagens de Certification e Question. Não há cache de sucesso. GET preserva `{status,db,certifications,questions}` e indica `empty` quando não há certificações. HEAD retorna o mesmo código HTTP, sem corpo.

Falhas de conexão, tabela ausente ou contagem inválida retornam 503 com `{status:"error",db:"error"}` no GET. A resposta não inclui detalhes do banco. A consulta verifica as duas tabelas, sem validar todo o schema ou a integridade do conteúdo.

Os schemas mantêm SQLite no desenvolvimento e PostgreSQL na produção. O SQL utiliza nomes de tabelas Prisma sem mapeamento e sintaxe comum aos dois providers. O build de produção deve continuar gerando o cliente com `prisma/schema.prod.prisma`.

Execute `bun test src/lib/health.test.ts` para verificar respostas, falhas, schemas e SQL em SQLite em memória. A validação local não comprova conectividade PostgreSQL ou comportamento do cache da hospedagem. Conferir GET e HEAD no ambiente autorizado após implantação.

Para reverter, restaurar a rota anterior e retirar o helper e seus testes. Nenhuma migração de banco é necessária.
