import {
  IsBoolean,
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

export class UpdateDebtDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  emoji?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  totalAmount?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  currentBalance?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(999)
  interestRate?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  minimumPayment?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  creditor?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(31)
  dueDay?: number;

  @IsOptional()
  @IsEnum(['cartao_credito', 'emprestimo', 'cheque_especial', 'financiamento', 'outro'])
  type?: DebtType;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
