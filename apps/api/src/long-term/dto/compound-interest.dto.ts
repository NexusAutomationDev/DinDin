import { IsInt, IsNumber, IsPositive, Min, Max } from 'class-validator';

export class CompoundInterestDto {
  @IsInt()
  @Min(0)
  initialAmount!: number; // centavos

  @IsInt()
  @Min(0)
  monthlyContribution!: number; // centavos

  @IsNumber()
  @Min(0.1)
  @Max(100)
  annualRate!: number; // % ao ano

  @IsInt()
  @Min(1)
  @Max(50)
  years!: number;
}
