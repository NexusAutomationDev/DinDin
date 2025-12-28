import {
  IsString,
  IsNumber,
  IsEnum,
  IsDateString,
  Min,
  MaxLength,
} from "class-validator";
import { GoalType } from "@dindin/shared";

export class CreateGoalDto {
  @IsString()
  @MaxLength(100)
  title!: string;

  @IsString()
  @MaxLength(4)
  emoji!: string;

  @IsNumber()
  @Min(1)
  targetAmount!: number;

  @IsDateString()
  deadline!: string;

  @IsEnum(["weekly", "monthly", "event"])
  type!: GoalType;
}
