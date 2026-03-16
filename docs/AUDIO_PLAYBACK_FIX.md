# 音频播放问题修复说明

## 问题描述

在网络不好或用户连续点击播放按钮时，会产生音频不停播放的问题。

### 问题表现

1. **网络延迟导致重复点击**: 网络较慢时，音频请求可能需要几秒钟，用户可能误以为点击无效，于是多次点击
2. **多个音频同时播放**: 每次点击都会创建一个新的音频实例，导致多个音频同时播放
3. **无法停止音频**: 由于没有保存音频实例的引用，无法停止之前的音频

### 根本原因

1. **缺少音频实例管理**: 没有保存 audio 实例的引用，无法在播放新音频前停止旧音频
2. **缺少防重复点击保护**: 没有检查是否正在播放状态，允许在播放过程中重复点击
3. **资源未清理**: 切换题目或组件卸载时，没有停止并销毁音频实例

## 解决方案

### 1. 使用 useRef 保存音频实例

```typescript
import { useRef } from 'react'
import type { InnerAudioContext } from '@tarojs/taro'

const audioRef = useRef<InnerAudioContext | null>(null)
```

### 2. 添加防重复点击检查

```typescript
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
    // ... 创建新音频实例
  } catch (error) {
    // 错误处理
  }
}
```

### 3. 完整的音频生命周期管理

#### 创建新音频实例前

```typescript
// 停止并销毁之前的音频实例
if (audioRef.current) {
  audioRef.current.stop()
  audioRef.current.destroy()
  audioRef.current = null
}
```

#### 创建并保存音频实例

```typescript
const audio = Taro.createInnerAudioContext()
audioRef.current = audio
audio.src = audioUrl
```

#### 音频事件处理

```typescript
audio.onCanplay(() => {
  // 再次检查是否还在播放，防止在请求过程中用户点击了其他操作
  if (isPlaying) {
    audio.play()
  } else {
    audio.destroy()
    audioRef.current = null
  }
})

audio.onError(() => {
  setIsPlaying(false)
  if (audioRef.current) {
    audioRef.current.destroy()
    audioRef.current = null
  }
})

audio.onEnded(() => {
  setIsPlaying(false)
  if (audioRef.current) {
    audioRef.current.destroy()
    audioRef.current = null
  }
})

audio.onStop(() => {
  setIsPlaying(false)
  if (audioRef.current) {
    audioRef.current.destroy()
    audioRef.current = null
  }
})
```

### 4. 组件卸载时清理

```typescript
useEffect(() => {
  loadQuestions()

  // 组件卸载时清理音频实例
  return () => {
    if (audioRef.current) {
      audioRef.current.stop()
      audioRef.current.destroy()
      audioRef.current = null
    }
  }
}, [activeTab])
```

### 5. 切换题目时清理

```typescript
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
```

## 修复效果

### 修复前

❌ 问题：
- 连续点击会创建多个音频实例
- 多个音频同时播放
- 无法停止之前的音频
- 切换题目时音频继续播放

### 修复后

✅ 改进：
- 自动停止之前的音频
- 只允许一个音频播放
- 播放期间禁用点击
- 切换题目时自动停止音频
- 页面卸载时清理资源

## 技术要点

### 1. useRef vs useState

使用 `useRef` 而不是 `useState` 保存音频实例，因为：
- `useRef` 不会触发重新渲染
- `useRef` 的值在组件生命周期内保持不变
- `useRef` 适合保存不需要渲染的可变值

### 2. 防抖 vs 防重复点击

这里使用的是**防重复点击**而不是防抖，因为：
- 防抖会延迟执行，不适合音频播放
- 防重复点击直接忽略后续请求，体验更好
- 结合 isPlaying 状态判断，更精确控制

### 3. 资源清理

在以下场景清理音频实例：
- 创建新音频前：停止旧音频
- 音频播放结束：销毁实例
- 音频播放错误：销毁实例
- 音频停止：销毁实例
- 切换题目：停止并销毁
- 组件卸载：停止并销毁

### 4. 网络延迟处理

网络延迟时的处理策略：
- 点击时立即设置 isPlaying = true（禁用按钮）
- 在 onCanplay 时再次检查 isPlaying
- 如果用户在请求期间取消了（isPlaying = false），则不播放

## 测试场景

### 1. 正常播放

- 点击播放按钮
- 音频正常播放
- 播放结束后状态恢复

### 2. 连续快速点击

- 快速点击多次
- 只创建一个音频实例
- 只播放一次

### 3. 网络延迟

- 网络较慢时点击
- 按钮立即禁用
- 音频加载完成后播放
- 期间再点击无效

### 4. 切换题目

- 正在播放时点击下一题
- 音频立即停止
- 清理音频资源
- 播放新题目的音频

### 5. 离开页面

- 正在播放时返回
- 音频立即停止
- 资源被清理
- 不会后台播放

## 最佳实践

### 1. 音频实例管理

```typescript
// ✅ 正确：使用 ref 保存实例
const audioRef = useRef<InnerAudioContext | null>(null)

// ❌ 错误：使用 state 保存实例
const [audio, setAudio] = useState<InnerAudioContext | null>(null)

// ❌ 错误：局部变量保存实例
const playAudio = () => {
  const audio = Taro.createInnerAudioContext()  // 无法在函数外访问
}
```

### 2. 状态检查

```typescript
// ✅ 正确：在函数开始时检查
if (isPlaying) {
  return
}

// ❌ 错误：在异步操作后检查
setIsPlaying(true)
const res = await Network.request({ ... })
if (isPlaying) {  // 太晚了，用户可能已经点击多次
  // ...
}
```

### 3. 资源清理

```typescript
// ✅ 正确：确保所有场景都清理
audio.onEnded(() => {
  setIsPlaying(false)
  if (audioRef.current) {
    audioRef.current.destroy()
    audioRef.current = null
  }
})

// ❌ 错误：只清理部分场景
audio.onEnded(() => {
  setIsPlaying(false)
  // 忘记 destroy
})
```

### 4. 错误处理

```typescript
// ✅ 正确：所有错误都清理资源
try {
  // ...
} catch (error) {
  setIsPlaying(false)
  if (audioRef.current) {
    audioRef.current.destroy()
    audioRef.current = null
  }
}

// ❌ 错误：错误时忘记清理
try {
  // ...
} catch (error) {
  setIsPlaying(false)
  // 忘记 destroy
}
```

## 相关文档

- [Taro 音频 API](https://docs.taro.zone/docs/apis/media/audio/createInnerAudioContext)
- [React Hooks: useRef](https://react.dev/reference/react/useRef)
- [音频播放最佳实践](https://developers.weixin.qq.com/miniprogram/dev/api/media/audio/InnerAudioContext.html)

## 修改记录

- 2024-03-06: 修复音频不停播放问题
  - 添加 audioRef 管理音频实例
  - 添加防重复点击保护
  - 完善资源清理逻辑
  - 添加组件卸载时的清理
