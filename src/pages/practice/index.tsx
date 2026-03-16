import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect, useRef } from 'react'
import { Headphones, Mic, Play, RotateCcw, ChevronRight, Check, X } from 'lucide-react-taro'
import { Network } from '@/network'
import type { FC } from 'react'
import type { InnerAudioContext } from '@tarojs/taro'

interface PracticeItem {
  id: string
  word: string
  type: 'listening' | 'speaking'
  question: string
  options?: string[]
  correctAnswer?: string
  example?: string
  meaning?: string
  difficulty: string
  audioText: string
  pronunciation?: string
}

const PracticePage: FC = () => {
  const [activeTab, setActiveTab] = useState<'listening' | 'speaking'>('listening')
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recognitionResult, setRecognitionResult] = useState<string | null>(null)
  const [recognitionScore, setRecognitionScore] = useState<number | null>(null)
  const [showChinese, setShowChinese] = useState(false)
  const [questions, setQuestions] = useState<PracticeItem[]>([])
  const [loading, setLoading] = useState(false)

  // 新增：单元选择和学习进度状态
  const [topics, setTopics] = useState<{ name: string; count: number }[]>([])
  const [selectedTopic, setSelectedTopic] = useState<string>('')
  const [showTopicModal, setShowTopicModal] = useState(false)
  const [learningProgress, setLearningProgress] = useState<{
    totalWords: number
    learnedWords: number
    learnedPercentage: number
    overallAccuracy: number
  } | null>(null)

  // 使用 ref 保存 audio 实例，防止多次点击导致多个音频同时播放
  const audioRef = useRef<InnerAudioContext | null>(null)

  useEffect(() => {
    loadQuestions()
    loadTopics()
    loadLearningProgress()

    // 组件卸载时清理音频实例
    return () => {
      if (audioRef.current) {
        audioRef.current.stop()
        audioRef.current.destroy()
        audioRef.current = null
      }
    }
  }, [activeTab, selectedTopic])

  const loadQuestions = async () => {
    try {
      setLoading(true)

      // 从后端获取随机练习题目
      const res = await Network.request({
        url: '/api/words/practice-questions',
        method: 'GET',
        data: {
          type: activeTab,
          count: 10,
          topic: selectedTopic || undefined
        }
      })

      console.log('Practice questions response:', res.data)

      if (res.data?.data) {
        const loadedQuestions = res.data.data
        console.log('Loaded questions:', loadedQuestions)
        if (loadedQuestions.length > 0) {
          console.log('First question pronunciation:', loadedQuestions[0].pronunciation)
        }
        setQuestions(loadedQuestions)
        setCurrentQuestion(0)
        resetQuestion()
      }
    } catch (error) {
      console.error('Failed to load practice questions:', error)
      // 如果接口调用失败，使用默认的测试数据
      const allQuestions: PracticeItem[] = [
        {
          id: '1',
          word: 'Apple',
          type: 'listening',
          question: 'What fruit is mentioned?',
          options: ['Apple', 'Orange', 'Banana', 'Pear'],
          correctAnswer: 'Apple',
          meaning: '苹果',
          pronunciation: '/ˈæpl/',
          difficulty: 'easy',
          audioText: 'Apple'
        },
        {
          id: '2',
          word: 'Beautiful',
          type: 'listening',
          question: 'Which word describes something very good-looking?',
          options: ['Ugly', 'Beautiful', 'Small', 'Big'],
          correctAnswer: 'Beautiful',
          meaning: '美丽的',
          pronunciation: '/ˈbjuːtɪfl/',
          difficulty: 'medium',
          audioText: 'Beautiful'
        },
        {
          id: '3',
          word: 'Environment',
          type: 'listening',
          question: 'What word refers to our natural surroundings?',
          options: ['House', 'Environment', 'Car', 'Phone'],
          correctAnswer: 'Environment',
          meaning: '环境',
          pronunciation: '/ɪnˈvaɪrənmənt/',
          difficulty: 'hard',
          audioText: 'Environment'
        },
        {
          id: '4',
          word: 'Hello',
          type: 'speaking',
          question: 'Say this word aloud',
          example: 'A common greeting',
          meaning: '你好',
          pronunciation: '/həˈləʊ/',
          difficulty: 'easy',
          audioText: 'Hello'
        },
        {
          id: '5',
          word: 'Computer',
          type: 'speaking',
          question: 'Say this word aloud',
          example: 'An electronic device for work and study',
          meaning: '电脑',
          pronunciation: '/kəmˈpjuːtə/',
          difficulty: 'medium',
          audioText: 'Computer'
        },
        {
          id: '6',
          word: 'Temperature',
          type: 'speaking',
          question: 'Say this word aloud',
          example: 'How hot or cold something is',
          meaning: '温度',
          pronunciation: '/ˈtemprətʃə/',
          difficulty: 'hard',
          audioText: 'Temperature'
        }
      ]

      const filteredQuestions = allQuestions.filter(q => q.type === activeTab)
      setQuestions(filteredQuestions)
      setCurrentQuestion(0)
      resetQuestion()
    } finally {
      setLoading(false)
    }
  }

  const resetQuestion = () => {
    setSelectedAnswer(null)
    setShowResult(false)
    setRecognitionResult(null)
    setRecognitionScore(null)
    setIsPlaying(false)
    setIsRecording(false)
    setShowChinese(false)

    // 停止并销毁音频实例
    if (audioRef.current) {
      audioRef.current.stop()
      audioRef.current.destroy()
      audioRef.current = null
    }
  }

  const playAudio = async () => {
    // 防止重复点击：如果正在播放或正在请求音频，直接返回
    if (isPlaying) {
      console.log('Audio is already playing, ignoring click')
      return
    }

    try {
      // 停止并销毁之前的音频实例
      if (audioRef.current) {
        console.log('Destroying previous audio instance')
        audioRef.current.stop()
        audioRef.current.destroy()
        audioRef.current = null
      }

      setIsPlaying(true)

      const res = await Network.request({
        url: '/api/words/tts',
        method: 'POST',
        data: { text: questions[currentQuestion].audioText }
      })

      console.log('TTS Response (practice):', res.data)

      if (res.data?.data?.audioUrl) {
        const audioUrl = res.data.data.audioUrl
        let audio: Taro.InnerAudioContext

        // 在微信小程序中，需要先下载音频文件到本地临时路径
        if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
          console.log('Downloading audio file for WeChat:', audioUrl)
          const downloadRes = await Network.downloadFile({
            url: audioUrl,
            success: (downloadSuccessRes) => {
              console.log('Download success, tempFilePath:', downloadSuccessRes.tempFilePath)
            },
            fail: (err) => {
              console.error('Download failed:', err)
              throw new Error('音频下载失败')
            }
          })

          if (!downloadRes.tempFilePath) {
            throw new Error('音频下载失败，未获取到临时文件路径')
          }

          // 创建新的音频实例，使用本地临时路径
          audio = Taro.createInnerAudioContext()
          audioRef.current = audio
          audio.src = downloadRes.tempFilePath
        } else {
          // H5 端直接使用远程 URL
          audio = Taro.createInnerAudioContext()
          audioRef.current = audio
          audio.src = audioUrl
        }

        audio.onCanplay(() => {
          console.log('Audio can play, src:', audio.src)
          // 直接播放，不做额外的状态检查
          audio.play()
        })

        audio.onPlay(() => {
          console.log('Audio playing, src:', audio.src)
        })

        audio.onError((err) => {
          console.error('Audio play error:', err, 'src:', audio.src)
          Taro.showToast({
            title: '播放失败',
            icon: 'none'
          })
          setIsPlaying(false)
          if (audioRef.current) {
            audioRef.current.destroy()
            audioRef.current = null
          }
        })

        audio.onEnded(() => {
          console.log('Audio ended')
          setIsPlaying(false)
          if (audioRef.current) {
            audioRef.current.destroy()
            audioRef.current = null
          }
        })

        audio.onStop(() => {
          console.log('Audio stopped')
          setIsPlaying(false)
          if (audioRef.current) {
            audioRef.current.destroy()
            audioRef.current = null
          }
        })
      } else {
        console.error('No audio URL in response')
        Taro.showToast({
          title: '音频生成失败',
          icon: 'none'
        })
        setIsPlaying(false)
      }
    } catch (error) {
      console.error('Failed to play audio:', error)
      Taro.showToast({
        title: '播放失败',
        icon: 'none'
      })
      setIsPlaying(false)
      if (audioRef.current) {
        audioRef.current.destroy()
        audioRef.current = null
      }
    }
  }

  const selectAnswer = (answer: string) => {
    if (showResult) return

    setSelectedAnswer(answer)
    setShowResult(true)

    const isCorrect = answer === questions[currentQuestion].correctAnswer
    savePracticeRecord(isCorrect, answer)
  }

  const startRecording = () => {
    const isWeapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP

    if (!isWeapp) {
      Taro.showToast({
        title: '录音功能仅在小程序中可用',
        icon: 'none'
      })
      return
    }

    const recorderManager = Taro.getRecorderManager()

    recorderManager.onStart(() => {
      setIsRecording(true)
    })

    recorderManager.onStop(async (res) => {
      setIsRecording(false)
      await uploadAudioForRecognition(res.tempFilePath)
    })

    recorderManager.start({
      format: 'mp3',
      duration: 10000
    })
  }

  const stopRecording = () => {
    const recorderManager = Taro.getRecorderManager()
    recorderManager.stop()
  }

  const uploadAudioForRecognition = async (tempFilePath: string) => {
    try {
      Taro.showLoading({ title: '识别中...' })

      const res = await Network.uploadFile({
        url: '/api/practice/asr',
        filePath: tempFilePath,
        name: 'audio'
      })

      const result = JSON.parse(res.data)
      if (result.code === 200 && result.data) {
        setRecognitionResult(result.data.text)

        const correctWord = questions[currentQuestion].word.toLowerCase()
        const recognizedText = result.data.text.toLowerCase()
        const isCorrect = recognizedText.includes(correctWord)

        setRecognitionScore(isCorrect ? 100 : 0)
        savePracticeRecord(isCorrect, result.data.text)

        // 答对后自动跳转到下一题
        if (isCorrect) {
          Taro.showToast({
            title: '回答正确！',
            icon: 'success',
            duration: 1500
          })

          // 延迟1.5秒后跳转到下一题
          setTimeout(() => {
            if (currentQuestion < questions.length - 1) {
              setCurrentQuestion(currentQuestion + 1)
              resetQuestion()
            } else {
              Taro.showToast({
                title: '练习完成！',
                icon: 'success'
              })
            }
          }, 1500)
        }
      }
    } catch (error) {
      console.error('Failed to recognize audio:', error)
      Taro.showToast({
        title: '识别失败，请重试',
        icon: 'none'
      })
    } finally {
      Taro.hideLoading()
    }
  }

  const savePracticeRecord = async (isCorrect: boolean, userAnswer: string) => {
    try {
      // 保存学习进度到新的进度表
      await Network.request({
        url: '/api/words/word-progress',
        method: 'POST',
        data: {
          userId: 'user123',
          wordId: questions[currentQuestion].id,
          isCorrect
        }
      })

      // 保存旧的练习记录（向后兼容）
      await Network.request({
        url: '/api/practice/record',
        method: 'POST',
        data: {
          userId: 'user123',
          word: questions[currentQuestion].word,
          practiceType: activeTab,
          isCorrect,
          userAnswer
        }
      })

      // 刷新学习进度
      loadLearningProgress()
    } catch (error) {
      console.error('Failed to save practice record:', error)
    }
  }

  const loadTopics = async () => {
    try {
      const res = await Network.request({
        url: '/api/words/topics',
        method: 'GET'
      })

      if (res.data?.data) {
        setTopics(res.data.data)
      }
    } catch (error) {
      console.error('Failed to load topics:', error)
    }
  }

  const loadLearningProgress = async () => {
    try {
      const res = await Network.request({
        url: '/api/words/word-progress',
        method: 'GET',
        data: {
          userId: 'user123',
          topic: selectedTopic || undefined
        }
      })

      if (res.data?.data?.summary) {
        setLearningProgress(res.data.data.summary)
      }
    } catch (error) {
      console.error('Failed to load learning progress:', error)
    }
  }

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
      resetQuestion()
    } else {
      Taro.showToast({
        title: '练习完成！',
        icon: 'success'
      })
    }
  }

  const restartPractice = () => {
    setCurrentQuestion(0)
    resetQuestion()
  }

  if (questions.length === 0) {
    return (
      <View className="flex flex-col bg-gray-50 p-4" style={{ height: '100vh' }}>
        <Text className="block text-2xl font-bold text-gray-800 mb-4">练习中心</Text>
        <View className="flex items-center justify-center" style={{ flex: 1 }}>
          <Text className="block text-gray-500">加载中...</Text>
        </View>
      </View>
    )
  }

  const currentQ = questions[currentQuestion]

  return (
    <View className="flex flex-col bg-gray-50" style={{ height: '100vh' }}>
      <View className="p-4 bg-white shadow-sm" style={{ flexShrink: 0 }}>
        <View className="flex items-center justify-between mb-4">
          <Text className="block text-2xl font-bold text-gray-800">练习中心</Text>
          <View className="flex items-center gap-2 bg-orange-100 rounded-full px-3 py-1">
            <Text className="block text-sm font-semibold text-orange-600">
              {currentQuestion + 1} / {questions.length}
            </Text>
          </View>
        </View>

        {/* 学习进度显示 */}
        {learningProgress && (
          <View className="bg-gradient-to-r from-orange-50 to-blue-50 rounded-xl p-4 mb-4">
            <View className="flex items-center justify-between mb-3">
              <Text className="block text-sm font-semibold text-gray-700">学习进度</Text>
              <Text className="block text-xs text-gray-500">
                已学习 {learningProgress.learnedWords} / {learningProgress.totalWords} 个单词
              </Text>
            </View>
            <View className="w-full bg-gray-200 rounded-full h-2 mb-2">
              <View
                className="bg-orange-500 h-2 rounded-full transition-all"
                style={{ width: `${learningProgress.learnedPercentage}%` }}
              ></View>
            </View>
            <View className="flex items-center justify-between">
              <View className="flex items-center gap-2">
                <Text className="block text-xs text-gray-500">正确率</Text>
                <Text className="block text-sm font-bold text-green-600">
                  {learningProgress.overallAccuracy}%
                </Text>
              </View>
              <Text className="block text-xs text-gray-500">
                进度 {Math.round(learningProgress.learnedPercentage)}%
              </Text>
            </View>
          </View>
        )}

        {/* 单元选择器 */}
        <View className="flex items-center gap-2 mb-4">
          <Text className="block text-sm text-gray-600">当前单元：</Text>
          <View
            onClick={() => setShowTopicModal(true)}
            className="flex-1 bg-gray-50 rounded-lg px-4 py-2 flex items-center justify-between active:scale-95 transition-transform"
          >
            <Text className="block text-sm font-medium text-gray-800">
              {selectedTopic || '全部单词'}
            </Text>
            <ChevronRight size={16} color="#6B7280" />
          </View>
        </View>

        <View className="flex gap-2">
          <View
            onClick={() => setActiveTab('listening')}
            className={`flex-1 py-2 rounded-xl text-center transition-all ${
              activeTab === 'listening'
                ? 'bg-orange-500 text-white'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <View className="flex items-center justify-center gap-1">
              <Headphones size={16} />
              <Text className="block text-sm font-medium">听力练习</Text>
            </View>
          </View>
          <View
            onClick={() => setActiveTab('speaking')}
            className={`flex-1 py-2 rounded-xl text-center transition-all ${
              activeTab === 'speaking'
                ? 'bg-orange-500 text-white'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <View className="flex items-center justify-center gap-1">
              <Mic size={16} />
              <Text className="block text-sm font-medium">口语练习</Text>
            </View>
          </View>
        </View>
      </View>

      <View className="p-4 overflow-y-auto" style={{ flex: 1, paddingBottom: '6rem' }}>
        {/* 加载状态 */}
        {loading ? (
          <View className="flex flex-col items-center justify-center" style={{ minHeight: '300px' }}>
            <View className="animate-spin rounded-full h-12 w-12 border-4 border-orange-200 border-t-orange-500 mb-4"></View>
            <Text className="block text-gray-500">加载练习题目...</Text>
          </View>
        ) : questions.length === 0 ? (
          /* 空状态 */
          <View className="flex flex-col items-center justify-center" style={{ minHeight: '300px' }}>
            <View className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Headphones size={48} color="#9CA3AF" />
            </View>
            <Text className="block text-lg text-gray-500 mb-2">暂无练习题目</Text>
            <Text className="block text-sm text-gray-400">请先添加单词到词库</Text>
          </View>
        ) : (
          /* 题目内容 */
          <>
            {/* 难度标签和重新开始按钮 */}
            <View className="flex items-center justify-between mb-4">
              <View
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  currentQ.difficulty === 'easy'
                    ? 'bg-green-100 text-green-700'
                    : currentQ.difficulty === 'medium'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                <Text className="block">
                  {currentQ.difficulty === 'easy'
                    ? '简单'
                    : currentQ.difficulty === 'medium'
                    ? '中等'
                    : '困难'}
                </Text>
              </View>
              {showResult && (
                <View
                  onClick={restartPractice}
                  className="flex items-center gap-1 text-gray-500 active:scale-95 transition-transform"
                >
              <RotateCcw size={14} />
              <Text className="block text-xs">重新开始</Text>
            </View>
          )}
        </View>

        {activeTab === 'listening' ? (
          /* 听力练习内容 */
          <View className="bg-white rounded-2xl p-6 shadow-sm mb-4">
            <Text className="block text-lg font-semibold text-gray-800 mb-6">
              {currentQ.question}
            </Text>

            <View className="flex items-center justify-center mb-6">
              <View
                onClick={playAudio}
                className={`w-20 h-20 rounded-full flex items-center justify-center active:scale-95 transition-transform ${
                  isPlaying ? 'bg-orange-300' : 'bg-orange-500'
                }`}
              >
                <Play size={32} color="#fff" />
              </View>
            </View>

            {currentQ.options && (
              <View className="space-y-3">
                {currentQ.options.map((option, index) => (
                  <View
                    key={index}
                    onClick={() => selectAnswer(option)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedAnswer === option
                        ? showResult
                          ? option === currentQ.correctAnswer
                            ? 'border-green-500 bg-green-50'
                            : 'border-red-500 bg-red-50'
                          : 'border-orange-500 bg-orange-50'
                        : 'border-gray-200 bg-gray-50'
                    }`}
                  >
                    <View className="flex items-center justify-between">
                      <View className="flex items-center gap-3">
                        <View
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            selectedAnswer === option
                              ? option === currentQ.correctAnswer
                                ? 'bg-green-500'
                                : 'bg-red-500'
                              : 'bg-gray-300'
                          }`}
                        >
                          <Text className="block text-sm font-medium text-white">
                            {String.fromCharCode(65 + index)}
                          </Text>
                        </View>
                        <Text className="block text-base font-medium text-gray-800">
                          {option}
                        </Text>
                      </View>
                      {showResult && option === currentQ.correctAnswer && (
                        <Check size={24} color="#22C55E" strokeWidth={4} />
                      )}
                    </View>
                  </View>
                ))}
              </View>
            )}

            {showResult && (
              <View className="mt-6">
                <View
                  onClick={nextQuestion}
                  className="bg-orange-500 text-white rounded-xl py-3 px-6 text-center active:scale-95 transition-transform"
                >
                  {currentQuestion < questions.length - 1 ? (
                    <View className="flex items-center justify-center gap-2">
                      <Text className="block font-semibold">下一题</Text>
                      <ChevronRight size={20} />
                    </View>
                  ) : (
                    <Text className="block font-semibold">完成练习</Text>
                  )}
                </View>
              </View>
            )}
          </View>
        ) : (
          /* 口语练习内容 - 独立布局 */
          <View>
            {/* 蓝色单词显示区域 - 独立卡片 */}
            <View className="bg-blue-50 rounded-2xl p-6 shadow-sm mb-4">
              <Text className="block text-lg font-semibold text-gray-800 mb-6">
                {currentQ.question}
              </Text>

              <View className="flex items-center justify-center gap-4">
                <Text className="block text-3xl font-bold text-blue-600">
                  {currentQ.word}
                </Text>
                {/* 播放按钮 */}
                <View
                  onClick={playAudio}
                  className={`w-14 h-14 rounded-full flex items-center justify-center active:scale-95 transition-transform ${
                    isPlaying ? 'bg-blue-300' : 'bg-blue-500'
                  }`}
                  style={{ flexShrink: 0 }}
                >
                  <Play size={24} color="#fff" />
                </View>
              </View>

              {/* 点击显示中文和音标 */}
              <View
                onClick={() => setShowChinese(!showChinese)}
                className="mt-6 text-center active:opacity-70 transition-opacity"
              >
                {showChinese ? (
                  <View>
                    <Text className="block text-base text-blue-500 mb-2">{currentQ.meaning}</Text>
                    {currentQ.pronunciation ? (
                      <Text className="block text-base text-blue-600 font-medium">
                        {currentQ.pronunciation}
                      </Text>
                    ) : (
                      <Text className="block text-sm text-gray-400">暂无音标 (pronunciation: {String(currentQ.pronunciation)})</Text>
                    )}
                  </View>
                ) : (
                  <Text className="block text-base text-blue-500">点击查看中文释义</Text>
                )}
              </View>
            </View>

            {/* 提示信息区域 - 独立卡片 */}
            <View className="bg-white rounded-2xl p-6 shadow-sm mb-4">
              <View className="bg-gray-50 rounded-xl p-4">
                <Text className="block text-sm text-gray-500 mb-2">提示：</Text>
                <Text className="block text-base text-gray-700">{currentQ.example}</Text>
              </View>

              {/* 录音区域 */}
              <View className="flex flex-col items-center gap-4 mt-6">
                {!recognitionResult ? (
                  <>
                    <View
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`w-24 h-24 rounded-full flex items-center justify-center active:scale-95 transition-transform ${
                        isRecording ? 'bg-red-500' : 'bg-cyan-500'
                      }`}
                      style={{ flexShrink: 0 }}
                    >
                      <Mic size={40} color="#fff" />
                    </View>
                    <Text className="block text-sm text-gray-500">
                      {isRecording ? '点击停止录音' : '点击开始录音'}
                    </Text>
                  </>
                ) : recognitionScore === 100 ? (
                  /* 答对：显示成功提示，自动跳转 */
                  <View className="flex flex-col items-center gap-4">
                    <View className="bg-green-50 rounded-full w-24 h-24 flex items-center justify-center">
                      <Check size={48} color="#22C55E" strokeWidth={3} />
                    </View>
                    <Text className="block text-lg font-semibold text-green-600">发音准确！</Text>
                    <Text className="block text-sm text-gray-500">自动跳转下一题...</Text>
                  </View>
                ) : (
                  /* 答错：显示错误提示和重新测试按钮 */
                  <View className="w-full">
                    <View className="bg-gray-50 rounded-xl p-4 mb-4">
                      <Text className="block text-sm text-gray-500 mb-2">识别结果：</Text>
                      <Text className="block text-lg font-semibold text-gray-800">
                        {recognitionResult}
                      </Text>
                    </View>

                    <View className="flex items-center justify-center gap-2 mb-4">
                      <View className="flex items-center gap-2 text-red-600">
                        <X size={24} color="#EF4444" strokeWidth={4} />
                        <Text className="block text-base font-semibold">请再试一次</Text>
                      </View>
                    </View>

                    {/* 重新测试按钮 */}
                    <View
                      onClick={() => {
                        setRecognitionResult(null)
                        setRecognitionScore(null)
                      }}
                      className="bg-orange-500 text-white rounded-xl py-3 px-6 text-center active:scale-95 transition-transform"
                    >
                      <Text className="block font-semibold">重新测试</Text>
                    </View>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}
          </>
        )}
      </View>

      {/* 单元选择模态框 */}
      {showTopicModal && (
        <View
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end"
          onClick={() => setShowTopicModal(false)}
        >
          <View
            className="bg-white rounded-t-3xl p-4 w-full"
            style={{ paddingBottom: '50px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <View className="flex items-center justify-between mb-4">
              <Text className="block text-lg font-bold text-gray-800">选择单元</Text>
              <View
                onClick={() => setShowTopicModal(false)}
                className="w-8 h-8 flex items-center justify-center active:scale-95 transition-transform"
              >
                <X size={20} color="#6B7280" />
              </View>
            </View>

            <View className="space-y-2 max-h-[60vh] overflow-y-auto">
              {/* 全部选项 */}
              <View
                onClick={() => {
                  setSelectedTopic('')
                  setShowTopicModal(false)
                }}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedTopic === ''
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <View className="flex items-center justify-between">
                  <View className="flex items-center gap-3">
                    <View
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        selectedTopic === ''
                          ? 'border-orange-500 bg-orange-500'
                          : 'border-gray-300'
                      }`}
                    >
                      {selectedTopic === '' && (
                        <View className="w-3 h-3 bg-white rounded-full"></View>
                      )}
                    </View>
                    <Text className="block text-base font-medium text-gray-800">全部单词</Text>
                  </View>
                </View>
              </View>

              {/* 各个单元 */}
              {topics.map((topic) => (
                <View
                  key={topic.name}
                  onClick={() => {
                    setSelectedTopic(topic.name)
                    setShowTopicModal(false)
                  }}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    selectedTopic === topic.name
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 bg-gray-50'
                  }`}
                >
                  <View className="flex items-center justify-between">
                    <View className="flex items-center gap-3">
                      <View
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          selectedTopic === topic.name
                            ? 'border-orange-500 bg-orange-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {selectedTopic === topic.name && (
                          <View className="w-3 h-3 bg-white rounded-full"></View>
                        )}
                      </View>
                      <Text className="block text-base font-medium text-gray-800">
                        {topic.name}
                      </Text>
                    </View>
                    <View className="bg-gray-200 px-3 py-1 rounded-full">
                      <Text className="block text-xs text-gray-600">{topic.count} 个单词</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

export default PracticePage
