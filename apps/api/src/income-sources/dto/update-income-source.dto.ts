import { IsString, IsInt, IsOptional, IsIn, IsBoolean, MinLength, MaxLength, Min } from 'class-validator';

const FREQS = ['weekly', 'biweekly', 'monthly', 'yearly', 'variable'] as const;

export class UpdateIncomeSourceDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  emoji?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  amount?: number;

  @IsOptional()
  @IsIn(FREQS)
  frequency?: typeof FREQS[number];

  @IsOptional()
  @IsInt()
  @Min(0)
  goalAmount?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
