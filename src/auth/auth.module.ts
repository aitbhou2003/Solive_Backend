import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { UsersModule } from '../users/users.module.js';
import { JwtModule } from '@nestjs/jwt';

const jwtSecret = process.env.JWT_SECRET;
const jwtExpiresIn = Number(process.env.JWT_EXPIRES_IN);

if (!jwtSecret?.trim()) {
  throw new Error('JWT_SECRET is required');
}

if (!Number.isSafeInteger(jwtExpiresIn) || jwtExpiresIn <= 0) {
  throw new Error('JWT_EXPIRES_IN must be a positive integer');
}

@Module({
  imports: [
    UsersModule,

    JwtModule.register({
      secret: jwtSecret,
      signOptions: {
        expiresIn: Number(jwtExpiresIn),
      },
    }),
  ],
  providers: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
