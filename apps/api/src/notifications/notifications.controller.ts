import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Query,
} from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { RegisterDeviceDto, UpdatePreferenceDto } from "./dto";
import { CurrentUser } from "../auth";
import { User } from "../prisma";

@Controller("notifications")
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Post("register")
  async registerDevice(
    @CurrentUser() user: User,
    @Body() dto: RegisterDeviceDto
  ) {
    return this.notificationsService.registerDevice(user.id, dto);
  }

  @Delete("unregister")
  async unregisterDevice(
    @CurrentUser() user: User,
    @Query("token") token: string
  ) {
    return this.notificationsService.unregisterDevice(user.id, token);
  }

  @Get("preferences")
  async getPreferences(@CurrentUser() user: User) {
    return this.notificationsService.getPreferences(user.id);
  }

  @Patch("preferences")
  async updatePreferences(
    @CurrentUser() user: User,
    @Body() dto: UpdatePreferenceDto
  ) {
    return this.notificationsService.updatePreferences(user.id, dto);
  }
}
