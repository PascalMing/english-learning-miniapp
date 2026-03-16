import { getSupabaseClient } from './src/storage/database/supabase-client'
import { xiangshaoGrade1to5Words } from './xiangshao-grade1-5-words'

// 生成 UUID 的简单函数
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

async function updateGrade1to5Words() {
  const client = getSupabaseClient()

  console.log('开始更新湘少版1-5年级单词库...')
  console.log(`湘少版1-5年级单词表共 ${xiangshaoGrade1to5Words.length} 个单词\n`)

  let insertCount = 0
  let updateCount = 0
  let skipCount = 0

  for (const wordData of xiangshaoGrade1to5Words) {
    // 检查单词是否已存在
    const { data: existingWord, error: checkError } = await client
      .from('words')
      .select('*')
      .eq('word', wordData.word)
      .single()

    if (checkError && checkError.code !== 'PGRST116') {
      console.error(`❌ 检查单词 ${wordData.word} 时出错:`, checkError.message)
      continue
    }

    if (existingWord) {
      // 单词已存在，跳过（因为六年级已经更新过）
      skipCount++
      continue
    } else {
      // 单词不存在，插入新单词
      const { error: insertError } = await client
        .from('words')
        .insert({
          id: generateUUID(),
          word: wordData.word,
          pronunciation: wordData.pronunciation,
          meaning: wordData.meaning,
          example_sentence: wordData.example_sentence,
          difficulty: wordData.difficulty,
          category: wordData.category,
          topic: wordData.topic,
        })

      if (insertError) {
        console.error(`❌ 插入单词 ${wordData.word} 失败:`, insertError.message)
      } else {
        console.log(`➕ 插入单词: ${wordData.word} ({${wordData.topic}})`)
        insertCount++
      }
    }
  }

  console.log('\n' + '='.repeat(60))
  console.log('更新完成！')
  console.log('='.repeat(60))
  console.log(`新增单词: ${insertCount} 个`)
  console.log(`跳过单词: ${skipCount} 个 (已存在)`)
  console.log(`处理总数: ${insertCount + skipCount} 个`)
  console.log('='.repeat(60))
}

updateGrade1to5Words()
  .then(() => {
    console.log('\n脚本执行完成')
    process.exit(0)
  })
  .catch((error) => {
    console.error('脚本执行失败:', error)
    process.exit(1)
  })
