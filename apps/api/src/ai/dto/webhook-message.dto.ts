import { IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class WebhookMessageDto {
  @IsString()
  userId!: string;

  @IsString()
  @MaxLength(8000)
  content!: string;

  @IsOptional()
  @IsString()
  trigger?: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
