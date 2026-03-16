export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/words/index',
    'pages/practice/index',
    'pages/mine/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#fff',
    navigationBarTitleText: '英语乐园',
    navigationBarTextStyle: 'black'
  },
  tabBar: {
    color: '#6B7280',
    selectedColor: '#F97316',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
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
})
