import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Job, JobType } from '../../database/entities';

@Injectable()
export class JobsService {
  constructor(
    @InjectRepository(Job)
    private readonly jobRepository: Repository<Job>,
  ) {}

  async create(
    leadId: string,
    type: JobType,
    messageId: string | null = null,
  ): Promise<Job> {
    const job = this.jobRepository.create({
      leadId,
      type,
      messageId,
      status: 'pending',
      attempts: 0,
    });
    return this.jobRepository.save(job);
  }

  async findById(id: string): Promise<Job | null> {
    return this.jobRepository.findOne({ where: { id } });
  }

  async findByLeadId(leadId: string): Promise<Job[]> {
    return this.jobRepository.find({
      where: { leadId },
      order: { createdAt: 'ASC' },
    });
  }

  async markProcessing(id: string): Promise<void> {
    await this.jobRepository.update(id, {
      status: 'processing',
      attempts: () => 'attempts + 1',
    });
  }

  async markCompleted(id: string): Promise<void> {
    await this.jobRepository.update(id, { status: 'completed' });
  }

  async markFailed(id: string, error: string): Promise<void> {
    await this.jobRepository.update(id, { status: 'failed', error });
  }
}
