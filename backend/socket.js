let io;

module.exports = {
  init: (socketServer) => {
    io = socketServer;
    return io;
  },

  getIO: () => {
    if (!io) {
      throw new Error("Socket.IO has not been initialized.");
    }

    return io;
  },
};
