import { MealPlanEntry } from './entities/meal-plan-entry.entity.js';
import { MealType } from './enums/meal-type.enum.js';
import { buildDays } from './plan-days.js';

const meal = (dayOfWeek: number, mealType: MealType, calories: number) =>
  ({
    id: `${dayOfWeek}-${mealType}`,
    dayOfWeek,
    mealType,
    recipe: { calories, protein: 10.05, carbs: 0, fat: 0 },
  }) as unknown as MealPlanEntry;

describe('buildDays', () => {
  it('agrupa por día, ordena las comidas y suma sus macros', () => {
    // Llegan desordenadas a propósito
    const days = buildDays([
      meal(1, MealType.SNACK, 200),
      meal(1, MealType.BREAKFAST, 450),
      meal(3, MealType.LUNCH, 600),
    ]);

    expect(days.map((day) => day.dayOfWeek)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(days[0].meals.map((m) => m.mealType)).toEqual([
      MealType.BREAKFAST,
      MealType.SNACK,
    ]);
    expect(days[0].totals).toMatchObject({ calories: 650, protein: 20.1 });
    expect(days[2].meals).toHaveLength(1);
  });

  it('deja vacíos y en 0 los días sin comidas', () => {
    const [monday] = buildDays([]);

    expect(monday.meals).toEqual([]);
    expect(monday.totals).toEqual({
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    });
  });
});
