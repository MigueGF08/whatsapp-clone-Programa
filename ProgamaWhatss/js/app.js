// Variables globales
let currentUser = '';
let selectedChat = null;
let messageCheckInterval = null;

// Datos de ejemplo
const chatsData = [
    { id: 1, name: 'María García', avatar: '👩', lastMsg: 'Hola! ¿Cómo estás?', time: '10:30', unread: 0, online: true },
    { id: 2, name: 'Juan Pérez', avatar: '👨', lastMsg: 'Nos vemos mañana', time: '09:15', unread: 0, online: false },
    { id: 3, name: 'Ana López', avatar: '👩‍💼', lastMsg: 'Perfecto, gracias', time: 'Ayer', unread: 0, online: true },
    { id: 4, name: 'Carlos Ruiz', avatar: '👨‍💻', lastMsg: 'Te envío el archivo', time: 'Ayer', unread: 0, online: false },
    { id: 5, name: 'Familia', avatar: '👨‍👩‍👧‍👦', lastMsg: 'Mamá: ¡Te quiero!', time: 'Lun', unread: 0, online: false },
    { id: 6, name: 'Trabajo', avatar: '💼', lastMsg: 'Reunión a las 3pm', time: 'Dom', unread: 0, online: false },
    { id: 7, name: 'Chat Global 🌍', avatar: '🌍', lastMsg: 'Chat con todos los usuarios', time: 'Ahora', unread: 0, online: true },
];

const callsData = [
    { id: 1, name: 'María García', avatar: '👩', type: 'outgoing', time: '10:30', duration: '5:32', missed: false },
    { id: 2, name: 'Juan Pérez', avatar: '👨', type: 'incoming', time: 'Ayer', duration: '2:15', missed: true },
    { id: 3, name: 'Ana López', avatar: '👩‍💼', type: 'missed', time: 'Ayer', duration: '0:00', missed: true },
    { id: 4, name: 'Carlos Ruiz', avatar: '👨‍💻', type: 'outgoing', time: 'Lun', duration: '1:45', missed: false },
];

const statusData = [
    { id: 1, name: 'María García', avatar: '👩', time: 'Hoy, 10:30', image: 'https://via.placeholder.com/300x500/075e54/ffffff?text=Status+1' },
    { id: 2, name: 'Juan Pérez', avatar: '👨', time: 'Hoy, 09:15', image: 'https://via.placeholder.com/300x500/128c7e/ffffff?text=Status+2' },
    { id: 3, name: 'Ana López', avatar: '👩‍💼', time: 'Ayer, 15:45', image: 'https://via.placeholder.com/300x500/25d366/ffffff?text=Status+3' },
];

const messagesData = {
    1: [
        { text: 'Hola! ¿Cómo estás?', sent: false, time: '10:20', user: 'María García' },
        { text: 'Hola! Todo bien, gracias', sent: true, time: '10:25', user: 'Tú' },
    ],
    2: [
        { text: '¿Nos vemos mañana?', sent: false, time: '09:10', user: 'Juan Pérez' },
        { text: 'Sí, perfecto', sent: true, time: '09:12', user: 'Tú' },
    ],
    7: [] // Chat Global - se carga desde el servidor
};

// Inicialización
function initializeApp() {
    // Ocultar splash screen después de 2 segundos
    setTimeout(() => {
        document.getElementById('splashScreen').style.display = 'none';
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('usernameInput').focus();
    }, 2000);

    // Event listeners
    document.getElementById('usernameInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') login();
    });

    document.getElementById('messageInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    document.getElementById('backButton').addEventListener('click', closeChatWindow);

    // Cargar datos iniciales
    loadChats();
    loadCalls();
    loadStatus();
}

// Inicializar chat
async function initializeChat() {
    try {
        // Registrar usuario como online
        const userData = {
            name: currentUser,
            lastSeen: Date.now(),
            online: true
        };
        localStorage.setItem(`user:${currentUser}`, JSON.stringify(userData));

        // Cargar mensajes del chat global
        await loadGlobalMessages();
        
        // Iniciar polling para nuevos mensajes
        startMessagePolling();
        
        // Escuchar cambios en localStorage de otras pestañas
        window.addEventListener('storage', handleStorageChange);
    } catch (error) {
        console.error('Error initializing chat:', error);
    }
}

// Manejar cambios de storage de otras pestañas
function handleStorageChange(e) {
    if (e.key && e.key.startsWith('global-msg:')) {
        loadGlobalMessages();
        if (selectedChat && selectedChat.id === 7) {
            loadMessages(7);
        }
        loadChats();
    }
}

