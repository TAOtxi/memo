/// <reference path="./types/index.d.ts" />

declare class DataModel {
    constructor(data: Array<PendingItem> | undefined, build: boolean);
    build(data: Array<PendingItem>): void
    get(id: Array<string> | string | number | undefined): Array<PendingItem>
    initItem(newItem: IPendingItem): PendingItem
    getRange(startTime: Date, endTime: Date): Array<PendingItem>
    binarySearch(time: Date): number
    add(newItem: PendingItem): boolean
    insert(newItem: PendingItem): void
    delete(id: string): boolean
    edit(newItem: PendingItem): boolean
}

interface IAppOption {
    globalData: {
        userInfo?: WechatMiniprogram.UserInfo
        theme: string	// light or dark
        navBarHeight: number
        statusBarHeight: number
        windowHeight: number
    }
    userInfoReadyCallback?: WechatMiniprogram.GetUserInfoSuccessCallback,
}

interface PendingItem {
    content: string				// 待做内容
    deadline: number				// 截止时间
    deadlineString: string     // 截止时间的字符串，系统转换
    id: string					// 全局唯一，系统创建
    createTime: number			// 系统创建
    priority: number			// 值越大，优先级越高
    startTime: number			// 开始时间，默认为当天23:59
    status: 'pending' | 'finished'
    ui: {
        clicked: boolean,
    }
}

type IPendingItem = Optional<PendingItem>

interface CallBackStruc {
    id: string
    callback: (...args: any[]) => any
}

interface DetailMessage {
    time: number
    toDay?: boolean
}