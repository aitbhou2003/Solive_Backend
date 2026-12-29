import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import * as argon2 from 'argon2';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService) {}

  async login(loginDto: LoginDto) {
    const { email, password }= loginDto;

    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Email ou password incorect');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Email ou password incorect');
    }
    const isPasswordValid = await argon2.verify(user.passwordHash, password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Email ou password incorect');
    }

    return {
      id: user.id,
      nom: user.nom,
      email: user.email,
      role: user.role,
    };
  }
}
