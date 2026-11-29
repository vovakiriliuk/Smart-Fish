import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { UserRole } from '../users/schemas/user.schema';
import { AdminService } from './admin.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';

@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}
  @Get('stats') async stats(@CurrentUser() user: JwtPayload) {
    await this.adminService.assertAdmin(user.sub);
    return this.adminService.getStats();
  }
  @Get('users') async users(
    @CurrentUser() user: JwtPayload,
    @Query('q') q?: string,
    @Query('search') search?: string,
    @Query('status') status?: string,
    @Query('role') role?: UserRole,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    await this.adminService.assertAdmin(user.sub);
    return this.adminService.listUsers({
      search: q ?? search,
      status,
      role,
      page,
      limit,
    });
  }
  @Patch('users/:id/ban') async ban(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body('banned') banned = true,
  ) {
    await this.adminService.assertAdmin(user.sub);
    return this.adminService.setBan(id, Boolean(banned), user.sub);
  }
  @Delete('users/:id') async remove(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
  ) {
    await this.adminService.assertAdmin(user.sub);
    return this.adminService.deleteUser(id, user.sub);
  }
}
