import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { Prisma } from '../generated/prisma/client.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

function setup() {
  const prisma = { user: { findUnique: vi.fn(), create: vi.fn() } };
  const jwt = new JwtService({ secret: 'test-secret-test-secret' });
  const service = new AuthService(prisma as unknown as PrismaService, jwt);
  return { prisma, jwt, service };
}

async function fakeUser() {
  return {
    id: 1,
    email: 'demo@example.com',
    name: 'Demo',
    password: await bcrypt.hash('password123', 4),
  };
}

describe('AuthService.login', () => {
  it('returns a signed token and the user without the password hash', async () => {
    const { prisma, jwt, service } = setup();
    prisma.user.findUnique.mockResolvedValue(await fakeUser());

    const res = await service.login({
      email: 'demo@example.com',
      password: 'password123',
    });

    expect(jwt.verify(res.accessToken)).toMatchObject({
      sub: 1,
      email: 'demo@example.com',
    });
    expect(res.user).toEqual({
      id: 1,
      email: 'demo@example.com',
      name: 'Demo',
    });
  });

  it('rejects a wrong password', async () => {
    const { prisma, service } = setup();
    prisma.user.findUnique.mockResolvedValue(await fakeUser());

    await expect(
      service.login({ email: 'demo@example.com', password: 'wrong' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('gives an unknown email the same error as a wrong password', async () => {
    const { prisma, service } = setup();
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.login({ email: 'nobody@example.com', password: 'whatever' }),
    ).rejects.toThrow('Invalid email or password');
  });
});

describe('AuthService.register', () => {
  const dto = { name: 'Sam', email: 'sam@example.com', password: 'longenough' };

  it('stores a bcrypt hash, not the password, and logs the user in', async () => {
    const { prisma, jwt, service } = setup();
    prisma.user.create.mockImplementation(({ data }) => ({
      id: 3,
      email: data.email,
      name: data.name,
    }));

    const res = await service.register(dto);

    const saved = prisma.user.create.mock.calls[0][0].data;
    expect(saved.password).not.toBe(dto.password);
    expect(await bcrypt.compare(dto.password, saved.password)).toBe(true);
    expect(jwt.verify(res.accessToken)).toMatchObject({ sub: 3 });
  });

  it('turns a duplicate email into a 409 with a field error', async () => {
    const { prisma, service } = setup();
    prisma.user.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('unique', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );

    const err = await service.register(dto).catch((e) => e);
    expect(err).toBeInstanceOf(ConflictException);
    expect(err.getResponse().errors[0].field).toBe('email');
  });
});