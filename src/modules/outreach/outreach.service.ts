import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import {
  OUTREACH_QUEUE,
  SendEmailJobData,
  GenerateReplyJobData,
} from './outreach.types';

@Injectable()
export class OutreachService {
  constructor(
    @InjectQueue(OUTREACH_QUEUE)
    private readonly outreachQueue: Queue,
  ) {}

  async enqueueSendEmail(jobId: string, messageId: string): Promise<void> {
    const data: SendEmailJobData = { jobId, messageId };
    await this.outreachQueue.add('send-email', data, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
    });
  }

  async enqueueGenerateReply(
    jobId: string,
    leadId: string,
    inboundMessageId: string,
  ): Promise<void> {
    const data: GenerateReplyJobData = { jobId, leadId, inboundMessageId };
    await this.outreachQueue.add('generate-reply', data, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
    });
  }
}
