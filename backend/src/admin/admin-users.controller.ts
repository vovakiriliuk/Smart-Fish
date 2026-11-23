import { Body, Controller, Delete, Param, Patch, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { AdminService } from './admin.service';

@Controller('users')
@UseGuards(AuthGuard('jwt'))
export class AdminUsersController {
  constructor(private readonly adminService: AdminService) {}
  @Patch(':id/ban') async ban(@CurrentUser() user: JwtPayload, @Param('id') id: string, @Body('banned') banned = true) { await this.adminService.assertAdmin(user.sub); return this.adminService.setBan(id, Boolean(banned), user.sub); }
  @Delete(':id') async remove(@CurrentUser() user: JwtPayload, @Param('id') id: string) { await this.adminService.assertAdmin(user.sub); return this.adminService.deleteUser(id, user.sub); }
}
