function personalChatHandler(io, socket) {
  socket.on('send_private', ({ targetId, content }) => {
    io.to(targetId).emit('new_message', {
      User: { username: socket.user?.username },
      content,
      timestamp: new Date()
    });
  });
}

module.exports = personalChatHandler;
