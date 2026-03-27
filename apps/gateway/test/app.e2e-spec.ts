import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { TenantController } from '../src/tenant/tenant.controller';
import { TenantService } from '../src/tenant/tenant.service';

describe('Gateway tenant HTTP flow (e2e)', () => {
  let app: INestApplication;

  const tenantFixture = {
    id: 'c667ee5d-d4f5-4e19-aa10-5a0a1109970f',
    domain: 'acme.helpdeskeddy.local',
    schema_name: 't_acme',
    is_active: true,
    jwt_secret: 'secret',
    created_at: new Date('2026-03-27T00:00:00.000Z'),
    updated_at: new Date('2026-03-27T00:00:00.000Z'),
  };

  const tenantServiceMock = {
    tenantCreate: jest.fn(async () => tenantFixture),
    findAll: jest.fn(async () => [tenantFixture]),
    findOne: jest.fn(async () => tenantFixture),
    update: jest.fn(async () => tenantFixture),
    remove: jest.fn(async () => ({ id: tenantFixture.id, deleted: true })),
    requestHandle: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [TenantController],
      providers: [
        {
          provide: TenantService,
          useValue: tenantServiceMock,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns gateway status', async () => {
    await request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ ok: true, service: 'gateway' });
  });

  it('GET /admin/tenants redirects to tenant UI path', async () => {
    await request(app.getHttpServer())
      .get('/admin/tenants')
      .expect(302)
      .expect('Location', '/admin/tenants/');
  });

  it('GET /tenant returns tenant list', async () => {
    await request(app.getHttpServer())
      .get('/tenant')
      .expect(200)
      .expect(({ body }) => {
        expect(Array.isArray(body)).toBe(true);
        expect(body[0].domain).toBe(tenantFixture.domain);
      });
  });
});
