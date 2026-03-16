import { Injectable } from '@nestjs/common'
import { getSupabaseClient } from '@/storage/database/supabase-client'
import { TTSClient, Config } from 'coze-coding-dev-sdk'

@Injectable()
export class WordsService {
  async getWords(difficulty?: string) {
    const client = getSupabaseClient()

    let query = client.from('words').select('*').order('created_at', { ascending: false })

    if (difficulty && difficulty !== 'all') {
      query = query.eq('difficulty', difficulty)
    }

    const { data, error } = await query

    if (error) {
      throw new Error(`Failed to fetch words: ${error.message}`)
    }

    return {
      code: 200,
      msg: 'Success',
      data: data || []
    }
  }

  async textToSpeech(text: string, customHeaders?: Record<string, string>) {
    const config = new Config()
    const ttsClient = new TTSClient(config, customHeaders)

    const response = await ttsClient.synthesize({
      uid: 'user-' + Date.now(),
      text,
      speaker: 'zh_female_xiaohe_uranus_bigtts',
      audioFormat: 'mp3'
    })

    return {
      code: 200,
      msg: 'Success',
      data: {
        audioUrl: response.audioUri,
        audioSize: response.audioSize
      }
    }
  }

  async saveLearningRecord(body: {
    userId: string
    wordsLearned: number
    practiceCount: number
    correctCount: number
    listeningCount: number
    speakingCount: number
    studyDuration: number
  }) {
    const client = getSupabaseClient()

    const { data, error } = await client
      .from('user_learning_records')
      .insert({
        user_id: body.userId,
        words_learned: body.wordsLearned,
        practice_count: body.practiceCount,
        correct_count: body.correctCount,
        listening_count: body.listeningCount,
        speaking_count: body.speakingCount,
        study_duration: body.studyDuration
      })
      .select()
      .single()

    if (error) {
      throw new Error(`Failed to save learning record: ${error.message}`)
    }

    return {
      code: 200,
      msg: 'Success',
      data
    }
  }

  async getLearningRecords(userId: string) {
    const client = getSupabaseClient()

    const { data, error } = await client
      .from('user_learning_records')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(30)

    if (error) {
      throw new Error(`Failed to fetch learning records: ${error.message}`)
    }

    return {
      code: 200,
      msg: 'Success',
      data: data || []
    }
  }

  async getRandomPracticeQuestions(type: 'listening' | 'speaking', count: number = 5) {
    const client = getSupabaseClient()

    // 获取所有单词
    const { data: words, error } = await client
      .from('words')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error(`Failed to fetch words: ${error.message}`)
    }

    if (!words || words.length === 0) {
      return {
        code: 200,
        msg: 'Success',
        data: []
      }
    }

    // 随机打乱单词数组
    const shuffledWords = words.sort(() => Math.random() - 0.5)

