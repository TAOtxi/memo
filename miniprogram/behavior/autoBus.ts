import bus from '@/utils/eventBus'
import { getUUID } from '@/utils/calc'

export default Behavior({
    data: {
        componentID: getUUID(),
        _hasEventBus: false
    },
    methods: {
        on(eventName: string, callback: CallBackStruc['callback']) {
            this.data._hasEventBus = true
            bus.on(eventName, callback, this.data.componentID)
            
        },
        once(eventName: string, callback: CallBackStruc['callback']) {
            this.data._hasEventBus = true
            bus.once(eventName, callback, this.data.componentID)
        },
        off: bus.off,
        emit: bus.emit
    },
    lifetimes: {
        detached() {
            if (this.data._hasEventBus) {
                bus.remove(this.data.componentID)
            }
        }
    }
})