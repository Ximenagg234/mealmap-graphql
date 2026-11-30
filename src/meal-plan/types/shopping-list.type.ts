import { Field, ID, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Unit } from '../../recipes/enums/unit.enum.js';

registerEnumType(Unit, { name: 'Unit' });

@ObjectType('ShoppingItem')
export class ShoppingItemType {
  @Field(() => ID)
  ingredientId: string;

  @Field(() => String)
  name: string;

  @Field(() => Int)
  quantity: number;

  @Field(() => Unit)
  unit: Unit;

  @Field(() => String, { description: 'Texto listo para mostrar' })
  label: string;
}

@ObjectType('ShoppingList')
export class ShoppingListType {
  @Field(() => String)
  weekStartDate: string;

  @Field(() => [ShoppingItemType])
  items: ShoppingItemType[];
}
