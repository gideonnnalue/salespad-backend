import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { LeadsController } from './leads.controller';
import { LeadsService } from './leads.service';
import { MessagesService } from '../messages/messages.service';
import { OutreachService } from '../outreach/outreach.service';
import { Lead, Message, Job, Event } from '../../database/entities';

describe('LeadsController', () => {
  let controller: LeadsController;
  let leadsService: jest.Mocked<LeadsService>;

  const mockLead: Lead = {
    id: 'lead-uuid-123',
    name: 'John Doe',
    email: 'john@example.com',
    phone: null,
    status: 'new',
    createdAt: new Date('2024-01-18T10:00:00Z'),
    updatedAt: new Date('2024-01-18T10:00:00Z'),
    messages: [],
    jobs: [],
    events: [],
  };

  const mockMessages: Message[] = [
    {
      id: 'message-uuid-1',
      leadId: mockLead.id,
      lead: mockLead,
      direction: 'outbound',
      status: 'sent',
      content: 'Hello!',
      createdAt: new Date('2024-01-18T10:01:00Z'),
      updatedAt: new Date('2024-01-18T10:01:00Z'),
    },
    {
      id: 'message-uuid-2',
      leadId: mockLead.id,
      lead: mockLead,
      direction: 'inbound',
      status: 'received',
      content: 'Hi there!',
      createdAt: new Date('2024-01-18T10:02:00Z'),
      updatedAt: new Date('2024-01-18T10:02:00Z'),
    },
  ];

  const mockJobs: Job[] = [
    {
      id: 'job-uuid-1',
      leadId: mockLead.id,
      lead: mockLead,
      messageId: 'message-uuid-1',
      type: 'send-email',
      status: 'completed',
      attempts: 1,
      error: null,
      createdAt: new Date('2024-01-18T10:01:00Z'),
      updatedAt: new Date('2024-01-18T10:01:00Z'),
    },
  ];

  const mockEvents: Event[] = [
    {
      id: 'event-uuid-1',
      leadId: mockLead.id,
      lead: mockLead,
      type: 'lead.created',
      payload: { name: 'John Doe' },
      createdAt: new Date('2024-01-18T10:00:00Z'),
    },
    {
      id: 'event-uuid-2',
      leadId: mockLead.id,
      lead: mockLead,
      type: 'message.queued',
      payload: { messageId: 'message-uuid-1' },
      createdAt: new Date('2024-01-18T10:01:00Z'),
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LeadsController],
      providers: [
        {
          provide: LeadsService,
          useValue: {
            create: jest.fn(),
            findByIdWithDetails: jest.fn(),
          },
        },
        {
          provide: MessagesService,
          useValue: {
            createOutbound: jest.fn(),
            createInbound: jest.fn(),
          },
        },
        {
          provide: OutreachService,
          useValue: {
            enqueueSendEmail: jest.fn(),
            enqueueGenerateReply: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<LeadsController>(LeadsController);
    leadsService = module.get(LeadsService);
  });

  describe('GET /leads/:id', () => {
    it('should return lead with messages, jobs, and events', async () => {
      const expectedResponse = {
        lead: mockLead,
        messages: mockMessages,
        jobs: mockJobs,
        events: mockEvents,
      };

      leadsService.findByIdWithDetails.mockResolvedValue(expectedResponse);

      const result = await controller.findOne(mockLead.id);

      expect(result).toEqual(expectedResponse);
      expect(result.lead).toBeDefined();
      expect(result.messages).toHaveLength(2);
      expect(result.jobs).toHaveLength(1);
      expect(result.events).toHaveLength(2);
    });

    it('should include both inbound and outbound messages', async () => {
      const expectedResponse = {
        lead: mockLead,
        messages: mockMessages,
        jobs: mockJobs,
        events: mockEvents,
      };

      leadsService.findByIdWithDetails.mockResolvedValue(expectedResponse);

      const result = await controller.findOne(mockLead.id);

      const directions = result.messages.map((m) => m.direction);
      expect(directions).toContain('outbound');
      expect(directions).toContain('inbound');
    });

    it('should throw NotFoundException for non-existent lead', async () => {
      leadsService.findByIdWithDetails.mockRejectedValue(
        new NotFoundException('Lead with id non-existent not found'),
      );

      await expect(controller.findOne('non-existent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
