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

export type JobType = 'send-email' | 'generate-reply';
export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

@Entity('jobs')
export class Job {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  leadId: string;

  @ManyToOne(() => Lead, (lead) => lead.jobs)
  @JoinColumn({ name: 'leadId' })
  lead: Lead;

  @Column({ type: 'uuid', nullable: true })
  messageId: string | null;

  @Column({ type: 'varchar' })
  type: JobType;

  @Column({ type: 'varchar', default: 'pending' })
  status: JobStatus;

  @Column({ type: 'int', default: 0 })
  attempts: number;

  @Column({ type: 'text', nullable: true })
  error: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
