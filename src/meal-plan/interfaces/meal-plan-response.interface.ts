import { Unit } from '../../recipes/enums/unit.enum.js';

export interface ShoppingItemResponse {
  ingredientId: string;
  name: string;
  quantity: number;
  unit: Unit;
  label: string;
}

export interface ShoppingListResponse {
  weekStartDate: string;
  items: ShoppingItemResponse[];
}
