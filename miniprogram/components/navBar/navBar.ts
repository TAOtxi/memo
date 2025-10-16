Component({
    externalClasses: ['nav-bar-style'],
    properties: {
        showBackButton: {
            type: Boolean,
            value: true
        },
        topBarHeight: {
            type: Number,
            value: 0
        },
        title: {
            type: String,
            value: ''
        },
        titleSize: {
            type: Number,
            value: 32
        }
    },
    data: {
        height: 0,
        statusBarHeight: 0,
        haveTitle: false,
        navBarHeight: 0
    },
    lifetimes: {
        attached() {
            const app = getApp()
            this.setData({
                navBarHeight: this.data.topBarHeight ? this.data.topBarHeight - app.globalData.statusBarHeight : app.globalData.navBarHeight,
                statusBarHeight: app.globalData.statusBarHeight,
                haveTitle: this.data.title ? true : false
            })
        }
    },
    methods: {
        onBack() {
            wx.navigateBack()
        }
    }
})