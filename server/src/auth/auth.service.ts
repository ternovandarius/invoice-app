import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { LoginDto, RegisterDto } from './dto/auth.dto.js';
import type { JwtPayload } from './strategies/jwt.strategy.js';

const SALT_ROUNDS = 10;

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', SALT_ROUNDS);

type PublicUser = { id: number; email: string; name: string };

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    const ok = await bcrypt.compare(dto.password, user?.password ?? DUMMY_HASH);
    if (!user || !ok) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.issueToken({ id: user.id, email: user.email, name: user.name });
  }

  async register(dto: RegisterDto) {
    const password = await bcrypt.hash(dto.password, SALT_ROUNDS);

    try {
      const user = await this.prisma.user.create({
        data: { name: dto.name, email: dto.email, password },
        select: { id: true, email: true, name: true },
      });
      return this.issueToken(user);
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException({
          message: 'An account with this email already exists',
          errors: [
            { field: 'email', message: 'This email is already registered' },
          ],
        });
      }
      throw err;
    }
  }

  me(userId: number) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });
  }

  private async issueToken(user: PublicUser) {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    return { accessToken: await this.jwt.signAsync(payload), user };
  }
}