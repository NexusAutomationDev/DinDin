import { IsDateString, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class PayDebtDto {
  @IsInt()
  @Min(1)
  amount!: number; // em centavos

  @IsOptional()
  @IsDateString()
  paidAt?: string; // YYYY-MM-DD

  @IsOptional()
  @IsString()
  @MaxLength(200)
  note?: string;
}
