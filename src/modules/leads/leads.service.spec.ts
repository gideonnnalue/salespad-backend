import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LeadsService } from './leads.service';
import { Lead, Event } from '../../database/entities';
import { EventsService } from '../events/events.service';

describe('LeadsService', () => {
  let service: LeadsService;
  let leadRepository: jest.Mocked<Repository<Lead>>;
  let eventsService: jest.Mocked<EventsService>;

  const mockLead: Lead = {
    id: 'lead-uuid-123',
    name: 'John Doe',
    email: 'john@example.com',
    phone: null,
    status: 'new',
    createdAt: new Date(),
    updatedAt: new Date(),
    messages: [],
    jobs: [],
    events: [],
  };

  const mockEvent: Event = {
    id: 'event-uuid-123',
    leadId: mockLead.id,
    lead: mockLead,
    type: 'lead.created',
    payload: {},
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeadsService,
        {
          provide: getRepositoryToken(Lead),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
          },
        },
        {
          provide: EventsService,
          useValue: {
            log: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<LeadsService>(LeadsService);
    leadRepository = module.get(getRepositoryToken(Lead));
    eventsService = module.get(EventsService);
  });

  describe('create', () => {
    it('should create a lead with valid input', async () => {
      const dto = { name: 'John Doe', email: 'john@example.com' };

      leadRepository.create.mockReturnValue(mockLead);
      leadRepository.save.mockResolvedValue(mockLead);
      eventsService.log.mockResolvedValue(mockEvent);

      const result = await service.create(dto);

      expect(result).toEqual(mockLead);
      expect(leadRepository.create).toHaveBeenCalledWith({
        name: 'John Doe',
        email: 'john@example.com',
        phone: null,
        status: 'new',
      });
      expect(leadRepository.save).toHaveBeenCalledWith(mockLead);
    });

    it('should log lead.created event after creating lead', async () => {
      const dto = { name: 'John Doe', email: 'john@example.com' };

      leadRepository.create.mockReturnValue(mockLead);
      leadRepository.save.mockResolvedValue(mockLead);
      eventsService.log.mockResolvedValue(mockEvent);

      await service.create(dto);

      expect(eventsService.log).toHaveBeenCalledWith(
        mockLead.id,
        'lead.created',
        {
          name: mockLead.name,
          email: mockLead.email,
          phone: mockLead.phone,
        },
      );
    });
  });
});
