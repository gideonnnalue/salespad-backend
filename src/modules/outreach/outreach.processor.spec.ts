import { Test, TestingModule } from '@nestjs/testing';
import { Job } from 'bullmq';
import { OutreachProcessor } from './outreach.processor';
import { OutreachService } from './outreach.service';
import { JobsService } from '../jobs/jobs.service';
import { MessagesService } from '../messages/messages.service';
import { SendEmailJobData } from './outreach.types';

describe('OutreachProcessor', () => {
  let processor: OutreachProcessor;
  let jobsService: jest.Mocked<JobsService>;
  let messagesService: jest.Mocked<MessagesService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OutreachProcessor,
        {
          provide: JobsService,
          useValue: {
            markProcessing: jest.fn(),
            markCompleted: jest.fn(),
            markFailed: jest.fn(),
          },
        },
        {
          provide: MessagesService,
          useValue: {
            send: jest.fn(),
            generateReply: jest.fn(),
          },
        },
        {
          provide: OutreachService,
          useValue: {
            enqueueSendEmail: jest.fn(),
          },
        },
      ],
    }).compile();

    processor = module.get<OutreachProcessor>(OutreachProcessor);
    jobsService = module.get(JobsService);
    messagesService = module.get(MessagesService);
  });

  describe('send-email job', () => {
    const jobData: SendEmailJobData = {
      jobId: 'job-uuid-123',
      messageId: 'message-uuid-123',
    };

    const mockBullJob = {
      name: 'send-email',
      data: jobData,
    } as Job<SendEmailJobData>;

    it('should call markProcessing at the start', async () => {
      jobsService.markProcessing.mockResolvedValue(undefined);
      messagesService.send.mockResolvedValue(undefined);
      jobsService.markCompleted.mockResolvedValue(undefined);

      await processor.process(mockBullJob);

      expect(jobsService.markProcessing).toHaveBeenCalledWith(jobData.jobId);
    });

    it('should call MessagesService.send with messageId', async () => {
      jobsService.markProcessing.mockResolvedValue(undefined);
      messagesService.send.mockResolvedValue(undefined);
      jobsService.markCompleted.mockResolvedValue(undefined);

      await processor.process(mockBullJob);

      expect(messagesService.send).toHaveBeenCalledWith(jobData.messageId);
    });

    it('should call markCompleted on success', async () => {
      jobsService.markProcessing.mockResolvedValue(undefined);
      messagesService.send.mockResolvedValue(undefined);
      jobsService.markCompleted.mockResolvedValue(undefined);

      await processor.process(mockBullJob);

      expect(jobsService.markCompleted).toHaveBeenCalledWith(jobData.jobId);
    });

    it('should call markFailed and re-throw on error', async () => {
      const error = new Error('Email send failed');
      jobsService.markProcessing.mockResolvedValue(undefined);
      messagesService.send.mockRejectedValue(error);
      jobsService.markFailed.mockResolvedValue(undefined);

      await expect(processor.process(mockBullJob)).rejects.toThrow(
        'Email send failed',
      );

      expect(jobsService.markFailed).toHaveBeenCalledWith(
        jobData.jobId,
        'Email send failed',
      );
    });
  });
});
