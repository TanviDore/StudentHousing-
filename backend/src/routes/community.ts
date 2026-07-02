import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get All Forum Posts
router.get('/', async (req, res) => {
  try {
    const posts = await prisma.post.findMany({
      include: {
        student: { select: { id: true, name: true, profilePic: true } },
        comments: {
          include: {
            student: { select: { name: true, profilePic: true } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(posts);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create a Post (Students Only)
router.post('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required.' });
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        studentId: req.user!.id,
      },
    });

    const populatedPost = await prisma.post.findUnique({
      where: { id: post.id },
      include: {
        student: { select: { id: true, name: true, profilePic: true } },
        comments: true,
      },
    });

    res.status(201).json(populatedPost);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Like/Upvote a Post
router.put('/:id/like', authenticateJWT, async (req, res) => {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    const updatedPost = await prisma.post.update({
      where: { id: req.params.id },
      data: {
        likesCount: post.likesCount + 1,
      },
    });

    res.json(updatedPost);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Add a Comment to a Post
router.post('/:id/comments', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { content } = req.body;
    const { id: postId } = req.params;

    if (!content) {
      return res.status(400).json({ error: 'Comment content is required.' });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        studentId: req.user!.id,
        postId,
      },
      include: {
        student: { select: { name: true, profilePic: true } },
      },
    });

    res.status(201).json(comment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
