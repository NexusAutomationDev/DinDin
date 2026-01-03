import { IsOptional, IsInt, Min, Max, Matches } from "class-validator";
import { Transform } from "class-transformer";

export class QueryMonthDto {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}$/, { message: "Month must be in YYYY-MM format" })
  month?: string;
}

export class QueryDateDto {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "Date must be in YYYY-MM-DD format" })
  date?: string;
}

export class QueryMonthsDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10) || 6)
  @IsInt()
  @Min(1)
  @Max(24)
  months?: number;
}

export class QueryDaysDto {
  @IsOptional()
  @Transform(({ value }) => parseInt(value, 10) || 30)
  @IsInt()
  @Min(1)
  @Max(365)
  days?: number;
}
