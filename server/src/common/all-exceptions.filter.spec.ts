import {
  ArgumentsHost,
  BadRequestException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

function capture(exception: unknown) {
  const json = vi.fn();
  const status = vi.fn((_code: number) => ({ json }));
  const host = {
    switchToHttp: () => ({
      getRequest: () => ({ method: 'GET', originalUrl: '/invoices/1' }),
      getResponse: () => ({ status }),
    }),
  } as unknown as ArgumentsHost;

  new AllExceptionsFilter().catch(exception, host);
  return { code: status.mock.calls[0][0], body: json.mock.calls[0][0] };
}

describe('AllExceptionsFilter', () => {
  beforeEach(() => {
    // keep test output clean, the 500 case logs on purpose
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  });

  it('keeps the status and message of HttpExceptions', () => {
    const { code, body } = capture(
      new NotFoundException('Invoice 1 not found'),
    );
    expect(code).toBe(404);
    expect(body).toMatchObject({
      statusCode: 404,
      error: 'Not Found',
      message: 'Invoice 1 not found',
      path: '/invoices/1',
    });
  });

  it('passes field errors through', () => {
    const errors = [{ field: 'email', message: 'Enter a valid email' }];
    const { body } = capture(
      new BadRequestException({ message: 'Validation failed', errors }),
    );
    expect(body.errors).toEqual(errors);
  });

  it('turns a Prisma "record not found" into a 404', () => {
    const err = new Prisma.PrismaClientKnownRequestError('not found', {
      code: 'P2025',
      clientVersion: 'test',
    });
    expect(capture(err).code).toBe(404);
  });

  it('hides the details of unexpected errors', () => {
    const { code, body } = capture(new Error('connection refused at 10.0.0.3'));
    expect(code).toBe(500);
    expect(body.message).toBe('Something went wrong');
    expect(JSON.stringify(body)).not.toContain('10.0.0.3');
  });
});