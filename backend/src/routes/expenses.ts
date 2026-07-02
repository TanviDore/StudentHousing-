import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT, requireRole, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get Student Expenses and Monthly Reports
router.get('/', authenticateJWT, requireRole(['STUDENT']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = req.user!.id;

    const expenses = await prisma.expense.findMany({
      where: { studentId },
      orderBy: { date: 'desc' },
    });

    // Generate monthly aggregate reports for charts
    const monthlyReportMap: { [key: string]: { [category: string]: number } } = {};

    expenses.forEach((exp) => {
      const dateObj = new Date(exp.date);
      const monthYear = dateObj.toLocaleString('default', { month: 'short', year: 'numeric' }); // e.g. "Jun 2026"

      if (!monthlyReportMap[monthYear]) {
        monthlyReportMap[monthYear] = {
          RENT: 0,
          FOOD: 0,
          ELECTRICITY: 0,
          LAUNDRY: 0,
          INTERNET: 0,
          TRAVEL: 0,
        };
      }

      const cat = exp.category;
      if (cat in monthlyReportMap[monthYear]) {
        monthlyReportMap[monthYear][cat] += exp.amount;
      }
    });

    const monthlyReport = Object.keys(monthlyReportMap).map((month) => ({
      month,
      ...monthlyReportMap[month],
    }));

    res.json({
      expenses,
      monthlyReport,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Add Student Expense
router.post('/', authenticateJWT, requireRole(['STUDENT']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { category, amount, date, description } = req.body;

    if (!category || !amount) {
      return res.status(400).json({ error: 'Category and amount are required.' });
    }

    const expense = await prisma.expense.create({
      data: {
        category,
        amount: parseFloat(String(amount)),
        date: date ? new Date(date) : new Date(),
        description,
        studentId: req.user!.id,
      },
    });

    res.status(201).json(expense);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete Expense
router.delete('/:id', authenticateJWT, requireRole(['STUDENT']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const expense = await prisma.expense.findUnique({ where: { id: req.params.id } });
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found.' });
    }
    if (expense.studentId !== req.user!.id) {
      return res.status(403).json({ error: 'Unauthorized to delete this expense.' });
    }

    await prisma.expense.delete({ where: { id: req.params.id } });
    res.json({ message: 'Expense deleted successfully.' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Rent Split Calculator
router.post('/split', authenticateJWT, requireRole(['STUDENT']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { rent, electricity, wifi, maintenance, roommatesCount } = req.body;

    if (!rent || !roommatesCount || roommatesCount < 1) {
      return res.status(400).json({ error: 'Rent and valid roommates count are required.' });
    }

    const totalRent = parseFloat(String(rent));
    const totalElec = parseFloat(String(electricity || 0));
    const totalWifi = parseFloat(String(wifi || 0));
    const totalMaint = parseFloat(String(maintenance || 0));
    const divisor = parseInt(String(roommatesCount));

    const totalAmount = totalRent + totalElec + totalWifi + totalMaint;
    const individualShare = Number((totalAmount / divisor).toFixed(2));

    res.json({
      totalAmount,
      individualShare,
      details: {
        rentShare: Number((totalRent / divisor).toFixed(2)),
        electricityShare: Number((totalElec / divisor).toFixed(2)),
        wifiShare: Number((totalWifi / divisor).toFixed(2)),
        maintenanceShare: Number((totalMaint / divisor).toFixed(2)),
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