// Cargar mensajes globales
async function loadGlobalMessages() {
    try {
        const messages = [];
        
        // Obtener todos los mensajes del localStorage
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('global-msg:')) {
                try {
                    const msgData = localStorage.getItem(key);
                    if (msgData) {
                        messages.push(JSON.parse(msgData));
                    }
                } catch (e) {
                    console.log('Error parsing message:', key);
                }
            }
        }
        
        // Ordenar por timestamp
        messages.sort((a, b) => a.timestamp - b.timestamp);
        
        // Mantener solo los últimos 100 mensajes
        if (messages.length > 100) {
            const toDelete = messages.slice(0, messages.length - 100);
            toDelete.forEach(msg => {
                const key = `global-msg:${msg.timestamp}-${msg.id}`;
                localStorage.removeItem(key);
            });
            messagesData[7] = messages.slice(-100);
        } else {
            messagesData[7] = messages;
        }
        
        // Actualizar último mensaje en la lista
        if (messages.length > 0) {
            const lastMsg = messages[messages.length - 1];
            const globalChat = chatsData.find(c => c.id === 7);
            if (globalChat) {
                globalChat.lastMsg = `${lastMsg.user}: ${lastMsg.text.substring(0, 30)}${lastMsg.text.length > 30 ? '...' : ''}`;
                globalChat.time = lastMsg.time;
            }
        }
    } catch (error) {
        console.error('Error loading messages:', error);
    }
}

// Iniciar polling para nuevos mensajes
function startMessagePolling() {
    messageCheckInterval = setInterval(async () => {
        await loadGlobalMessages();
        
        if (selectedChat && selectedChat.id === 7) {
            loadMessages(7);
        }
        loadChats();
    }, 2000);
}

// Detener polling
function stopMessagePolling() {
    if (messageCheckInterval) {
        clearInterval(messageCheckInterval);
        messageCheckInterval = null;
    }
    window.removeEventListener('storage', handleStorageChange);
}

// Iniciar sesión
function login() {
    const username = document.getElementById('usernameInput').value.trim();
    if (username) {
        currentUser = username;
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('appContainer').style.display = 'flex';
        document.getElementById('userAvatar').textContent = username.charAt(0).toUpperCase();
        
        // Inicializar chat
        initializeChat();
        
        // Cargar datos
        loadChats();
        loadCalls();
        loadStatus();
    } else {
        alert('Por favor ingresa tu nombre');
    }
}

// Cambiar pestaña
function switchTab(tab) {
    // Actualizar pestañas activas
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    // Mostrar contenido correspondiente
    // (La lógica de visualización se maneja en las funciones de carga)
    if (tab === 'chats') loadChats();
    else if (tab === 'calls') loadCalls();
    else if (tab === 'status') loadStatus();
}

// Cargar lista de chats
function loadChats() {
    const container = document.getElementById('chatsList');
    container.innerHTML = '';
    
    chatsData.forEach(chat => {
        const chatElement = document.createElement('div');
        chatElement.className = 'chat-item';
        chatElement.onclick = () => openChat(chat.id);
        
        chatElement.innerHTML = `
            <div class="chat-avatar">${chat.avatar}</div>
            <div class="chat-info">
                <div class="chat-name">${chat.name}</div>
                <div class="chat-preview">${chat.lastMsg}</div>
            </div>
            <div class="chat-meta">
                <div class="chat-time">${chat.time}</div>
                ${chat.unread > 0 ? `<div class="chat-unread">${chat.unread}</div>` : ''}
            </div>
        `;
        
        container.appendChild(chatElement);
    });
}

// Cargar historial de llamadas
function loadCalls() {
    const container = document.getElementById('chatsList');
    container.innerHTML = '';
    
    callsData.forEach(call => {
        const callElement = document.createElement('div');
        callElement.className = 'chat-item';
        
        callElement.innerHTML = `
            <div class="chat-avatar">${call.avatar}</div>
            <div class="chat-info">
                <div class="chat-name">${call.name}</div>
                <div class="chat-preview">
                    <span class="call-type ${call.type}">
                        ${call.type === 'incoming' ? '↘️' : call.type === 'outgoing' ? '↗️' : '❌'}
                        ${call.missed ? 'Llamada perdida' : `Llamada ${call.type === 'incoming' ? 'entrante' : 'saliente'}`}
                    </span>
                </div>
            </div>
            <div class="chat-meta">
                <div class="chat-time">${call.time}</div>
                ${call.duration !== '0:00' ? `<div class="call-duration">${call.duration}</div>` : ''}
            </div>
        `;
        
        container.appendChild(callElement);
    });
}

