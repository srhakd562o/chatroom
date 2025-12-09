function chatHandler(io, socket) {
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    socket.emit('room_joined', { roomId, username: socket.user?.username });
    socket.to(roomId).emit('system_message', {
      content: `${socket.user?.username} has joined the room.`,
      timestamp: new Date()
    });
  });

  socket.on('send_message', ({ roomId, content }) => {
    io.to(roomId).emit('new_message', {
      User: { username: socket.user?.username },
      content,
      timestamp: new Date()
    });
  });
}

module.exports = chatHandler;
