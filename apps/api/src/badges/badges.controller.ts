import { Controller, Get, Post } from "@nestjs/common";
import { BadgesService } from "./badges.service";
import { CurrentUser } from "../auth";
import { User } from "../prisma";

@Controller("badges")
export class BadgesController {
  constructor(private badgesService: BadgesService) {}

  @Get()
  async getAllBadges() {
    return this.badgesService.getAllBadges();
  }

  @Get("me")
  async getMyBadges(@CurrentUser() user: User) {
    return this.badgesService.getUserBadges(user.id);
  }

  @Post("check")
  async checkBadges(@CurrentUser() user: User) {
    const unlocked = await this.badgesService.checkAndUnlockBadges(user.id);
    return { unlocked };
  }
}
