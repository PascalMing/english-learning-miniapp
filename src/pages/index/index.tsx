import { View, Text } from '@tarojs/components'
import { useLoad } from '@tarojs/taro'
import { BookOpen, Headphones, Mic, Sparkles, Clock } from 'lucide-react-taro'
import type { FC } from 'react'

const IndexPage: FC = () => {
  useLoad(() => {
    console.log('Home page loaded')
  })

  return (
    <View className="flex flex-col bg-gray-50" style={{ height: '100vh' }}>
      <View className="p-4" style={{ flexShrink: 0 }}>
        <Text className="block text-2xl font-bold text-gray-800 mb-2">欢迎回来！</Text>
        <Text className="block text-base text-gray-500">今天也要快乐学习英语哦～</Text>
      </View>

      <View className="px-4 mb-4">
        <View className="bg-gradient-to-r from-orange-500 to-yellow-400 rounded-2xl p-6 text-white">
          <View className="flex justify-between items-center mb-4">
            <View>
              <Text className="block text-sm font-medium opacity-90">今日学习</Text>
              <Text className="block text-3xl font-bold mt-1">15 分钟</Text>
            </View>
            <View className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Clock size={24} color="#fff" />
            </View>
          </View>
          <View className="flex gap-4">
            <View>
              <Text className="block text-xs opacity-80">掌握单词</Text>
              <Text className="block text-lg font-bold">12</Text>
            </View>
            <View>
              <Text className="block text-xs opacity-80">练习次数</Text>
              <Text className="block text-lg font-bold">5</Text>
            </View>
          </View>
        </View>
      </View>

      <View className="px-4 mb-4">
        <Text className="block text-lg font-semibold text-gray-800 mb-3">功能入口</Text>
        <View className="grid grid-cols-2 gap-3">
          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <View className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-3">
              <BookOpen size={24} color="#F97316" />
            </View>
            <Text className="block text-base font-semibold text-gray-800 mb-1">单词学习</Text>
            <Text className="block text-xs text-gray-500">掌握新单词</Text>
          </View>

          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <View className="w-12 h-12 bg-cyan-100 rounded-xl flex items-center justify-center mb-3">
              <Headphones size={24} color="#06B6D4" />
            </View>
            <Text className="block text-base font-semibold text-gray-800 mb-1">听力练习</Text>
            <Text className="block text-xs text-gray-500">提升听力</Text>
          </View>

          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <View className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-3">
              <Mic size={24} color="#22C55E" />
            </View>
            <Text className="block text-base font-semibold text-gray-800 mb-1">口语练习</Text>
            <Text className="block text-xs text-gray-500">开口说英语</Text>
          </View>

          <View className="bg-white rounded-2xl p-4 shadow-sm">
            <View className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-3">
              <Sparkles size={24} color="#A855F7" />
            </View>
            <Text className="block text-base font-semibold text-gray-800 mb-1">AI 助手</Text>
            <Text className="block text-xs text-gray-500">智能答疑</Text>
          </View>
        </View>
      </View>

      <View className="px-4 overflow-y-auto" style={{ flex: 1, paddingBottom: '5rem' }}>
        <View className="flex items-center justify-between mb-3">
          <Text className="block text-lg font-semibold text-gray-800">每日推荐</Text>
          <Text className="block text-sm text-orange-500">查看全部</Text>
        </View>

        <View className="bg-white rounded-2xl p-4 shadow-sm border-l-4 border-orange-500">
          <View className="flex items-start gap-3">
            <View className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
              <Text className="block text-orange-500 font-bold">A</Text>
            </View>
            <View className="flex-1">
              <View className="flex items-center gap-2 mb-1">
                <Text className="block text-lg font-bold text-gray-800">Apple</Text>
                <Text className="block text-sm text-gray-500">/ˈæpl/</Text>
              </View>
              <Text className="block text-sm text-gray-600 mb-2">苹果</Text>
              <View className="bg-gray-50 rounded-lg p-2">
                <Text className="block text-xs text-gray-500">例句：</Text>
                <Text className="block text-sm">I like to eat apples.</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  )
}

export default IndexPage
