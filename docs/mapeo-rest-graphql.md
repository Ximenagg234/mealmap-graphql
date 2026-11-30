# Mapeo de la API REST a GraphQL

Inventario de los 31 endpoints REST de MealMap y la operación GraphQL que reemplaza a cada uno.

**Roles:** `superadmin` (antes `ADMIN`) y `user` (antes `USER`). En la columna *Rol requerido*, "Autenticado" significa cualquiera de los dos. La columna describe el acceso en GraphQL.

**Estado:** la migración está completa y la API REST se retiró. Solo se conserva `GET /health` para la plataforma de despliegue.

## Autenticación, usuarios y seed

| Endpoint REST | Método | Rol requerido | Operación GraphQL | Tipo |
|---|---|---|---|---|
| `/auth/register` | POST | Público | `signup` | Mutation |
| `/auth/login` | POST | Público | `login` | Mutation |
| `/auth/2fa/enable` | POST | Autenticado | `enableTwoFactor` | Mutation |
| `/auth/2fa/verify` | POST | Autenticado | `verifyTwoFactor` | Mutation |
| `/auth/logout` | POST | Autenticado | `logout` | Mutation |
| `/users` | GET | Autenticado | `users` | Query |
| `/users/me/macros` | PATCH | Autenticado | `updateMyMacros` | Mutation |
| `/users/:id/role` | PATCH | `superadmin` | `updateUserRole` | Mutation |
| `/seed` | POST | Llave `x-seed-key` | `runSeed` | Mutation |

Operaciones nuevas que exige el enunciado y que no existen en REST:

| Operación GraphQL | Tipo | Rol requerido |
|---|---|---|
| `me` | Query | Autenticado |
| `user` | Query | Autenticado |
| `createUser` | Mutation | `superadmin` |
| `updateUser` | Mutation | `superadmin` |
| `removeUser` | Mutation | `superadmin` |

## Catálogo y nevera

| Endpoint REST | Método | Rol requerido | Operación GraphQL | Tipo |
|---|---|---|---|---|
| `/categories` | GET | Autenticado | `categories` | Query |
| `/categories/:id` | GET | Autenticado | `category` | Query |
| `/categories` | POST | `superadmin` | `createCategory` | Mutation |
| `/categories/:id` | PATCH | `superadmin` | `updateCategory` | Mutation |
| `/categories/:id` | DELETE | `superadmin` | `removeCategory` | Mutation |
| `/ingredients` | GET | Autenticado | `ingredients` | Query |
| `/ingredients/:id` | GET | Autenticado | `ingredient` | Query |
| `/ingredients` | POST | `superadmin` | `createIngredient` | Mutation |
| `/ingredients/:id` | PATCH | `superadmin` | `updateIngredient` | Mutation |
| `/ingredients/:id` | DELETE | `superadmin` | `removeIngredient` | Mutation |
| `/recipes` | GET | Autenticado | `recipes` | Query |
| `/recipes/:id` | GET | Autenticado | `recipe` | Query |
| `/recipes` | POST | `superadmin` | `createRecipe` | Mutation |
| `/recipes/:id` | PATCH | `superadmin` | `updateRecipe` | Mutation |
| `/recipes/:id` | DELETE | `superadmin` | `removeRecipe` | Mutation |
| `/fridge` | GET | `user` | `fridge` | Query |
| `/fridge` | POST | `user` | `addFridgeIngredient` | Mutation |
| `/fridge/suggestions` | GET | `user` | `fridgeSuggestions` | Query |
| `/fridge/:ingredientId` | DELETE | `user` | `removeFridgeIngredient` | Mutation |

## Plan semanal

| Endpoint REST | Método | Rol requerido | Operación GraphQL | Tipo |
|---|---|---|---|---|
| `/meal-plan/generate` | POST | Autenticado (propio) | `generateMealPlan` | Mutation |
| `/meal-plan` | GET | Autenticado (propio) | `currentMealPlan` | Query |
| `/meal-plan/shopping-list` | GET | Autenticado (propio) | `shoppingList` | Query |

El plan semanal es el módulo 1 del enunciado: cada usuario gestiona sus propios planes y el `superadmin` los de cualquiera. Para completar el CRUD faltan estas operaciones:

| Operación GraphQL | Tipo | Rol requerido |
|---|---|---|
| `mealPlans` | Query | Dueño o `superadmin` |
| `mealPlan` | Query | Dueño o `superadmin` |
| `updateMealPlanEntry` | Mutation | Dueño o `superadmin` |
| `removeMealPlan` | Mutation | Dueño o `superadmin` |

## Decisiones

- El enunciado menciona comentarios y reacciones. MealMap no tiene esas entidades: el módulo 2 son las recetas, que se vinculan a los planes.
- Los roles se renombraron con una migración que conserva las cuentas existentes.
- El stack se mantiene en NestJS 12 y npm, distinto del repositorio base (NestJS 11 y pnpm).
