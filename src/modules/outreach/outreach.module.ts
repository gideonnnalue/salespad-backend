import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { OUTREACH_QUEUE } from './outreach.types';
import { OutreachService } from './outreach.service';
import { OutreachProcessor } from './outreach.processor';
import { JobsModule } from '../jobs/jobs.module';
import { MessagesModule } from '../messages/messages.module';

@Module({
  imports: [
    BullModule.registerQueue({
      name: OUTREACH_QUEUE,
    }),
    JobsModule,
    MessagesModule,
  ],
  providers: [OutreachService, OutreachProcessor],
  exports: [OutreachService],
})
export class OutreachModule {}
