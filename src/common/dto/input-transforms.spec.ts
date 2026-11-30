import { plainToInstance } from 'class-transformer';
import { LoginInput } from '../../auth/dto/login.input.js';
import { SignupInput } from '../../auth/dto/signup.input.js';
import { CreateIngredientInput } from '../../ingredients/dto/create-ingredient.input.js';
import { IngredientFilterInput } from '../../ingredients/dto/ingredient-filter.input.js';
import { CreateRecipeInput } from '../../recipes/dto/create-recipe.input.js';
import { RecipeFilterInput } from '../../recipes/dto/recipe-filter.input.js';
import { CreateUserInput } from '../../users/dto/create-user.input.js';

const cases: [new () => object, string, string, string][] = [
  [LoginInput, 'email', ' Ana@Example.COM ', 'ana@example.com'],
  [SignupInput, 'email', ' Ana@Example.COM ', 'ana@example.com'],
  [CreateUserInput, 'email', ' Ana@Example.COM ', 'ana@example.com'],
  [CreateIngredientInput, 'name', '  Arroz ', 'Arroz'],
  [IngredientFilterInput, 'search', '  arroz ', 'arroz'],
  [CreateRecipeInput, 'name', '  Sopa ', 'Sopa'],
  [RecipeFilterInput, 'search', '  sopa ', 'sopa'],
];

describe('normalización de entradas', () => {
  it.each(cases)('%o limpia el campo %s', (type, field, raw, clean) => {
    const result = plainToInstance(type, { [field]: raw });

    expect(result).toHaveProperty(field, clean);
  });

  it.each(cases)(
    '%o deja los valores no textuales para que falle la validación (%s)',
    (type, field) => {
      const result = plainToInstance(type, { [field]: 7 });

      expect(result).toHaveProperty(field, 7);
    },
  );
});
