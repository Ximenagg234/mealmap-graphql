import { registerEnumType } from '@nestjs/graphql';
import { Unit } from '../enums/unit.enum.js';

registerEnumType(Unit, { name: 'Unit' });
