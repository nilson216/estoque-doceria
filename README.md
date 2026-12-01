# Estoque Doceria

Controle de estoque de ingredientes feito para a doceria Rosana Correa Doces. Quem cuida da produção cadastra cada ingrediente com unidade, quantidade e validade, registra as entradas e saídas e consulta o histórico de movimentações. O repositório é um monorepo: interface em React (`frontend/`) e API REST em Node.js com Express e Prisma (`backend/`), com os dados em PostgreSQL. Ingredientes e movimentações ficam vinculados à conta que os criou.

## Demonstração

- Aplicação: https://estoque-doceria-frontend.onrender.com
- Documentação da API (Swagger): https://estoque-doceria.onrender.com/api/docs
- API: https://estoque-doceria.onrender.com (a raiz redireciona para `/api/docs`)

## Funcionalidades

- Criar conta e entrar com e-mail e senha. A sessão usa JWT: token de acesso de 30 minutos e token de renovação de 30 dias. O frontend renova o token sozinho quando a API responde 401.
- Cadastrar ingrediente com nome, unidade (kg, g, ml ou unidade), quantidade inicial, validade e observação. A quantidade inicial é gravada como uma movimentação de entrada.
- Adicionar quantidade a um ingrediente já cadastrado, o que registra uma nova entrada.
- Registrar saída de um ingrediente, com quantidade e observação. A API recusa saída maior que o estoque disponível.
- Editar nome, unidade, validade e observação de um ingrediente. A quantidade em estoque só muda por movimentação.
- Listar ingredientes com paginação e filtros por período de cadastro e por período de validade. A busca por nome é aplicada no navegador, sobre a página carregada.
- Consultar o histórico paginado de entradas e saídas e remover um registro do histórico.

Regras de estoque aplicadas pela API:

- A movimentação e a atualização do estoque são gravadas na mesma transação do Prisma.
- Quando uma saída zera o estoque, o ingrediente recebe `deletedAt` e sai da listagem. As movimentações continuam no histórico.
- Ao cadastrar com quantidade inicial um ingrediente que já existe na mesma conta com o mesmo nome, unidade e validade, a API soma a quantidade ao registro existente em vez de criar outro.
- Remover uma movimentação apaga apenas o registro do histórico. O saldo do ingrediente não é recalculado.

## Endpoints da API

Todas as rotas ficam sob `/api`. As rotas com autenticação esperam o cabeçalho `Authorization: Bearer <accessToken>`.

| Método | Rota | Autenticação | Descrição |
|---|---|---|---|
| `POST` | `/api/users` | Não | Cria a conta e devolve o usuário com os tokens |
| `POST` | `/api/users/login` | Não | Autentica com e-mail e senha e devolve os tokens |
| `POST` | `/api/users/refresh-token` | Não | Troca um token de renovação por um novo par de tokens |
| `GET` | `/api/users/me` | Sim | Dados do usuário autenticado |
| `PATCH` | `/api/users/me` | Sim | Atualiza os dados do usuário autenticado |
| `DELETE` | `/api/users/me` | Sim | Remove a conta do usuário autenticado |
| `GET` | `/api/ingredients` | Sim | Lista ingredientes. Aceita `page`, `limit`, `createdFrom`, `createdTo`, `expiryFrom` e `expiryTo` |
| `POST` | `/api/ingredients` | Sim | Cria ingrediente, com `initialMovement` opcional |
| `GET` | `/api/ingredients/:id` | Sim | Busca um ingrediente |
| `PUT` | `/api/ingredients/:id` | Sim | Atualiza um ingrediente. `stockQuantity` é ignorado |
| `DELETE` | `/api/ingredients/:id` | Sim | Remove o ingrediente e mantém as movimentações dele sem vínculo |
| `POST` | `/api/ingredients/:ingredientId/movements` | Sim | Registra `ENTRADA` ou `SAIDA` e atualiza o estoque |
| `GET` | `/api/ingredients/:ingredientId/movements` | Sim | Lista as movimentações de um ingrediente. Aceita `page`, `limit` e `type` |
| `GET` | `/api/ingredients/:ingredientId/movements/summary` | Sim | Soma de entradas, saídas e saldo do ingrediente. Aceita `from` e `to` |
| `GET` | `/api/movements` | Sim | Lista as movimentações dos ingredientes do usuário. Aceita `page`, `limit` e `type` |
| `GET` | `/api/movements/:id` | Sim | Busca uma movimentação |
| `DELETE` | `/api/movements/:id` | Sim | Remove uma movimentação |

As rotas estão definidas em `backend/src/routes/` e a especificação OpenAPI em `backend/docs/swagger.json`.

## Stack

| Parte | Tecnologias |
|---|---|
| Frontend | React 18, Vite 6, React Router 7, Tailwind CSS 3, shadcn/ui, TanStack Query, TanStack Table, React Hook Form, Zod, Axios, Sonner |
| Backend | Node.js, Express 5, Prisma 6, PostgreSQL, Zod, JSON Web Token, bcrypt, Swagger UI |
| Infraestrutura | Render, com um serviço para o frontend e outro para a API |
| Qualidade de código | ESLint, Prettier, Husky e lint-staged nos dois pacotes |

## Rodando localmente

Requisitos: Node.js 20 ou superior, npm e um banco PostgreSQL acessível.

```bash
git clone https://github.com/nilson216/estoque-doceria.git
cd estoque-doceria
```

### Backend

