import { IsInt, IsNumber, IsOptional, Min, Max } from 'class-validator';

export class UpsertLongTermPlanDto {
  @IsInt()
  @Min(18)
  @Max(80)
  currentAge!: number;

  @IsInt()
  @Min(40)
  @Max(90)
  retirementAge!: number;

  @IsInt()
  @Min(1)
  desiredMonthlyIncome!: number; // centavos

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(50)
  expectedReturnRate?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(30)
  inflationRate?: number;
}
