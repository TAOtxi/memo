import { dateMethods, getUUID } from '@/utils/calc'

class TreeNode<T> {
    value: T
    left: TreeNode<T> | null
    right: TreeNode<T> | null
    height: number
    treeKey: number

    constructor(value: T) {
        this.value = value
        this.left = null
        this.right = null
        this.height = 0
        this.treeKey = 0
    }
}

class AVLTree<T> {
    root: TreeNode<T> | null
    getKey: (value: T) => number
    eq: (v1: T, v2: T) => boolean
    getSecKey: (value: T) => number
    constructor(getKey: (value: T) => number, eq: (v1: T, v2: T) => boolean, getSecKey: (value: T) => number) {
        this.root = null
        this.getKey = getKey
        this.eq = eq
        this.getSecKey = getSecKey
    }
    private getHeight(node: TreeNode<T> | null): number {
        return node ? node.height : -1
    }
    private getTreeSecKey(node: TreeNode<T> | null): number {
        return node ? node.treeKey : -1
    }

    private updateStatus(node: TreeNode<T>): void {
        node.height = Math.max(this.getHeight(node.left), this.getHeight(node.right)) + 1
        node.treeKey = Math.max(this.getSecKey(node.value), this.getTreeSecKey(node.left), this.getTreeSecKey(node.right))
    }

    private getBalanceFactor(node: TreeNode<T>): number {
        return this.getHeight(node.left) - this.getHeight(node.right)
    }

    private rightRotate(node: TreeNode<T>): TreeNode<T> {
        const child = node.left as TreeNode<T>
        const grandChild = child.right
        child.right = node
        node.left = grandChild
        this.updateStatus(node)
        this.updateStatus(child)
        return child
    }

    private leftRotate(node: TreeNode<T>): TreeNode<T> {
        const child = node.right as TreeNode<T>
        const grandChild = child.left
        child.left = node
        node.right = grandChild
        this.updateStatus(node)
        this.updateStatus(child)
        return child
    }

    private balance(node: TreeNode<T>): TreeNode<T> {
        this.updateStatus(node)
        const balanceFactor = this.getBalanceFactor(node)
        if (balanceFactor > 1 && this.getBalanceFactor(node.left as TreeNode<T>) >= 0) {
            return this.rightRotate(node)
        }
        if (balanceFactor < -1 && this.getBalanceFactor(node.right as TreeNode<T>) <= 0) {
            return this.leftRotate(node)
        }
        if (balanceFactor > 1 && this.getBalanceFactor(node.left as TreeNode<T>) < 0) {
            node.left = this.leftRotate(node.left as TreeNode<T>)
            return this.rightRotate(node)
        }
        if (balanceFactor < -1 && this.getBalanceFactor(node.right as TreeNode<T>) > 0) {
            node.right = this.rightRotate(node.right as TreeNode<T>)
            return this.leftRotate(node)
        }
        return node
    }

    public insert(value: T): void {
        this.root = this.insertNode(this.root, value)
    }

    private insertNode(node: TreeNode<T> | null, value: T): TreeNode<T> {
        if (node === null) {
            const newNode = new TreeNode(value)
            newNode.treeKey = this.getSecKey(value)
            return newNode
        }
        if (this.getKey(value) < this.getKey(node.value)) {
            node.left = this.insertNode(node.left, value)
        } else {
            node.right = this.insertNode(node.right, value)
        }
        return this.balance(node)
    }

    public delete(value: T, eq: ((v1: T, v2: T) => boolean) | null = null): void {
        if (eq === null) eq = this.eq
        this.root = this.deleteNode(this.root, value, eq)
    }

    private deleteNode(node: TreeNode<T> | null, value: T, eq: (v1: T, v2: T) => boolean): TreeNode<T> | null {
        if (node === null) {
            return null
        }
        if (eq(value, node.value)) {
            if (!node.left || !node.right) {
                node = node.left || node.right
            } else {
                const successor = this.getMinNode(node.right as TreeNode<T>)
                node.value = successor.value
                node.right = this.deleteNode(node.right, successor.value, eq)
            }
        } else if (this.getKey(value) < this.getKey(node.value)) {
            node.left = this.deleteNode(node.left, value, eq)
        } else {
            node.right = this.deleteNode(node.right, value, eq)
        }
        if (node === null) {
            return null
        }
        return this.balance(node)
    }
    private getMinNode(node: TreeNode<T>): TreeNode<T> {
        while (node.left) {
            node = node.left
        }
        return node
    }

    public find(value: T, eq: ((v1: T, v2: T) => boolean) | null = null): TreeNode<T> | null {
        if (eq === null) eq = this.eq
        return this.findNode(this.root, value, eq)
    }

    private findNode(node: TreeNode<T> | null, value: T, eq: (v1: T, v2: T) => boolean): TreeNode<T> | null {
        if (node === null) {
            return null
        }
        if (eq(value, node.value)) {
            return node
        } else if (this.getKey(value) < this.getKey(node.value)) {
            return this.findNode(node.left, value, eq)
        } else {
            return this.findNode(node.right, value, eq)
        }
    }

