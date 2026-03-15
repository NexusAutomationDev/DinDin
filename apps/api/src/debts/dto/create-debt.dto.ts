import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { DebtType } from '@dindin/shared';

export class CreateDebtDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsString()
  @MaxLength(8)
  emoji!: string;

  @IsInt()
  @Min(1)
  totalAmount!: number; // em centavos

  @IsInt()
  @Min(0)
  currentBalance!: number; // em centavos

  @IsNumber()
  @Min(0)
  @Max(999)
  interestRate!: number; // % ao mes

  @IsInt()
  @Min(0)
  minimumPayment!: number; // em centavos

  @IsOptional()
  @IsString()
  @MaxLength(100)
  creditor?: string;

  @IsInt()
  @Min(1)
  @Max(31)
  dueDay!: number;

  @IsEnum(['cartao_credito', 'emprestimo', 'cheque_especial', 'financiamento', 'outro'])
  type!: DebtType;
}
