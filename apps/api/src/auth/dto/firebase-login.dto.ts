import { IsString, IsNotEmpty } from "class-validator";

export class FirebaseLoginDto {
  @IsString()
  @IsNotEmpty({ message: "Token Firebase e obrigatorio" })
  idToken!: string;
}