Crie o arquivo `backend/.env` com as variáveis da seção [Variáveis de ambiente](#variáveis-de-ambiente). O repositório não traz um `.env.example` para o backend.

```bash
cd backend
npm install
npx prisma migrate deploy
npm run start:dev
```

O `npm install` já executa `prisma generate` pelo script `postinstall`. `npm run start:dev` sobe a API com `node --watch`; `npm start` sobe sem recarga automática.

A API responde em `http://localhost:3000` e a documentação interativa fica em `http://localhost:3000/api/docs`. O `swagger.json` declara o servidor `http://localhost:8080/api`, então as chamadas feitas pelo "Try it out" vão para essa porta. Para testar pela documentação, suba a API nessa porta ou ajuste o campo `servers` do arquivo.

Verificações de código: `npm run eslint:check` e `npm run prettier:check`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

A interface abre em `http://localhost:5173`. As rotas são `/` e `/login` (entrada), `/signup` (cadastro) e `/homepage` (painel com ingredientes e movimentações, que exige login).

Outros scripts: `npm run build`, `npm run preview` e `npm run lint`.

## Variáveis de ambiente

### Backend (`backend/.env`)

| Variável | Descrição | Padrão |
|---|---|---|
| `DATABASE_URL` | String de conexão do PostgreSQL usada pelo Prisma | obrigatória |
| `JWT_ACCESS_TOKEN_SECRET` | Segredo que assina e valida o token de acesso | obrigatória |
| `JWT_REFRESH_TOKEN_SECRET` | Segredo que assina e valida o token de renovação | obrigatória |
| `PORT` | Porta da API | `3000` |

### Frontend

| Variável | Descrição | Padrão |
|---|---|---|
| `VITE_API_BASE_URL` | Endereço da API, sem o sufixo `/api` | opcional |

Quando `VITE_API_BASE_URL` não está definida, `frontend/src/lib/axios.js` escolhe o endereço da API no navegador:

- em `localhost` ou `127.0.0.1`, usa `http://localhost:3000`;
- em um domínio que contém `estoque-doceria-frontend`, troca `frontend` por `backend` no próprio domínio;
- nos demais casos, usa o mesmo domínio da página.

O repositório versiona um `frontend/.env`; se ele definir `VITE_API_BASE_URL`, esse valor tem prioridade sobre a detecção. Para apontar o frontend local para outra API sem alterar o arquivo versionado, crie `frontend/.env.local` com a variável; arquivos `*.local` já estão no `.gitignore`. O arquivo `frontend/.env.example` documenta a variável.

## Banco de dados

O esquema está em `backend/prisma/schema.prisma`, com os modelos `User`, `Ingredient` e `Movement` e o enum `MovementType` (`ENTRADA` e `SAIDA`). As migrações versionadas ficam em `backend/prisma/migrations/`.

Com o `DATABASE_URL` apontando para um banco vazio, aplique as migrações a partir de `backend/`:

```bash
npx prisma migrate deploy
```

O `package.json` do backend não tem script de migração; o único comando do Prisma automatizado é o `prisma generate` do `postinstall`. Para gerar o cliente manualmente:

```bash
npx prisma generate
```

## Estrutura

```
backend/
  index.js            Entrada do servidor
  docs/swagger.json   Especificação OpenAPI servida em /api/docs
  prisma/             Esquema, migrações e cliente Prisma
  src/
    routes/           Rotas do Express
    middlewares/      Autenticação por JWT
    factories/        Montagem dos controllers com suas dependências
    controllers/      Camada HTTP e validação de entrada
    use-cases/        Regras de negócio
    repository/       Acesso ao PostgreSQL com Prisma
    schemas/          Esquemas de validação com Zod
    adapters/         Hash de senha, tokens e geração de id
    errors/           Erros de domínio
frontend/
  render-build.sh     Script de build usado no Render
  src/
    pages/            Login, cadastro, painel e página não encontrada
    components/       Tabelas, formulários e componentes shadcn/ui
    contexts/         Contexto de autenticação
    services/         Chamadas à API de usuários
    lib/              Instâncias do Axios e utilitários
```

Cada pacote tem um guia próprio com a explicação detalhada:

- [backend/GUIA-BACKEND.md](backend/GUIA-BACKEND.md): camadas da API, fluxo de uma requisição e como testar pelo Swagger.
- [frontend/GUIA-FRONTEND.md](frontend/GUIA-FRONTEND.md): fluxo de autenticação, Axios, componentes e estilos.

## Deploy no Render

O repositório não tem `render.yaml` nem Dockerfile. Os dois serviços são configurados no painel do Render.

**Frontend.** O comando de build é `bash render-build.sh`, executado em `frontend/`. O script apaga `node_modules`, `package-lock.json`, `dist` e `.vite`, roda `npm install` e depois `npm run build`. Como o lockfile é removido, as dependências são resolvidas de novo a cada build. O resultado fica em `frontend/dist`. As rotas usam `BrowserRouter`, então o serviço precisa de uma regra que reescreva qualquer caminho para `/index.html`; essa regra não está no repositório.

A detecção automática da API só funciona quando o serviço da API tem o mesmo nome do frontend com `backend` no lugar de `frontend`. A API publicada está em `https://estoque-doceria.onrender.com`, que não segue esse padrão, então o build de produção depende de `VITE_API_BASE_URL`.

**Backend.** Não há arquivo de deploy para a API. Ela sobe a partir de `backend/` com `npm install` e `npm start`. As variáveis `DATABASE_URL`, `JWT_ACCESS_TOKEN_SECRET` e `JWT_REFRESH_TOKEN_SECRET` precisam estar definidas no serviço, e a porta vem de `PORT`. As migrações não rodam sozinhas: execute `npx prisma migrate deploy` no build ou manualmente a cada mudança de esquema.
