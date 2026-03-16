import { getSupabaseClient } from '../storage/database/supabase-client'

export async function seedPracticeData() {
  const client = getSupabaseClient()

  const practiceItems = [
    // 听力练习题
    {
      type: 'listening',
      word: 'Apple',
      question: 'What fruit is mentioned?',
      audio_text: 'Apple',
      options: JSON.stringify(['Apple', 'Orange', 'Banana', 'Pear']),
      correct_answer: 'Apple',
      difficulty: 'easy'
    },
    {
      type: 'listening',
      word: 'Beautiful',
      question: 'Which word describes something very good-looking?',
      audio_text: 'Beautiful',
      options: JSON.stringify(['Ugly', 'Beautiful', 'Small', 'Big']),
      correct_answer: 'Beautiful',
      difficulty: 'medium'
    },
    {
      type: 'listening',
      word: 'Environment',
      question: 'What word refers to our natural surroundings?',
      audio_text: 'Environment',
      options: JSON.stringify(['House', 'Environment', 'Car', 'Phone']),
      correct_answer: 'Environment',
      difficulty: 'hard'
    },
    // 口语练习题
    {
      type: 'speaking',
      word: 'Hello',
      question: 'Say this word aloud',
      example: 'A common greeting',
      difficulty: 'easy'
    },
    {
      type: 'speaking',
      word: 'Computer',
      question: 'Say this word aloud',
      example: 'An electronic device for work and study',
      difficulty: 'medium'
    },
    {
      type: 'speaking',
      word: 'Temperature',
      question: 'Say this word aloud',
      example: 'How hot or cold something is',
      difficulty: 'hard'
    }
  ]

  const { data, error } = await client
    .from('words')
    .select('*')
    .in('word', ['Apple', 'Beautiful', 'Environment', 'Hello', 'Computer', 'Temperature'])

  if (error) {
    console.error('Failed to fetch words:', error)
    return { error }
  }

  const wordMap = new Map(data.map(w => [w.word, w.id]))

  const practiceRecords = practiceItems.map(item => ({
    word_id: wordMap.get(item.word),
    type: item.type,
    options: item.options ? JSON.parse(item.options) : null,
    correct_answer: item.correct_answer || null,
    question: item.question || null,
    example: item.example || null,
    difficulty: item.difficulty,
    audio_text: item.audio_text || null
  }))

  const { data: insertedData, error: insertError } = await client
    .from('practice_questions')
    .insert(practiceRecords)
    .select()

  if (insertError) {
    console.error('Failed to seed practice data:', insertError)
  } else {
    console.log('✓ Seeded', insertedData.length, 'practice items')
  }

  return { data: insertedData, error: insertError }
}

if (require.main === module) {
  seedPracticeData()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error)
      process.exit(1)
    })
}
