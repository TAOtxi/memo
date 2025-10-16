import bus from '@/utils/eventBus'
import { getUUID, dateMethods } from '@/utils/calc'

Component({
    options: {
        pureDataPattern: /^_/
    },
    data: {
        item: {} as PendingItem,
        _id: getUUID(),
        topBarHeight: 0,
        startTimeStr: '',
        startTimeDateStr: '',
        deadlineTimeStr: '',
        deadlineDateStr: ''
    },
    lifetimes: {
        created() {
        },
        attached() {
            bus.once('index -> detail: sendData', (item: PendingItem) => {
                const app = getApp()
                this.setData({
                    item,
                    topBarHeight: app.globalData.statusBarHeight + app.globalData.navBarHeight,
                    startTimeStr: dateMethods.dateToTime(item.startTime, null, false),
                    startTimeDateStr: dateMethods.dateToDate(item.startTime),
                    deadlineTimeStr: dateMethods.dateToTime(item.deadline, null, false),
                    deadlineDateStr: dateMethods.dateToDate(item.deadline)
                })
            }, this.data._id)
        },
        detached() {
            bus.remove(this.data._id)
        }
    },
    methods: {
        strToDate(dateStr: string, timeStr: string) {
            const dateSplit = dateStr.split('-').map(str => parseInt(str))
            const timeSplit = timeStr.split(':').map(str => parseInt(str))
            const year = dateSplit[0]
            const month = dateSplit[1]
            const day = dateSplit[2]
            const hour = timeSplit[0]
            const minute = timeSplit[1]
            return new Date(year, month - 1, day, hour, minute)
        },
        onTextChange(event: any) {
            const newText = event.detail.value
            this.setData({
                'item.content': newText
            })
        },
        onPriorityChange(event: WechatMiniprogram.SliderChange) {
            const value = event.detail.value
            this.setData({
                'item.priority': value
            })
        },
        onStartTimeDateChange(event: WechatMiniprogram.PickerChange) {
            const newDate = event.detail.value
            if (typeof newDate !== 'string') return
            this.setData({
                'item.startTime': this.strToDate(newDate, this.data.startTimeStr),
                startTimeDateStr: newDate
            })
        },
        onStartTimeChange(event: WechatMiniprogram.PickerChange) {
            const newTime = event.detail.value
            if (typeof newTime !== 'string') return
            this.setData({
                'item.startTime': this.strToDate(this.data.startTimeDateStr, newTime),
                startTimeStr: newTime
            })
        },
        onDeadlineDateChange(event: WechatMiniprogram.PickerChange) {
            const newDate = event.detail.value
            if (typeof newDate !== 'string') return
            this.setData({
                'item.deadline': this.strToDate(newDate, this.data.deadlineTimeStr),
                deadlineDateStr: newDate
            })
        },
        onDeadlineTimeChange(event: WechatMiniprogram.PickerChange) {
            const newTime = event.detail.value
            if (typeof newTime !== 'string') return
            this.setData({
                'item.deadline': this.strToDate(this.data.deadlineDateStr, newTime),
                deadlineTimeStr: newTime
            })
        },
        onStatusChange(event: WechatMiniprogram.SwitchChange) {
            const newStatus = event.detail.value
            if (typeof newStatus !== 'boolean') return
            this.setData({
                'item.status': newStatus ? 'finished' : 'pending'
            })
        },
        onSave() {
            if (this.data.item.startTime > this.data.item.deadline) {
                wx.showToast({
                    title: '开始时间不得大于截至时间~',
                    icon: 'none'
                })
                return
            }
            this.data.item.deadlineString = dateMethods.dateToString(this.data.item.deadline, ['/'], [null, false])
            this.data.item.ui.clicked = false
            bus.emit('detail -> index: getNewDataFromEdit', { type: 'update', newItem: this.data.item })
            wx.navigateBack()
        },
        onDelete() {
            const p = this
            wx.showModal({
                title: '警告',
                content: '确定要删除吗?',
                showCancel: true,
                success(res) {
                    if (res.confirm) {
                        bus.emit('detail -> index: getNewDataFromEdit', { type: 'delete', newItem: p.data.item })
                        wx.navigateBack()
                    }
                }
            })
        }
    }
})