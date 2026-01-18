import { Injectable } from '@nestjs/common';

export interface SendEmailParams {
  to: string;
  subject: string;
  body: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
}

@Injectable()
export class EmailAdapter {
  async send(params: SendEmailParams): Promise<SendEmailResult> {
    // Mocked implementation - replace with real email provider later
    console.log('[EmailAdapter] Sending email:', {
      to: params.to,
      subject: params.subject,
      body:
        params.body.substring(0, 100) + (params.body.length > 100 ? '...' : ''),
    });

    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 100));

    const messageId = `mock-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    console.log('[EmailAdapter] Email sent successfully:', { messageId });

    return {
      success: true,
      messageId,
    };
  }
}
