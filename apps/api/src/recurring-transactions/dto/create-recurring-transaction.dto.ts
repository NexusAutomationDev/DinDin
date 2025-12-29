import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsDateString,
  Min,
  Max,
  MaxLength,
} from "class-validator";

export class CreateRecurringTransactionDto {
  @IsEnum(["income", "expense"])
  type!: "income" | "expense";

  @IsNumber()
  @Min(1)
  amount!: number;

  @IsString()
  @MaxLength(200)
  description!: string;

  @IsString()
  categoryId!: string;

  @IsNumber()
  @Min(1)
  @Max(31)
  dayOfMonth!: number;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;
}
