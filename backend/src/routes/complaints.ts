import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get Student complaints OR Owner complaints
router.get('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { role } = req.user!;

    if (role === 'STUDENT') {
      const complaints = await prisma.complaint.findMany({
        where: { studentId: userId },
        include: {
          property: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(complaints);
    } else if (role === 'OWNER') {
      const complaints = await prisma.complaint.findMany({
        where: { ownerId: userId },
        include: {
          property: { select: { name: true } },
          student: { select: { name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(complaints);
    } else if (role === 'ADMIN') {
      const complaints = await prisma.complaint.findMany({
        include: {
          property: { select: { name: true } },
          student: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
      return res.json(complaints);
    }

    res.status(403).json({ error: 'Unauthorized role.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Student Submit a Complaint
router.post('/', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { category, description, propertyId } = req.body;

    if (!category || !description || !propertyId) {
      return res.status(400).json({ error: 'Category, description, and property reference are required.' });
    }

    // Find the property to know the owner
    const property = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!property) {
      return res.status(404).json({ error: 'Property not found.' });
    }

    const complaint = await prisma.complaint.create({
      data: {
        category,
        description,
        studentId: req.user!.id,
        propertyId,
        ownerId: property.ownerId,
      },
    });

    res.status(201).json(complaint);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update Complaint Status (Owner or Admin)
router.put('/:id', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status } = req.body; // PENDING, IN_PROGRESS, RESOLVED
    const { id } = req.params;

    const complaint = await prisma.complaint.findUnique({ where: { id } });
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found.' });
    }

    // Validate that only the assigned owner or an admin can edit
    if (complaint.ownerId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Unauthorized to update this complaint status.' });
    }

    const updatedComplaint = await prisma.complaint.update({
      where: { id },
      data: { status },
    });

    res.json(updatedComplaint);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
