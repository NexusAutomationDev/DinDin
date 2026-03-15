import { IsString, IsInt, IsOptional, IsIn, IsPositive, MinLength, MaxLength, Min } from 'class-validator';

const TYPES = ['salary', 'freelance', 'dividends', 'rent', 'pension', 'business', 'other'] as const;
const FREQS = ['weekly', 'biweekly', 'monthly', 'yearly', 'variable'] as const;

export class CreateIncomeSourceDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  emoji?: string;

  @IsIn(TYPES)
  type!: typeof TYPES[number];

  @IsInt()
  @IsPositive()
  amount!: number; // centavos

  @IsOptional()
  @IsIn(FREQS)
  frequency?: typeof FREQS[number];

  @IsOptional()
  @IsInt()
  @Min(0)
  goalAmount?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
