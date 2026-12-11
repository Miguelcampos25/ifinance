# iFinance — finanças pessoais

Projeto final CJOWEB3. Dois projetos, que sobem separados:

| Pasta | O que é | Tecnologias | Porta |
|---|---|---|---|
| `ifinance-api/` | API REST | Spring Boot 3, Spring Data JPA (Hibernate), Spring Security + JWT, H2 | 8080 |
| `ifinance-ui/`  | Front-end | Angular 19 + PrimeNG | 4200 |

O repositório tem os dois projetos completos: o Angular inteiro (`package.json`, `package-lock.json`,
`angular.json`, `tsconfig*.json`) e a API com o Maven Wrapper (`mvnw` / `mvnw.cmd`).
Basta clonar e rodar.

## Como subir os dois projetos

Pré-requisitos: **JDK 17+** e **Node 18.19+/20+** com npm. Não é preciso instalar o Maven: o `mvnw`
baixa a versão certa na primeira execução.

### 1. API (suba primeiro)

```bash
cd ifinance-api
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

A API fica em `http://localhost:8080`. O banco é um H2 em arquivo (`ifinance-api/data/`), então
não é preciso instalar nem configurar nada, e os dados persistem entre execuções.

Variáveis de ambiente opcionais:

| Variável | Padrão | Para quê |
|---|---|---|
| `JWT_SECRET` | segredo de desenvolvimento | **Defina em produção** (mínimo 32 caracteres) |
| `JWT_EXPIRATION_MINUTES` | `15` | Validade do access token |
| `JWT_REFRESH_EXPIRATION_DAYS` | `7` | Validade do refresh token (cookie) |
| `JWT_REFRESH_COOKIE_SECURE` | `false` | Use `true` em produção (HTTPS) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@ifinance.com` / `admin123` | Administrador criado na 1ª execução |
| `CORS_ORIGINS` | `http://localhost:4200` | Origens do front permitidas (separe por vírgula) |
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | H2 em arquivo | Trocar o banco (ver abaixo) |

Para usar PostgreSQL, adicione o driver `org.postgresql:postgresql` ao `pom.xml` e rode com
`DB_URL=jdbc:postgresql://localhost:5432/ifinance DB_USER=... DB_PASSWORD=...`.

### 2. Front-end

```bash
cd ifinance-ui
npm install
npm start                 # ou: ng serve
npm run build             # build de produção (dist/ifinance-ui)
```

Abra `http://localhost:4200`. O endereço da API está em `src/app/core/api.config.ts`
(`localhost:8080`).

### Primeiro uso

1. Na primeira execução a API cria o administrador **admin@ifinance.com / admin123**
   (troque com `ADMIN_EMAIL` / `ADMIN_PASSWORD`). Ele vê o menu **Usuários**.
2. Em **Cadastrar**, crie um usuário comum (o e-mail é o login). Ele já recebe categorias padrão
   e as permissões de usuário comum.
3. Faça login, lance transações, crie/renomeie categorias e veja o **Relatório**.

## Endpoints

Tudo exige `Authorization: Bearer <token>`, exceto `POST /auth/login`, `POST /auth/refresh`,
`POST /auth/logout` e `POST /users`. A coluna **Permissão** é o `@PreAuthorize` do endpoint.

| Método | Rota | Descrição | Permissão |
|---|---|---|---|
| POST | `/users` | Autocadastro (e-mail em minúsculas; cria categorias padrão e dá as permissões comuns) | pública |
| GET | `/users` | Lista os usuários (tela de gestão) | `ROLE_ADMIN` |
| PUT | `/users/{id}/active` | Ativa/desativa (corpo `true`/`false`) | `ROLE_ADMIN` |
| PUT | `/users/{id}/admin` | Dá/retira o perfil de administrador (corpo `true`/`false`) | `ROLE_ADMIN` |
| POST | `/auth/login` | `{ username (e-mail), password }` → `{ accessToken }` + cookie `refreshToken` | pública |
| POST | `/auth/refresh` | Lê o cookie `refreshToken` → `{ accessToken }` novo | pública (cookie) |
| POST | `/auth/logout` | Apaga o cookie do refresh token | pública |
| GET | `/transactions?type=&initialDate=&finalDate=` | Lista do usuário logado (datas `yyyy-MM-dd`) | `ROLE_SEARCH_TRANSACTION` |
| GET | `/transactions/{id}` | Consulta | `ROLE_SEARCH_TRANSACTION` |
| POST / PUT | `/transactions`, `/transactions/{id}` | Cria / edita (aceita `categoryId` opcional) | `ROLE_REGISTER_TRANSACTION` |
| DELETE | `/transactions/{id}` | Exclui | `ROLE_REMOVE_TRANSACTION` |
| GET | `/categories` | Lista as categorias do usuário | `ROLE_SEARCH_CATEGORY` |
| POST / PUT | `/categories`, `/categories/{id}` | Cria / renomeia | `ROLE_REGISTER_CATEGORY` |
| DELETE | `/categories/{id}` | Exclui (transações ficam "sem categoria") | `ROLE_REMOVE_CATEGORY` |
| GET | `/reports/summary?initialDate=&finalDate=` | Totais do período, por categoria e por mês | `ROLE_SEARCH_REPORT` |

