import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {
  OUTREACH_QUEUE,
  SendEmailJobData,
  GenerateReplyJobData,
  OutreachJobData,
} from './outreach.types';
import { OutreachService } from './outreach.service';
import { JobsService } from '../jobs/jobs.service';
import { MessagesService } from '../messages/messages.service';

@Processor(OUTREACH_QUEUE)
export class OutreachProcessor extends WorkerHost {
  constructor(
    private readonly jobsService: JobsService,
    private readonly messagesService: MessagesService,
    private readonly outreachService: OutreachService,
  ) {
    super();
  }

  async process(job: Job<OutreachJobData>): Promise<void> {
    switch (job.name) {
      case 'send-email':
        await this.handleSendEmail(job.data as SendEmailJobData);
        break;
      case 'generate-reply':
        await this.handleGenerateReply(job.data as GenerateReplyJobData);
        break;
      default:
        console.warn(`[OutreachProcessor] Unknown job type: ${job.name}`);
    }
  }

  private async handleSendEmail(data: SendEmailJobData): Promise<void> {
    const { jobId, messageId } = data;

    console.log(`[OutreachProcessor] Processing send-email job: ${jobId}`);

    await this.jobsService.markProcessing(jobId);

    try {
      await this.messagesService.send(messageId);
      await this.jobsService.markCompleted(jobId);
      console.log(`[OutreachProcessor] Job ${jobId} completed successfully`);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      await this.jobsService.markFailed(jobId, errorMessage);
      console.error(`[OutreachProcessor] Job ${jobId} failed:`, errorMessage);
      throw error;
    }
  }

  private async handleGenerateReply(data: GenerateReplyJobData): Promise<void> {
    const { jobId, leadId, inboundMessageId } = data;

    console.log(`[OutreachProcessor] Processing generate-reply job: ${jobId}`);

    await this.jobsService.markProcessing(jobId);

    try {
      const { message, job } = await this.messagesService.generateReply(
        leadId,
        inboundMessageId,
      );

      await this.outreachService.enqueueSendEmail(job.id, message.id);

      await this.jobsService.markCompleted(jobId);
      console.log(`[OutreachProcessor] Job ${jobId} completed successfully`);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      await this.jobsService.markFailed(jobId, errorMessage);
      console.error(`[OutreachProcessor] Job ${jobId} failed:`, errorMessage);
      throw error;
    }
  }
}
