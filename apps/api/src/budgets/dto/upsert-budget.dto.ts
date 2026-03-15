import { IsEnum, IsInt, IsOptional, IsString, Matches, Min } from 'class-validator';
import { BudgetRuleType } from '@dindin/shared';

export class UpsertBudgetDto {
  @IsString()
  categoryId!: string;

  @IsInt()
  @Min(1)
  limitAmount!: number;

  @IsString()
  @Matches(/^\d{4}-\d{2}$/, { message: 'month deve estar no formato YYYY-MM' })
  month!: string;

  @IsOptional()
  @IsEnum(['needs', 'wants', 'savings', 'custom'], {
    message: 'ruleType deve ser needs, wants, savings ou custom',
  })
  ruleType?: BudgetRuleType;
}
