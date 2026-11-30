import { ConfigService } from '@nestjs/config';
import { InternalServerErrorException } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { INGREDIENTS } from './data/ingredients.data.js';
import { RECIPES, RecipeSeed } from './data/recipes.data.js';
import { SeedService } from './seed.service.js';

// Un archivo de datos mal armado debe detener la carga completa
describe('SeedService con datos inconsistentes', () => {
  const manager = {
    findOneBy: vi.fn().mockResolvedValue(null),
    existsBy: vi.fn().mockResolvedValue(false),
    create: vi.fn((_type: unknown, data: object) => data),
    save: vi.fn((data: object) => Promise.resolve({ id: 'id', ...data })),
  };
  const dataSource = {
    transaction: (work: (m: typeof manager) => Promise<unknown>) =>
      work(manager),
  };
  const service = new SeedService(
    dataSource as unknown as DataSource,
    {} as ConfigService,
  );
  const original = [...RECIPES];
  const known = original[0];

  const useRecipe = (recipe: RecipeSeed) =>
    RECIPES.splice(0, RECIPES.length, recipe);

  afterEach(() => {
    RECIPES.splice(0, RECIPES.length, ...original);
  });

  it('falla si una receta nombra una categoría inexistente', async () => {
    useRecipe({
      ...known,
      category: 'No existe',
    });

    await expect(service.run()).rejects.toThrow(InternalServerErrorException);
  });

  it('falla si una receta usa un ingrediente inexistente', async () => {
    useRecipe({
      ...known,
      ingredients: [{ ...known.ingredients[0], ingredient: 'No existe' }],
    });

    await expect(service.run()).rejects.toThrow(InternalServerErrorException);
  });

  it('falla si un ingrediente calculado no llegó a guardarse', async () => {
    const name = known.ingredients[0].ingredient;
    const index = INGREDIENTS.findIndex((i) => i.name === name);
    const data = INGREDIENTS[index];
    useRecipe(known);
    // Está al calcular los macros, pero desaparece antes de crear las líneas
    manager.create.mockImplementation((_type: unknown, value: object) => {
      if ('categoryId' in value) INGREDIENTS.splice(index, 1);
      return value;
    });
    const saved = new Map<string, unknown>();
    manager.findOneBy.mockImplementation(
      (_type: unknown, where: { name: string }) =>
        Promise.resolve(
          where.name === name ? saved.get(name) : { id: where.name },
        ),
    );
    manager.save.mockImplementation((value: object) =>
      Promise.resolve(
        'caloriesPer100g' in value ? undefined : { id: 'id', ...value },
      ),
    );

    await expect(service.run()).rejects.toThrow(InternalServerErrorException);
    INGREDIENTS.splice(index, 0, data);
  });
});
