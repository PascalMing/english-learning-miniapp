import { Module } from '@nestjs/common'
import { MulterModule } from '@nestjs/platform-express'
import { PracticeController } from './practice.controller'
import { PracticeService } from './practice.service'

@Module({
  imports: [
    MulterModule.register({
      dest: '/tmp',
    })
  ],
  controllers: [PracticeController],
  providers: [PracticeService],
  exports: [PracticeService]
})
export class PracticeModule {}
