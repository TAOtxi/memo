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
        dateStr: '2003-06-01',
    },
    observers: {
        _time: function () {
            this.setData({
                dateStr: dateMethods.dateToDate(this.data._time)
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
            const value = event.detail.value
            if (typeof value !== 'string') return
            const timeArr = value.split('-').map(s => parseInt(s))
            const year = timeArr[0]
            const month = timeArr[1] - 1
            const day = timeArr[2]
            this.setNewDay(new Date(year, month, day).getTime())
        },
        backToday() {
            this.setNewDay(Date.now())
        },
        arrowChange(event: WechatMiniprogram.Touch) {
            if (!event.mark || !event.mark.id) return
            const id = event.mark.id
            let deltaTime = 24 * 60 * 60 * 1000
            if (id === 'date-reduce') {
                deltaTime *= -1
            }
            this.setNewDay(this.data._time + deltaTime)
        },
        onTapCard(event: WechatMiniprogram.Touch) {
            if (event.mark === undefined || event.mark.index === undefined) return
            const index: number = event.mark.index
            if (event.mark.detail) {
                this.triggerEvent('openDetailPage', { index })
                return
            }
            this.triggerEvent('onTapCard', { index })
        },
    },
})