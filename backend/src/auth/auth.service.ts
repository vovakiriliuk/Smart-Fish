import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UsersService } from '../users/users.service';
import { SanitizedUserDto } from 'src/users/dto/sanitized-user.dto';
import { Resend } from 'resend';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private async generateTokens(
    userId: string,
    email: string,
    role: 'user' | 'admin',
  ) {
    const payload = { sub: userId, email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),

      // @ts-expect-error expiresIn expects specific string types but config returns string
      this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET')!,
        expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN'),
      }),
    ]);

    await this.usersService.updateRefreshToken(userId, refreshToken);

    return { accessToken, refreshToken };
  }

  async register(registerDto: RegisterDto) {
    const { username, email, password, displayName } = registerDto;

    const existingUser = await this.usersService.findByEmailOrUsername(
      email,
      username,
    );
    if (existingUser) {
      throw new ConflictException(
        'User with this email or username already exists',
      );
    }

    const saltRounds = 12;
    const salt = await bcrypt.genSalt(saltRounds);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await this.usersService.create({
      username,
      email,
      passwordHash,
      displayName,
    });
    void this.sendWelcomeEmail(newUser.email, newUser.displayName);

    const { accessToken, refreshToken } = await this.generateTokens(
      newUser._id.toString(),
      newUser.email,
      newUser.role,
    );

    return { accessToken, refreshToken, user: this.sanitizeUser(newUser) };
  }

  private async sendWelcomeEmail(email: string, displayName: string) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    const from = this.configService.get<string>('RESEND_FROM_EMAIL');
    if (!apiKey || !from) return;
    try {
      const resend = new Resend(apiKey);
      await resend.emails.send({
        from,
        to: [email],
        subject: 'Ласкаво просимо до SmartFish',
        html: `<p>Вітаємо, ${displayName}!</p>`,
      });
    } catch {
      /* registration must not fail because email is unavailable */
    }
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = await this.usersService.findByEmail(email);

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (!user.isActive) {
      throw new ForbiddenException('This user account is deactivated');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const { accessToken, refreshToken } = await this.generateTokens(
      user._id.toString(),
      user.email,
      user.role,
    );

    return { accessToken, refreshToken, user: this.sanitizeUser(user) };
  }

  async refreshTokens(refreshToken: string) {
    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string }>(
        refreshToken,
        {
          secret: this.configService.get<string>('JWT_REFRESH_SECRET')!,
        },
      );

      const user = await this.usersService.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      if (!user.hashedRefreshToken) {
        throw new UnauthorizedException('Access denied');
      }

      if (!user.isActive) {
        throw new ForbiddenException('This user account is deactivated');
      }

      const isRefreshValid = await bcrypt.compare(
        refreshToken,
        user.hashedRefreshToken,
      );
      if (!isRefreshValid) {
        throw new UnauthorizedException('Access denied');
      }

      return this.generateTokens(user._id.toString(), user.email, user.role);
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  async logout(userId: string) {
    await this.usersService.updateRefreshToken(userId, null);
  }

  async getMe(userId: string) {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (!user.isActive) {
      throw new ForbiddenException('This user account is deactivated');
    }

    return this.sanitizeUser(user);
  }

  sanitizeUser(user: SanitizedUserDto) {
    return {
      _id: user._id,
      username: user.username,
      displayName: user.displayName,
      email: user.email,
      avatarUrl: user.avatarUrl,
      role: user.role,
      isActive: user.isActive,
    };
  }
}
