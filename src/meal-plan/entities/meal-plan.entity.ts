import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { MealPlanEntry } from './meal-plan-entry.entity.js';

@Entity('meal_plans')
@Unique(['userId', 'weekStartDate'])
export class MealPlan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  // Fecha (sin hora) en formato YYYY-MM-DD del primer día de la semana
  @Column({ type: 'date' })
  weekStartDate: string;

  @OneToMany(() => MealPlanEntry, (entry) => entry.mealPlan)
  entries: MealPlanEntry[];

  @CreateDateColumn()
  createdAt: Date;
}
