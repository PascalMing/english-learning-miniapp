# 微信小程序音频播放问题修复

## 问题描述

用户反馈在手机端（微信小程序）中听力练习和单词学习的音频播放功能无声音。

## 根本原因

**问题分析**：

1. **TTS 接口返回外部链接**：
   ```json
   {
     "code": 200,
     "data": {
       "audioUrl": "https://coze-coding-project.tos.coze.co/..."
     }
   }
   ```

2. **微信小程序限制**：
   - 微信小程序 **不能直接播放外部链接的音频**
   - 必须先下载到本地临时路径（`tempFilePath`）
   - 然后使用本地路径播放

3. **原代码问题**：
   ```typescript
   // ❌ 错误：直接使用外部 URL
   const audio = Taro.createInnerAudioContext()
   audio.src = res.data.data.audioUrl  // 外部链接，无法播放
   ```

## 解决方案

**使用 `Taro.downloadFile` 先下载音频到本地**：

```typescript
// ✅ 正确：先下载，再播放
if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
  // 下载音频文件到本地临时路径
  const downloadRes = await Taro.downloadFile({
    url: audioUrl,
    success: (res) => {
      console.log('Download success, tempFilePath:', res.tempFilePath)
    },
    fail: (err) => {
      console.error('Download failed:', err)
      throw new Error('音频下载失败')
    }
  })

  if (!downloadRes.tempFilePath) {
    throw new Error('音频下载失败，未获取到临时文件路径')
  }

  // 创建音频实例，使用本地临时路径
  const audio = Taro.createInnerAudioContext()
  audio.src = downloadRes.tempFilePath  // 本地路径，可以播放
} else {
  // H5 端可以直接使用远程 URL
  const audio = Taro.createInnerAudioContext()
  audio.src = audioUrl
}
```

## 修改文件

### 1. 口语练习页面 (`src/pages/practice/index.tsx`)

**修改内容**：
- 在 `playAudio` 函数中添加音频下载逻辑
- 微信小程序端先下载到本地临时路径
- H5 端直接使用远程 URL

**关键代码**：
```typescript
const playAudio = async () => {
  // ...
  if (res.data?.data?.audioUrl) {
    const audioUrl = res.data.data.audioUrl

    if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
      // 微信小程序：下载音频到本地
      const downloadRes = await Taro.downloadFile({
        url: audioUrl,
        success: (res) => {
          console.log('Download success, tempFilePath:', res.tempFilePath)
        },
        fail: (err) => {
          console.error('Download failed:', err)
          throw new Error('音频下载失败')
        }
      })

      const audio = Taro.createInnerAudioContext()
      audio.src = downloadRes.tempFilePath
    } else {
      // H5 端直接使用远程 URL
      const audio = Taro.createInnerAudioContext()
      audio.src = audioUrl
    }
  }
}
```

### 2. 单词学习页面 (`src/pages/words/index.tsx`)

**修改内容**：
- 在 `playAudio` 函数中添加音频下载逻辑
- 微信小程序端先下载到本地临时路径
- H5 端直接使用远程 URL

**关键代码**：同上

## 技术要点

### 1. 微信小程序音频播放限制

- **不能直接播放外部 URL**：`src` 必须是本地路径
- **必须使用 `downloadFile`**：先下载到临时目录
- **临时文件路径**：格式如 `wxfile://tmp_xxxx.mp3`

### 2. 平台检测

```typescript
if (Taro.getEnv() === Taro.ENV_TYPE.WEAPP) {
  // 微信小程序逻辑
} else {
  // H5 逻辑
}
```

### 3. 下载错误处理

```typescript
const downloadRes = await Taro.downloadFile({
  url: audioUrl,
  fail: (err) => {
    console.error('Download failed:', err)
    throw new Error('音频下载失败')
  }
})

if (!downloadRes.tempFilePath) {
  throw new Error('音频下载失败，未获取到临时文件路径')
}
```

### 4. 音频实例生命周期

- **创建**：`Taro.createInnerAudioContext()`
- **设置源**：`audio.src = tempFilePath`
- **播放**：`audio.play()`
- **销毁**：`audio.destroy()`

### 5. 事件监听

```typescript
audio.onCanplay(() => {
  console.log('Audio can play')
  audio.play()
})

audio.onPlay(() => {
  console.log('Audio playing')
})

audio.onError((err) => {
  console.error('Audio play error:', err)
  // 错误处理
})

audio.onEnded(() => {
  console.log('Audio ended')
  // 播放结束处理
})

audio.onStop(() => {
  console.log('Audio stopped')
  // 停止处理
})
```

## 测试验证

### 1. 微信小程序端

- ✅ 点击播放按钮
- ✅ 音频下载成功
- ✅ 音频正常播放
- ✅ 播放完成后自动停止

### 2. H5 端

- ✅ 点击播放按钮
- ✅ 音频直接播放（无需下载）
- ✅ 播放完成后自动停止

### 3. 错误处理

- ✅ 下载失败时显示提示
- ✅ 播放失败时显示提示
- ✅ 防止重复点击

## 预期效果

### 修复前 ❌

- 微信小程序：点击播放按钮，无声音
- H5 端：正常播放

### 修复后 ✅

- 微信小程序：点击播放按钮，先下载音频，然后正常播放
- H5 端：直接播放音频

## 性能优化建议

### 1. 音频缓存（可选）

如果需要优化性能，可以缓存已下载的音频：

```typescript
const audioCache = new Map<string, string>()

const playAudio = async (word: string) => {
  if (audioCache.has(word)) {
    // 使用缓存的音频路径
    const audio = Taro.createInnerAudioContext()
    audio.src = audioCache.get(word)
    audio.play()
    return
  }

  // 下载音频
  const downloadRes = await Taro.downloadFile({ url: audioUrl })
  audioCache.set(word, downloadRes.tempFilePath)
  // ...
}
```

### 2. 预加载（可选）

在列表渲染时预下载音频：

```typescript
useEffect(() => {
  // 预下载当前页面的音频
  words.forEach(async (word) => {
    if (!audioCache.has(word.id)) {
      const res = await Taro.downloadFile({ url: audioUrl })
      audioCache.set(word.id, res.tempFilePath)
    }
  })
}, [words])
```

## 相关文档

- [Taro 音频 API](https://taro-docs.jd.com/docs/components/media/audio)
- [Taro.downloadFile](https://taro-docs.jd.com/docs/apis/network/download/downloadFile)
- [微信小程序音频限制](https://developers.weixin.qq.com/miniprogram/dev/api/media/audio/InnerAudioContext.html)

## 更新时间

2026-03-16
