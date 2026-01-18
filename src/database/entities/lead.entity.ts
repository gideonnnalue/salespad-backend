import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Message } from './message.entity';
import { Job } from './job.entity';
import { Event } from './event.entity';

export type LeadStatus = 'new' | 'contacted' | 'engaged' | 'converted';

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  email: string | null;

  @Column({ nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', default: 'new' })
  status: LeadStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Message, (message) => message.lead)
  messages: Message[];

  @OneToMany(() => Job, (job) => job.lead)
  jobs: Job[];

  @OneToMany(() => Event, (event) => event.lead)
  events: Event[];
}
