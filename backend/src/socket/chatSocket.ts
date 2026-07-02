import { Server, Socket } from 'socket.io';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// In-memory mapping of userId -> socketId
const onlineUsers = new Map<string, string>();

export const setupSocketHandlers = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    // console.log(`Socket connected: ${socket.id}`);

    // Register User ID with Socket ID
    socket.on('register_user', (userId: string) => {
      onlineUsers.set(userId, socket.id);
      // console.log(`User registered: ${userId} with socket ${socket.id}`);
      io.emit('online_users_list', Array.from(onlineUsers.keys()));
    });

    // Chat Message
    socket.on('send_message', async (data: {
      senderId: string;
      receiverId: string;
      content?: string;
      image?: string;
      document?: string;
    }) => {
      try {
        const { senderId, receiverId, content, image, document } = data;

        // Save to Database
        const message = await prisma.chatMessage.create({
          data: {
            senderId,
            receiverId,
            content,
            image,
            document,
          },
        });

        // Send to receiver if online
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('receive_message', message);
        }

        // Send confirmation back to sender
        socket.emit('message_sent_confirm', message);
      } catch (error) {
        console.error('Socket send_message error:', error);
      }
    });

    // Typing Indicators
    socket.on('typing', (data: { senderId: string; receiverId: string }) => {
      const receiverSocketId = onlineUsers.get(data.receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing_status', {
          senderId: data.senderId,
          isTyping: true,
        });
      }
    });

    socket.on('stop_typing', (data: { senderId: string; receiverId: string }) => {
      const receiverSocketId = onlineUsers.get(data.receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing_status', {
          senderId: data.senderId,
          isTyping: false,
        });
      }
    });

    // Read Receipts
    socket.on('mark_as_read', async (data: { senderId: string; receiverId: string }) => {
      try {
        // Mark messages as read in DB
        await prisma.chatMessage.updateMany({
          where: {
            senderId: data.senderId, // the other guy sent it
            receiverId: data.receiverId, // current user received it
            isRead: false,
          },
          data: { isRead: true },
        });

        const senderSocketId = onlineUsers.get(data.senderId);
        if (senderSocketId) {
          io.to(senderSocketId).emit('messages_read_confirm', {
            readerId: data.receiverId,
          });
        }
      } catch (error) {
        console.error('Socket mark_as_read error:', error);
      }
    });

    // Real-Time Notifications Trigger
    socket.on('send_notification', (data: {
      targetUserId: string;
      type: string; // 'BOOKING_ACCEPTED', 'BOOKING_REJECTED', 'ROOMMATE_REQUEST', 'PRICE_DROP', 'NEW_PROPERTY', 'NEW_REVIEW'
      title: string;
      message: string;
      referenceId?: string;
    }) => {
      const targetSocketId = onlineUsers.get(data.targetUserId);
      if (targetSocketId) {
        io.to(targetSocketId).emit('notification', {
          type: data.type,
          title: data.title,
          message: data.message,
          referenceId: data.referenceId,
          createdAt: new Date(),
        });
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      // Find and remove disconnected user from map
      let disconnectedUserId: string | null = null;
      for (const [userId, socketId] of onlineUsers.entries()) {
        if (socketId === socket.id) {
          disconnectedUserId = userId;
          break;
        }
      }

      if (disconnectedUserId) {
        onlineUsers.delete(disconnectedUserId);
        // console.log(`User deregistered: ${disconnectedUserId}`);
        io.emit('online_users_list', Array.from(onlineUsers.keys()));
      }
    });
  });
};
