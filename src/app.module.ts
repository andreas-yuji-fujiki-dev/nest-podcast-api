import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EpisodesModule } from './episodes/episodes.module';
import { TopicsModule } from './topics/topics.module';
import { ConfigModule } from './config/config.module';
import { FileModule } from './file/file.module';
import { UserModule } from './user/user.module';
import { FileModule } from './file/file.module';
import { FileModule } from './file/file.module';

@Module({
  imports: [EpisodesModule, TopicsModule, ConfigModule, FileModule, UserModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
