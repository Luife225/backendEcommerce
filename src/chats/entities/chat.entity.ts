import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('ChatHistory')
export class ChatHistory {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ManyToOne(() => User)
    user: User;

    @Column()
    userId: string;

    @Column('text')
    message: string;

    @Column('text')
    response: string;

    @Column({ default: false })
    isIssue: boolean;

    @CreateDateColumn()
    createdAt: Date;
}