    public searchFromCondition(cmp: (value: T) => boolean): TreeNode<T> | null {
        return this.searchNodeFromCondition(this.root, cmp)
    }

    private searchNodeFromCondition(node: TreeNode<T> | null, cmp: (value: T) => boolean): TreeNode<T> | null {
        if (node === null) {
            return null
        }
        if (cmp(node.value)) {
            return node
        }
        return this.searchNodeFromCondition(node.left, cmp) || this.searchNodeFromCondition(node.right, cmp)
    }

    public selectRange(left: number, right: number, callback: (value: T) => void) {
        this.selectTreeRange(this.root, left, right, callback)
    }

    private selectTreeRange(node: TreeNode<T> | null, left: number, right: number, callback: (value: T) => void) {
        if (node === null || node.treeKey < left) return
        callback(node.value)
        this.selectTreeRange(node.left, left, right, callback)
        this.selectTreeRange(node.right, left, right, callback)
    }

    public showTree(toStr: (node: TreeNode<T>) => string) {
        const queue = [{layer: 1, node: this.root}]
        if (this.root === null) return
        let output = ''
        while (queue.length > 0) {
            const v = queue.shift()
            if (!v || !v.node) continue
            if (v.node.left) {
                queue.push({layer: v.layer+1, node: v.node.left})
            }
            if (v.node.right) {
                queue.push({layer: v.layer+1, node: v.node.right})
            }
            output += toStr(v.node) + ' '
            if (queue.length > 0 && v.layer !== queue[0].layer) {
                console.log(output)
                output = ''
            }
        }
        console.log(output)
    }
}


class DataModel {
    private tree: AVLTree<PendingItem>
    constructor(dataList: Array<IPendingItem> | null = null) {
        const getKey = (value: PendingItem) => value.startTime
        const eq = (v1: PendingItem, v2: PendingItem) => v1.id === v2.id
        const getSecKey = (value: PendingItem) => value.deadline
        this.tree = new AVLTree<PendingItem>(getKey, eq, getSecKey)
        if (dataList !== null) {
            this.init(dataList)
        }
    }
    init(dataList: Array<IPendingItem>) {
        const data = dataList.map(item => DataModel.initItem(item))
        data.forEach(item => this.tree.insert(item))
    }
    static initItem(item: IPendingItem): PendingItem {
        item.createTime = item.createTime !== undefined ? item.createTime : Date.now()
        item.status = item.status !== undefined ? item.status : 'pending'
        item.priority = item.priority !== undefined ? item.priority : 0
        item.content = item.content !== undefined ? item.content : ''
        item.ui = {
            clicked: false
        }
        item.deadline = item.deadline !== undefined ? item.deadline : new Date().setHours(23, 59, 0, 0)
        item.deadlineString = dateMethods.dateToString(item.deadline, ['/'], [null, false])

        item.startTime = item.startTime !== undefined ? item.startTime : item.createTime
        if (item.startTime > item.deadline) {
            item.startTime = item.deadline
        }
        // ToDo: 后端设置id字段
        item.id = item.id !== undefined ? item.id : getUUID()
        return item as PendingItem
    }
    get(item: PendingItem) {
        return this.tree.find(item)
    }
    getFromId(id: PendingItem['id']) {
        return this.tree.searchFromCondition((value: PendingItem) => value.id === id)
    }
    getFromRange(startTime: PendingItem['startTime'], endTime: PendingItem['deadline']) {
        const res = [] as Array<PendingItem>
        const callback = (v: PendingItem) => {
            if (!(startTime > v.deadline) && !(endTime < v.startTime)) {
                res.push(v)
            }
        }
        this.tree.selectRange(startTime, endTime, callback)
        return res.sort((a: PendingItem, b: PendingItem) => a.deadline - b.deadline)
    }
    delete(item: PendingItem) {
        this.tree.delete(item)
    }
    deleteFromId(id: PendingItem['id']) {
        const node = this.getFromId(id)
        if (node === null) return
        this.delete(node.value)
    }
    add(item: PendingItem) {
        this.tree.insert(item)
    }
    update(item: PendingItem, modifyKey: boolean = false) {
        if (modifyKey) {
            this.deleteFromId(item.id)
            this.add(item)
        }
        const node = this.get(item)
        if (node === null) return
        node.value = item
    }
    show(toStr: (node: TreeNode<PendingItem>) => string) {
        this.tree.showTree(toStr)
    }
}

// const data = []
// for (let i=1; i<10; i++) {
//     data.push({
//         startTime: i,
//         deadline: i
//     })
// }
// const model = new DataModel(data)
// model.show((node: TreeNode<PendingItem>) => {
//     return `[${Math.floor(node.value.startTime)}, ${Math.floor(node.treeKey)}]`
// })
// console.log(model.getFromRange(2, 6).map(i => `${i.startTime}`))

export default DataModel
export {
    TreeNode
}