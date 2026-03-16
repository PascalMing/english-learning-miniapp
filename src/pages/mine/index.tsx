import { View, Text } from '@tarojs/components'
import type { FC } from 'react'

const MinePage: FC = () => {
  return (
    <View className="flex flex-col bg-gray-50 p-4" style={{ height: '100vh' }}>
      <Text className="block text-2xl font-bold text-gray-800 mb-4">我的</Text>
      <View className="flex items-center justify-center" style={{ flex: 1 }}>
        <Text className="block text-gray-500">个人中心开发中...</Text>
      </View>
    </View>
  )
}

export default MinePage
