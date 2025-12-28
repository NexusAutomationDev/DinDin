import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsDateString,
  Min,
  MaxLength,
} from "class-validator";
import { TransactionType } from "@dindin/shared";

export class CreateTransactionDto {
  @IsEnum(["income", "expense"])
  type!: TransactionType;

  @IsNumber()
  @Min(1)
  amount!: number;

  @IsString()
  @MaxLength(200)
  description!: string;

  @IsString()
  categoryId!: string;

  @IsOptional()
  @IsDateString()
  date?: string;
}
