import { Controller, Get, Patch, Body } from "@nestjs/common";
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

  @Get("streak")
  async getStreak(@CurrentUser() user: User) {
    return this.usersService.getStreak(user.id);
  }
}
