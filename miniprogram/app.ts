App<IAppOption>({
    globalData: {
        theme: 'light',
        navBarHeight: 0,
        statusBarHeight: 0,
        windowHeight: 0
    },
    onLaunch() {// 登录
        // wx.login({
        // 	success: res => {
        // 		console.log(res.code)
        // 		// 发送 res.code 到后台换取 openId, sessionKey, unionId
        // 	},
        // })
        const menuInfo = wx.getMenuButtonBoundingClientRect()
        const windowInfo = wx.getWindowInfo()
        this.globalData.navBarHeight = menuInfo.height + (menuInfo.top - windowInfo.statusBarHeight) * 2
        this.globalData.statusBarHeight = windowInfo.statusBarHeight
        this.globalData.windowHeight = windowInfo.screenHeight - 2 * (this.globalData.navBarHeight + this.globalData.statusBarHeight) + 30
    },
})