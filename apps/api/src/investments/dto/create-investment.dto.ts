import { IsString, IsInt, IsOptional, IsIn, IsPositive, MinLength, MaxLength } from 'class-validator';

const INVESTMENT_TYPES = [
  'poupanca', 'cdb', 'lci_lca', 'tesouro_direto',
  'acoes', 'fii', 'crypto', 'previdencia', 'outro',
] as const;

export class CreateInvestmentDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

  @IsOptional()
  @IsString()
  emoji?: string;

  @IsIn(INVESTMENT_TYPES)
  type!: typeof INVESTMENT_TYPES[number];

  @IsOptional()
  @IsString()
  @MaxLength(100)
  institution?: string;

  @IsInt()
  @IsPositive()
  initialAmount!: number;

  @IsInt()
  @IsPositive()
  currentValue!: number;
}
