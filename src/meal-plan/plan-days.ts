import { MealPlanEntry } from './entities/meal-plan-entry.entity.js';
import { MealType } from './enums/meal-type.enum.js';
import type { MacroGoals } from './meal-plan-generator.js';

const round1 = (n: number) => Math.round(n * 10) / 10;
// Orden en que se muestran las comidas de un día (orden de declaración del enum)
const MEAL_ORDER = Object.values(MealType);

// Agrupa las comidas en los 7 días de la semana y suma los macros de cada uno
export function buildDays<R extends MacroGoals>(
  entries: MealPlanEntry[],
  toRecipe: (entry: MealPlanEntry) => R,
) {
  return Array.from({ length: 7 }, (_, index) => {
    const dayOfWeek = index + 1;
    const meals = entries
      .filter((entry) => entry.dayOfWeek === dayOfWeek)
      .sort(
        (a, b) =>
          MEAL_ORDER.indexOf(a.mealType) - MEAL_ORDER.indexOf(b.mealType),
      )
      .map((entry) => ({
        id: entry.id,
        mealType: entry.mealType,
        recipe: toRecipe(entry),
      }));

    const sum = (macro: keyof MacroGoals) =>
      round1(meals.reduce((total, meal) => total + meal.recipe[macro], 0));
    return {
      dayOfWeek,
      meals,
      totals: {
        calories: sum('calories'),
        protein: sum('protein'),
        carbs: sum('carbs'),
        fat: sum('fat'),
      },
    };
  });
}
