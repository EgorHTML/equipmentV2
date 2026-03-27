import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { EquipmentController } from '../src/equipment/equipment.controller';
import { EquipmentService } from '../src/equipment/equipment.service';

describe('Equipment HTTP flow (e2e)', () => {
  let app: INestApplication;

  const equipmentFixture = {
    id: 'cf00c6c9-a36b-455b-8a70-bda9e63d7baa',
    category_id: '9ca67ce3-c9e0-45d9-b408-15cfc355059e',
    parent_id: null,
    name: 'Клавиатура Logitech K120',
    serial_number: 'SN-123456789',
    warranty_end: null,
    article: 'ART-001',
    description: 'Тестовое оборудование',
    quantity_total: 10,
    quantity_available: 10,
  };

  const equipmentServiceMock = {
    findAll: jest.fn(async () => [equipmentFixture]),
    findOne: jest.fn(async () => equipmentFixture),
    create: jest.fn(async () => equipmentFixture),
    update: jest.fn(async () => equipmentFixture),
    remove: jest.fn(async () => ({ id: equipmentFixture.id, deleted: true })),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [EquipmentController],
      providers: [
        {
          provide: EquipmentService,
          useValue: equipmentServiceMock,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns equipment status', async () => {
    await request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ ok: true, service: 'equipment' });
  });

  it('GET /equipment returns equipment list', async () => {
    await request(app.getHttpServer())
      .get('/equipment')
      .expect(200)
      .expect(({ body }) => {
        expect(Array.isArray(body)).toBe(true);
        expect(body[0].name).toBe(equipmentFixture.name);
      });
  });
});
