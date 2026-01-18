import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lead } from '../../database/entities';
import { LeadsController } from './leads.controller';
import { LeadsService } from './leads.service';
import { EventsModule } from '../events/events.module';
import { MessagesModule } from '../messages/messages.module';
import { OutreachModule } from '../outreach/outreach.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lead]),
    EventsModule,
    forwardRef(() => MessagesModule),
    OutreachModule,
  ],
  controllers: [LeadsController],
  providers: [LeadsService],
  exports: [LeadsService],
})
export class LeadsModule {}
