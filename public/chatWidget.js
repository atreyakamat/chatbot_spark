const chatToggleBtn = document.getElementById('chat-toggle-btn');
const chatWindow = document.getElementById('chat-window');
const closeChatBtn = document.getElementById('close-chat');
const sendBtn = document.getElementById('send-btn');
const userInput = document.getElementById('user-input');
const messagesContainer = document.getElementById('chat-messages');

// Generate a random session ID for this page load
const sessionId = 'sess_' + Math.random().toString(36).substr(2, 9);

// Toggle Chat
chatToggleBtn.addEventListener('click', () => {
    chatWindow.classList.toggle('hidden');
});

closeChatBtn.addEventListener('click', () => {
    chatWindow.classList.add('hidden');
});

// Send Message Logic
async function sendMessage(text) {
    if (!text) return;

    // 1. Add User Message to UI
    addMessage(text, 'user');
    userInput.value = ''; // Clear the input field

    try {
        // 3. Call Backend
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, sessionId })
        });

        const data = await response.json();

        // 4. Remove loading and show Bot Response
        addMessage(data.message, 'bot');

    } catch (error) {
        addMessage('Sorry, something went wrong.', 'bot');
        console.error(error);
    }
}

// Helper: Add Message to DOM
function addMessage(html, sender) {
    const div = document.createElement('div');
    div.classList.add('message', sender);
    div.innerHTML = html; // Allow HTML for links
    div.id = 'msg-' + Date.now();
    messagesContainer.appendChild(div);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    return div.id;
}

// Helper: Remove Message
function removeMessage(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

// Helper: Quick Actions
window.sendQuick = function(text) {
    sendMessage(text);
};

// Event Listeners
sendBtn.addEventListener('click', () => sendMessage(userInput.value));

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage(userInput.value);
});