// Cargar estados
function loadStatus() {
    const container = document.getElementById('chatsList');
    container.innerHTML = '';
    
    // Mi estado
    const myStatus = document.createElement('div');
    myStatus.className = 'chat-item';
    myStatus.onclick = viewMyStatus;
    
    myStatus.innerHTML = `
        <div class="chat-avatar">${currentUser ? currentUser.charAt(0).toUpperCase() : '👤'}</div>
        <div class="chat-info">
            <div class="chat-name">Mi estado</div>
            <div class="chat-preview">Toca para agregar una actualización</div>
        </div>
    `;
    container.appendChild(myStatus);
    
    // Estados recientes
    const recentStatus = document.createElement('div');
    recentStatus.className = 'section-title';
    recentStatus.textContent = 'Recientes';
    container.appendChild(recententStatus);
    
    statusData.forEach(status => {
        const statusElement = document.createElement('div');
        statusElement.className = 'chat-item';
        statusElement.onclick = () => viewStatus(status.id);
        
        statusElement.innerHTML = `
            <div class="chat-avatar">${status.avatar}</div>
            <div class="chat-info">
                <div class="chat-name">${status.name}</div>
                <div class="chat-preview">${status.time}</div>
            </div>
        `;
        
        container.appendChild(statusElement);
    });
}

// Ver mi estado
function viewMyStatus() {
    alert('Función de ver mi estado - En desarrollo');
}

// Ver estado de un contacto
function viewStatus(statusId) {
    const status = statusData.find(s => s.id === statusId);
    if (!status) return;
    
    const viewer = document.getElementById('statusViewer');
    document.getElementById('statusViewerAvatar').textContent = status.avatar;
    document.getElementById('statusViewerName').textContent = status.name;
    document.getElementById('statusViewerTime').textContent = status.time;
    
    const content = document.getElementById('statusViewerContent');
    content.innerHTML = `<img src="${status.image}" alt="Estado">`;
    
    viewer.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    // Auto-avance después de 5 segundos
    setTimeout(nextStatus, 5000);
}

// Siguiente estado
function nextStatus() {
    const currentStatusId = parseInt(document.querySelector('.status-viewer').dataset.statusId) || 0;
    const currentIndex = statusData.findIndex(s => s.id === currentStatusId);
    const nextIndex = (currentIndex + 1) % statusData.length;
    
    viewStatus(statusData[nextIndex].id);
}