    // 根据类型生成练习题目
    const questions = shuffledWords.slice(0, count).map((word, index) => {
      if (type === 'listening') {
        // 听力练习：生成选择题
        const otherWords = words
          .filter(w => w.id !== word.id)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3)

        const options = [...otherWords.map(w => w.word), word.word]
          .sort(() => Math.random() - 0.5)

        return {
          id: word.id,
          word: word.word,
          type: 'listening' as const,
          question: `What word is mentioned?`,
          options,
          correctAnswer: word.word,
          meaning: word.meaning,
          difficulty: word.difficulty,
          pronunciation: word.pronunciation,
          audioText: word.word
        }
      } else {
        // 口语练习：生成朗读题
        return {
          id: word.id,
          word: word.word,
          type: 'speaking' as const,
          question: 'Say this word aloud',
          example: word.meaning,
          meaning: word.meaning,
          difficulty: word.difficulty,
          pronunciation: word.pronunciation,
          audioText: word.word
        }
      }
    })

    return {
      code: 200,
      msg: 'Success',
      data: questions
    }
  }

  // 更新单词学习进度（使用 user_learning_records 表）
  async updateWordProgress(body: {
    userId: string
    wordId: string
    isCorrect: boolean
  }) {
    const client = getSupabaseClient()

    // 获取单词信息
    const { data: wordData, error: wordError } = await client
      .from('words')
      .select('word')
      .eq('id', body.wordId)

    if (wordError || !wordData || wordData.length === 0) {
      throw new Error(`Failed to fetch word: ${wordError?.message || 'Word not found'}`)
    }

    // 获取用户的所有学习记录
    const { data: records, error: recordsError } = await client
      .from('user_learning_records')
      .select('*')
      .eq('user_id', body.userId)
      .order('created_at', { ascending: false })
      .limit(100)

    if (recordsError) {
      throw new Error(`Failed to fetch learning records: ${recordsError.message}`)
    }

    // 创建新的学习记录
    const { data: newRecord, error: insertError } = await client
      .from('user_learning_records')
      .insert({
        user_id: body.userId,
        words_learned: 0,  // 这个字段我们不用
        practice_count: 1,
        correct_count: body.isCorrect ? 1 : 0,
        listening_count: 0,
        speaking_count: 0,
        study_duration: 0
      })
      .select()

    if (insertError || !newRecord || newRecord.length === 0) {
      throw new Error(`Failed to create learning record: ${insertError?.message || 'Insert failed'}`)
    }

    // 计算统计信息
    const totalPracticeCount = (records?.length || 0) + 1
    const totalCorrectCount = (records?.reduce((sum: number, r: any) => sum + r.correct_count, 0) || 0) + (body.isCorrect ? 1 : 0)
    const accuracy = totalCorrectCount / totalPracticeCount

    return {
      code: 200,
      msg: 'Success',
      data: {
        ...newRecord,
        accuracy: Math.round(accuracy * 100)
      }
    }
  }

  // 获取单词学习进度（使用 user_learning_records 表）
  async getWordProgress(userId: string, topic?: string) {
    const client = getSupabaseClient()

    // 获取所有单词
    const { data: allWords, error: wordsError } = await client
      .from('words')
      .select('*')

    if (wordsError) {
      throw new Error(`Failed to fetch words: ${wordsError.message}`)
    }

    // 根据主题过滤单词
    let filteredWords = allWords || []
    if (topic) {
      filteredWords = filteredWords.filter((w: any) => w.topic && w.topic.includes(topic))
    }

    // 获取用户的所有学习记录
    const { data: records, error: recordsError } = await client
      .from('user_learning_records')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (recordsError) {
      throw new Error(`Failed to fetch learning records: ${recordsError.message}`)
    }

    // 计算统计信息
    const totalPracticeCount = records?.reduce((sum: number, r: any) => sum + r.practice_count, 0) || 0
    const totalCorrectCount = records?.reduce((sum: number, r: any) => sum + r.correct_count, 0) || 0
    const overallAccuracy = totalPracticeCount > 0 ? (totalCorrectCount / totalPracticeCount) * 100 : 0

    // 估算已学习单词数（假设每练习10次算学习一个单词）
    const learnedWords = Math.min(Math.floor(totalPracticeCount / 10), filteredWords.length)

    return {
      code: 200,
      msg: 'Success',
      data: {
        summary: {
          totalWords: filteredWords.length,
          learnedWords,
          learnedPercentage: filteredWords.length > 0 ? (learnedWords / filteredWords.length) * 100 : 0,
          totalPracticeCount,
          overallAccuracy: Math.round(overallAccuracy)
        },
        details: []  // 不返回详细信息，因为现有表结构不支持
      }
    }
  }

  // 获取特定主题的单词列表（用于单元分类练习）
  async getWordsByTopic(topic: string) {
    const client = getSupabaseClient()

    const { data, error } = await client
      .from('words')
      .select('*')
      .ilike('topic', `%${topic}%`)
      .order('word', { ascending: true })

    if (error) {
      throw new Error(`Failed to fetch words by topic: ${error.message}`)
    }

    return {
      code: 200,
      msg: 'Success',
      data: data || []
    }
  }

  // 获取所有主题列表
  async getTopics() {
    const client = getSupabaseClient()

    const { data, error } = await client
      .from('words')
      .select('topic')
      .order('topic', { ascending: true })

    if (error) {
      throw new Error(`Failed to fetch topics: ${error.message}`)
    }

    // 去重并统计每个主题的单词数量
    const topicMap = new Map<string, number>()
    data?.forEach((item: any) => {
      const topic = item.topic || 'Other'
      topicMap.set(topic, (topicMap.get(topic) || 0) + 1)
    })

    const topics = Array.from(topicMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name))

    return {
      code: 200,
      msg: 'Success',
      data: topics
    }
  }
}
