# ServeRest — Test Plan

> Produced by the **🎭 planner** agent after exploring the live application.
> Application under test:
> - Frontend: https://front.serverest.dev
> - API + Swagger: https://serverest.dev

ServeRest is a reference e‑commerce-style store used for QA training. It exposes
users (`usuarios`), products (`produtos`) and carts (`carrinhos`). Admin users can
manage products; the public frontend offers registration and login.

All scenarios assume a **fresh state** and create their own data (unique emails,
unique product names) so they are independent and can run in any order / in parallel.

---

## Reference data captured during exploration

**Login page** (`/login`)
- `data-testid="email"` — email input
- `data-testid="senha"` — password input
- `data-testid="entrar"` — submit button
- `data-testid="cadastrar"` — link to registration

**Register page** (`/cadastrarusuarios`)
- `data-testid="nome"`, `data-testid="email"`, `data-testid="password"`
- `data-testid="checkbox"` — "administrator" flag
- `data-testid="cadastrar"` — submit button

**Admin home** (`/admin/home`) — nav links `cadastrar-produtos`, `listar-produtos`,
`listar-usuarios`, `logout`.

**Register product** (`/admin/cadastrarprodutos`)
- `data-testid="nome"`, `data-testid="preco"`, `data-testid="descricao"`,
  `data-testid="quantity"`, `data-testid="imagem"` (file)
- `data-testid="cadastarProdutos"` — submit button *(note the upstream typo)*

---

## Part A — Frontend E2E scenarios

### E2E-1 · New user can self-register and is taken into the app
**Critical flow:** account creation.
1. Open `/cadastrarusuarios`.
2. Fill name, a unique email, and a password.
3. Submit.
4. **Expected:** success message "Cadastro realizado com sucesso" and the app
   navigates to a home page for the new user.

### E2E-2 · Registered user can log in; invalid credentials are rejected
**Critical flow:** authentication (happy + negative path).
1. Pre-create a user (via API) to keep the test focused on login.
2. Open `/login`, enter the valid credentials, submit → **Expected:** redirect to
   `/admin/home` (admin) showing the welcome heading.
3. Log out, attempt login with a wrong password → **Expected:** error alert
   "Email e/ou senha inválidos" and the user stays on `/login`.

### E2E-3 · Admin registers a product and sees it in the product list
**Critical flow:** core admin CRUD through the UI.
1. Log in as an admin (created via API for speed).
2. Navigate to "Cadastrar Produtos", fill name (unique), price, description,
   quantity; submit.
3. **Expected:** redirect to `/admin/listarprodutos` and the new product name is
   visible in the table.

### E2E-4 · Registration form validates required fields *(negative)*
1. Open `/cadastrarusuarios`, submit with empty fields.
2. **Expected:** inline validation messages are shown and no navigation occurs.

---

## Part B — API scenarios (Swagger as reference)

### API-1 · Users lifecycle (CRUD)
- `POST /usuarios` with valid payload → **201**, `message = "Cadastro realizado com sucesso"`, returns `_id`.
- `GET /usuarios/{_id}` → **200**, echoes the created data (password not returned in clear list contract aside).
- `PUT /usuarios/{_id}` → **200**, `message = "Registro alterado com sucesso"`.
- `DELETE /usuarios/{_id}` → **200**, `message = "Registro excluído com sucesso"`.

### API-2 · Authentication
- `POST /login` with valid credentials → **200**, `message = "Login realizado com sucesso"`, returns a `Bearer` token.
- `POST /login` with wrong password → **401**, `message = "Email e/ou senha inválidos"`.

### API-3 · Products require authentication
- `POST /produtos` **without** an auth token → **401**, token-missing message.
- `POST /produtos` **with** a valid admin token → **201**, returns `_id`.
- `GET /produtos/{_id}` → **200** with matching fields.

### API-4 · Data validation & uniqueness *(negative)*
- `POST /usuarios` with a malformed email → **400** with field validation message.
- `POST /usuarios` reusing an existing email → **400**, `message = "Este email já está sendo utilizado"`.
- `POST /produtos` reusing an existing product name → **400**, duplicate-name message.

---

## Cross-cutting expectations
- Every created entity is cleaned up (deleted) where the API allows it.
- Assertions check **status code + response body contract**, not just one of them.
- Test data is generated with faker + a timestamp to guarantee uniqueness.
