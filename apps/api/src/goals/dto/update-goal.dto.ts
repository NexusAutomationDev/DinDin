import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsDateString,
  IsBoolean,
  Min,
  MaxLength,
} from "class-validator";
import { GoalType } from "@dindin/shared";

export class UpdateGoalDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4)
  emoji?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  targetAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  currentAmount?: number;

  @IsOptional()
  @IsDateString()
  deadline?: string;

  @IsOptional()
  @IsEnum(["weekly", "monthly", "event"])
  type?: GoalType;

  @IsOptional()
  @IsBoolean()
  isCompleted?: boolean;
}
