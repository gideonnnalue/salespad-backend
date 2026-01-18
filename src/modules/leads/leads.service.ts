import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from '../../database/entities';
import { EventsService } from '../events/events.service';
import { CreateLeadDto } from './dto/create-lead.dto';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    private readonly eventsService: EventsService,
  ) {}

  async create(dto: CreateLeadDto): Promise<Lead> {
    const lead = this.leadRepository.create({
      name: dto.name,
      email: dto.email || null,
      phone: dto.phone || null,
      status: 'new',
    });

    const savedLead = await this.leadRepository.save(lead);

    await this.eventsService.log(savedLead.id, 'lead.created', {
      name: savedLead.name,
      email: savedLead.email,
      phone: savedLead.phone,
    });

    return savedLead;
  }

  async findById(id: string): Promise<Lead | null> {
    return this.leadRepository.findOne({ where: { id } });
  }

  async findByIdWithDetails(id: string): Promise<{
    lead: Lead;
    messages: Lead['messages'];
    jobs: Lead['jobs'];
    events: Lead['events'];
  }> {
    const lead = await this.leadRepository.findOne({
      where: { id },
      relations: ['messages', 'jobs', 'events'],
      order: {
        messages: { createdAt: 'ASC' },
        jobs: { createdAt: 'ASC' },
        events: { createdAt: 'ASC' },
      },
    });

    if (!lead) {
      throw new NotFoundException(`Lead with id ${id} not found`);
    }

    return {
      lead: {
        id: lead.id,
        name: lead.name,
        email: lead.email,
        phone: lead.phone,
        status: lead.status,
        createdAt: lead.createdAt,
        updatedAt: lead.updatedAt,
      } as Lead,
      messages: lead.messages,
      jobs: lead.jobs,
      events: lead.events,
    };
  }
}
