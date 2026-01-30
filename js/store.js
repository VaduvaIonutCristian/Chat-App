export class Store {
    constructor() {
        this.STORAGE_KEY = 'user-logs';
        this.data = this.load();
    }

    load() {
        const stored = localStorage.getItem(this.STORAGE_KEY);
        return stored ? JSON.parse(stored) : { users: [], messages: {} };
    }

    save() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.data));
    }

    getUsers() {
        return this.data.users;
    }

    addUser(user) {
        if (!this.data.users.find(u => u.id === user.id)) {
            this.data.users.unshift(user); 
            this.save();
            return true;
        }
        return false;
    }

    removeUser(userId) {
        this.data.users = this.data.users.filter(u => u.id !== userId);
        delete this.data.messages[userId]; 
        this.save();
    }

    removeAllUsers() {
        this.data.users = [];
        this.data.messages = {};
        this.save();
    }

    getMessages(userId) {
        return this.data.messages[userId] || [];
    }

    addMessage(userId, text, type) {
        if (!this.data.messages[userId]) {
            this.data.messages[userId] = [];
        }

        const msgObj = {
            text,
            type,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        this.data.messages[userId].push(msgObj);
        this.save();
        return msgObj;
    }

    clearChat(userId) {
        if (this.data.messages[userId]) {
            this.data.messages[userId] = [];
            this.save();
        }
    }
}