Todos os erros (validação 400, não encontrado 404, conflito 409, inesperado 500) voltam como
`[{ "userMessage": "...", "developerMessage": "..." }]`, formato que o `ErrorHandlerService` do Angular já lê.

## Segurança

- Senhas guardadas com **BCrypt**; a API nunca devolve a senha.
- **Perfis e permissões:** as permissões ficam na tabela `permissions` e são ligadas ao usuário
  por `user_permission`. O usuário comum recebe todas as permissões de transação, categoria e
  relatório; o administrador também tem `ROLE_ADMIN`. Cada endpoint tem `@PreAuthorize`
  (com `@EnableMethodSecurity`); sem a permissão a API responde **403**.
  Ao subir, a API cria as permissões que faltarem, dá as permissões comuns a usuários antigos e
  cria o administrador se ainda não houver nenhum (`DataInitializer`).
- O administrador não pode desativar nem rebaixar a si mesmo, então sempre sobra um administrador.
- **Access token + refresh token:** o login devolve um **access token** JWT de curta duração
  (claims `user_id`, `name` e `authorities`, com as permissões separadas por espaço) e grava o
  **refresh token** (7 dias) em um cookie `HttpOnly`, `SameSite=Strict`, restrito ao caminho `/auth`.
  O JavaScript não consegue ler esse cookie.
- No Angular, o `authInterceptor` adiciona o `Authorization: Bearer` e, se o access token
  expirou, chama `/auth/refresh` **antes** da requisição. O `authGuard` faz o mesmo ao entrar
  numa rota e depois confere as permissões da rota (`data.roles`); sem permissão, vai para
  **Acesso negado**. O menu e os botões (editar, excluir, nova transação, Usuários) aparecem ou
  ficam desabilitados conforme as permissões do token.
- No refresh, as permissões e a situação do usuário são lidas de novo do banco: usuário desativado
  não renova o token, e mudanças de perfil valem a partir da próxima renovação.
- Se o refresh falhar (cookie expirado ou logout), o usuário volta ao login.
- **O usuário vem sempre do token, nunca de parâmetro.** O front não envia mais `user_id`
  no filtro; `GET /transactions` nem declara esse parâmetro, então `?user=999` é ignorado.
  O corpo de `POST/PUT /transactions` também não tem campo de usuário.
- **Isolamento entre usuários:** toda consulta inclui o dono (`findByIdAndUserId`,
  `TransactionSpecs.filter`). Acessar transação ou categoria de outra pessoa retorna **404**,
  e usar a categoria de outro usuário numa transação também.
- CORS restrito à origem do front, com credenciais liberadas só para ela (necessário para o
  cookie do refresh token). CSRF desativado porque a API é stateless; o cookie `SameSite=Strict`
  impede que outro site o envie.

## Evolução do domínio

Além de lançar e listar transações:

- **Categorias** (`/categories`): cada usuário tem as suas (há um conjunto padrão no cadastro),
  pode criar, **renomear** (botão de lápis na tabela) e excluir. A transação ganhou o campo opcional *Categoria*, exibido na lista e no formulário.
- **Relatório por período** (`/reports/summary` e tela *Relatórios*): receitas, despesas,
  investimentos e saldo do período, agrupados por categoria e por mês.
  Saldo = receitas − despesas − investimentos (mesma regra da tela principal).

- **Gestão de usuários** (`/users`, só administrador): lista com perfil e situação, ativar/desativar
  e dar/retirar o perfil de administrador.
- **Página "não encontrada"**: qualquer endereço inexistente leva a `/page-not-found`, com link
  para a página inicial (aula de 17/09). Há também a página **Acesso negado** (`/not-authorized`).

## Front-end: build de produção

As telas são carregadas sob demanda (`loadComponent` nas rotas), o que reduziu o bundle inicial de
~1,55 MB para ~1,04 MB. Os `budgets` do `angular.json` ficaram em 1,5 MB (aviso) e 2 MB (erro), e o
`moment` está em `allowedCommonJsDependencies`. `npm run build` termina sem erros nem avisos.

## Limitações conhecidas

- O logout apaga o refresh token, mas um access token já emitido vale até expirar
  (no máximo `JWT_EXPIRATION_MINUTES`). O mesmo vale para mudanças de permissão e desativação.
