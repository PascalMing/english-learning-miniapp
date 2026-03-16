# 小学六年级英语学习应用设计指南

## 1. 品牌定位

**应用名称**：英语乐园 (English Fun Zone)

**设计风格**：
- 儿童友好、活泼有趣
- 色彩丰富、视觉吸引力强
- 简单易懂、操作直观
- 鼓励学习、游戏化体验

**目标用户**：小学六年级学生（11-12岁）

## 2. 配色方案

### 主色板
- **主色（橙红色）**：`bg-orange-500` (`#F97316`) - 活力、热情、学习动力
- **辅助色（青色）**：`bg-cyan-500` (`#06B6D4`) - 清新、专注
- **强调色（黄色）**：`bg-yellow-400` (`#FACC15`) - 奖励、高亮

### 中性色
- **主背景**：`bg-gray-50` (`#F9FAFB`) - 柔和护眼
- **卡片背景**：`bg-white` (`#FFFFFF`) - 清晰干净
- **主要文字**：`text-gray-800` (`#1F2937`) - 易读性好
- **次要文字**：`text-gray-500` (`#6B7280`) - 辅助说明

### 语义色
- **成功**：`bg-green-500` (`#22C55E`) - 答对、完成
- **错误**：`bg-red-500` (`#EF4444`) - 答错、提示
- **警告**：`bg-amber-500` (`#F59E0B`) - 温馨提示

## 3. 字体规范

- **大标题**：`text-2xl font-bold` - 页面标题、功能区块
- **中标题**：`text-xl font-semibold` - 卡片标题、章节名称
- **正文**：`text-base` - 主要内容、说明文字
- **小字**：`text-sm text-gray-500` - 辅助说明、标签
- **微字**：`text-xs text-gray-400` - 时间、计数等

## 4. 间距系统

- **页面边距**：`p-4` - 全局页面内边距
- **卡片内边距**：`p-4` 或 `p-6` - 卡片内容间距
- **卡片外边距**：`mb-4` 或 `mb-6` - 卡片之间间距
- **组件间距**：`gap-3` 或 `gap-4` - Flex/Grid 子元素间距
- **按钮内边距**：`py-3 px-6` - 按钮点击区域

## 5. 组件规范

### 5.1 按钮样式

**主按钮（橙红色）**
```tsx
<View className="bg-orange-500 text-white rounded-2xl py-3 px-6 text-center active:scale-95 transition-transform">
  <Text className="font-semibold">开始学习</Text>
</View>
```

**次按钮（白色边框）**
```tsx
<View className="bg-white border-2 border-orange-500 text-orange-500 rounded-2xl py-3 px-6 text-center">
  <Text className="font-semibold">查看详情</Text>
</View>
```

**成功按钮（绿色）**
```tsx
<View className="bg-green-500 text-white rounded-2xl py-3 px-6 text-center">
  <Text className="font-semibold">答对了！</Text>
</View>
```

### 5.2 卡片样式

**标准卡片**
```tsx
<View className="bg-white rounded-2xl p-6 shadow-sm mb-4">
  <View className="flex items-center gap-3 mb-3">
    <View className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
      <Icon size={24} color="#F97316" />
    </View>
    <Text className="text-xl font-semibold">卡片标题</Text>
  </View>
  <Text className="text-base text-gray-600">卡片内容</Text>
</View>
```

**单词卡片**
```tsx
<View className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-orange-500">
  <Text className="text-3xl font-bold text-gray-800 mb-2">Apple</Text>
  <Text className="text-base text-gray-600 mb-3">/ˈæpl/ 苹果</Text>
  <View className="bg-gray-50 rounded-xl p-4">
    <Text className="text-sm text-gray-500">例句：</Text>
    <Text className="text-base">I like to eat apples.</Text>
  </View>
</View>
```

### 5.3 输入框样式
```tsx
<View className="bg-gray-50 rounded-2xl px-4 py-3 mb-4">
  <Input
    className="w-full bg-transparent text-base"
    placeholder="请输入答案"
    placeholderClass="text-gray-400"
  />
</View>
```

