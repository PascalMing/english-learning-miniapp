import { Injectable, BadRequestException } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'
import { ASRClient, Config } from 'coze-coding-dev-sdk'
import * as fs from 'fs'
import * as path from 'path'

@Injectable()
export class PracticeService {
  async speechRecognition(file: Express.Multer.File, customHeaders?: Record<string, string>) {
    try {
      const config = new Config()
      const asrClient = new ASRClient(config, customHeaders)

      let audioBase64: string

      if (file.path && fs.existsSync(file.path)) {
        audioBase64 = fs.readFileSync(file.path).toString('base64')
        fs.unlinkSync(file.path)
      } else if (file.buffer) {
        audioBase64 = file.buffer.toString('base64')
      } else {
        throw new BadRequestException('Invalid audio file')
      }

      const result = await asrClient.recognize({
        uid: 'user-' + Date.now(),
        base64Data: audioBase64
      })

      return {
        code: 200,
        msg: 'Success',
        data: {
          text: result.text,
          duration: result.duration
        }
      }
    } catch (error) {
      console.error('Speech recognition error:', error)
      return {
        code: 500,
        msg: 'Speech recognition failed',
        data: null
      }
    }
  }

  async savePracticeRecord(body: {
    userId: string
    word: string
    practiceType: string
    isCorrect: boolean
    userAnswer: string
  }) {
    const client = getSupabaseClient()

    const { data: wordData } = await client
      .from('words')
      .select('id')
      .eq('word', body.word)
      .single()

    if (!wordData) {
      return {
        code: 404,
        msg: 'Word not found',
        data: null
      }
    }

    const { data, error } = await client
      .from('word_practice_records')
      .insert({
        user_id: body.userId,
        word_id: wordData.id,
        practice_type: body.practiceType,
        is_correct: body.isCorrect,
        user_answer: body.userAnswer,
        attempts: 1
      })
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to save practice record: ${error.message}`)
    }

    return {
      code: 200,
      msg: 'Success',
      data
    }
  }

  async getPracticeRecords(userId: string) {
    const client = getSupabaseClient()

    const { data, error } = await client
      .from('word_practice_records')
      .select('*, words(word, meaning, difficulty)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      throw new Error(`Failed to fetch practice records: ${error.message}`)
    }

    return {
      code: 200,
      msg: 'Success',
      data: data || []
    }
  }
}
