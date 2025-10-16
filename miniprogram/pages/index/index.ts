import DataModel from '@/model/dataModel'
import { TreeNode } from '@/model/dataModel'
import bus from '@/utils/eventBus'
import { getUUID, deepCopy, dateMethods } from '@/utils/calc'
Component({
    options: {
        pureDataPattern: /^_/
    },
    data: {
        _dataModel: {} as DataModel,
        _id: getUUID(),
        pickerDate: 0,
        viewData: [] as Array<PendingItem>,
        pickerTimeView: {
            week: 1,
            month: 1,
        },
        currentTab: '' as 'day' | 'week' | 'month',
        windowHeight: 0,
        topBarHeight: 0
    },
    lifetimes: {
        attached() {
            let todoList: Array<IPendingItem> = []
            for (let i = 0; i < 20; i++) {
                const time = Date.now() - Math.random() * 24 * 60 * 60 * 1000 * 15
                todoList.push({
                    content: '所谓有趣的灵魂，实际上就是这个人的信息密度和知识层面，都远高于你，并愿意俯下身去听你说那毫无营养的废话和你交流，提出一些你没有听过的观点，颠覆了你短浅的想象力及三观。',
                    startTime: time,
                    deadline: time
                })
            }
            const currentTime = new Date()
            let monthRange = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
            const model = new DataModel(todoList)
            // model.show((node: TreeNode<PendingItem>) => {
            //     return `[${dateMethods.dateToTime(node.value.startTime)}, ${dateMethods.dateToTime(node.value.deadline)}, ${dateMethods.dateToTime(node.treeKey)}]`
            // })
            const app = getApp()
            this.setData({
                _dataModel: model,
                windowHeight: app.globalData.windowHeight,
                topBarHeight: app.globalData.navBarHeight + app.globalData.statusBarHeight,
                pickerDate: currentTime.getTime(),
                currentTab: 'week',
            })
        },
        detached() {
            bus.remove(this.data._id)
        }
    },
    pageLifetimes: {
        show() {
            bus.remove(this.data._id)
        }
    },
    methods: {
        onViewSelect(event: WechatMiniprogram.Touch) {
            if (event.mark === undefined || event.mark.id === "") return
            if (this.data.currentTab === event.mark.id) return
            this.setData({
                currentTab: event.mark.id
            })
        },
        openDetailPage(event: any) {
            bus.once('detail -> index: getNewDataFromEdit', ({ type, newItem }) => {
                if (type === 'update') {
                    this.data._dataModel.update(newItem, true)
                }
                else {
                    this.data._dataModel.deleteFromId(newItem.id)
                }
                const viewRange = dateMethods.getRangeFromDate(this.data.pickerDate, this.data.currentTab)
                this.setData({
                    viewData: this.data._dataModel.getFromRange(viewRange.start, viewRange.end),
                    pickerDate: this.data.pickerDate
                })
            }, this.data._id)
            const index: number | undefined = event.detail.index
            const item = index === undefined ? DataModel.initItem({}) : this.data.viewData[index]
            wx.navigateTo({
                url: '/pages/detail/detail',
                success() {
                    bus.emit('index -> detail: sendData', deepCopy(item))
                }
            })
        },
        onTapCard(event: any) {
            const index = event.detail.index
            if (typeof index !== 'number') return
            this.setData({
                [`viewData[${index}].ui.clicked`]: !this.data.viewData[index].ui.clicked
            })
        },
        setNewDay(event: any) {
            const newTime = event.detail.newTime
            if (typeof newTime !== 'number') return
            const viewRange = dateMethods.getRangeFromDate(newTime, this.data.currentTab)
            const newObj = {
                pickerDate: newTime,
                viewData: this.data._dataModel.getFromRange(viewRange.start, viewRange.end),
                currentTab: this.data.currentTab
            }
            const toDay = event.detail.toDay
            if (toDay === true) {
                newObj.currentTab = 'day'
            }
            this.setData(newObj)
        }
    },
    observers: {
        currentTab() {
            const tab = this.data.currentTab
            const viewRange = dateMethods.getRangeFromDate(this.data.pickerDate, tab)
            this.setData({
                viewData: this.data._dataModel.getFromRange(viewRange.start, viewRange.end)
            })
        }
    }
})