// Cerrar visor de estados
function closeStatusViewer() {
    document.getElementById('statusViewer').style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Responder a un estado
function replyToStatus() {
    const input = document.getElementById('statusReplyInput');
    const text = input.value.trim();
    
    if (text) {
        // Aquí iría la lógica para enviar la respuesta
        console.log(`Respuesta al estado: ${text}`);
        input.value = '';
        closeStatusViewer();
    }
}

// Abrir chat
function openChat(chatId) {
    selectedChat = chatsData.find(c => c.id === chatId);
    if (!selectedChat) return;
    
    // Actualizar UI para móviles
    if (window.innerWidth <= 768) {
        document.querySelector('.sidebar').classList.remove('active');
        document.querySelector('.chat-area').classList.add('active');
    }
    
    // Actualizar encabezado del chat
    document.getElementById('chatTitle').textContent = selectedChat.name;
    document.getElementById('chatStatus').textContent = selectedChat.online ? 'En línea' : 'Desconectado';
    
    // Marcar como leído
    selectedChat.unread = 0;
    loadChats();
    
    // Cargar mensajes
    loadMessages(chatId);
}

// Cerrar ventana de chat (móvil)
function closeChatWindow() {
    if (window.innerWidth <= 768) {
        document.querySelector('.sidebar').classList.add('active');
        document.querySelector('.chat-area').classList.remove('active');
    }
}

// Cargar mensajes de un chat
function loadMessages(chatId) {
    const msgs = messagesData[chatId] || [];
    const container = document.getElementById('messagesArea');
    
    container.innerHTML = msgs.map(msg => {
        const isSent = chatId === 7 ? msg.user === currentUser : msg.sent;
        const displayName = chatId === 7 && !isSent ? msg.user : '';
        
        return `
            <div class="message ${isSent ? 'sent' : 'received'}">
                <div class="message-bubble">
                    ${displayName ? `<div style="font-size: 12px; color: #25d366; font-weight: 600; margin-bottom: 3px;">~${displayName}</div>` : ''}
                    <div class="message-text">${msg.text}</div>
                    <div class="message-meta">
                        <span class="message-time">${msg.time}</span>
                        ${isSent ? '<span class="message-status">✓✓</span>' : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    container.scrollTop = container.scrollHeight;
}

// Enviar mensaje
async function sendMessage() {
    const input = document.getElementById('messageInput');
    const text = input.value.trim();
    
    if (text && selectedChat) {
        const time = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
        
        if (selectedChat.id === 7) {
            // Chat global - guardar en localStorage
            try {
                const timestamp = Date.now();
                const msgId = Math.random().toString(36).substr(2, 9);
                const message = {
                    text: text,
                    user: currentUser,
                    time: time,
                    timestamp: timestamp,
                    id: msgId
                };
                
                const key = `global-msg:${timestamp}-${msgId}`;
                localStorage.setItem(key, JSON.stringify(message));
                
                messagesData[7].push(message);
                loadMessages(7);
                input.value = '';
                
                // Actualizar lista de chats
                const globalChat = chatsData.find(c => c.id === 7);
                if (globalChat) {
                    globalChat.lastMsg = `${currentUser}: ${text.substring(0, 30)}${text.length > 30 ? '...' : ''}`;
                    globalChat.time = time;
                    loadChats();
                }
                
                // Disparar evento para otras pestañas
                window.dispatchEvent(new StorageEvent('storage', {
                    key: key,
                    newValue: JSON.stringify(message)
                }));
                
            } catch (error) {
                console.error('Error sending message:', error);
                alert('Error al enviar mensaje. Intenta de nuevo.');
            }
        } else {
            // Chat local (simulado)
            const msg = { text, sent: true, time, user: currentUser };
            
            if (!messagesData[selectedChat.id]) messagesData[selectedChat.id] = [];
            messagesData[selectedChat.id].push(msg);
            
            loadMessages(selectedChat.id);
            input.value = '';
            
            // Auto reply para chats locales
            setTimeout(() => {
                const replies = ['Perfecto! 👍', 'Claro que sí!', 'Jajaja 😂', 'De acuerdo', 'Entendido!'];
                const reply = { text: replies[Math.floor(Math.random() * replies.length)], sent: false, time, user: selectedChat.name };
                messagesData[selectedChat.id].push(reply);
                loadMessages(selectedChat.id);
                
                // Actualizar último mensaje en la lista de chats
                selectedChat.lastMsg = reply.text;
                selectedChat.time = reply.time;
                loadChats();
            }, 1500);
        }
    }
}

// Simular mensajes entrantes
setInterval(() => {
    // Solo enviar mensajes aleatorios a chats que no sean el global
    const localChats = chatsData.filter(c => c.id !== 7);
    const randomChat = localChats[Math.floor(Math.random() * localChats.length)];
    const messages = [
        'Hola! ¿Qué tal?',
        'Oye, ¿viste mi mensaje?',
        'Gracias! 😊',
        '¿Tienes tiempo?',
        'Me acabo de acordar...',
        '¿Qué tal tu día?',
        'Tengo una noticia!',
        'No te vas a creer',
        '¿Estás disponible?',
        'Mira esto! 👀'
    ];
    const randomMsg = messages[Math.floor(Math.random() * messages.length)];
    
    // Solo agregar mensaje si el chat no está abierto
    if (selectedChat?.id !== randomChat.id) {
        if (!messagesData[randomChat.id]) messagesData[randomChat.id] = [];
        
        const time = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
        messagesData[randomChat.id].push({
            text: randomMsg,
            sent: false,
            time: time,
            user: randomChat.name
        });
        
        // Actualizar último mensaje
        randomChat.lastMsg = randomMsg;
        randomChat.time = time;
        randomChat.unread++;
        
        loadChats();
    }
}, 20000); // Cada 20 segundos

// Limpieza al cerrar la página
window.addEventListener('beforeunload', () => {
    try {
        const userData = {
            name: currentUser,
            lastSeen: Date.now(),
            online: false
        };
        localStorage.setItem(`user:${currentUser}`, JSON.stringify(userData));
    } catch (error) {
        console.error('Error updating user status:', error);
    }
    stopMessagePolling();
});

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', initializeApp);
