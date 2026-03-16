import { View, Text } from '@tarojs/components'
import { useState, useEffect } from 'react'
import Taro, { useLoad } from '@tarojs/taro'
import { Volume2, BookOpen, Clock } from 'lucide-react-taro'
import { Network } from '@/network'
import type { FC } from 'react'

interface Word {
  id: string
  word: string
  pronunciation: string
  meaning: string
  exampleSentence: string
  difficulty: string
  category: string
}

const WordsPage: FC = () => {
  const [words, setWords] = useState<Word[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [playingWord, setPlayingWord] = useState<string | null>(null)
  const [playingExample, setPlayingExample] = useState<string | null>(null)

  useLoad(() => {
    loadWords()
  })

  useEffect(() => {
    loadWords()
  }, [filter])

  const loadWords = async () => {
    try {
      setLoading(true)
      const url = filter === 'all'
        ? '/api/words'
        : `/api/words?difficulty=${filter}`

      const res = await Network.request({ url })
      if (res.data?.data) {
        setWords(res.data.data)
      }
    } catch (error) {
      console.error('Failed to load words:', error)
    } finally {
      setLoading(false)
    }
  }

  const playAudio = async (word: string) => {
    try {
      setPlayingWord(word)

      const res = await Network.request({
        url: '/api/words/tts',
        method: 'POST',
        data: { text: word }
      })

      console.log('TTS Response:', res.data)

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
          audio.src = downloadRes.tempFilePath
          audio.onCanplay(() => {
            console.log('Audio can play, src:', audio.src)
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
            setPlayingWord(null)
          })
          audio.onEnded(() => {
            console.log('Audio ended')
            setPlayingWord(null)
            audio.destroy()
          })
          audio.onStop(() => {
            console.log('Audio stopped')
            setPlayingWord(null)
            audio.destroy()
          })
        } else {
          // H5 端直接使用远程 URL
          audio = Taro.createInnerAudioContext()
          audio.src = audioUrl
          audio.onCanplay(() => {
            console.log('Audio can play')
            audio.play()
          })
          audio.onPlay(() => {
            console.log('Audio playing')
          })
          audio.onError((err) => {
            console.error('Audio play error:', err)
            Taro.showToast({
              title: '播放失败',
              icon: 'none'
            })
            setPlayingWord(null)
          })
          audio.onEnded(() => {
            console.log('Audio ended')
            setPlayingWord(null)
            audio.destroy()
          })
          audio.onStop(() => {
            console.log('Audio stopped')
            setPlayingWord(null)
            audio.destroy()
          })
        }
      } else {
        console.error('No audio URL in response')
        Taro.showToast({
          title: '音频生成失败',
          icon: 'none'
        })
        setPlayingWord(null)
      }
    } catch (error) {
      console.error('Failed to play audio:', error)
      Taro.showToast({
        title: '播放失败',
        icon: 'none'
      })
      setPlayingWord(null)
    }
  }

  const playExampleAudio = async (example: string) => {
    try {
      setPlayingExample(example)

      const res = await Network.request({
        url: '/api/words/tts',
        method: 'POST',
        data: { text: example }
      })

      console.log('Example TTS Response:', res.data)

      if (res.data?.data?.audioUrl) {
        const audioUrl = res.data.data.audioUrl
        let audio: Taro.InnerAudioContext

        // 在微信小程序中，需要先下载音频文件到本地临时路径
        if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
          console.log('Downloading example audio for WeChat:', audioUrl)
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
          audio.src = downloadRes.tempFilePath
          audio.onCanplay(() => {
            console.log('Example audio can play, src:', audio.src)
            audio.play()
          })
          audio.onPlay(() => {
            console.log('Example audio playing, src:', audio.src)
          })
          audio.onError((err) => {
            console.error('Example audio play error:', err, 'src:', audio.src)
            Taro.showToast({
              title: '播放失败',
              icon: 'none'
            })
            setPlayingExample(null)
          })
          audio.onEnded(() => {
            console.log('Example audio ended')
            setPlayingExample(null)
            audio.destroy()
          })
          audio.onStop(() => {
            console.log('Example audio stopped')
            setPlayingExample(null)
            audio.destroy()
          })
        } else {
          // H5 端直接使用远程 URL
          audio = Taro.createInnerAudioContext()
          audio.src = audioUrl
          audio.onCanplay(() => {
            console.log('Example audio can play')
            audio.play()
          })
          audio.onPlay(() => {
            console.log('Example audio playing')
          })
          audio.onError((err) => {
            console.error('Example audio play error:', err)
            Taro.showToast({
              title: '播放失败',
              icon: 'none'
            })
            setPlayingExample(null)
          })
          audio.onEnded(() => {
            console.log('Example audio ended')
            setPlayingExample(null)
            audio.destroy()
          })
          audio.onStop(() => {
            console.log('Example audio stopped')
            setPlayingExample(null)
            audio.destroy()
          })
        }
      } else {
        console.error('No audio URL in response')
        Taro.showToast({
          title: '音频生成失败',
          icon: 'none'
        })
        setPlayingExample(null)
      }
    } catch (error) {
      console.error('Failed to play example audio:', error)
      Taro.showToast({
        title: '播放失败',
        icon: 'none'
      })
      setPlayingExample(null)
    }
  }

  const filters = [
    { key: 'all', label: '全部', color: 'bg-gray-100 text-gray-700' },
    { key: 'easy', label: '简单', color: 'bg-green-100 text-green-700' },
    { key: 'medium', label: '中等', color: 'bg-yellow-100 text-yellow-700' },
    { key: 'hard', label: '困难', color: 'bg-red-100 text-red-700' },
  ]

  if (loading) {
    return (
      <View className="flex flex-col bg-gray-50 p-4" style={{ height: '100vh' }}>
        <View className="flex items-center justify-center" style={{ flex: 1 }}>
          <View className="animate-spin rounded-full h-12 w-12 border-4 border-orange-200 border-t-orange-500"></View>
        </View>
      </View>
    )
  }

  return (
    <View className="flex flex-col bg-gray-50" style={{ height: '100vh' }}>
      <View className="p-4" style={{ flexShrink: 0 }}>
        <View className="flex items-center justify-between mb-4">
          <Text className="block text-2xl font-bold text-gray-800">单词学习</Text>
          <View className="flex items-center gap-2 bg-white rounded-full px-3 py-1 shadow-sm">
            <BookOpen size={16} color="#F97316" />
            <Text className="block text-sm font-semibold text-orange-500">{words.length}</Text>
          </View>
        </View>

        <View className="flex gap-2 mb-4 overflow-x-auto">
          {filters.map((item) => (
            <View
              key={item.key}
              onClick={() => setFilter(item.key)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                filter === item.key
                  ? `${item.color} border-2 border-orange-500`
                  : 'bg-white text-gray-600'
              }`}
            >
              <Text className="block">{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className="px-4 overflow-y-auto" style={{ flex: 1, paddingBottom: '5rem' }}>
        {words.length === 0 ? (
          <View className="flex flex-col items-center justify-center py-12">
            <View className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <BookOpen size={48} color="#9CA3AF" />
            </View>
            <Text className="block text-lg text-gray-500 mb-2">暂无单词</Text>
            <Text className="block text-sm text-gray-400">稍后再来看看吧～</Text>
          </View>
        ) : (
          words.map((word) => (
            <View
              key={word.id}
              className="bg-white rounded-2xl p-5 shadow-sm mb-3 border-l-4 border-orange-500"
            >
              <View className="flex items-start justify-between mb-3">
                <View className="flex-1">
                  <View className="flex items-center gap-3 mb-1">
                    <Text className="block text-2xl font-bold text-gray-800">{word.word}</Text>
                    <View
                      className={`w-8 h-8 rounded-full flex items-center justify-center active:scale-95 transition-transform ${
                        playingWord === word.word
                          ? 'bg-orange-500'
                          : 'bg-orange-100'
                      }`}
                      onClick={() => {
                        if (playingWord !== word.word) {
                          playAudio(word.word)
                        }
                      }}
                    >
                      <Volume2
                        size={16}
                        color={playingWord === word.word ? '#fff' : '#F97316'}
                        className={playingWord === word.word ? 'animate-pulse' : ''}
                      />
                    </View>
                  </View>
                  <Text className="block text-sm text-gray-500 mb-2">{word.pronunciation}</Text>
                  <Text className="block text-base text-gray-700 font-medium">{word.meaning}</Text>
                </View>
              </View>

              {word.exampleSentence && (
                <View className="bg-gray-50 rounded-xl p-3">
                  <View className="flex items-center justify-between mb-1">
                    <Text className="block text-xs text-gray-500">例句：</Text>
                    <View
                      className={`w-6 h-6 rounded-full flex items-center justify-center active:scale-95 transition-transform ${
                        playingExample === word.exampleSentence
                          ? 'bg-blue-500'
                          : 'bg-blue-100'
                      }`}
                      onClick={() => {
                        if (playingExample !== word.exampleSentence) {
                          playExampleAudio(word.exampleSentence)
                        }
                      }}
                    >
                      <Volume2
                        size={12}
                        color={playingExample === word.exampleSentence ? '#fff' : '#3B82F6'}
                        className={playingExample === word.exampleSentence ? 'animate-pulse' : ''}
                      />
                    </View>
                  </View>
                  <Text className="block text-sm text-gray-700">{word.exampleSentence}</Text>
                </View>
              )}

              <View className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <View className="flex items-center gap-1">
                  <Clock size={14} color="#9CA3AF" />
                  <Text className="block text-xs text-gray-400">{word.category}</Text>
                </View>
                <View
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    word.difficulty === 'easy'
                      ? 'bg-green-100 text-green-700'
                      : word.difficulty === 'medium'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}
                >
                  <Text className="block">
                    {word.difficulty === 'easy'
                      ? '简单'
                      : word.difficulty === 'medium'
                      ? '中等'
                      : '困难'}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  )
}

export default WordsPage
