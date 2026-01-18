import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { LeadsService } from './leads.service';
import { MessagesService } from '../messages/messages.service';
import { OutreachService } from '../outreach/outreach.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { SendMessageDto } from '../messages/dto/send-message.dto';
import { ReplyMessageDto } from '../messages/dto/reply-message.dto';

@Controller('leads')
export class LeadsController {
  constructor(
    private readonly leadsService: LeadsService,
    private readonly messagesService: MessagesService,
    private readonly outreachService: OutreachService,
  ) {}

  @Post()
  create(@Body() dto: CreateLeadDto) {
    return this.leadsService.create(dto);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.leadsService.findByIdWithDetails(id);
  }

  @Post(':id/send')
  async send(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SendMessageDto,
  ) {
    const { message, job } = await this.messagesService.createOutbound(
      id,
      dto.content,
    );

    await this.outreachService.enqueueSendEmail(job.id, message.id);

    return message;
  }

  @Post(':id/reply')
  async reply(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReplyMessageDto,
  ) {
    const { message, job } = await this.messagesService.createInbound(
      id,
      dto.content,
    );

    await this.outreachService.enqueueGenerateReply(job.id, id, message.id);

    return message;
  }
}
