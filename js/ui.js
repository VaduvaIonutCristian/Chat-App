export class UI {
    constructor() {
        this.elements = {
            app: document.getElementById('app'),
            userList: document.getElementById('user-list'),
            messagesContainer: document.getElementById('messages-container'),
            headerName: document.getElementById('header-name'),
            headerAvatar: document.getElementById('header-avatar'),
            profileName: document.getElementById('profile-name'),
            profileAvatar: document.getElementById('profile-avatar'),
            messageInput: document.getElementById('message-input')
        };
    }

    renderUserList(users, activeUserId) {
        this.elements.userList.innerHTML = '';
        
        users.forEach(user => {
            const li = document.createElement('li');
            li.className = `user-item ${user.id === activeUserId ? 'active' : ''}`;
            li.dataset.id = user.id;
            
            li.innerHTML = `
                <img src="${user.photo}" class="avatar" alt="Avatar">
                <div class="user-item-info">
                    <span class="user-username">${user.username}</span>
                    <span class="user-name">${user.name}</span>
                </div>
            `;
            
            li.addEventListener('click', () => {
                const event = new CustomEvent('user-select', { detail: user.id });
                document.dispatchEvent(event);
            });

            this.elements.userList.appendChild(li);
        });
    }

    updateActiveUserDisplay(user) {
        this.elements.app.dataset.currentUser = user ? user.id : "";
        
        if (user) {
            this.elements.headerName.textContent = user.username;
            this.elements.headerAvatar.src = user.photo;
            this.elements.profileName.textContent = user.name;
            this.elements.profileAvatar.src = user.photo;
            this.elements.messageInput.focus();
        }
    }

    renderMessages(messages) {
        this.elements.messagesContainer.innerHTML = '';
        messages.forEach(msg => this.appendMessage(msg));
    }

    appendMessage(msg) {
        const div = document.createElement('div');
        div.className = `message ${msg.type}`;
        div.innerHTML = `
            <p>${msg.text}</p>
            <span class="timestamp">${msg.timestamp}</span>
        `;
        this.elements.messagesContainer.appendChild(div);
        this.scrollToBottom();
    }

    scrollToBottom() {
        this.elements.messagesContainer.scrollTop = this.elements.messagesContainer.scrollHeight;
    }

    clearInput() {
        this.elements.messageInput.value = '';
    }

    toggleTheme() {
        document.body.classList.toggle('dark-mode');
    }
}
