import { Controller, Get, Patch, Post, Body } from "@nestjs/common";
import { UsersService } from "./users.service";
import { UpdateUserDto } from "./dto";
import { CurrentUser } from "../auth";
import { User } from "../prisma";

@Controller("users")
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get("me")
  async me(@CurrentUser() user: User) {
    return this.usersService.findById(user.id);
  }

  @Patch("me")
  async update(@CurrentUser() user: User, @Body() dto: UpdateUserDto) {
    return this.usersService.update(user.id, dto);
  }

  @Get("me/streak")
  async getStreak(@CurrentUser() user: User) {
    return this.usersService.getStreak(user.id);
  }

  @Post("me/request-deletion")
  async requestDeletion(@CurrentUser() user: User) {
    return this.usersService.requestDeletion(user.id);
  }

  @Post("me/cancel-deletion")
  async cancelDeletion(@CurrentUser() user: User) {
    return this.usersService.cancelDeletion(user.id);
  }

  @Post("me/complete-onboarding")
  async completeOnboarding(@CurrentUser() user: User) {
    return this.usersService.completeOnboarding(user.id);
  }

  @Post("me/reset-onboarding")
  async resetOnboarding(@CurrentUser() user: User) {
    return this.usersService.resetOnboarding(user.id);
  }
}
