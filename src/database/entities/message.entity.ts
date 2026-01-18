import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Lead } from './lead.entity';

export type MessageDirection = 'inbound' | 'outbound';
export type MessageStatus = 'queued' | 'sent' | 'failed' | 'received';

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  leadId: string;

  @ManyToOne(() => Lead, (lead) => lead.messages)
  @JoinColumn({ name: 'leadId' })
  lead: Lead;

  @Column({ type: 'varchar' })
  direction: MessageDirection;

  @Column({ type: 'varchar' })
  status: MessageStatus;

  @Column('text')
  content: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
