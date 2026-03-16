# 口语练习自动跳转功能优化

## 需求描述

1. **答对自动切换**：用户口语练习答对第一个单词后，需要自动切换到下一个题目
2. **答错允许重测**：用户口语练习答错时，允许重新测试该单词

## 修改内容

### 1. 自动跳转逻辑

**修改位置**：`uploadAudioForRecognition` 函数

**修改前**：
```typescript
const isCorrect = recognizedText.includes(correctWord)
setRecognitionScore(isCorrect ? 100 : 0)
savePracticeRecord(isCorrect, result.data.text)
```

**修改后**：
```typescript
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
```

### 2. 重新测试功能

**UI 调整**：

**修改前**：
```tsx
{!recognitionResult ? (
  <View>录音按钮</View>
) : (
  <View>
    <View>识别结果</View>
    <View>
      {recognitionScore === 100 ? '发音准确！' : '请再试一次'}
    </View>
  </View>
)}

{showResult && (
  <View>下一题按钮</View>
)}
```

**修改后**：
```tsx
{!recognitionResult ? (
  <View>录音按钮</View>
) : recognitionScore === 100 ? (
  /* 答对：显示成功提示，自动跳转 */
  <View>
    <View>✓ 发音准确！</View>
    <View>自动跳转下一题...</View>
  </View>
) : (
  /* 答错：显示错误提示和重新测试按钮 */
  <View>
    <View>识别结果</View>
    <View>✗ 请再试一次</View>
    <View onClick={重新测试}>重新测试按钮</View>
  </View>
)}
```

**重新测试逻辑**：
```tsx
<View
  onClick={() => {
    setRecognitionResult(null)
    setRecognitionScore(null)
  }}
  className="bg-orange-500 text-white rounded-xl py-3 px-6 text-center"
>
  <Text className="block font-semibold">重新测试</Text>
</View>
```

### 3. 移除"下一题"按钮

由于答对会自动跳转，移除了手动"下一题"按钮。

## 功能流程

### 答对流程

1. 用户点击"开始录音"
2. 录音完成后自动识别
3. 识别成功，发音准确（分数=100）
4. 显示"发音准确！"提示
5. 显示"自动跳转下一题..."提示
6. 1.5秒后自动跳转到下一题
7. 清空当前题目的状态

### 答错流程

1. 用户点击"开始录音"
2. 录音完成后自动识别
3. 识别成功，发音不准确（分数=0）
4. 显示"识别结果"
5. 显示"请再试一次"提示
6. 显示"重新测试"按钮
7. 用户点击"重新测试"按钮
8. 清空识别结果，返回录音状态
9. 用户可以重新录音

### 练习完成流程

1. 用户完成最后一题
2. 显示"练习完成！"提示
3. 停留在当前页面

## 技术要点

### 1. 延迟跳转

使用 `setTimeout` 实现延迟跳转，给用户足够时间看到成功提示：

```typescript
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
```

### 2. 状态重置

跳转到下一题时，需要重置所有状态：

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

### 3. 条件渲染

使用三元运算符实现不同状态下的 UI 显示：

```tsx
{!recognitionResult ? (
  // 未识别：显示录音按钮
) : recognitionScore === 100 ? (
  // 答对：显示成功提示
) : (
  // 答错：显示错误提示和重新测试按钮
)}
```

## 用户体验优化

### 1. 视觉反馈

**答对**：
- 绿色勾号（✓）
- "发音准确！"文字
- "自动跳转下一题..."提示
- 绿色背景圆形图标

**答错**：
- 红色叉号（✗）
- "请再试一次"文字
- "重新测试"按钮
- 显示识别结果

### 2. 交互提示

**Toast 提示**：
- 答对时显示"回答正确！"
- 练习完成时显示"练习完成！"

**自动跳转提示**：
- 显示"自动跳转下一题..."
- 1.5秒后自动跳转

### 3. 操作简化

- 移除手动"下一题"按钮
- 答对自动跳转，减少操作步骤
- 答错提供"重新测试"按钮，方便重试

## 兼容性说明

- ✅ 微信小程序：正常工作
- ✅ H5 端：正常工作
- ✅ iOS/Android：正常工作

## 测试验证

### 测试场景 1：答对自动跳转

1. 进入口语练习页面
2. 点击"开始录音"
3. 录制正确发音
4. 点击"停止录音"
5. 等待识别完成
6. 验证：显示"发音准确！"
7. 验证：显示"自动跳转下一题..."
8. 验证：1.5秒后自动跳转到下一题
9. 验证：页面重置为初始状态

### 测试场景 2：答错重新测试

1. 进入口语练习页面
2. 点击"开始录音"
3. 录制错误发音
4. 点击"停止录音"
5. 等待识别完成
6. 验证：显示识别结果
7. 验证：显示"请再试一次"
8. 验证：显示"重新测试"按钮
9. 点击"重新测试"按钮
10. 验证：返回录音状态
11. 验证：可以重新录音

### 测试场景 3：练习完成

1. 完成所有题目（最后一题答对）
2. 验证：显示"练习完成！"
3. 验证：停留在当前页面

### 测试场景 4：多次答错

1. 进入口语练习页面
2. 第一次答错
3. 点击"重新测试"
4. 第二次答错
5. 点击"重新测试"
6. 第三次答对
7. 验证：自动跳转到下一题

## 更新时间

2026-03-16
