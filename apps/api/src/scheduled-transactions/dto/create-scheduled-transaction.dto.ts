import {
  IsString,
  IsNumber,
  IsEnum,
  IsDateString,
  Min,
  MaxLength,
} from "class-validator";

export class CreateScheduledTransactionDto {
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

  @IsDateString()
  scheduledDate!: string; // YYYY-MM-DD (deve ser data futura)
}
