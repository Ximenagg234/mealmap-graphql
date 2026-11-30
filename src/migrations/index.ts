import { InitialSchema1791735925232 } from './1791735925232-InitialSchema.js';
import { AddIngredientGramsPerUnit1791800000000 } from './1791800000000-AddIngredientGramsPerUnit.js';
import { AddLowerNameUniqueIndexes1791900000000 } from './1791900000000-AddLowerNameUniqueIndexes.js';
import { RenameRoles1792000000000 } from './1792000000000-RenameRoles.js';
import { AddUserIsActive1792100000000 } from './1792100000000-AddUserIsActive.js';

// Migraciones de TypeORM, en orden. Al crear una nueva con `pnpm run migration:generate`,
// hay que importarla aquí y agregarla a la lista.
export const MIGRATIONS = [
  InitialSchema1791735925232,
  AddIngredientGramsPerUnit1791800000000,
  AddLowerNameUniqueIndexes1791900000000,
  RenameRoles1792000000000,
  AddUserIsActive1792100000000,
];
