import { Store } from './store.js';
import { Api } from './api.js';
import { UI } from './ui.js';

class App {
    constructor() {
        this.store = new Store();
        this.ui = new UI();
        this.activeUserId = null;

        this.socket = new WebSocket('wss://echo.websocket.org');

        this.initSocketListeners();
        this.initEventListeners();
        this.render();
    }

    initSocketListeners() {
        this.socket.onopen = () => {
            console.log("WebSocket Connected");
        };

        this.socket.onmessage = (event) => {
            if (this.activeUserId) {
                const msg = this.store.addMessage(this.activeUserId, event.data, 'received');
                this.ui.appendMessage(msg);
            }
        };

        this.socket.onerror = (err) => console.error("WebSocket Error:", err);
    }

    initEventListeners() {
        const searchForm = document.getElementById('search-user-form');
        if (searchForm) {
            searchForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const input = document.getElementById('user-search-input');
                const query = input.value.trim();
                
                if (!query) return;

                const results = await Api.searchUsers(query);
                
                if (results.length > 0) {
                    const newUser = results[0];
                    if(this.store.addUser(newUser)) {
                        this.render(); 
                        this.selectUser(newUser.id);
                    } else {
                        alert('User is already in your list! Selecting them now.');
                        this.selectUser(newUser.id);
                    }
                    input.value = '';
                } else {
                    alert('User not found!');
                }
            });
        }

        document.addEventListener('user-select', (e) => {
            this.selectUser(e.detail);
        });

        const messageForm = document.getElementById('message-form');
        if (messageForm) {
            messageForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const input = document.getElementById('message-input');
                const text = input.value.trim();
                
                if (!text || !this.activeUserId) return;

                const msg = this.store.addMessage(this.activeUserId, text, 'sent');
                this.ui.appendMessage(msg);
                input.value = '';

                this.triggerBotReply();
            });
        }

        const clearBtn = document.getElementById('clear-chat-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (this.activeUserId && confirm("Are you sure you want to clear this chat?")) {
                    this.store.clearChat(this.activeUserId);
                    this.ui.renderMessages([]);
                }
            });
        }

        const deleteUserBtn = document.getElementById('delete-user-btn');
        if (deleteUserBtn) {
            deleteUserBtn.addEventListener('click', () => {
                if (this.activeUserId && confirm("Delete this user?")) {
                    this.store.removeUser(this.activeUserId);
                    this.activeUserId = null;
                    this.render();
                }
            });
        }

        const deleteAllBtn = document.getElementById('delete-all-btn');
        if (deleteAllBtn) {
            deleteAllBtn.addEventListener('click', () => {
                if (confirm("Delete ALL users and messages?")) {
                    this.store.removeAllUsers();
                    this.activeUserId = null;
                    this.render();
                }
            });
        }

        const themeBtn = document.getElementById('theme-btn');
        if (themeBtn) {
            themeBtn.addEventListener('click', () => this.ui.toggleTheme());
        }
    }

    async triggerBotReply() {
        if (!this.activeUserId) return;

        const delay = Math.floor(Math.random() * 1000) + 1000;

        setTimeout(async () => {
            const fact = await Api.getFunFact();
            
            if (this.socket.readyState === WebSocket.OPEN) {
                this.socket.send(fact);
            } else {
                console.warn("Socket not ready");
                const msg = this.store.addMessage(this.activeUserId, fact, 'received');
                this.ui.appendMessage(msg);
            }
        }, delay);
    }

    selectUser(userId) {
        this.activeUserId = userId;
        const users = this.store.getUsers();
        const user = users.find(u => u.id === userId);

        if (user) {
            this.ui.updateActiveUserDisplay(user);
            const messages = this.store.getMessages(userId);
            this.ui.renderMessages(messages);
            this.ui.renderUserList(users, this.activeUserId);
        }
    }

    render() {
        const users = this.store.getUsers()
        this.ui.renderUserList(users, this.activeUserId);
        
        if (!this.activeUserId) {
            this.ui.updateActiveUserDisplay(null);
        }
    }
}

new App();