import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChatsService } from './chats.service';
import { ChatsController } from './chats.controller';
import { ChatHistory } from './entities/chat.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ChatHistory])],
  controllers: [ChatsController],
  providers: [ChatsService],
  exports: [TypeOrmModule],
})
export class ChatsModule { }
