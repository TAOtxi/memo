function getUUID() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 5)}`
}

function deepCopy<T>(obj: T, hash = new WeakMap<any, any>()): T {
    if (obj === null || typeof obj !== 'object') {
        return obj;
    }

    if (hash.has(obj)) {
        return hash.get(obj);
    }

    if (obj instanceof Date) {
        const copy = new Date(obj) as unknown as T;
        hash.set(obj, copy);
        return copy;
    }

    if (obj instanceof RegExp) {
        const copy = new RegExp(obj.source, obj.flags) as unknown as T;
        hash.set(obj, copy);
        return copy;
    }

    if (Array.isArray(obj)) {
        const copy: any[] = [];
        hash.set(obj, copy);
        for (let i = 0; i < obj.length; i++) {
            copy[i] = deepCopy(obj[i], hash);
        }
        return copy as unknown as T;
    }

    if (obj instanceof Object) {
        const copy = Object.create(Object.getPrototypeOf(obj)) as T;
        hash.set(obj, copy);
        for (const key in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, key)) {
                (copy as any)[key] = deepCopy((obj as any)[key], hash);
            }
        }
        return copy;
    }

    return obj;
}


const dateMethods = {
    dateToDate(time: Date | number, s: string = '-'): string {
        if (typeof time === 'number') {
            time = new Date(time)
        }
        const year = time.getFullYear()
        const month = time.getMonth() + 1
        const day = time.getDate()
        const padZero = (num: number) => num.toString().padStart(2, '0')
        return `${year}${s}${padZero(month)}${s}${padZero(day)}`
    },
    dateToTime(time: Date | number, s: string | null = ':', hasSecond: boolean = true): string {
        if (typeof time === 'number') {
            time = new Date(time)
        }
        s = s || ':'
        const hours = time.getHours()
        const minutes = time.getMinutes()
        const seconds = time.getSeconds()
        const padZero = (num: number) => num.toString().padStart(2, '0')
        let ret = `${padZero(hours)}${s}${padZero(minutes)}`
        if (!hasSecond) {
            return ret
        }
        return ret + `${s}${padZero(seconds)}`
    },
    dateToString(date_: number | Date, arg1?: [s?: string] | null, arg2?: [s?: string | null, hasSecond?: boolean] | null): string {
        const date = new Date(date_)
        arg1 = arg1 || []
        arg2 = arg2 || []
        return this.dateToDate(date, ...arg1) + ' ' + this.dateToTime(date, ...arg2)
    },
    getWeek(date_: number | Date) {
        const date = new Date(date_)
        const year = date.getFullYear();

        // 找到当年的第一个星期四（ISO 8601 规定第一周必须包含该年的第一个星期四）
        const firstDayOfYear = new Date(year, 0, 1)
        const firstThursday = new Date(year, 0, 1)
        const dayOfWeek = firstDayOfYear.getDay()

        if (dayOfWeek <= 4) {
            firstThursday.setDate(1 + (4 - dayOfWeek))
        } else {
            firstThursday.setDate(1 + (4 - dayOfWeek + 7))
        }
        const diffInMs = date.getTime() - firstThursday.getTime()
        const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24))

        return Math.floor(diffInDays / 7) + 1
    },
    getRangeFromDate(date_: number | Date, range: 'day' | 'week' | 'month') {
        const date = new Date(date_)
        if (range === 'day') {
            return {
                start: date.setHours(0, 0, 0, 0),
                end: date.setHours(23, 59, 59, 999)
            }
        }
        if (range === 'week') {
            return {
                start: date.setHours(0, 0, 0, 0) - 24 * 60 * 60 * 1000 * date.getDay(),
                end: date.setHours(23, 59, 59, 999) + 24 * 60 * 60 * 1000 * (6 - date.getDay())
            }
        }
        const year = date.getFullYear()
        const month = date.getMonth()
        return {
            start: new Date(year, month, 1, 0, 0, 0, 0).getTime(),
            end: new Date(year, month+1, 0, 23, 59, 59, 999).getTime()
        }
    }
}

export {
    getUUID,
    dateMethods,
    deepCopy
}