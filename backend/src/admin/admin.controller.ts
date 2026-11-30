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
import { ParseObjectIdPipe } from 'src/common/pipes/parse-object-id.pipe';
import { BanUserDto } from './dto/ban-user.dto';
import { ListAdminUsersQueryDto } from './dto/list-admin-users-query.dto';

@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  async stats(@CurrentUser() user: JwtPayload) {
    await this.adminService.assertAdmin(user.sub);
    return this.adminService.getStats();
  }

  @Get('users')
  async users(
    @CurrentUser() user: JwtPayload,
    @Query() query: ListAdminUsersQueryDto,
  ) {
    await this.adminService.assertAdmin(user.sub);
    return this.adminService.listUsers({
      search: query.q ?? query.search,
      status: query.status,
      role: query.role,
      page: query.page,
      limit: query.limit,
    });
  }

  @Patch('users/:id/ban')
  async ban(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() body: BanUserDto,
  ) {
    await this.adminService.assertAdmin(user.sub);
    return this.adminService.setBan(id, body.banned, user.sub);
  }

  @Delete('users/:id')
  async remove(
    @CurrentUser() user: JwtPayload,
    @Param('id', ParseObjectIdPipe) id: string,
  ) {
    await this.adminService.assertAdmin(user.sub);
    return this.adminService.deleteUser(id, user.sub);
  }
}
