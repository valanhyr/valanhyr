export class Store {
    constructor(initialState) {
        this.subscribers = new Map();
        this.state = new Proxy(initialState, {
            set: (target, key, value) => {
                target[key] = value;
                if (this.subscribers.has(key)) {
                    this.subscribers.get(key).forEach(cb => cb(value));
                }
                return true;
            }
        });
    }

    subscribe(key, callback) {
        if (!this.subscribers.has(key)) this.subscribers.set(key, []);
        this.subscribers.get(key).push(callback);
        return () => this.unsubscribe(key, callback);
    }

    unsubscribe(key, callback) {
        if (!this.subscribers.has(key)) return;
        const list = this.subscribers.get(key);
        const idx = list.indexOf(callback);
        if (idx !== -1) list.splice(idx, 1);
    }
}

export const store = new Store({
    cv: null,
    lang: 'en',
    selectedSkill: null,
    navigation: { path: '/' }
});
