import { Controller, Post, Get, Body, Query, HttpCode, HttpStatus, UploadedFile, UseInterceptors, Req } from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { PracticeService } from './practice.service'
import { HeaderUtils } from 'coze-coding-dev-sdk'

@Controller('practice')
export class PracticeController {
  constructor(private readonly practiceService: PracticeService) {}

  @Post('asr')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('audio'))
  async speechRecognition(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
    const customHeaders = HeaderUtils.extractForwardHeaders(req.headers)

    if (!file) {
      return {
        code: 400,
        msg: 'No audio file provided',
        data: null
      }
    }

    return this.practiceService.speechRecognition(file, customHeaders)
  }

  @Post('record')
  @HttpCode(HttpStatus.OK)
  async savePracticeRecord(@Body() body: {
    userId: string
    word: string
    practiceType: string
    isCorrect: boolean
    userAnswer: string
  }) {
    return this.practiceService.savePracticeRecord(body)
  }

  @Get('records')
  @HttpCode(HttpStatus.OK)
  async getPracticeRecords(@Query('userId') userId: string) {
    return this.practiceService.getPracticeRecords(userId)
  }
}