### 5.4 空状态
```tsx
<View className="flex flex-col items-center justify-center py-12">
  <View className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
    <Icon size={48} color="#9CA3AF" />
  </View>
  <Text className="text-lg text-gray-500 mb-2">暂无学习记录</Text>
  <Text className="text-sm text-gray-400">开始你的第一次学习吧！</Text>
</View>
```

### 5.5 加载状态
```tsx
<View className="flex items-center justify-center py-8">
  <View className="animate-spin rounded-full h-12 w-12 border-4 border-orange-200 border-t-orange-500"></View>
</View>
```

## 6. 导航结构

### TabBar 配置
```typescript
tabBar: {
  color: '#6B7280',
  selectedColor: '#F97316',
  backgroundColor: '#FFFFFF',
  borderStyle: 'white',
  list: [
    {
      pagePath: 'pages/index/index',
      text: '首页',
      iconPath: './assets/tabbar/home.png',
      selectedIconPath: './assets/tabbar/home-active.png'
    },
    {
      pagePath: 'pages/words/index',
      text: '单词',
      iconPath: './assets/tabbar/book.png',
      selectedIconPath: './assets/tabbar/book-active.png'
    },
    {
      pagePath: 'pages/practice/index',
      text: '练习',
      iconPath: './assets/tabbar/headphones.png',
      selectedIconPath: './assets/tabbar/headphones-active.png'
    },
    {
      pagePath: 'pages/mine/index',
      text: '我的',
      iconPath: './assets/tabbar/user.png',
      selectedIconPath: './assets/tabbar/user-active.png'
    }
  ]
}
```

### 页面跳转规范
- TabBar 页面切换：`Taro.switchTab({ url: '/pages/words/index' })`
- 普通页面跳转：`Taro.navigateTo({ url: '/pages/word-detail/index?id=123' })`
- 返回上一页：`Taro.navigateBack()`

## 7. 小程序约束与优化

### 包体积控制
- 图标使用 SVG 转换（`lucide-react-taro`）
- 避免大图片，使用 CDN 压缩
- 音频文件使用流式加载

### 性能优化
- 列表使用虚拟滚动（超过 50 项）
- 图片懒加载（`lazyLoad` 属性）
- 合理使用缓存（学习记录、单词库）

### 用户体验
- 操作反馈（点击缩放动画）
- 加载提示（Skeleton 或 Loading）
- 错误提示（Toast 友好提示）
- 成功奖励（动画效果、星星图标）

## 8. 跨端兼容注意事项

### H5/小程序兼容
- 所有垂直排列的 `Text` 必须添加 `block` 类
- `Input` 必须用 `View` 包裹，样式放在外层
- `Fixed` 布局必须使用 inline style
- 平台检测：`const isWeapp = Taro.getEnv() === Taro.ENV_TYPE.WEAPP`

### 音频兼容
- 使用 `Taro.createInnerAudioContext()`（小程序）
- H5 使用 HTML5 Audio API
- 加载技能 `audio` 处理跨端

## 9. 色彩使用场景

| 场景 | 颜色 | 用途 |
|------|------|------|
| 主按钮 | 橙红色 | 开始学习、提交答案 |
| 成功状态 | 绿色 | 答对、完成任务 |
| 错误状态 | 红色 | 答错、错误提示 |
| 待学习 | 灰色 | 未掌握单词 |
| 已掌握 | 绿色 | 已掌握单词 |
| 高亮提示 | 黄色 | 重点关注、奖励星星 |

## 10. 交互反馈

### 点击效果
- 按钮：`active:scale-95`（缩小 5%）
- 卡片：`active:scale-98`（轻微缩小）

### 加载动画
- 圆形旋转加载（`animate-spin`）
- 骨架屏（灰色占位）

### 成功反馈
- 对号图标（✓）
- 星星动画
- 音效提示（可选）
