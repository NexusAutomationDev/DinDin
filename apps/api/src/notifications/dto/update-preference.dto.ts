import { IsBoolean, IsString, IsOptional, Matches } from "class-validator";

export class UpdatePreferenceDto {
  @IsOptional()
  @IsBoolean()
  dailyReminder?: boolean;

  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: "dailyReminderTime must be in HH:mm format",
  })
  dailyReminderTime?: string;

  @IsOptional()
  @IsBoolean()
  goalAlerts?: boolean;

  @IsOptional()
  @IsBoolean()
  streakAlerts?: boolean;

  @IsOptional()
  @IsBoolean()
  weeklyReport?: boolean;
}
