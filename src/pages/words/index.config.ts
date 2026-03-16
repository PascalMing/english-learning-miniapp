export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '单词学习' })
  : { navigationBarTitleText: '单词学习' }
