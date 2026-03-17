import { IsString, IsInt, IsOptional, IsIn, IsPositive, IsDateString } from 'class-validator';

const ENTRY_TYPES = ['deposit', 'withdrawal', 'yield'] as const;

export class CreateInvestmentEntryDto {
  @IsIn(ENTRY_TYPES)
  type!: typeof ENTRY_TYPES[number];

  @IsInt()
  @IsPositive()
  amount!: number;

  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsDateString()
  date?: string;
}
