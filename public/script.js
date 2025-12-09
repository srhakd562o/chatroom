const token = localStorage.getItem('token');
const socket = io({ auth: { token } });

const chatBox = document.getElementById('chat-box');
const form = document.getElementById('chat-form');
const messageInput = document.getElementById('message');
const onlineList = document.getElementById('online-users');
const joinRoomBtn = document.getElementById('joinRoomBtn');
const emailSearch = document.getElementById('emailSearch');

let currentRoomId = null;

// Decode JWT to get user info
function getUserFromToken() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return { id: payload.id, username: payload.username, email: payload.email };
  } catch {
    return null;
  }
}

function generateRoomId(myIdentifier, targetIdentifier) {
  return [myIdentifier, targetIdentifier].sort().join('_');
}

function renderMessage(msg) {
  const user = getUserFromToken();
  const div = document.createElement('div');
  div.className = (user && msg.User?.username === user.username) ? 'message-right' : 'message-left';
  const time = msg.timestamp ? new Date(msg.timestamp) : new Date();
  div.innerHTML = `<strong>${msg.User?.username || 'Unknown'}</strong>: ${msg.content}
                   <div class="meta">${time.toLocaleTimeString()}</div>`;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Notify server that user is online
const user = getUserFromToken();
if (user) socket.emit('user online', user);

// Show online users
socket.on('online users', users => {
  onlineList.innerHTML = Array.isArray(users)
    ? `<strong>Online Users:</strong> ${users.map(u => u.username).join(', ')}`
    : `<strong>Online Users:</strong> ${users.username}`;
});

// Join room
joinRoomBtn.addEventListener("click", () => {
  const myIdentifier = user?.email;
  const targetIdentifier = emailSearch.value.trim();
  if (!myIdentifier || !targetIdentifier) {
    alert("Both identifiers are required to join a room.");
    return;
  }
  currentRoomId = generateRoomId(myIdentifier, targetIdentifier);
  socket.emit("join_room", currentRoomId);
  chatBox.innerHTML = '';
});

// Send message
form.addEventListener('submit', e => {
  e.preventDefault();
  const content = messageInput.value.trim();
  if (!content || !currentRoomId) return;
  socket.emit('send_message', { roomId: currentRoomId, content });
  messageInput.value = '';
});

// Receive messages
socket.on('new_message', renderMessage);

// Room join confirmation
socket.on('room_joined', ({ roomId, username }) => {
  const div = document.createElement('div');
  div.className = 'system-message';
  div.textContent = `You (${username}) joined room: ${roomId}`;
  chatBox.appendChild(div);
});

// System messages
socket.on('system_message', (msg) => {
  const div = document.createElement('div');
  div.className = 'system-message';
  div.textContent = msg.content;
  chatBox.appendChild(div);
});
