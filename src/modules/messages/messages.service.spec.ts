import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { Message, Lead, Job, Event } from '../../database/entities';
import { JobsService } from '../jobs/jobs.service';
import { EventsService } from '../events/events.service';
import { LeadsService } from '../leads/leads.service';
import { EmailAdapter } from '../../adapters/email.adapter';
import { AIAdapter } from '../../adapters/ai.adapter';

describe('MessagesService', () => {
  let service: MessagesService;
  let messageRepository: jest.Mocked<Repository<Message>>;
  let jobsService: jest.Mocked<JobsService>;
  let eventsService: jest.Mocked<EventsService>;
  let leadsService: jest.Mocked<LeadsService>;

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

  const mockMessage: Message = {
    id: 'message-uuid-123',
    leadId: mockLead.id,
    lead: mockLead,
    direction: 'outbound',
    status: 'queued',
    content: 'Hello, this is a test message',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockJob: Job = {
    id: 'job-uuid-123',
    leadId: mockLead.id,
    lead: mockLead,
    messageId: mockMessage.id,
    type: 'send-email',
    status: 'pending',
    attempts: 0,
    error: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockEvent: Event = {
    id: 'event-uuid-123',
    leadId: mockLead.id,
    lead: mockLead,
    type: 'message.queued',
    payload: {},
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MessagesService,
        {
          provide: getRepositoryToken(Message),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            update: jest.fn(),
          },
        },
        {
          provide: JobsService,
          useValue: {
            create: jest.fn(),
          },
        },
        {
          provide: EventsService,
          useValue: {
            log: jest.fn(),
          },
        },
        {
          provide: LeadsService,
          useValue: {
            findById: jest.fn(),
          },
        },
        {
          provide: EmailAdapter,
          useValue: {
            send: jest.fn(),
          },
        },
        {
          provide: AIAdapter,
          useValue: {
            generate: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<MessagesService>(MessagesService);
    messageRepository = module.get(getRepositoryToken(Message));
    jobsService = module.get(JobsService);
    eventsService = module.get(EventsService);
    leadsService = module.get(LeadsService);
  });

  describe('createOutbound', () => {
    it('should create a message with status queued', async () => {
      leadsService.findById.mockResolvedValue(mockLead);
      messageRepository.create.mockReturnValue(mockMessage);
      messageRepository.save.mockResolvedValue(mockMessage);
      jobsService.create.mockResolvedValue(mockJob);
      eventsService.log.mockResolvedValue(mockEvent);

      const result = await service.createOutbound(
        mockLead.id,
        'Hello, this is a test message',
      );

      expect(result.message.status).toBe('queued');
      expect(result.message.direction).toBe('outbound');
      expect(messageRepository.create).toHaveBeenCalledWith({
        leadId: mockLead.id,
        direction: 'outbound',
        status: 'queued',
        content: 'Hello, this is a test message',
      });
    });

    it('should create a job with type send-email', async () => {
      leadsService.findById.mockResolvedValue(mockLead);
      messageRepository.create.mockReturnValue(mockMessage);
      messageRepository.save.mockResolvedValue(mockMessage);
      jobsService.create.mockResolvedValue(mockJob);
      eventsService.log.mockResolvedValue(mockEvent);

      const result = await service.createOutbound(mockLead.id, 'Hello');

      expect(result.job.type).toBe('send-email');
      expect(jobsService.create).toHaveBeenCalledWith(
        mockLead.id,
        'send-email',
        mockMessage.id,
      );
    });

    it('should log message.queued event', async () => {
      leadsService.findById.mockResolvedValue(mockLead);
      messageRepository.create.mockReturnValue(mockMessage);
      messageRepository.save.mockResolvedValue(mockMessage);
      jobsService.create.mockResolvedValue(mockJob);
      eventsService.log.mockResolvedValue(mockEvent);

      await service.createOutbound(mockLead.id, 'Hello');

      expect(eventsService.log).toHaveBeenCalledWith(
        mockLead.id,
        'message.queued',
        {
          messageId: mockMessage.id,
          jobId: mockJob.id,
          direction: 'outbound',
        },
      );
    });

    it('should throw NotFoundException if lead does not exist', async () => {
      leadsService.findById.mockResolvedValue(null);

      await expect(
        service.createOutbound('non-existent-id', 'Hello'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
