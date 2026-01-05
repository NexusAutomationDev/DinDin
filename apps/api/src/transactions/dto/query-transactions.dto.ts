import { IsOptional, IsString, IsEnum, IsInt, Min, Max } from "class-validator";
import { Transform } from "class-transformer";
import { TransactionType } from "@dindin/shared";

export class QueryTransactionsDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => {
    // Validate ISO date format YYYY-MM-DD
    if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return undefined;
    }
    return value;
  })
  startDate?: string;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => {
    if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return undefined;
    }
    return value;
  })
  endDate?: string;

  @IsOptional()
  @IsEnum(["income", "expense"])
  type?: TransactionType;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10) || 1)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10) || 20)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
