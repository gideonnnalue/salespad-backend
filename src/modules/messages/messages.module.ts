import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Message } from '../../database/entities';
import { MessagesService } from './messages.service';
import { JobsModule } from '../jobs/jobs.module';
import { EventsModule } from '../events/events.module';
import { LeadsModule } from '../leads/leads.module';
import { EmailAdapter } from '../../adapters/email.adapter';
import { AIAdapter } from '../../adapters/ai.adapter';

@Module({
  imports: [
    TypeOrmModule.forFeature([Message]),
    JobsModule,
    EventsModule,
    forwardRef(() => LeadsModule),
  ],
  providers: [MessagesService, EmailAdapter, AIAdapter],
  exports: [MessagesService],
})
export class MessagesModule {}
