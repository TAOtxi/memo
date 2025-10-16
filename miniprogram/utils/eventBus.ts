class EventBus {
    private events: {
        [key: string]: CallBackStruc
    }
    constructor() {
        this.events = {}
    }

    on(eventName: string, callback: CallBackStruc['callback'], id: string = '') {
        this.events[eventName] = {
            id,
            callback
        }
        console.log('[Monitor event]: ', eventName)
    }

    once(eventName: string, callback: CallBackStruc['callback'], id: string = '') {
        console.log('[Monitor event once]: ', eventName)
        this.events[eventName] = {
            id: id,
            callback: (...args) => {
                callback(...args)
                this.off(eventName)
            }
        }
    }

    emit(eventName: string, ...args: any[]) {
        console.log('[Trigger event]: ', eventName)
        console.log('[Trigger event data]: ', ...args)
        if (this.events[eventName] === undefined) {
            return
        }
        this.events[eventName].callback(...args)
    }

    off(eventName: string) {
        console.log('[Cancel monitoring event]: ', eventName)
        if (this.events[eventName] === undefined) {
            return
        }
        delete this.events[eventName]
    }

    remove(id: string) {
        for (const eventName in this.events) {
            if (this.events[eventName].id === id) {
                console.log('[Cancel monitoring event]: ', eventName)
                delete this.events[eventName]
            }
        }
    }
}

const bus = new EventBus()
export default bus