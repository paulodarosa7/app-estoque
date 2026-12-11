# Produtos e movimentações de estoque

## Visão geral

O fluxo de estoque agora grava os dados no PostgreSQL por meio da API NestJS/Prisma. O frontend Expo consome essa API para listar, cadastrar, editar e excluir produtos, e para registrar entradas e saídas. Categorias também usam a API porque todo produto precisa pertencer a uma categoria.

O saldo atual fica em `Produto.quantidade`. Cada entrada ou saída cria um registro imutável em `Movimentacao` dentro da mesma transação que altera o saldo. Assim, falha ao gravar o histórico também cancela a alteração do estoque.

### Fluxos disponíveis

- **Categorias:** listar e criar; nomes duplicados são rejeitados.
- **Produtos:** listar, consultar por ID, cadastrar, editar nome/preço/categoria e excluir quando ainda não há histórico.
- **Estoque:** registrar entrada e saída com quantidade inteira positiva; consultar histórico geral ou por produto.
- **Saldo inicial:** ao cadastrar produto com quantidade inicial maior que zero, o backend também grava uma movimentação `ENTRADA` para manter o histórico coerente.

## Regras de negócio

1. Nome de categoria e produto deve ter ao menos 2 caracteres depois de remover espaços no início e no fim. Os limites máximos são 80 e 120 caracteres, respectivamente.
2. Uma categoria é obrigatória e deve existir antes da criação ou troca da categoria de um produto.
3. Preço precisa ser numérico, maior que zero e ter no máximo duas casas decimais. O preço pode ser atualizado; isso não altera movimentações antigas.
4. Estoque inicial aceita zero ou um inteiro positivo. Estoque não pode ser editado diretamente depois do cadastro; toda correção deve ser registrada como entrada ou saída.
5. Quantidade da movimentação deve ser inteiro maior que zero.
6. `ENTRADA` soma a quantidade ao saldo; `SAIDA` subtrai.
7. Saída acima do saldo disponível é rejeitada. A alteração condicional no banco e a criação do histórico ocorrem numa única transação, evitando saldo negativo até em requisições simultâneas.
8. Produtos com qualquer movimentação não podem ser excluídos, para preservar o histórico. Um produto sem movimentações pode ser removido.
9. Movimentações são append-only nesta versão: não há edição nem exclusão de histórico.
10. Ordenação do histórico: mais recente primeiro. Horários são armazenados pelo PostgreSQL/Prisma como `DateTime` e enviados em ISO 8601.

## API HTTP

Base local padrão: `http://localhost:3000`. Todos os dados e corpos são JSON. A validação global rejeita campos desconhecidos e converte IDs/quantidades numéricas.

### Categorias

| Método | Rota | Resultado |
| --- | --- | --- |
| `GET` | `/categorias` | Lista em ordem alfabética |
| `POST` | `/categorias` | Cria uma categoria |

Corpo para criar:

```json
{ "nome": "Bebidas" }
```

### Produtos

| Método | Rota | Resultado |
| --- | --- | --- |
| `GET` | `/produtos` | Lista com objeto `categoria` |
| `GET` | `/produtos/:id` | Consulta um produto |
| `POST` | `/produtos` | Cria produto e, se o saldo inicial for maior que zero, cria entrada de abertura |
| `PATCH` | `/produtos/:id` | Atualiza apenas nome, preço e/ou categoria |
| `DELETE` | `/produtos/:id` | Exclui somente se não existir histórico de movimentação |

Corpo para cadastrar:

```json
{
  "nome": "Refrigerante 2L",
  "preco": 8.5,
  "quantidade": 20,
  "categoriaId": 1
}
```

Corpo para editar (todos os campos são opcionais, envie ao menos um):

```json
{ "preco": 8.9 }
```

O objeto de produto contém `id`, `nome`, `preco`, `quantidade`, `categoriaId` e `categoria`.

### Movimentações

| Método | Rota | Resultado |
| --- | --- | --- |
| `GET` | `/movimentacoes` | Lista o histórico completo |
| `GET` | `/movimentacoes?produtoId=1` | Filtra pelo produto |
| `POST` | `/movimentacoes` | Registra a movimentação e altera o saldo |

Corpo para entrada:

```json
{ "produtoId": 1, "tipo": "ENTRADA", "quantidade": 5 }
```

Para saída, envie `"tipo": "SAIDA"`. A resposta contém o ID, produto, tipo, quantidade e `criadoEm`.

### Respostas de erro

- `400 Bad Request`: dados inválidos, quantidade fracionária/zero, ou estoque insuficiente.
- `404 Not Found`: produto ou categoria não encontrado.
- `409 Conflict`: categoria duplicada ou tentativa de excluir produto que tem histórico.
- `500 Internal Server Error`: erro inesperado no servidor ou banco; consultar o log do backend.

Erros de validação podem devolver `message` como lista de textos. O frontend combina esses textos para exibição.

## Interface

1. Cadastre uma categoria na tela **Categorias**.
2. Abra **Produtos** e informe nome, preço, categoria e estoque inicial. Para iniciar sem saldo, informe `0`.
3. O produto aparece na lista com saldo atual. **Editar** altera nome, preço ou categoria, nunca o saldo.
4. Em **Movimentações**, selecione o produto, escolha entrada/saída e informe a quantidade inteira.
5. O seletor mostra o saldo atual; após gravar, a tela atualiza o histórico e o saldo disponível.
6. **Excluir** pede confirmação. Se já houver qualquer movimentação, o backend preserva o produto e mostra o motivo.

## Execução local

Na pasta `backend`:

```powershell
npm ci
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```

Na pasta `frontend`, em outro terminal:

```powershell
npm ci
npm run web
```

O Expo abre o frontend no endereço mostrado no terminal, normalmente `http://localhost:8081`. O backend usa `DATABASE_URL` definido em `backend/.env`. Para Expo Web, a URL padrão da API é `http://localhost:3000`. Em outro dispositivo ou emulador, configure `EXPO_PUBLIC_API_URL` para um endereço alcançável pelo dispositivo antes de iniciar o Expo (por exemplo, o IP LAN do computador).

Para cadastrar manualmente uma categoria, envie `POST /categorias`. Não é necessário alterar schema nem criar migration para usar os novos endpoints; os modelos e enum já existiam no schema atual.

## Escopo e limitações atuais

- A autenticação continua demonstrativa no frontend (`professor@ifpr.edu.br` / `123456`); as rotas de inventário ainda não exigem token. Não trate esta versão como pronta para exposição pública.
- Não há pesquisa, paginação, exportação de histórico, ajuste de saldo, exclusão de categoria, auditoria de usuário ou reversão de movimentação.
- Preço usa o tipo `Float` do schema existente; validação limita entradas a duas casas decimais, mas um tipo decimal do banco seria mais apropriado para um sistema financeiro de produção.
- O limiar de estoque baixo do dashboard continua fixo em menos de 10 unidades.
