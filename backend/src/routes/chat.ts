import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get list of users the current user has chatted with (Contacts list)
router.get('/contacts', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    // Get all unique senders or receivers of messages with the current user
    const messages = await prisma.chatMessage.findMany({
      where: {
        OR: [
          { senderId: userId },
          { receiverId: userId },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });

    const contactIds = new Set<string>();
    messages.forEach((msg) => {
      if (msg.senderId !== userId) contactIds.add(msg.senderId);
      if (msg.receiverId !== userId) contactIds.add(msg.receiverId);
    });

    const contacts = await prisma.user.findMany({
      where: {
        id: { in: Array.from(contactIds) },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        profilePic: true,
      },
    });

    // Populate contacts with their last message
    const contactsWithLastMsg = contacts.map((contact) => {
      const lastMsg = messages.find(
        (m) => (m.senderId === contact.id && m.receiverId === userId) || 
               (m.senderId === userId && m.receiverId === contact.id)
      );
      return {
        ...contact,
        lastMessage: lastMsg || null,
      };
    });

    res.json(contactsWithLastMsg);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get message history between current user and another user
router.get('/history/:contactId', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { contactId } = req.params;

    const chatHistory = await prisma.chatMessage.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: contactId },
          { senderId: contactId, receiverId: userId },
        ],
      },
      orderBy: { createdAt: 'asc' },
    });

    // Mark received messages as read
    await prisma.chatMessage.updateMany({
      where: {
        senderId: contactId,
        receiverId: userId,
        isRead: false,
      },
      data: { isRead: true },
    });

    res.json(chatHistory);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Post a Message (useful for REST API sending, e.g. mock file upload)
router.post('/send', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const senderId = req.user!.id;
    const { receiverId, content, image, document } = req.body;

    if (!receiverId || (!content && !image && !document)) {
      return res.status(400).json({ error: 'Receiver and at least message content or media are required.' });
    }

    const message = await prisma.chatMessage.create({
      data: {
        senderId,
        receiverId,
        content,
        image,
        document,
      },
    });

    res.status(201).json(message);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
