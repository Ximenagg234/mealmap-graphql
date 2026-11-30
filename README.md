# MealMap GraphQL

API GraphQL para planificar comidas. Resuelve dos preguntas:

1. **¿Qué cocino con lo que tengo?** Cada usuario registra los ingredientes de su nevera y recibe recetas que puede preparar.
2. **¿Qué compro esta semana?** Con sus metas diarias de calorías y macros se genera un plan de 7 días y su lista de compras.

Es la migración de una API REST a GraphQL: conserva sus funcionalidades y reglas, y añade el CRUD de usuarios y de planes semanales. El detalle de cada ruta anterior y su operación equivalente está en [`docs/mapeo-rest-graphql.md`](docs/mapeo-rest-graphql.md).

## Índice

- [Probar la API desplegada](#probar-la-api-desplegada)
- [Ejecutar en local](#ejecutar-en-local)
- [Variables de entorno](#variables-de-entorno)
- [Autenticación y roles](#autenticación-y-roles)
- [Operaciones](#operaciones)
- [Entradas y validaciones](#entradas-y-validaciones)
- [Documentos de ejemplo](#documentos-de-ejemplo)
- [Fragments](#fragments)
- [Errores](#errores)
- [Postman](#postman)
- [Estructura y diseño](#estructura-y-diseño)
- [Pruebas y scripts](#pruebas-y-scripts)
- [Despliegue](#despliegue)
- [Elementos no desarrollados y dificultades](#elementos-no-desarrollados-y-dificultades)

## Probar la API desplegada

No hace falta instalar nada.

| Qué | Dirección |
|---|---|
| API GraphQL (Apollo Sandbox) | <https://mealmap-graphql-api.onrender.com/graphql> |
| Estado del servicio | <https://mealmap-graphql-api.onrender.com/health> |

> El servicio gratuito se duerme sin tráfico: abrir primero la dirección de estado y esperar hasta un minuto a que responda `{"status":"ok"}`.

### Credenciales de demostración

Son exclusivas de este proyecto académico.

| Dato | Variable en Postman | Valor |
|---|---|---|
| Correo del superadmin | `adminEmail` | `ximenagg2002@gmail.com` |
| Contraseña del superadmin | `adminPassword` | `password` |
| Llave del seed (encabezado `x-seed-key`) | `seedKey` | `e08438992029b225f06b619e210e55c57472809f64eeaad8` |

Los usuarios regulares se crean con la mutación `signup`.

### Opción A: colección de Postman (revisa todo)

1. Importar en Postman los dos archivos de [`postman/`](postman/).
2. Seleccionar el entorno importado y escribir `baseUrl` = `https://mealmap-graphql-api.onrender.com` y las tres credenciales de la tabla.
3. Abrir la colección, pulsar **Run** y ejecutarla completa y en orden. El resultado esperado es 55 peticiones y 97 aserciones sin fallos.

Desde una terminal con Node.js, en la carpeta del repositorio (en una sola línea):

```bash
npx --yes newman@6 run postman/MealMap-GraphQL.postman_collection.json -e postman/MealMap-GraphQL.postman_environment.json --env-var "baseUrl=https://mealmap-graphql-api.onrender.com" --env-var "adminEmail=<correo>" --env-var "adminPassword=<contraseña>" --env-var "seedKey=<llave>"
```

### Opción B: Apollo Sandbox (operación por operación)

1. Abrir la dirección de la API.
2. Ejecutar `login` con las credenciales del superadmin y copiar `accessToken`:

   ```graphql
   mutation Login($input: LoginInput!) {
     login(loginInput: $input) { accessToken }
   }
   ```

   ```json
   { "input": { "email": "<correo>", "password": "<contraseña>" } }
   ```

3. En la pestaña **Headers** agregar `Authorization` con el valor `Bearer <accessToken>`.
4. Ejecutar cualquier operación de [Documentos de ejemplo](#documentos-de-ejemplo). El catálogo ya está cargado; `runSeed` además exige el encabezado `x-seed-key`.
5. Las operaciones de la nevera son solo para el rol `USER`: crear una cuenta con `signup`, iniciar sesión y usar su token. Para generar un plan semanal, primero configurar las metas con `updateMyMacros`.

## Ejecutar en local

Requisitos: [Git](https://git-scm.com), [Node.js 24](https://nodejs.org) y [Docker Desktop](https://www.docker.com/products/docker-desktop/) abierto.

```bash
git clone https://github.com/Ximenagg234/mealmap-graphql.git
cd mealmap-graphql
corepack enable               # activa pnpm (en Windows, terminal como administrador)
pnpm install
cp .env.example .env          # PowerShell: Copy-Item .env.example .env
docker compose up -d          # PostgreSQL en el puerto 5442
pnpm run start:dev
```

Si `corepack enable` no tiene permisos, instalar pnpm con `npm install -g pnpm@10`.

La API queda en `http://localhost:9000/graphql`. Al abrir esa dirección en el navegador aparece **Apollo Sandbox** para explorar el esquema y ejecutar operaciones. Las credenciales locales son las de `.env` (`SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD` y `SEED_KEY`), con valores de ejemplo listos para usar.

En desarrollo las tablas se crean solas y el superadmin se crea al arrancar con `SUPERADMIN_EMAIL` y `SUPERADMIN_PASSWORD`. Para cargar el catálogo (5 categorías, 77 ingredientes y 81 recetas) se ejecuta esta mutación con el encabezado `x-seed-key` igual a `SEED_KEY`:

```graphql
mutation {
  runSeed {
    categories { created skipped }
    ingredients { created skipped }
    recipes { created skipped }
    admin { created skipped }
  }
}
```

Es idempotente: solo crea lo que falta.

Para correr las pruebas (con PostgreSQL arriba): `pnpm run test:ci`.

Para la versión de producción: `pnpm run build` y `pnpm run start:prod` con `NODE_ENV=production`, que crea las tablas con las migraciones.

| Problema | Solución |
|---|---|
| `ECONNREFUSED` al arrancar | Abrir Docker Desktop y ejecutar `docker compose up -d` |
| El puerto 5442 o 9000 está ocupado | Cambiar `DB_PORT` o `PORT` en `.env` |
| La contraseña de la base no coincide tras cambiar `.env` | `docker compose down -v` borra la base local y permite crearla de nuevo |

## Variables de entorno

| Variable | Descripción |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | Conexión a PostgreSQL (Docker Compose usa los mismos valores) |
| `DATABASE_URL` | Opcional; si existe reemplaza a las variables `DB_*` |
| `DB_SSL` | `true` si la base exige SSL |
| `NODE_ENV` | `production` desactiva `synchronize` y ejecuta las migraciones al arrancar |
| `DB_SYNC` | En desarrollo, `false` evita crear las tablas desde las entidades |
| `PORT` | Puerto HTTP (9000 por defecto) |
| `CORS_ORIGIN` | Orígenes permitidos en producción, separados por coma |
| `JWT_SECRET` | Obligatoria. Secreto largo y aleatorio para firmar los tokens |
| `JWT_EXPIRES_IN_SECONDS` | Duración del token (3600 por defecto) |
| `SEED_KEY` | Llave de `runSeed`. Sin ella la carga de datos queda deshabilitada |
| `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD` | Superadmin inicial |

## Autenticación y roles

`signup` y `login` devuelven acceso a la aplicación; el resto de operaciones exige el encabezado `Authorization: Bearer <accessToken>`. La excepción es `runSeed`, que se protege con `x-seed-key` porque sirve para preparar una instalación vacía.

- Hay dos roles: `superadmin` y `user`. En el esquema se escriben `SUPERADMIN` y `USER`.
- `signup` siempre crea usuarios `USER`; el rol no forma parte de su entrada.
- El rol se lee de la base en cada petición: un cambio de rol o un borrado aplica de inmediato.
- `logout` revoca el token actual aunque no haya expirado.
- El superadmin puede desactivar una cuenta con `updateUser` (`isActive: false`): pierde sus sesiones y no puede entrar, sin borrar sus datos.
- 2FA opcional: `enableTwoFactor` entrega el QR y `verifyTwoFactor` lo activa. Desde entonces `login` exige `totpCode`.
- Las contraseñas se guardan con bcrypt y no existen en el esquema.
- La autorización tiene dos niveles: el rol (`@Auth`) y la propiedad del recurso, verificada en el servicio.

## Operaciones

**Pública:** sin sesión. **Sesión:** cualquier usuario autenticado. **Dueño:** el dueño del registro o un superadmin.

### Autenticación

| Operación | Tipo | Acceso |
|---|---|---|
| `signup(signupInput)` | Mutation | Pública |
| `login(loginInput)` | Mutation | Pública |
| `me` | Query | Sesión |
| `enableTwoFactor` | Mutation | Sesión |
| `verifyTwoFactor(verifyTwoFactorInput)` | Mutation | Sesión |
| `logout` | Mutation | Sesión |

### Usuarios

| Operación | Tipo | Acceso |
|---|---|---|
| `users(paginationInput)` | Query | Sesión |
| `user(id)` | Query | Sesión |
| `createUser(createUserInput)` | Mutation | Superadmin |
| `updateUser(updateUserInput)` | Mutation | Superadmin |
| `updateUserRole(id, role)` | Mutation | Superadmin |
| `removeUser(id)` | Mutation | Superadmin |
| `updateMyMacros(updateMacrosInput)` | Mutation | Sesión (solo las propias) |

El superadmin no puede cambiar su propio rol, desactivarse ni eliminarse. Al eliminar un usuario se borran sus planes y su nevera.

### Planes semanales (módulo 1)

| Operación | Tipo | Acceso |
|---|---|---|
| `generateMealPlan(userId)` | Mutation | Sesión; con `userId` ajeno, solo superadmin |
| `mealPlans(paginationInput, userId)` | Query | Cada usuario ve los suyos; el superadmin, todos |
| `mealPlan(id)` | Query | Dueño |
| `currentMealPlan` | Query | Sesión |
| `shoppingList(mealPlanId)` | Query | Sesión (plan actual) o dueño |
| `updateMealPlanEntry(updateMealPlanEntryInput)` | Mutation | Dueño |
| `removeMealPlan(id)` | Mutation | Dueño |

Un plan tiene 7 días con 4 comidas, se ajusta a las metas de macros del usuario y no repite receta en un mismo día. Generarlo otra vez en la misma semana reemplaza el anterior. Requiere las cuatro metas configuradas.

### Catálogo (módulo 2)

| Operación | Tipo | Acceso |
|---|---|---|
| `categories(paginationInput)`, `category(id)` | Query | Sesión |
| `createCategory`, `updateCategory`, `removeCategory` | Mutation | Superadmin |
| `ingredients(filterInput, paginationInput)`, `ingredient(id)` | Query | Sesión |
| `createIngredient`, `updateIngredient`, `removeIngredient` | Mutation | Superadmin |
| `recipes(filterInput, paginationInput)`, `recipe(id)` | Query | Sesión |
| `createRecipe`, `updateRecipe`, `removeRecipe` | Mutation | Superadmin |

- Los macros de las recetas los calcula el servidor y se recalculan al cambiar sus ingredientes, sus porciones o los valores de un ingrediente.
- Los nombres son únicos sin distinguir mayúsculas.
- No se elimina una categoría con recetas, un ingrediente usado en una receta ni una receta asignada a un plan.

### Nevera

| Operación | Tipo | Acceso |
|---|---|---|
| `fridge` | Query | Rol `USER` |
| `fridgeSuggestions(maxMissing)` | Query | Rol `USER` |
| `addFridgeIngredient(addFridgeIngredientInput)` | Mutation | Rol `USER` |
| `removeFridgeIngredient(ingredientId)` | Mutation | Rol `USER` |

### Carga de datos

| Operación | Tipo | Acceso |
|---|---|---|
| `runSeed` | Mutation | Encabezado `x-seed-key` |

### Relaciones

En una sola consulta se pueden pedir las relaciones: `MealPlan.owner`, `MealPlan.days.meals.recipe`, `Recipe.category` y `Recipe.ingredients.ingredient`. Las relaciones de varias recetas se agrupan con `dataloader` para evitar una consulta por fila.

El esquema completo, generado desde el código, está en [`src/schema.gql`](src/schema.gql).

## Entradas y validaciones

Todas las entradas se validan con `class-validator`. Los campos no declarados en el esquema se rechazan. Los identificadores deben ser UUID. En las actualizaciones solo se envían `id` y los campos que cambian.

| Entrada | Campos y reglas |
|---|---|
| `SignupInput` | `email` válido (se guarda en minúsculas); `password` de 8 a 16 caracteres |
| `LoginInput` | `email`, `password` (hasta 72); `totpCode` de 6 dígitos si el 2FA está activo |
| `VerifyTwoFactorInput` | `code` de 6 dígitos |
| `CreateUserInput` / `UpdateUserInput` | Reglas de `SignupInput` y `role` opcional; al actualizar, también `isActive` |
| `PaginationInput` | `limit` de 1 a 100 (10 por defecto); `skip` desde 0 |
| `UpdateMacrosInput` | Enteros: `dailyCalories` 500–10000, `dailyProtein` 0–1000, `dailyCarbs` 0–1500, `dailyFat` 0–500 |
| `CreateCategoryInput` | `name` de 2 a 60 caracteres |
| `CreateIngredientInput` | `name` 2–80; calorías y macros por 100 g de 0 a 900, máximo 2 decimales; `gramsPerUnit` opcional, mayor que 0 y hasta 5000 |
| `IngredientFilterInput` | `search` hasta 80 caracteres |
| `CreateRecipeInput` | `name` 2–120; `description` opcional hasta 1000; `prepTimeMinutes` 1–600; `servingSize` 1–50; `categoryId`; `ingredients` de 1 a 50, sin repetir |
| `UpdateCategoryInput`, `UpdateIngredientInput`, `UpdateRecipeInput` | `id` y cualquier campo de su entrada de creación, con las mismas reglas; en recetas, `ingredients` reemplaza la lista completa |
| `RecipeIngredientInput` | `ingredientId`; `quantity` mayor que 0 y hasta 99999; `unit` (`GRAMS`, `MILLILITERS`, `UNIT`). `UNIT` exige que el ingrediente tenga `gramsPerUnit` |
| `RecipeFilterInput` | `categoryId`, `search` (hasta 120), `maxPrepTime` desde 1, `maxCalories` y `minProtein` desde 0 |
| `AddFridgeIngredientInput` | `ingredientId` |
| `maxMissing` | Entero de 0 a 5 |
| `UpdateMealPlanEntryInput` | `entryId` (campo `id` de una comida) y `recipeId` |

## Documentos de ejemplo

Cada bloque está completo (incluye sus fragments) y se puede pegar en Apollo Sandbox. Los valores entre `<>` se reemplazan por ids obtenidos en las consultas de listado.

### Auth

<details>
<summary><code>runSeed</code></summary>

```graphql
mutation RunSeed {
  runSeed {
    categories { ...SeedFields }
    ingredients { ...SeedFields }
    recipes { ...SeedFields }
    admin { ...SeedFields }
  }
}

fragment SeedFields on SeedCounter {
  created
  skipped
}
```

</details>

<details>
<summary><code>login</code></summary>

```graphql
mutation Login($input: LoginInput!) {
  login(loginInput: $input) { accessToken }
}
```

Variables:

```json
{
  "input": {
    "email": "<correo del superadmin>",
    "password": "<contraseña del superadmin>"
  }
}
```

</details>

<details>
<summary><code>signup</code></summary>

```graphql
mutation Signup($input: SignupInput!) {
  signup(signupInput: $input) { ...UserFields }
}

fragment UserFields on User {
  ...UserBasic
  twoFAEnabled
  createdAt
}

fragment UserBasic on User {
  id
  email
  role
}
```

Variables:

```json
{
  "input": {
    "email": "ana@example.com",
    "password": "clave-segura1"
  }
}
```

</details>

<details>
<summary><code>me</code></summary>

```graphql
query Me {
  me { ...UserFields }
}

fragment UserFields on User {
  ...UserBasic
  twoFAEnabled
  createdAt
}

fragment UserBasic on User {
  id
  email
  role
}
```

</details>

### Usuarios

<details>
<summary><code>users</code></summary>

```graphql
query Users($page: PaginationInput) {
  users(paginationInput: $page) { ...UserBasic }
}

fragment UserBasic on User {
  id
  email
  role
}
```

Variables:

```json
{
  "page": {
    "limit": 5,
    "skip": 0
  }
}
```

</details>

<details>
<summary><code>createUser</code></summary>

```graphql
mutation CreateUser($input: CreateUserInput!) {
  createUser(createUserInput: $input) { ...UserFields }
}

fragment UserFields on User {
  ...UserBasic
  twoFAEnabled
  createdAt
}

fragment UserBasic on User {
  id
  email
  role
}
```

Variables:

```json
{
  "input": {
    "email": "luis@example.com",
    "password": "clave-segura1"
  }
}
```

</details>

<details>
<summary><code>user</code></summary>

```graphql
query User($id: ID!) {
  user(id: $id) { ...UserFields }
}

fragment UserFields on User {
  ...UserBasic
  twoFAEnabled
  createdAt
}

fragment UserBasic on User {
  id
  email
  role
}
```

Variables:

```json
{
  "id": "<otherId>"
}
```

</details>

<details>
<summary><code>updateUser</code></summary>

```graphql
mutation UpdateUser($input: UpdateUserInput!) {
  updateUser(updateUserInput: $input) { ...UserFields }
}

fragment UserFields on User {
  ...UserBasic
  twoFAEnabled
  createdAt
}

fragment UserBasic on User {
  id
  email
  role
}
```

Variables:

```json
{
  "input": {
    "id": "<otherId>",
    "password": "clave-segura1"
  }
}
```

</details>

<details>
<summary><code>updateUserRole</code></summary>

```graphql
mutation UpdateUserRole($id: ID!, $role: ValidRoles!) {
  updateUserRole(id: $id, role: $role) { ...UserBasic }
}

fragment UserBasic on User {
  id
  email
  role
}
```

Variables:

```json
{
  "id": "<otherId>",
  "role": "USER"
}
```

</details>

<details>
<summary><code>updateMyMacros</code></summary>

```graphql
mutation UpdateMyMacros($input: UpdateMacrosInput!) {
  updateMyMacros(updateMacrosInput: $input) { ...MacroFields }
}

fragment MacroFields on Macros {
  dailyCalories
  dailyProtein
  dailyCarbs
  dailyFat
}
```

Variables:

```json
{
  "input": {
    "dailyCalories": 2000,
    "dailyProtein": 150,
    "dailyCarbs": 200,
    "dailyFat": 67
  }
}
```

</details>

### Catálogo

<details>
<summary><code>createCategory</code></summary>

```graphql
mutation CreateCategory($input: CreateCategoryInput!) {
  createCategory(createCategoryInput: $input) { ...CategoryFields }
}

fragment CategoryFields on Category {
  id
  name
}
```

Variables:

```json
{
  "input": {
    "name": "Categoría demo"
  }
}
```

</details>

<details>
<summary><code>categories</code></summary>

```graphql
query Categories($page: PaginationInput) {
  categories(paginationInput: $page) { ...CategoryFields }
}

fragment CategoryFields on Category {
  id
  name
}
```

Variables:

```json
{
  "page": {
    "limit": 10
  }
}
```

</details>

<details>
<summary><code>category</code></summary>

```graphql
query Category($id: ID!) {
  category(id: $id) { ...CategoryFields }
}

fragment CategoryFields on Category {
  id
  name
}
```

Variables:

```json
{
  "id": "<categoryId>"
}
```

</details>

<details>
<summary><code>updateCategory</code></summary>

```graphql
mutation UpdateCategory($input: UpdateCategoryInput!) {
  updateCategory(updateCategoryInput: $input) { ...CategoryFields }
}

fragment CategoryFields on Category {
  id
  name
}
```

Variables:

```json
{
  "input": {
    "id": "<categoryId>",
    "name": "Renombrada demo"
  }
}
```

</details>

<details>
<summary><code>createIngredient</code></summary>

```graphql
mutation CreateIngredient($input: CreateIngredientInput!) {
  createIngredient(createIngredientInput: $input) { ...IngredientFields }
}

fragment IngredientFields on Ingredient {
  id
  name
  caloriesPer100g
  proteinPer100g
  carbsPer100g
  fatPer100g
  gramsPerUnit
}
```

Variables:

```json
{
  "input": {
    "name": "Ingrediente demo",
    "caloriesPer100g": 100,
    "proteinPer100g": 10,
    "carbsPer100g": 10,
    "fatPer100g": 2
  }
}
```

</details>

<details>
<summary><code>ingredients</code></summary>

```graphql
query Ingredients($filter: IngredientFilterInput, $page: PaginationInput) {
  ingredients(filterInput: $filter, paginationInput: $page) { ...IngredientFields }
}

fragment IngredientFields on Ingredient {
  id
  name
  caloriesPer100g
  proteinPer100g
  carbsPer100g
  fatPer100g
  gramsPerUnit
}
```

Variables:

```json
{
  "filter": {
    "search": "pollo"
  },
  "page": {
    "limit": 5
  }
}
```

</details>

<details>
<summary><code>ingredient</code></summary>

```graphql
query Ingredient($id: ID!) {
  ingredient(id: $id) { ...IngredientFields }
}

fragment IngredientFields on Ingredient {
  id
  name
  caloriesPer100g
  proteinPer100g
  carbsPer100g
  fatPer100g
  gramsPerUnit
}
```

Variables:

```json
{
  "id": "<ingredientId>"
}
```

</details>

<details>
<summary><code>updateIngredient</code></summary>

```graphql
mutation UpdateIngredient($input: UpdateIngredientInput!) {
  updateIngredient(updateIngredientInput: $input) { ...IngredientFields }
}

fragment IngredientFields on Ingredient {
  id
  name
  caloriesPer100g
  proteinPer100g
  carbsPer100g
  fatPer100g
  gramsPerUnit
}
```

Variables:

```json
{
  "input": {
    "id": "<ingredientId>",
    "gramsPerUnit": 30
  }
}
```

</details>

<details>
<summary><code>createRecipe</code></summary>

```graphql
mutation CreateRecipe($input: CreateRecipeInput!) {
  createRecipe(createRecipeInput: $input) { ...RecipeDetail }
}

fragment RecipeDetail on Recipe {
  ...RecipeSummary
  description
  category {
    ...CategoryFields
  }
  ingredients {
    quantity
    unit
    ingredient {
      id
      name
    }
  }
}

fragment RecipeSummary on Recipe {
  id
  name
  prepTimeMinutes
  servingSize
  calories
  protein
  carbs
  fat
}

fragment CategoryFields on Category {
  id
  name
}
```

Variables:

```json
{
  "input": {
    "name": "Receta demo",
    "prepTimeMinutes": 15,
    "servingSize": 2,
    "categoryId": "<categoryId>",
    "ingredients": [
      {
        "ingredientId": "<ingredientId>",
        "quantity": 200,
        "unit": "GRAMS"
      }
    ]
  }
}
```

</details>

<details>
<summary><code>recipes</code></summary>

```graphql
query Recipes($filter: RecipeFilterInput, $page: PaginationInput) {
  recipes(filterInput: $filter, paginationInput: $page) { ...RecipeDetail }
}

fragment RecipeDetail on Recipe {
  ...RecipeSummary
  description
  category {
    ...CategoryFields
  }
  ingredients {
    quantity
    unit
    ingredient {
      id
      name
    }
  }
}

fragment RecipeSummary on Recipe {
  id
  name
  prepTimeMinutes
  servingSize
  calories
  protein
  carbs
  fat
}

fragment CategoryFields on Category {
  id
  name
}
```

Variables:

```json
{
  "filter": {
    "maxPrepTime": 30
  },
  "page": {
    "limit": 3
  }
}
```

</details>

<details>
<summary><code>recipe</code></summary>

```graphql
query Recipe($id: ID!) {
  recipe(id: $id) { ...RecipeDetail }
}

fragment RecipeDetail on Recipe {
  ...RecipeSummary
  description
  category {
    ...CategoryFields
  }
  ingredients {
    quantity
    unit
    ingredient {
      id
      name
    }
  }
}

fragment RecipeSummary on Recipe {
  id
  name
  prepTimeMinutes
  servingSize
  calories
  protein
  carbs
  fat
}

fragment CategoryFields on Category {
  id
  name
}
```

Variables:

```json
{
  "id": "<recipeId>"
}
```

</details>

<details>
<summary><code>updateRecipe</code></summary>

```graphql
mutation UpdateRecipe($input: UpdateRecipeInput!) {
  updateRecipe(updateRecipeInput: $input) { ...RecipeDetail }
}

fragment RecipeDetail on Recipe {
  ...RecipeSummary
  description
  category {
    ...CategoryFields
  }
  ingredients {
    quantity
    unit
    ingredient {
      id
      name
    }
  }
}

fragment RecipeSummary on Recipe {
  id
  name
  prepTimeMinutes
  servingSize
  calories
  protein
  carbs
  fat
}

fragment CategoryFields on Category {
  id
  name
}
```

Variables:

```json
{
  "input": {
    "id": "<recipeId>",
    "servingSize": 4
  }
}
```

</details>

<details>
<summary><code>removeRecipe</code></summary>

```graphql
mutation RemoveRecipe($id: ID!) {
  removeRecipe(id: $id)
}
```

Variables:

```json
{
  "id": "<recipeId>"
}
```

</details>

<details>
<summary><code>removeIngredient</code></summary>

```graphql
mutation RemoveIngredient($id: ID!) {
  removeIngredient(id: $id)
}
```

Variables:

```json
{
  "id": "<ingredientId>"
}
```

</details>

<details>
<summary><code>removeCategory</code></summary>

```graphql
mutation RemoveCategory($id: ID!) {
  removeCategory(id: $id)
}
```

Variables:

```json
{
  "id": "<categoryId>"
}
```

</details>

### Plan semanal

<details>
<summary><code>generateMealPlan</code></summary>

```graphql
mutation GenerateMealPlan {
  generateMealPlan { ...MealPlanFields }
}

fragment MealPlanFields on MealPlan {
  id
  weekStartDate
  owner {
    ...UserBasic
  }
  days {
    dayOfWeek
    totals {
      calories
      protein
      carbs
      fat
    }
    meals {
      id
      mealType
      recipe {
        ...RecipeSummary
      }
    }
  }
}

fragment UserBasic on User {
  id
  email
  role
}

fragment RecipeSummary on Recipe {
  id
  name
  prepTimeMinutes
  servingSize
  calories
  protein
  carbs
  fat
}
```

</details>

<details>
<summary><code>currentMealPlan</code></summary>

```graphql
query CurrentMealPlan {
  currentMealPlan { ...MealPlanFields }
}

fragment MealPlanFields on MealPlan {
  id
  weekStartDate
  owner {
    ...UserBasic
  }
  days {
    dayOfWeek
    totals {
      calories
      protein
      carbs
      fat
    }
    meals {
      id
      mealType
      recipe {
        ...RecipeSummary
      }
    }
  }
}

fragment UserBasic on User {
  id
  email
  role
}

fragment RecipeSummary on Recipe {
  id
  name
  prepTimeMinutes
  servingSize
  calories
  protein
  carbs
  fat
}
```

</details>

<details>
<summary><code>mealPlans</code></summary>

```graphql
query MealPlans($page: PaginationInput) {
  mealPlans(paginationInput: $page) { ...MealPlanFields }
}

fragment MealPlanFields on MealPlan {
  id
  weekStartDate
  owner {
    ...UserBasic
  }
  days {
    dayOfWeek
    totals {
      calories
      protein
      carbs
      fat
    }
    meals {
      id
      mealType
      recipe {
        ...RecipeSummary
      }
    }
  }
}

fragment UserBasic on User {
  id
  email
  role
}

fragment RecipeSummary on Recipe {
  id
  name
  prepTimeMinutes
  servingSize
  calories
  protein
  carbs
  fat
}
```

Variables:

```json
{
  "page": {
    "limit": 5
  }
}
```

</details>

<details>
<summary><code>mealPlan</code></summary>

```graphql
query MealPlan($id: ID!) {
  mealPlan(id: $id) { ...MealPlanFields }
}

fragment MealPlanFields on MealPlan {
  id
  weekStartDate
  owner {
    ...UserBasic
  }
  days {
    dayOfWeek
    totals {
      calories
      protein
      carbs
      fat
    }
    meals {
      id
      mealType
      recipe {
        ...RecipeSummary
      }
    }
  }
}

fragment UserBasic on User {
  id
  email
  role
}

fragment RecipeSummary on Recipe {
  id
  name
  prepTimeMinutes
  servingSize
  calories
  protein
  carbs
  fat
}
```

Variables:

```json
{
  "id": "<mealPlanId>"
}
```

</details>

<details>
<summary><code>shoppingList</code></summary>

```graphql
query ShoppingList($id: ID) {
  shoppingList(mealPlanId: $id) { ...ShoppingFields }
}

fragment ShoppingFields on ShoppingList {
  weekStartDate
  items {
    ingredientId
    name
    quantity
    unit
    label
  }
}
```

Variables:

```json
{
  "id": "<mealPlanId>"
}
```

</details>

<details>
<summary><code>updateMealPlanEntry</code></summary>

```graphql
mutation UpdateMealPlanEntry($input: UpdateMealPlanEntryInput!) {
  updateMealPlanEntry(updateMealPlanEntryInput: $input) { ...MealPlanFields }
}

fragment MealPlanFields on MealPlan {
  id
  weekStartDate
  owner {
    ...UserBasic
  }
  days {
    dayOfWeek
    totals {
      calories
      protein
      carbs
      fat
    }
    meals {
      id
      mealType
      recipe {
        ...RecipeSummary
      }
    }
  }
}

fragment UserBasic on User {
  id
  email
  role
}

fragment RecipeSummary on Recipe {
  id
  name
  prepTimeMinutes
  servingSize
  calories
  protein
  carbs
  fat
}
```

Variables:

```json
{
  "input": {
    "entryId": "<entryId>",
    "recipeId": "<planRecipeId>"
  }
}
```

</details>

<details>
<summary><code>removeMealPlan</code></summary>

```graphql
mutation RemoveMealPlan($id: ID!) {
  removeMealPlan(id: $id)
}
```

Variables:

```json
{
  "id": "<mealPlanId>"
}
```

</details>

### Nevera

<details>
<summary><code>addFridgeIngredient</code></summary>

```graphql
mutation AddFridgeIngredient($input: AddFridgeIngredientInput!) {
  addFridgeIngredient(addFridgeIngredientInput: $input) { ...FridgeFields }
}

fragment FridgeFields on FridgeItem {
  ingredientId
  name
}
```

Variables:

```json
{
  "input": {
    "ingredientId": "<fridgeIngredientId>"
  }
}
```

</details>

<details>
<summary><code>fridge</code></summary>

```graphql
query Fridge {
  fridge { ...FridgeFields }
}

fragment FridgeFields on FridgeItem {
  ingredientId
  name
}
```

</details>

<details>
<summary><code>fridgeSuggestions</code></summary>

```graphql
query FridgeSuggestions($maxMissing: Int) {
  fridgeSuggestions(maxMissing: $maxMissing) {
    canPrepare
    matchedIngredients
    totalIngredients
    missingIngredients { id name }
    recipe { id name category { ...CategoryFields } }
  }
}

fragment CategoryFields on Category {
  id
  name
}
```

Variables:

```json
{
  "maxMissing": 3
}
```

</details>

<details>
<summary><code>removeFridgeIngredient</code></summary>

```graphql
mutation RemoveFridgeIngredient($id: ID!) {
  removeFridgeIngredient(ingredientId: $id)
}
```

Variables:

```json
{
  "id": "<fridgeIngredientId>"
}
```

</details>

### Sesión y 2FA

<details>
<summary><code>enableTwoFactor</code></summary>

```graphql
mutation EnableTwoFactor {
  enableTwoFactor { secret otpauthUrl qrCode }
}
```

</details>

<details>
<summary><code>removeUser</code></summary>

```graphql
mutation RemoveUser($id: ID!) {
  removeUser(id: $id)
}
```

Variables:

```json
{
  "id": "<otherId>"
}
```

</details>

<details>
<summary><code>verifyTwoFactor</code></summary>

```graphql
mutation VerifyTwoFactor($input: VerifyTwoFactorInput!) {
  verifyTwoFactor(verifyTwoFactorInput: $input)
}
```

Variables (código que muestra la aplicación de autenticación tras escanear el QR de `enableTwoFactor`; conviene hacerlo con un usuario regular y no con el superadmin compartido):

```json
{ "input": { "code": "<código de 6 dígitos>" } }
```

</details>

<details>
<summary><code>logout</code></summary>

```graphql
mutation Logout {
  logout
}
```

</details>

## Fragments

Los fragments compartidos están en [`docs/operations/fragments.graphql`](docs/operations/fragments.graphql) y los reutilizan las operaciones de [`docs/operations/`](docs/operations/) y de la colección de Postman: `UserBasic`, `UserFields`, `MacroFields`, `CategoryFields`, `IngredientFields`, `RecipeSummary`, `RecipeDetail`, `MealPlanFields`, `ShoppingFields`, `FridgeFields` y `SeedFields`.

Hay fragments anidados (`UserFields` incluye `UserBasic`; `RecipeDetail` incluye `RecipeSummary` y `CategoryFields`) y se usan tanto en consultas como en mutaciones. Una prueba automática valida estos documentos contra el esquema.

## Errores

Cada servicio registra sus errores con `Logger` y los traduce en `handleException`; lo que no se reconoce sale como error interno. Cada error llega en `errors` con un mensaje y un código estable en `extensions.code`. Cuando falla la validación, `extensions.details` lista cada regla incumplida. No se exponen trazas ni detalles internos.

| Código | Cuándo ocurre |
|---|---|
| `BAD_REQUEST` | Una entrada no cumple las reglas |
| `BAD_USER_INPUT` | Falta una variable obligatoria o su tipo no corresponde |
| `GRAPHQL_VALIDATION_FAILED` | La operación pide campos o argumentos que no existen, o supera 8 niveles de profundidad |
| `GRAPHQL_PARSE_FAILED` | El documento tiene errores de sintaxis |
| `UNAUTHENTICATED` | Falta el token, es inválido, expiró o fue revocado; credenciales o código 2FA incorrectos |
| `FORBIDDEN` | El rol no alcanza, el registro es de otro usuario o la llave del seed es incorrecta |
| `NOT_FOUND` | El registro no existe |
| `CONFLICT` | Nombre o email repetido, o registro en uso |
| `INTERNAL_SERVER_ERROR` | Fallo inesperado; el detalle queda solo en los logs |

## Postman

En [`postman/`](postman/) están la colección **MealMap GraphQL** (55 peticiones con aserciones, casos correctos y de error) y su entorno.

1. Importar los dos archivos.
2. En el entorno, definir `baseUrl`, `seedKey`, `adminEmail` y `adminPassword`.
3. Ejecutar la colección completa y en orden con **Run**. Los tokens y los ids se guardan solos y cada corrida usa correos y nombres nuevos.

Para probar el despliegue solo cambian `baseUrl` y las credenciales. Desde la terminal:

```bash
npx --yes newman@6 run postman/MealMap-GraphQL.postman_collection.json \
  -e postman/MealMap-GraphQL.postman_environment.json \
  --env-var seedKey=<SEED_KEY> --env-var adminEmail=<SUPERADMIN_EMAIL> --env-var adminPassword=<SUPERADMIN_PASSWORD>
```

## Estructura y diseño

```
src/
├── auth/         signup, login, 2FA, JWT, guards, decoradores @Auth y @CurrentUser
├── users/        usuarios, roles y metas de macros
├── meal-plan/    planes semanales y lista de compras
├── recipes/      recetas, cálculo de macros y carga agrupada de relaciones
├── categories/   categorías
├── ingredients/  ingredientes
├── fridge/       nevera y sugerencias
├── seed/         datos iniciales y superadmin
├── graphql/      configuración de Apollo y formato de errores
├── common/       utilidades compartidas (paginación, propiedad, errores de base)
├── health/       GET /health para la plataforma de despliegue
├── migrations/   migraciones de producción
└── schema.gql    esquema generado (code-first)
```

Cada módulo separa el *resolver* (expone operaciones y delega) del *servicio* (reglas de negocio y datos). Las entradas están en `dto/` y los tipos del esquema en `types/`.

Stack: Node.js 24 con pnpm, NestJS 11, TypeScript 5, GraphQL code-first con Apollo Server, TypeORM con PostgreSQL 16, Passport JWT, `bcrypt`, `class-validator`, ESLint y Prettier.

Dependencias añadidas al stack base: `otplib` y `qrcode` (2FA de la aplicación original), `dataloader` (evita consultas repetidas en relaciones) y Vitest (pruebas con módulos ES).

## Pruebas y scripts

| Comando | Qué hace |
|---|---|
| `pnpm run start:dev` | Arranca con recarga automática |
| `pnpm run build` | Compila a `dist/` |
| `pnpm run lint` / `pnpm run format` | Análisis estático y formato |
| `pnpm test` | Pruebas unitarias (sin base de datos) |
| `pnpm run test:e2e` | Pruebas de integración contra PostgreSQL |
| `pnpm run test:ci` | Todas las pruebas; exige 100 % de cobertura |
| `pnpm run migration:run` | Ejecuta las migraciones pendientes |

La cobertura se mide sobre todo `src/` (líneas, sentencias, funciones y ramas). Solo se descartan las ramas que el compilador genera para los metadatos de los decoradores, que no existen en el código fuente.

Las pruebas de integración usan la base `mealmap_test`, que se recrea sola; no tocan la base de desarrollo. GitHub Actions ejecuta lint, build, pruebas y la colección de Postman en cada push, y solo entonces despliega `main`.

## Despliegue

La API está publicada en Render, con la base de datos PostgreSQL en Neon:

- GraphQL (Apollo Sandbox): <https://mealmap-graphql-api.onrender.com/graphql>
- Estado: <https://mealmap-graphql-api.onrender.com/health>

El servicio gratuito se duerme sin tráfico y la primera petición puede tardar cerca de un minuto. La guía está en [`docs/DESPLIEGUE.md`](docs/DESPLIEGUE.md).

## Elementos no desarrollados y dificultades

### No desarrollado

- **Comentarios y reacciones.** La aplicación de origen no tiene esas entidades; el módulo relacionado son las recetas, vinculadas a los planes.
- **Límite de complejidad** de las consultas y de peticiones por cliente (la profundidad sí está limitada).
- **Paginación de la nevera y de las sugerencias**, que son listas acotadas por usuario.
- **Limpieza periódica** de tokens revocados ya vencidos y **cifrado** del secreto del 2FA en la base.
- **Nevera para el superadmin:** se mantiene la regla original, exclusiva del rol `USER`.

### Diferencias con el repositorio base

- La autenticación y los usuarios están en dos módulos (`auth/` y `users/`), como en la aplicación migrada, en lugar de un único `user/`.
- Los tipos de respuesta están en `types/*.type.ts`, separados de las entidades de TypeORM, para que ninguna columna se publique por accidente.
- Las transacciones usan `manager.transaction`, que administra el `QueryRunner` internamente.
- Las pruebas usan Vitest en lugar de Jest.
- `@nestjs/graphql` y `@nestjs/apollo` usan la versión 13, la compatible con NestJS 11.

La introspección y Apollo Sandbox quedan habilitados en producción de forma deliberada, para poder revisar la API.

### Dificultades

- Nest no asigna un código GraphQL a todas las excepciones HTTP (por ejemplo 404 y 409); se resolvió con un `formatError` propio.
- Los guards dependían de la petición HTTP; se centralizó cómo se obtiene en cada contexto.
- Las relaciones circulares entre entidades fallan con módulos ES; se resolvió con el tipo `Relation<>` de TypeORM.
- Renombrar los roles sin perder datos exigió una migración sobre el tipo enumerado de PostgreSQL.
- Pasar a leer el rol desde la base cambió el contenido del token y obligó a ajustar pruebas y colección.
