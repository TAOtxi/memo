import { dateMethods } from '@/utils/calc'

Component({
    options: {
        pureDataPattern: /^_/
    },
    properties: {
        data: {
            type: Array
        },
        _time: {
            type: Number
        },
    },
    data: {
        currentWeek: 0,
        weekSelectRange: [] as Array<string>,
        weekData: [] as Array<WeekData>
    },
    observers: {
        _time() {
            const currentWeek = dateMethods.getWeek(this.data._time)
            const weekName = ['日', '一', '二', '三', '四', '五', '六']
            const firstDay = new Date(dateMethods.getRangeFromDate(this.data._time, 'week').start)
            const monthDay = new Date(dateMethods.getRangeFromDate(this.data._time, 'month').end).getDate()
            const weekStart = firstDay.getDate()
            const weekData = [] as Array<WeekData>
            const viewData = this.data.data as Array<PendingItem>
            const today = Date.now()
            for (let i = 0; i < 7; i++) {
                const timeRange = dateMethods.getRangeFromDate(firstDay.getTime() + i * 24 * 60 * 60 * 1000, 'day')
                weekData.push({
                    name: weekName[i],
                    date: weekStart + i > monthDay? weekStart + i - monthDay: weekStart + i,
                    data: viewData.filter(item => !(timeRange.start > item.deadline) && !(timeRange.end < item.startTime)).map(item => {
                        return {
                            time: item.deadlineString.split(' ')[1],
                            content: item.content
                        }
                    }),
                    isCurrentDay: timeRange.start <= today && today <= timeRange.end
                })
            }
            this.setData({
                currentWeek,
                weekData,
            })
        }
    },
    lifetimes: {
        attached() {
            let weekSelectRange = []
            const year = new Date(this.data._time).getFullYear()
            for (let i = 1; i <= dateMethods.getWeek(new Date(year, 12 - 1, 31)); i++) {
                weekSelectRange.push(`第${i}周`)
            }
            this.setData({
                weekSelectRange,
            })
        }
    },
    methods: {
        setNewDay(time: number, toDay: boolean = false) {
            this.triggerEvent('setNewDay', {
                newTime: time,
                toDay
            })
        },
        pickerChange(event: WechatMiniprogram.PickerChange) {
            const week = event.detail.value
            if (typeof week !== 'number') return
            this.setNewDay(this.data._time + (week - this.data.currentWeek) * 24 * 60 * 60 * 1000 * 7)
        },
        backToday() {
            this.setNewDay(Date.now())
        },
        arrowChange(event: WechatMiniprogram.Touch) {
            if (event.mark === undefined) return
            const id = event.mark.id
            if (typeof id !== 'string') return
            let deltaTime = 24 * 60 * 60 * 1000 * 7
            if (id === 'date-reduce') {
                deltaTime *= -1
            }
            this.setNewDay(this.data._time + deltaTime)
        },
        onTapDay(event: WechatMiniprogram.Touch) {
            if (event.mark === undefined) return
            const day = event.mark.day
            if (typeof day !== 'number') return
            const p = this
            wx.showModal({
                title: '提示',
                content: '是否要跳转到当天?',
                showCancel: true,
                success(res) {
                    if (res.confirm) {
                        const firstDay = dateMethods.getRangeFromDate(p.data._time, 'week').start
                        p.setNewDay(firstDay + day * 24 * 60 * 60 * 1000, true)
                    }
                }
            })
        }
    },
})

interface WeekData {
    name: string // '日' | '一' | '二' | '三' | '四' | '五' | '六'
    date: number
    data: Array<{ time: PendingItem['deadlineString'], content: PendingItem['content'] }>
    isCurrentDay: boolean
}