import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT, requireRole, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get Roommate Profile
router.get('/profile', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const profile = await prisma.roommateProfile.findUnique({
      where: { userId: req.user!.id },
    });

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found.' });
    }

    res.json(profile);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create or Update Roommate Profile
router.post('/', authenticateJWT, requireRole(['STUDENT']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      gender,
      age,
      college,
      budget,
      studyHours,
      sleepSchedule,
      smoking,
      drinking,
      foodPref,
      language,
      cleanliness,
      hobbies,
    } = req.body;

    const data = {
      gender: String(gender).toUpperCase(),
      age: parseInt(String(age)),
      college: String(college),
      budget: parseFloat(String(budget)),
      studyHours: String(studyHours).toUpperCase(),
      sleepSchedule: String(sleepSchedule).toUpperCase(),
      smoking: smoking === true || smoking === 'true',
      drinking: drinking === true || drinking === 'true',
      foodPref: String(foodPref).toUpperCase(),
      language: String(language),
      cleanliness: String(cleanliness).toUpperCase(),
      hobbies: String(hobbies),
    };

    const profile = await prisma.roommateProfile.upsert({
      where: { userId: req.user!.id },
      update: data,
      create: {
        ...data,
        userId: req.user!.id,
      },
    });

    res.json(profile);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get Compatible Roommates Matches
router.get('/matches', authenticateJWT, requireRole(['STUDENT']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    // 1. Get current user's profile
    const myProfile = await prisma.roommateProfile.findUnique({
      where: { userId: req.user!.id },
    });

    if (!myProfile) {
      return res.status(400).json({ error: 'Please create your roommate profile first.' });
    }

    // 2. Fetch all other roommate profiles
    const otherProfiles = await prisma.roommateProfile.findMany({
      where: {
        userId: { not: req.user!.id },
        gender: myProfile.gender, // Limit to same-gender roommate suggestions by default
      },
      include: {
        user: {
          select: { name: true, email: true, profilePic: true },
        },
      },
    });

    // 3. Compute matching scores
    const matches = otherProfiles.map((other) => {
      let score = 0;
      let maxScore = 100;

      // College match (25 pts)
      if (other.college.toLowerCase() === myProfile.college.toLowerCase()) {
        score += 25;
      }

      // Sleep schedule (15 pts)
      if (other.sleepSchedule === myProfile.sleepSchedule) {
        score += 15;
      }

      // Study hours (15 pts)
      if (other.studyHours === myProfile.studyHours) {
        score += 15;
      }

      // Cleanliness level (15 pts)
      if (other.cleanliness === myProfile.cleanliness) {
        score += 15;
      }

      // Budget overlap (15 pts)
      // Max score if rent difference is within ₹2000
      const budgetDiff = Math.abs(other.budget - myProfile.budget);
      if (budgetDiff <= 2000) {
        score += 15;
      } else if (budgetDiff <= 4000) {
        score += 8;
      }

      // Smoking/Drinking alignment (10 pts)
      if (other.smoking === myProfile.smoking && other.drinking === myProfile.drinking) {
        score += 10;
      } else if (other.smoking === myProfile.smoking) {
        score += 5;
      }

      // Food preference alignment (5 pts)
      if (other.foodPref === myProfile.foodPref || other.foodPref === 'BOTH' || myProfile.foodPref === 'BOTH') {
        score += 5;
      }

      return {
        profile: other,
        matchPercentage: score,
      };
    });

    // Sort matches from highest to lowest score
    const sortedMatches = matches.sort((a, b) => b.matchPercentage - a.matchPercentage);

    res.json(sortedMatches);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
