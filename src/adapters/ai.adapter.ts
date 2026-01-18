import { Injectable } from '@nestjs/common';

export interface GenerateReplyParams {
  leadName: string;
  inboundMessage: string;
}

export interface GenerateReplyResult {
  content: string;
}

@Injectable()
export class AIAdapter {
  async generate(params: GenerateReplyParams): Promise<GenerateReplyResult> {
    // Mocked implementation - replace with real AI provider later
    console.log('[AIAdapter] Generating reply for:', {
      leadName: params.leadName,
      inboundMessage: params.inboundMessage.substring(0, 100),
    });

    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 200));

    const content = `Hi ${params.leadName}, thank you for your message. I've received your reply: "${params.inboundMessage.substring(0, 50)}..." and will get back to you shortly with more details.`;

    console.log('[AIAdapter] Reply generated successfully');

    return { content };
  }
}
