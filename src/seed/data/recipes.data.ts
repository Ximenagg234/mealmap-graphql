import { Unit } from '../../recipes/enums/unit.enum.js';

export interface RecipeSeed {
  name: string;
  description: string;
  category: string;
  prepTimeMinutes: number;
  // Porciones que rinde la receta completa; las cantidades son para la receta completa
  servingSize: number;
  ingredients: { ingredient: string; quantity: number; unit: Unit }[];
}

const g = (ingredient: string, quantity: number) => ({
  ingredient,
  quantity,
  unit: Unit.GRAMS,
});
const ml = (ingredient: string, quantity: number) => ({
  ingredient,
  quantity,
  unit: Unit.MILLILITERS,
});
const u = (ingredient: string, quantity: number) => ({
  ingredient,
  quantity,
  unit: Unit.UNIT,
});

export const RECIPES: RecipeSeed[] = [
  {
    name: 'Avena con banano y mantequilla de maní',
    description:
      'Avena cocida en leche con banano en rodajas y una cucharada de mantequilla de maní.',
    category: 'Desayuno',
    prepTimeMinutes: 8,
    servingSize: 1,
    ingredients: [
      g('Avena', 60),
      ml('Leche', 250),
      g('Banano', 120),
      g('Mantequilla de maní', 15),
    ],
  },
  {
    name: 'Huevos revueltos con espinaca y pan integral',
    description:
      'Huevos revueltos con espinaca salteada, acompañados de pan integral.',
    category: 'Desayuno',
    prepTimeMinutes: 10,
    servingSize: 1,
    ingredients: [
      u('Huevo', 3),
      g('Espinaca', 50),
      g('Pan integral', 60),
      ml('Aceite de oliva', 5),
    ],
  },
  {
    name: 'Yogur griego con avena y almendras',
    description: 'Yogur griego natural con avena cruda y almendras picadas.',
    category: 'Snack',
    prepTimeMinutes: 3,
    servingSize: 1,
    ingredients: [
      g('Yogur griego natural', 200),
      g('Avena', 30),
      g('Almendras', 15),
    ],
  },
  {
    name: 'Tostada con mantequilla de maní y banano',
    description:
      'Pan integral tostado con mantequilla de maní y banano en rodajas.',
    category: 'Snack',
    prepTimeMinutes: 5,
    servingSize: 1,
    ingredients: [
      g('Pan integral', 40),
      g('Mantequilla de maní', 20),
      g('Banano', 80),
    ],
  },
  {
    name: 'Pollo con arroz y brócoli',
    description:
      'Pechuga de pollo a la plancha con arroz blanco y brócoli al vapor.',
    category: 'Alto en proteína',
    prepTimeMinutes: 30,
    servingSize: 2,
    ingredients: [
      g('Pechuga de pollo', 400),
      g('Arroz blanco', 150),
      g('Brócoli', 200),
      ml('Aceite de oliva', 10),
      g('Ajo', 5),
    ],
  },
  {
    name: 'Pasta con carne molida y tomate',
    description: 'Pasta con salsa de tomate casera y carne molida magra.',
    category: 'Alto en proteína',
    prepTimeMinutes: 35,
    servingSize: 3,
    ingredients: [
      g('Pasta', 240),
      g('Carne molida de res', 300),
      g('Tomate', 300),
      g('Cebolla', 80),
      g('Ajo', 5),
      ml('Aceite de oliva', 10),
    ],
  },
  {
    name: 'Salmón al horno con batata y brócoli',
    description: 'Filete de salmón horneado con batata asada y brócoli.',
    category: 'Alto en proteína',
    prepTimeMinutes: 35,
    servingSize: 2,
    ingredients: [
      g('Salmón', 300),
      g('Batata', 400),
      g('Brócoli', 200),
      ml('Aceite de oliva', 10),
    ],
  },
  {
    name: 'Lentejas guisadas con verduras',
    description: 'Guiso de lentejas con papa, zanahoria, tomate y cebolla.',
    category: 'Vegetariano',
    prepTimeMinutes: 40,
    servingSize: 4,
    ingredients: [
      g('Lentejas', 300),
      g('Zanahoria', 150),
      g('Cebolla', 100),
      g('Tomate', 200),
      g('Papa', 200),
      g('Ajo', 10),
      ml('Aceite de oliva', 20),
    ],
  },
  {
    name: 'Bowl de arroz, frijoles y aguacate',
    description: 'Arroz con frijoles negros, aguacate, tomate y pimiento.',
    category: 'Vegetariano',
    prepTimeMinutes: 25,
    servingSize: 2,
    ingredients: [
      g('Arroz blanco', 150),
      g('Frijoles negros', 120),
      g('Aguacate', 120),
      g('Tomate', 150),
      g('Pimiento', 100),
      g('Cebolla', 40),
    ],
  },
  {
    name: 'Tofu salteado con verduras y arroz',
    description:
      'Tofu firme salteado con brócoli, zanahoria y pimiento, servido con arroz.',
    category: 'Vegetariano',
    prepTimeMinutes: 20,
    servingSize: 2,
    ingredients: [
      g('Tofu firme', 300),
      g('Arroz blanco', 140),
      g('Brócoli', 150),
      g('Zanahoria', 100),
      g('Pimiento', 100),
      ml('Aceite de oliva', 10),
    ],
  },
  {
    name: 'Garbanzos con espinaca',
    description: 'Garbanzos guisados con espinaca, tomate y cebolla.',
    category: 'Vegetariano',
    prepTimeMinutes: 25,
    servingSize: 3,
    ingredients: [
      g('Garbanzos', 240),
      g('Espinaca', 200),
      g('Tomate', 200),
      g('Cebolla', 80),
      g('Ajo', 5),
      ml('Aceite de oliva', 15),
    ],
  },
  {
    name: 'Ensalada de atún con aguacate',
    description: 'Atún al agua con aguacate, tomate y cebolla.',
    category: 'Rápido',
    prepTimeMinutes: 10,
    servingSize: 1,
    ingredients: [
      g('Atún en lata (al agua)', 120),
      g('Aguacate', 80),
      g('Tomate', 100),
      g('Cebolla', 20),
      ml('Aceite de oliva', 5),
    ],
  },
  {
    name: 'Tortilla de papa y huevo',
    description: 'Tortilla española con papa y cebolla.',
    category: 'Rápido',
    prepTimeMinutes: 20,
    servingSize: 2,
    ingredients: [
      u('Huevo', 4),
      g('Papa', 300),
      g('Cebolla', 80),
      ml('Aceite de oliva', 15),
    ],
  },
  {
    name: 'Sándwich de pollo y aguacate',
    description:
      'Pan integral con pechuga de pollo, aguacate, tomate y queso fresco.',
    category: 'Rápido',
    prepTimeMinutes: 10,
    servingSize: 1,
    ingredients: [
      g('Pan integral', 80),
      g('Pechuga de pollo', 120),
      g('Aguacate', 50),
      g('Tomate', 50),
      g('Queso fresco', 30),
    ],
  },

  // Desayunos de estilo colombiano
  {
    name: 'Huevos pericos con arepa',
    description:
      'Huevos revueltos con tomate y cebolla larga, acompañados de una arepa de maíz.',
    category: 'Desayuno',
    prepTimeMinutes: 12,
    servingSize: 1,
    ingredients: [
      u('Huevo', 3),
      g('Tomate', 80),
      g('Cebolla larga', 30),
      u('Arepa de maíz', 1),
      ml('Aceite vegetal', 5),
    ],
  },
  {
    name: 'Arepa con huevo y queso',
    description: 'Arepa de maíz rellena de huevo frito y queso fresco.',
    category: 'Desayuno',
    prepTimeMinutes: 10,
    servingSize: 1,
    ingredients: [
      u('Arepa de maíz', 1),
      u('Huevo', 2),
      g('Queso fresco', 30),
      ml('Aceite vegetal', 5),
    ],
  },
  {
    name: 'Arepa con aguacate y queso',
    description:
      'Arepa de maíz con aguacate en láminas, queso fresco y un toque de limón.',
    category: 'Desayuno',
    prepTimeMinutes: 8,
    servingSize: 1,
    ingredients: [
      u('Arepa de maíz', 1),
      g('Aguacate', 60),
      g('Queso fresco', 40),
      u('Limón', 0.5),
    ],
  },
  {
    name: 'Changua',
    description:
      'Sopa de leche con huevo, cebolla larga y cilantro, servida con pan.',
    category: 'Desayuno',
    prepTimeMinutes: 15,
    servingSize: 1,
    ingredients: [
      ml('Leche', 300),
      u('Huevo', 2),
      g('Cebolla larga', 30),
      g('Cilantro', 5),
      g('Pan integral', 40),
    ],
  },
  {
    name: 'Huevos con hogao y plátano maduro',
    description:
      'Huevos fritos con hogao de tomate y cebolla larga, y plátano maduro dorado.',
    category: 'Desayuno',
    prepTimeMinutes: 15,
    servingSize: 1,
    ingredients: [
      u('Huevo', 3),
      g('Tomate', 100),
      g('Cebolla larga', 30),
      g('Plátano maduro', 100),
      ml('Aceite vegetal', 5),
    ],
  },
  {
    name: 'Avena en leche con panela',
    description:
      'Avena cocida en leche con canela y panela, como la de toda la vida.',
    category: 'Desayuno',
    prepTimeMinutes: 10,
    servingSize: 1,
    ingredients: [g('Avena', 50), ml('Leche', 300), g('Panela', 10)],
  },
  {
    name: 'Quinua con leche, manzana y nueces',
    description: 'Quinua cocida en leche con manzana picada, canela y nueces.',
    category: 'Desayuno',
    prepTimeMinutes: 20,
    servingSize: 1,
    ingredients: [
      g('Quinua', 50),
      ml('Leche', 250),
      g('Manzana', 80),
      g('Nueces', 10),
    ],
  },

  // Desayunos de estilo internacional
  {
    name: 'Overnight oats con fresas y chía',
    description:
      'Avena remojada toda la noche en leche y yogur griego, con fresas, chía y miel.',
    category: 'Desayuno',
    prepTimeMinutes: 5,
    servingSize: 1,
    ingredients: [
      g('Avena', 50),
      g('Yogur griego natural', 150),
      ml('Leche', 100),
      g('Chía', 10),
      g('Fresa', 100),
      g('Miel', 10),
    ],
  },
  {
    name: 'Tostadas de aguacate con huevo',
    description:
      'Pan integral tostado con aguacate machacado, huevos pochados y limón.',
    category: 'Desayuno',
    prepTimeMinutes: 12,
    servingSize: 1,
    ingredients: [
      g('Pan integral', 80),
      g('Aguacate', 70),
      u('Huevo', 2),
      u('Limón', 0.5),
    ],
  },
  {
    name: 'Pancakes de avena y banano',
    description:
      'Pancakes sin harina de trigo, hechos con avena, banano y huevo.',
    category: 'Desayuno',
    prepTimeMinutes: 20,
    servingSize: 1,
    ingredients: [
      g('Avena', 60),
      g('Banano', 120),
      u('Huevo', 2),
      ml('Leche', 50),
      g('Mantequilla', 5),
    ],
  },
  {
    name: 'Parfait de yogur griego con granola y mango',
    description: 'Capas de yogur griego, granola crocante y mango en cubos.',
    category: 'Desayuno',
    prepTimeMinutes: 5,
    servingSize: 1,
    ingredients: [
      g('Yogur griego natural', 200),
      g('Granola', 40),
      g('Mango', 100),
      g('Miel', 5),
    ],
  },
  {
    name: 'Omelette de espinaca y champiñones',
    description:
      'Omelette de tres huevos relleno de espinaca, champiñones y queso mozzarella.',
    category: 'Desayuno',
    prepTimeMinutes: 12,
    servingSize: 1,
    ingredients: [
      u('Huevo', 3),
      g('Espinaca', 40),
      g('Champiñones', 60),
      g('Queso mozzarella', 30),
      ml('Aceite vegetal', 5),
    ],
  },
  {
    name: 'Burrito de desayuno con huevo y queso',
    description:
      'Tortillas de trigo rellenas de huevo revuelto, pimiento y queso mozzarella.',
    category: 'Desayuno',
    prepTimeMinutes: 15,
    servingSize: 1,
    ingredients: [
      u('Tortilla de trigo', 2),
      u('Huevo', 2),
      g('Pimiento', 40),
      g('Queso mozzarella', 30),
      ml('Aceite vegetal', 5),
    ],
  },
  {
    name: 'Batido de banano, avena y mantequilla de maní',
    description:
      'Batido espeso de leche, banano, avena y mantequilla de maní para empezar con energía.',
    category: 'Desayuno',
    prepTimeMinutes: 5,
    servingSize: 1,
    ingredients: [
      ml('Leche', 300),
      g('Banano', 120),
      g('Avena', 40),
      g('Mantequilla de maní', 15),
    ],
  },

  // Almuerzos y cenas de estilo colombiano
  {
    name: 'Ajiaco santafereño ligero',
    description:
      'Sopa de tres papas con pollo desmechado y maíz, servida con aguacate y cilantro.',
    category: 'Alto en proteína',
    prepTimeMinutes: 50,
    servingSize: 3,
    ingredients: [
      g('Pechuga de pollo', 400),
      g('Papa', 400),
      g('Papa criolla', 200),
      g('Maíz dulce', 200),
      g('Cebolla larga', 60),
      g('Cilantro', 10),
      g('Aguacate', 100),
    ],
  },
  {
    name: 'Sancocho de pollo',
    description:
      'Sancocho con muslos de pollo, yuca, plátano verde, papa y maíz.',
    category: 'Alto en proteína',
    prepTimeMinutes: 60,
    servingSize: 4,
    ingredients: [
      g('Muslo de pollo (sin piel)', 600),
      g('Yuca', 300),
      g('Plátano verde', 200),
      g('Papa', 200),
      g('Maíz dulce', 150),
      g('Cebolla larga', 60),
      g('Cilantro', 10),
    ],
  },
  {
    name: 'Bandeja ligera: pechuga, arroz, frijoles y aguacate',
    description:
      'Pechuga a la plancha con arroz, frijoles rojos, aguacate y ensalada fresca.',
    category: 'Alto en proteína',
    prepTimeMinutes: 45,
    servingSize: 2,
    ingredients: [
      g('Pechuga de pollo', 300),
      g('Arroz blanco', 100),
      g('Frijol rojo', 80),
      g('Aguacate', 80),
      g('Tomate', 100),
      g('Lechuga', 60),
      ml('Aceite vegetal', 10),
    ],
  },
  {
    name: 'Arroz con pollo',
    description:
      'Arroz con muslo de pollo, arveja, zanahoria y pimiento, al estilo de la casa.',
    category: 'Alto en proteína',
    prepTimeMinutes: 45,
    servingSize: 3,
    ingredients: [
      g('Arroz blanco', 200),
      g('Muslo de pollo (sin piel)', 400),
      g('Arveja verde', 100),
      g('Zanahoria', 100),
      g('Pimiento', 80),
      g('Cebolla', 80),
      g('Cilantro', 10),
      ml('Aceite vegetal', 10),
    ],
  },
  {
    name: 'Pollo guisado con papa y yuca',
    description: 'Muslos de pollo guisados en hogao con papa y yuca.',
    category: 'Alto en proteína',
    prepTimeMinutes: 45,
    servingSize: 3,
    ingredients: [
      g('Muslo de pollo (sin piel)', 500),
      g('Papa', 300),
      g('Yuca', 200),
      g('Tomate', 150),
      g('Cebolla', 80),
      g('Pimiento', 60),
      ml('Aceite vegetal', 10),
    ],
  },
  {
    name: 'Sobrebarriga en salsa criolla con papa criolla',
    description:
      'Sobrebarriga sellada y guisada en salsa criolla, con papa criolla al vapor.',
    category: 'Alto en proteína',
    prepTimeMinutes: 70,
    servingSize: 2,
    ingredients: [
      g('Sobrebarriga de res', 400),
      g('Papa criolla', 400),
      g('Tomate', 200),
      g('Cebolla larga', 80),
      ml('Aceite vegetal', 10),
    ],
  },
  {
    name: 'Lomo de cerdo al horno con yuca y ensalada',
    description:
      'Lomo de cerdo horneado con yuca cocida y ensalada de repollo, zanahoria y remolacha.',
    category: 'Alto en proteína',
    prepTimeMinutes: 60,
    servingSize: 3,
    ingredients: [
      g('Lomo de cerdo', 400),
      g('Yuca', 300),
      g('Repollo', 100),
      g('Zanahoria', 100),
      g('Remolacha', 100),
      u('Limón', 1),
      ml('Aceite vegetal', 10),
    ],
  },
  {
    name: 'Tilapia al horno con patacones',
    description:
      'Tilapia al horno con limón, patacones de plátano verde y ensalada de tomate y lechuga.',
    category: 'Alto en proteína',
    prepTimeMinutes: 35,
    servingSize: 2,
    ingredients: [
      g('Tilapia', 400),
      g('Plátano verde', 300),
      g('Tomate', 100),
      g('Lechuga', 80),
      u('Limón', 1),
      ml('Aceite vegetal', 20),
    ],
  },
  {
    name: 'Arroz con camarones costeño',
    description:
      'Arroz con camarones, pimiento, tomate y cebolla larga, al estilo de la costa.',
    category: 'Alto en proteína',
    prepTimeMinutes: 35,
    servingSize: 2,
    ingredients: [
      g('Camarón', 300),
      g('Arroz blanco', 200),
      g('Pimiento', 80),
      g('Tomate', 100),
      g('Cebolla larga', 40),
      g('Cilantro', 10),
      ml('Aceite vegetal', 15),
    ],
  },
  {
    name: 'Crema de ahuyama con pollo desmechado',
    description:
      'Crema suave de ahuyama y papa con pollo desmechado y un toque de queso fresco.',
    category: 'Alto en proteína',
    prepTimeMinutes: 35,
    servingSize: 2,
    ingredients: [
      g('Ahuyama', 500),
      g('Papa', 150),
      g('Pechuga de pollo', 200),
      g('Cebolla', 60),
      ml('Leche', 200),
      g('Queso fresco', 40),
      g('Mantequilla', 10),
    ],
  },
  {
    name: 'Frijoles rojos con arroz y plátano maduro',
    description:
      'Frijoles rojos guisados con zanahoria y hogao, con arroz y plátano maduro dorado.',
    category: 'Vegetariano',
    prepTimeMinutes: 60,
    servingSize: 3,
    ingredients: [
      g('Frijol rojo', 200),
      g('Arroz blanco', 150),
      g('Plátano maduro', 200),
      g('Zanahoria', 100),
      g('Tomate', 150),
      g('Cebolla larga', 40),
      ml('Aceite vegetal', 15),
    ],
  },
  {
    name: 'Patacones con hogao y huevo',
    description:
      'Patacones de plátano verde con hogao de tomate y cebolla larga, y huevo frito.',
    category: 'Vegetariano',
    prepTimeMinutes: 30,
    servingSize: 2,
    ingredients: [
      g('Plátano verde', 300),
      u('Huevo', 4),
      g('Tomate', 200),
      g('Cebolla larga', 60),
      ml('Aceite vegetal', 20),
    ],
  },
  {
    name: 'Sopa de arracacha con verduras y queso',
    description:
      'Sopa espesa de arracacha, papa, zanahoria, habichuela y maíz, con queso fresco.',
    category: 'Vegetariano',
    prepTimeMinutes: 45,
    servingSize: 2,
    ingredients: [
      g('Arracacha', 300),
      g('Papa', 200),
      g('Zanahoria', 100),
      g('Habichuela', 100),
      g('Maíz dulce', 100),
      g('Cebolla larga', 40),
      g('Cilantro', 5),
      g('Queso fresco', 60),
    ],
  },
  {
    name: 'Arroz con huevo y plátano maduro',
    description:
      'Clásico de la casa: arroz con huevos fritos, tajadas de plátano maduro y ensalada.',
    category: 'Rápido',
    prepTimeMinutes: 20,
    servingSize: 1,
    ingredients: [
      g('Arroz blanco', 70),
      u('Huevo', 2),
      g('Plátano maduro', 80),
      g('Tomate', 80),
      g('Lechuga', 40),
      ml('Aceite vegetal', 10),
    ],
  },
  {
    name: 'Ensalada de pollo, aguacate y maíz',
    description:
      'Pechuga a la plancha con aguacate, maíz dulce, tomate y lechuga, aliñada con limón.',
    category: 'Rápido',
    prepTimeMinutes: 15,
    servingSize: 1,
    ingredients: [
      g('Pechuga de pollo', 150),
      g('Aguacate', 70),
      g('Maíz dulce', 80),
      g('Tomate', 80),
      g('Lechuga', 50),
      u('Limón', 0.5),
      ml('Aceite de oliva', 5),
    ],
  },

  // Almuerzos y cenas de estilo internacional y meal prep
  {
    name: 'Burrito bowl de pollo',
    description:
      'Bowl de arroz con pollo, frijoles negros, maíz, aguacate, tomate y cilantro con limón.',
    category: 'Alto en proteína',
    prepTimeMinutes: 35,
    servingSize: 2,
    ingredients: [
      g('Pechuga de pollo', 300),
      g('Arroz blanco', 90),
      g('Frijoles negros', 80),
      g('Maíz dulce', 100),
      g('Aguacate', 80),
      g('Tomate', 100),
      g('Cilantro', 10),
      u('Limón', 1),
    ],
  },
  {
    name: 'Pollo teriyaki con arroz y brócoli',
    description:
      'Pollo salteado en salsa de soya y miel, con arroz y brócoli al vapor.',
    category: 'Alto en proteína',
    prepTimeMinutes: 30,
    servingSize: 2,
    ingredients: [
      g('Muslo de pollo (sin piel)', 400),
      g('Arroz blanco', 150),
      g('Brócoli', 200),
      ml('Salsa de soya', 30),
      g('Miel', 15),
      g('Ajo', 5),
    ],
  },
  {
    name: 'Salmon rice bowl',
    description:
      'Bowl viral de arroz con salmón al horno, aguacate y pepino, aliñado con soya y miel.',
    category: 'Alto en proteína',
    prepTimeMinutes: 30,
    servingSize: 2,
    ingredients: [
      g('Salmón', 250),
      g('Arroz blanco', 140),
      g('Aguacate', 100),
      g('Pepino', 100),
      ml('Salsa de soya', 20),
      g('Miel', 5),
    ],
  },
  {
    name: 'Pollo al limón con quinua y espinaca',
    description:
      'Pechuga marinada en limón con quinua y espinaca salteada con ajo.',
    category: 'Alto en proteína',
    prepTimeMinutes: 30,
    servingSize: 2,
    ingredients: [
      g('Pechuga de pollo', 300),
      g('Quinua', 120),
      g('Espinaca', 100),
      u('Limón', 1),
      g('Ajo', 5),
      ml('Aceite de oliva', 10),
    ],
  },
  {
    name: 'Sheet pan de pollo, batata y brócoli',
    description:
      'Todo en una sola bandeja al horno: pollo, batata y brócoli. Ideal para meal prep.',
    category: 'Alto en proteína',
    prepTimeMinutes: 40,
    servingSize: 3,
    ingredients: [
      g('Pechuga de pollo', 500),
      g('Batata', 500),
      g('Brócoli', 300),
      ml('Aceite de oliva', 20),
    ],
  },
  {
    name: 'Pasta cremosa de pollo y espinaca',
    description:
      'Pasta con pollo y espinaca en salsa cremosa hecha con yogur griego y mozzarella.',
    category: 'Alto en proteína',
    prepTimeMinutes: 30,
    servingSize: 3,
    ingredients: [
      g('Pasta', 200),
      g('Pechuga de pollo', 400),
      g('Espinaca', 150),
      g('Yogur griego natural', 150),
      g('Queso mozzarella', 60),
      g('Ajo', 5),
      ml('Aceite de oliva', 10),
    ],
  },
  {
    name: 'Albóndigas de res con pasta',
    description:
      'Albóndigas de carne molida y avena en salsa de tomate casera, con pasta.',
    category: 'Alto en proteína',
    prepTimeMinutes: 45,
    servingSize: 3,
    ingredients: [
      g('Carne molida de res', 400),
      g('Pasta', 200),
      g('Tomate', 300),
      g('Cebolla', 80),
      g('Avena', 30),
      u('Huevo', 1),
      g('Ajo', 5),
    ],
  },
  {
    name: 'Chili de carne con frijoles',
    description:
      'Chili espeso de carne molida, frijoles rojos, tomate y pimiento. Se congela muy bien.',
    category: 'Alto en proteína',
    prepTimeMinutes: 60,
    servingSize: 3,
    ingredients: [
      g('Carne molida de res', 400),
      g('Frijol rojo', 150),
      g('Tomate', 300),
      g('Cebolla', 100),
      g('Pimiento', 100),
      g('Ajo', 10),
    ],
  },
  {
    name: 'Hamburguesas de res con batata al horno',
    description:
      'Hamburguesas caseras en pan integral con tomate y lechuga, y batata al horno.',
    category: 'Alto en proteína',
    prepTimeMinutes: 35,
    servingSize: 2,
    ingredients: [
      g('Carne molida de res', 400),
      g('Batata', 400),
      g('Pan integral', 80),
      g('Tomate', 100),
      g('Lechuga', 40),
      g('Cebolla', 40),
    ],
  },
  {
    name: 'Papa rellena de pollo y queso',
    description:
      'Papa al horno rellena de pollo desmechado, yogur griego y queso mozzarella gratinado.',
    category: 'Alto en proteína',
    prepTimeMinutes: 55,
    servingSize: 1,
    ingredients: [
      g('Papa', 300),
      g('Pechuga de pollo', 150),
      g('Queso mozzarella', 40),
      g('Yogur griego natural', 50),
      g('Cebolla larga', 20),
    ],
  },
  {
    name: 'Wrap de pollo con aguacate',
    description:
      'Tortillas de trigo con pollo a la plancha, aguacate, lechuga, tomate y salsa de yogur.',
    category: 'Rápido',
    prepTimeMinutes: 15,
    servingSize: 1,
    ingredients: [
      u('Tortilla de trigo', 2),
      g('Pechuga de pollo', 150),
      g('Aguacate', 50),
      g('Lechuga', 40),
      g('Tomate', 50),
      g('Yogur griego natural', 30),
    ],
  },
  {
    name: 'Fajitas de pollo con pimientos',
    description:
      'Tiras de pollo salteadas con pimiento y cebolla, servidas en tortillas con aguacate.',
    category: 'Rápido',
    prepTimeMinutes: 25,
    servingSize: 3,
    ingredients: [
      g('Pechuga de pollo', 400),
      g('Pimiento', 200),
      g('Cebolla', 100),
      u('Tortilla de trigo', 4),
      g('Aguacate', 100),
      ml('Aceite vegetal', 10),
    ],
  },
  {
    name: 'Tacos de camarón con repollo',
    description:
      'Tortillas con camarones salteados, repollo crocante, aguacate y salsa de yogur con limón.',
    category: 'Rápido',
    prepTimeMinutes: 20,
    servingSize: 2,
    ingredients: [
      g('Camarón', 300),
      u('Tortilla de trigo', 4),
      g('Repollo', 100),
      g('Aguacate', 80),
      g('Yogur griego natural', 50),
      u('Limón', 1),
    ],
  },
  {
    name: 'Tortilla pizza de champiñones y mozzarella',
    description:
      'Pizza rápida sobre tortilla de trigo con tomate, champiñones, pimiento y mozzarella.',
    category: 'Rápido',
    prepTimeMinutes: 15,
    servingSize: 1,
    ingredients: [
      u('Tortilla de trigo', 2),
      g('Tomate', 80),
      g('Queso mozzarella', 60),
      g('Champiñones', 40),
      g('Pimiento', 30),
    ],
  },
  {
    name: 'Pasta cremosa de atún',
    description:
      'Pasta con atún, maíz y una salsa ligera de yogur griego y limón. Lista en 15 minutos.',
    category: 'Rápido',
    prepTimeMinutes: 15,
    servingSize: 1,
    ingredients: [
      g('Pasta', 100),
      g('Atún en lata (al agua)', 120),
      g('Yogur griego natural', 50),
      g('Maíz dulce', 50),
      u('Limón', 0.5),
    ],
  },
  {
    name: 'Fideos de calabacín con camarones al ajillo',
    description:
      'Calabacín en espiral (zoodles) salteado con camarones, ajo y aceite de oliva.',
    category: 'Rápido',
    prepTimeMinutes: 15,
    servingSize: 1,
    ingredients: [
      g('Calabacín', 400),
      g('Camarón', 250),
      g('Ajo', 10),
      ml('Aceite de oliva', 15),
    ],
  },
  {
    name: 'Ensalada mediterránea de garbanzos',
    description:
      'Garbanzos con pepino, tomate, cebolla y queso fresco, aliñados con limón y aceite de oliva.',
    category: 'Vegetariano',
    prepTimeMinutes: 20,
    servingSize: 2,
    ingredients: [
      g('Garbanzos', 120),
      g('Pepino', 150),
      g('Tomate', 150),
      g('Cebolla', 40),
      g('Queso fresco', 60),
      u('Limón', 1),
      ml('Aceite de oliva', 15),
    ],
  },
  {
    name: 'Buddha bowl de quinua, garbanzos y batata',
    description:
      'Bowl con quinua, garbanzos, batata asada, espinaca y aguacate.',
    category: 'Vegetariano',
    prepTimeMinutes: 40,
    servingSize: 2,
    ingredients: [
      g('Quinua', 100),
      g('Garbanzos', 100),
      g('Batata', 300),
      g('Espinaca', 80),
      g('Aguacate', 80),
      u('Limón', 1),
      ml('Aceite de oliva', 10),
    ],
  },
  {
    name: 'Tacos de frijol negro y aguacate',
    description:
      'Tortillas con frijoles negros, aguacate, repollo, tomate y limón.',
    category: 'Vegetariano',
    prepTimeMinutes: 25,
    servingSize: 2,
    ingredients: [
      u('Tortilla de trigo', 3),
      g('Frijoles negros', 80),
      g('Aguacate', 80),
      g('Repollo', 80),
      g('Tomate', 80),
      u('Limón', 1),
    ],
  },

  // Desayunos de meal prep
  {
    name: 'Egg muffins de espinaca y queso',
    description:
      'Muffins de huevo al horno con espinaca, pimiento, champiñones y mozzarella. Rinde 6 y se guardan toda la semana.',
    category: 'Desayuno',
    prepTimeMinutes: 25,
    servingSize: 2,
    ingredients: [
      u('Huevo', 6),
      g('Espinaca', 60),
      g('Pimiento', 60),
      g('Champiñones', 60),
      g('Queso mozzarella', 80),
    ],
  },
  {
    name: 'Pudín de chía con mango',
    description:
      'Chía hidratada toda la noche en leche, con mango en cubos y miel.',
    category: 'Desayuno',
    prepTimeMinutes: 5,
    servingSize: 1,
    ingredients: [
      g('Chía', 30),
      ml('Leche', 200),
      g('Mango', 100),
      g('Miel', 10),
    ],
  },

  // Snacks de estilo colombiano
  {
    name: 'Fruta picada con limón',
    description: 'Mango, papaya y piña en cubos con un chorrito de limón.',
    category: 'Snack',
    prepTimeMinutes: 5,
    servingSize: 1,
    ingredients: [
      g('Mango', 100),
      g('Papaya', 100),
      g('Piña', 100),
      u('Limón', 0.5),
    ],
  },
  {
    name: 'Queso fresco con piña',
    description:
      'Cubos de queso fresco con piña, una combinación dulce y salada muy colombiana.',
    category: 'Snack',
    prepTimeMinutes: 3,
    servingSize: 1,
    ingredients: [g('Queso fresco', 40), g('Piña', 150)],
  },
  {
    name: 'Arepa con queso',
    description: 'Arepa de maíz asada con queso fresco.',
    category: 'Snack',
    prepTimeMinutes: 8,
    servingSize: 1,
    ingredients: [u('Arepa de maíz', 1), g('Queso fresco', 40)],
  },
  {
    name: 'Mazorca asada con queso',
    description:
      'Maíz dulce asado con un poco de mantequilla y queso fresco rallado.',
    category: 'Snack',
    prepTimeMinutes: 20,
    servingSize: 1,
    ingredients: [
      g('Maíz dulce', 200),
      g('Queso fresco', 30),
      g('Mantequilla', 5),
    ],
  },
  {
    name: 'Tajadas de plátano maduro con queso',
    description:
      'Tajadas de plátano maduro horneadas, con queso fresco encima.',
    category: 'Snack',
    prepTimeMinutes: 15,
    servingSize: 1,
    ingredients: [g('Plátano maduro', 100), g('Queso fresco', 30)],
  },
  {
    name: 'Yuca al horno con aguacate',
    description:
      'Bastones de yuca horneados, con aguacate machacado y limón para acompañar.',
    category: 'Snack',
    prepTimeMinutes: 35,
    servingSize: 1,
    ingredients: [g('Yuca', 100), g('Aguacate', 50), u('Limón', 0.5)],
  },
  {
    name: 'Batido de mora en leche',
    description: 'Batido de mora con leche y un poco de miel.',
    category: 'Snack',
    prepTimeMinutes: 5,
    servingSize: 1,
    ingredients: [ml('Leche', 250), g('Mora', 100), g('Miel', 10)],
  },
  {
    name: 'Yogur con papaya y chía',
    description: 'Yogur natural con papaya en cubos y chía.',
    category: 'Snack',
    prepTimeMinutes: 3,
    servingSize: 1,
    ingredients: [g('Yogur natural', 150), g('Papaya', 100), g('Chía', 5)],
  },
  {
    name: 'Huevos cocidos con aguacate',
    description: 'Dos huevos cocidos con aguacate en láminas, limón y sal.',
    category: 'Snack',
    prepTimeMinutes: 12,
    servingSize: 1,
    ingredients: [u('Huevo', 2), g('Aguacate', 40), u('Limón', 0.5)],
  },

  // Snacks de estilo internacional
  {
    name: 'Manzana con mantequilla de maní',
    description: 'Manzana en rodajas con mantequilla de maní para untar.',
    category: 'Snack',
    prepTimeMinutes: 3,
    servingSize: 1,
    ingredients: [g('Manzana', 150), g('Mantequilla de maní', 20)],
  },
  {
    name: 'Yogur griego con fresas y miel',
    description: 'Yogur griego natural con fresas picadas y un hilo de miel.',
    category: 'Snack',
    prepTimeMinutes: 3,
    servingSize: 1,
    ingredients: [
      g('Yogur griego natural', 170),
      g('Fresa', 100),
      g('Miel', 8),
    ],
  },
  {
    name: 'Hummus casero con zanahoria y pepino',
    description:
      'Hummus sencillo de garbanzos, limón y aceite de oliva, con palitos de zanahoria y pepino.',
    category: 'Snack',
    prepTimeMinutes: 25,
    servingSize: 1,
    ingredients: [
      g('Garbanzos', 30),
      ml('Aceite de oliva', 8),
      u('Limón', 0.5),
      g('Zanahoria', 100),
      g('Pepino', 80),
    ],
  },
  {
    name: 'Energy bites de avena y mantequilla de maní',
    description:
      'Bolitas sin horno de avena, mantequilla de maní y miel. La receta rinde unas 6 bolitas.',
    category: 'Snack',
    prepTimeMinutes: 10,
    servingSize: 2,
    ingredients: [g('Avena', 40), g('Mantequilla de maní', 25), g('Miel', 10)],
  },
  {
    name: 'Smoothie verde de espinaca y banano',
    description: 'Smoothie de espinaca, banano, yogur griego y leche.',
    category: 'Snack',
    prepTimeMinutes: 5,
    servingSize: 1,
    ingredients: [
      g('Espinaca', 40),
      g('Banano', 100),
      g('Yogur griego natural', 100),
      ml('Leche', 100),
    ],
  },
  {
    name: 'Quesadilla de queso y champiñones',
    description:
      'Tortilla de trigo doblada con mozzarella y champiñones, dorada en sartén.',
    category: 'Snack',
    prepTimeMinutes: 10,
    servingSize: 1,
    ingredients: [
      u('Tortilla de trigo', 1),
      g('Queso mozzarella', 40),
      g('Champiñones', 30),
    ],
  },
  {
    name: 'Mix de frutos secos',
    description: 'Puñado de almendras, nueces y maní.',
    category: 'Snack',
    prepTimeMinutes: 1,
    servingSize: 1,
    ingredients: [g('Almendras', 15), g('Nueces', 10), g('Maní', 10)],
  },
  {
    name: 'Tostada de aguacate',
    description:
      'Pan integral tostado con aguacate machacado, limón y pimienta.',
    category: 'Snack',
    prepTimeMinutes: 5,
    servingSize: 1,
    ingredients: [g('Pan integral', 40), g('Aguacate', 50), u('Limón', 0.5)],
  },
];
