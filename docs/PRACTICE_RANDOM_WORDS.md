# 从单词词库随机生成练习题目

## 功能概述

听力练习和口语练习现在可以从单词词库中随机提取题目，不再使用固定的测试数据。这样可以让练习内容更加丰富和多样化。

## 后端实现

### 1. 新增接口

**接口路径**：`GET /api/words/practice-questions`

**请求参数**：
- `type`: 练习类型（`listening` | `speaking`）
- `count`: 返回题目数量（可选，默认 5）

**请求示例**：
```bash
# 获取听力练习题目
curl -X GET "http://localhost:3000/api/words/practice-questions?type=listening&count=5"

# 获取口语练习题目
curl -X GET "http://localhost:3000/api/words/practice-questions?type=speaking&count=5"
```

**响应示例**：

**听力练习响应**：
```json
{
  "code": 200,
  "msg": "Success",
  "data": [
    {
      "id": "ab22fece-781d-4ebc-9713-d07606388732",
      "word": "answering_the_phone",
      "type": "listening",
      "question": "What word is mentioned?",
      "options": ["answering_the_phone", "march", "watched", "arm"],
      "correctAnswer": "answering_the_phone",
      "meaning": "接电话",
      "difficulty": "medium",
      "audioText": "answering_the_phone"
    }
  ]
}
```

**口语练习响应**：
```json
{
  "code": 200,
  "msg": "Success",
  "data": [
    {
      "id": "4b6cd51c-f222-49bb-ae0c-7e4ba3a17ecd",
      "word": "shorts_clothes",
      "type": "speaking",
      "question": "Say this word aloud",
      "example": "短裤",
      "meaning": "短裤",
      "difficulty": "medium",
      "audioText": "shorts_clothes"
    }
  ]
}
```

### 2. 后端代码实现

**WordsService** (`server/src/words/words.service.ts`)：

```typescript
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
        type: 'listening',
        question: 'What word is mentioned?',
        options,
        correctAnswer: word.word,
        meaning: word.meaning,
        difficulty: word.difficulty,
        audioText: word.word
      }
    } else {
      // 口语练习：生成朗读题
      return {
        id: word.id,
        word: word.word,
        type: 'speaking',
        question: 'Say this word aloud',
        example: word.meaning,
        meaning: word.meaning,
        difficulty: word.difficulty,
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
```

**WordsController** (`server/src/words/words.controller.ts`)：

```typescript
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
```

## 前端实现

### 1. 修改数据加载逻辑

**修改前**（固定测试数据）：
```typescript
const loadQuestions = () => {
  const allQuestions: PracticeItem[] = [
    {
      id: '1',
      word: 'Apple',
      type: 'listening',
      // ...
    }
  ]

  const filteredQuestions = allQuestions.filter(q => q.type === activeTab)
  setQuestions(filteredQuestions)
}
```

**修改后**（从后端获取）：
```typescript
const loadQuestions = async () => {
  try {
    // 从后端获取随机练习题目
    const res = await Network.request({
      url: '/api/words/practice-questions',
      method: 'GET',
      data: {
        type: activeTab,
        count: 10
      }
    })

    console.log('Practice questions response:', res.data)

    if (res.data?.data) {
      const questions = res.data.data
      setQuestions(questions)
      setCurrentQuestion(0)
      resetQuestion()
    }
  } catch (error) {
    console.error('Failed to load practice questions:', error)
    // 如果接口调用失败，使用默认的测试数据
    // ...
  }
}
```

### 2. 容错处理

如果接口调用失败，会自动使用默认的测试数据，确保功能可用。

## 题目生成逻辑

### 听力练习

1. 从词库中随机选择 `count` 个单词
2. 对每个单词：
   - 从其他单词中随机选择 3 个干扰项
   - 将正确答案和干扰项混合，打乱顺序
   - 生成选择题

### 口语练习

1. 从词库中随机选择 `count` 个单词
2. 对每个单词：
   - 使用单词的释义作为提示（example）
   - 生成朗读题

## 技术要点

### 1. 随机打乱数组

```typescript
const shuffledWords = words.sort(() => Math.random() - 0.5)
```

### 2. 生成干扰项

```typescript
const otherWords = words
  .filter(w => w.id !== word.id)
  .sort(() => Math.random() - 0.5)
  .slice(0, 3)
```

### 3. 打乱选项顺序

```typescript
const options = [...otherWords.map(w => w.word), word.word]
  .sort(() => Math.random() - 0.5)
```

### 4. 异步数据加载

```typescript
const loadQuestions = async () => {
  try {
    const res = await Network.request({
      url: '/api/words/practice-questions',
      method: 'GET',
      data: {
        type: activeTab,
        count: 10
      }
    })

    if (res.data?.data) {
      setQuestions(res.data.data)
    }
  } catch (error) {
    console.error('Failed to load:', error)
    // 使用默认数据
  }
}
```

## 优势

### 1. 动态内容
- 每次练习都可以获得不同的题目
- 避免重复练习相同的单词
- 提高学习的趣味性

### 2. 可扩展性
- 词库可以随时添加新单词
- 题目数量不受限制
- 可以支持多种练习类型

### 3. 个性化
- 可以根据用户水平生成不同难度的题目
- 可以根据用户学习记录推荐单词
- 可以实现自适应练习

### 4. 数据一致性
- 单词学习和练习使用同一数据源
- 确保练习内容与学习内容一致
- 便于跟踪学习进度

## 测试验证

### 1. 测试听力练习

```bash
# 测试接口
curl -X GET "http://localhost:3000/api/words/practice-questions?type=listening&count=5"

# 验证：
# - 返回 5 个听力练习题目
# - 每个题目有 4 个选项
# - 选项已打乱
# - correctAnswer 正确
```

### 2. 测试口语练习

```bash
# 测试接口
curl -X GET "http://localhost:3000/api/words/practice-questions?type=speaking&count=5"

# 验证：
# - 返回 5 个口语练习题目
# - 每个题目有 example 提示
# - meaning 正确
```

### 3. 测试前端

1. 打开练习页面
2. 切换到听力练习
3. 查看题目是否从词库加载
4. 切换到口语练习
5. 查看题目是否从词库加载
6. 多次刷新，验证题目是否随机

## 未来优化

### 1. 难度自适应
- 根据用户水平调整题目难度
- 初级用户主要推送简单单词
- 高级用户主要推送困难单词

### 2. 学习记录推荐
- 根据用户学习记录推荐单词
- 优先练习用户记不住的单词
- 复习已学过的单词

### 3. 智能出题
- 根据用户错误类型调整题目
- 语音识别错误的单词增加练习次数
- 选择题错误的单词增加听力练习

### 4. 统计分析
- 记录用户的练习数据
- 分析用户的薄弱环节
- 生成个性化学习报告

## 更新时间

2026-03-16
