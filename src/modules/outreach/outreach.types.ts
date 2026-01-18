export const OUTREACH_QUEUE = 'outreach';

export interface SendEmailJobData {
  jobId: string;
  messageId: string;
}

export interface GenerateReplyJobData {
  jobId: string;
  leadId: string;
  inboundMessageId: string;
}

export type OutreachJobData = SendEmailJobData | GenerateReplyJobData;
