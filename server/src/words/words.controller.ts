import { Controller, Get, Post, Body, Query, HttpCode, HttpStatus, Req } from '@nestjs/common'
import { WordsService } from './words.service'
import { HeaderUtils } from 'coze-coding-dev-sdk'

@Controller('words')
export class WordsController {
  constructor(private readonly wordsService: WordsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getWords(@Query('difficulty') difficulty?: string) {
    return this.wordsService.getWords(difficulty)
  }

  @Post('tts')
  @HttpCode(HttpStatus.OK)
  async textToSpeech(@Body() body: { text: string }, @Req() req: any) {
    const customHeaders = HeaderUtils.extractForwardHeaders(req.headers)
    return this.wordsService.textToSpeech(body.text, customHeaders)
  }

  @Post('learning-records')
  @HttpCode(HttpStatus.OK)
  async saveLearningRecord(@Body() body: {
    userId: string
    wordsLearned: number
    practiceCount: number
    correctCount: number
    listeningCount: number
    speakingCount: number
    studyDuration: number
  }) {
    return this.wordsService.saveLearningRecord(body)
  }

  @Get('learning-records')
  @HttpCode(HttpStatus.OK)
  async getLearningRecords(@Query('userId') userId: string) {
    return this.wordsService.getLearningRecords(userId)
  }

  @Get('practice-questions')
  @HttpCode(HttpStatus.OK)
  async getPracticeQuestions(
    @Query('type') type: 'listening' | 'speaking',
    @Query('count') count?: string
  ) {
    return this.wordsService.getRandomPracticeQuestions(
      type,
      count ? parseInt(count) : 5
    )
  }

  @Post('word-progress')
  @HttpCode(HttpStatus.OK)
  async updateWordProgress(@Body() body: {
    userId: string
    wordId: string
    isCorrect: boolean
  }) {
    return this.wordsService.updateWordProgress(body)
  }

  @Get('word-progress')
  @HttpCode(HttpStatus.OK)
  async getWordProgress(
    @Query('userId') userId: string,
    @Query('topic') topic?: string
  ) {
    return this.wordsService.getWordProgress(userId, topic)
  }

  @Get('topics')
  @HttpCode(HttpStatus.OK)
  async getTopics() {
    return this.wordsService.getTopics()
  }

  @Get('by-topic')
  @HttpCode(HttpStatus.OK)
  async getWordsByTopic(@Query('topic') topic: string) {
    return this.wordsService.getWordsByTopic(topic)
  }
}
