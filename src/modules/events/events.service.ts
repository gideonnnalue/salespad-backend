import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../../database/entities';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
  ) {}

  async log(
    leadId: string,
    type: string,
    payload: Record<string, unknown> = {},
  ): Promise<Event> {
    const event = this.eventRepository.create({
      leadId,
      type,
      payload,
    });
    return this.eventRepository.save(event);
  }

  async findByLeadId(leadId: string): Promise<Event[]> {
    return this.eventRepository.find({
      where: { leadId },
      order: { createdAt: 'ASC' },
    });
  }
}
