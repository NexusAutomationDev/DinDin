import { IsString, IsEnum, MaxLength } from "class-validator";
import { CategoryType } from "@dindin/shared";

export class CreateCategoryDto {
  @IsString()
  @MaxLength(50)
  name!: string;

  @IsString()
  @MaxLength(4)
  emoji!: string;

  @IsString()
  @MaxLength(7)
  color!: string;

  @IsEnum(["income", "expense"])
  type!: CategoryType;
}
