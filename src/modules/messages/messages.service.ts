import {
  Injectable,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message, Job } from '../../database/entities';
import { JobsService } from '../jobs/jobs.service';
import { EventsService } from '../events/events.service';
import { LeadsService } from '../leads/leads.service';
import { EmailAdapter } from '../../adapters/email.adapter';
import { AIAdapter } from '../../adapters/ai.adapter';

export interface CreateMessageResult {
  message: Message;
  job: Job;
}

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    private readonly jobsService: JobsService,
    private readonly eventsService: EventsService,
    @Inject(forwardRef(() => LeadsService))
    private readonly leadsService: LeadsService,
    private readonly emailAdapter: EmailAdapter,
    private readonly aiAdapter: AIAdapter,
  ) {}

  async createOutbound(
    leadId: string,
    content: string,
  ): Promise<CreateMessageResult> {
    const lead = await this.leadsService.findById(leadId);
    if (!lead) {
      throw new NotFoundException(`Lead with id ${leadId} not found`);
    }

    const message = this.messageRepository.create({
      leadId,
      direction: 'outbound',
      status: 'queued',
      content,
    });
    const savedMessage = await this.messageRepository.save(message);

    const job = await this.jobsService.create(
      leadId,
      'send-email',
      savedMessage.id,
    );

    await this.eventsService.log(leadId, 'message.queued', {
      messageId: savedMessage.id,
      jobId: job.id,
      direction: 'outbound',
    });

    return { message: savedMessage, job };
  }

  async createInbound(
    leadId: string,
    content: string,
  ): Promise<CreateMessageResult> {
    const lead = await this.leadsService.findById(leadId);
    if (!lead) {
      throw new NotFoundException(`Lead with id ${leadId} not found`);
    }

    const message = this.messageRepository.create({
      leadId,
      direction: 'inbound',
      status: 'received',
      content,
    });
    const savedMessage = await this.messageRepository.save(message);

    await this.eventsService.log(leadId, 'reply.received', {
      messageId: savedMessage.id,
      direction: 'inbound',
    });

    const job = await this.jobsService.create(
      leadId,
      'generate-reply',
      savedMessage.id,
    );

    return { message: savedMessage, job };
  }

  async generateReply(
    leadId: string,
    inboundMessageId: string,
  ): Promise<CreateMessageResult> {
    const lead = await this.leadsService.findById(leadId);
    if (!lead) {
      throw new NotFoundException(`Lead with id ${leadId} not found`);
    }

    const inboundMessage = await this.findById(inboundMessageId);
    if (!inboundMessage) {
      throw new NotFoundException(
        `Message with id ${inboundMessageId} not found`,
      );
    }

    const { content } = await this.aiAdapter.generate({
      leadName: lead.name,
      inboundMessage: inboundMessage.content,
    });

    const outboundMessage = this.messageRepository.create({
      leadId,
      direction: 'outbound',
      status: 'queued',
      content,
    });
    const savedMessage = await this.messageRepository.save(outboundMessage);

    await this.eventsService.log(leadId, 'reply.generated', {
      inboundMessageId,
      outboundMessageId: savedMessage.id,
    });

    const job = await this.jobsService.create(
      leadId,
      'send-email',
      savedMessage.id,
    );

    return { message: savedMessage, job };
  }

  async send(messageId: string): Promise<void> {
    const message = await this.findById(messageId);
    if (!message) {
      throw new NotFoundException(`Message with id ${messageId} not found`);
    }

    const lead = await this.leadsService.findById(message.leadId);
    if (!lead) {
      throw new NotFoundException(`Lead with id ${message.leadId} not found`);
    }

    if (!lead.email) {
      throw new Error(`Lead ${lead.id} has no email address`);
    }

    await this.emailAdapter.send({
      to: lead.email,
      subject: 'Message from SalesPad',
      body: message.content,
    });

    await this.updateStatus(messageId, 'sent');

    await this.eventsService.log(message.leadId, 'message.sent', {
      messageId: message.id,
    });
  }

  async findById(id: string): Promise<Message | null> {
    return this.messageRepository.findOne({ where: { id } });
  }

  async findByLeadId(leadId: string): Promise<Message[]> {
    return this.messageRepository.find({
      where: { leadId },
      order: { createdAt: 'ASC' },
    });
  }

  async updateStatus(
    id: string,
    status: Message['status'],
  ): Promise<Message | null> {
    await this.messageRepository.update(id, { status });
    return this.findById(id);
  }
}
