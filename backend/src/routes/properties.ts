import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT, requireRole, AuthenticatedRequest } from '../middleware/auth';
import { scanListingForFraud } from '../services/fraud';
import { calculateSafetyScore } from '../services/safety';
import { getAIRecommendations } from '../services/recommendations';
import { processChatbotMessage } from '../services/chatbot';

const router = Router();
const prisma = new PrismaClient();

// Get Properties with Advanced Filters & Sorting
router.get('/', async (req, res) => {
  try {
    const {
      city,
      college,
      budget,
      type,
      roomType,
      sharingType,
      gender,
      wifi,
      ac,
      parking,
      food,
      laundry,
      petFriendly,
      search,
      sort,
    } = req.query;

    const whereClause: any = {
      availability: true,
      verified: true, // Show only verified listings by default, admins can see unverified
    };

    if (city) whereClause.city = String(city);
    if (college) whereClause.nearbyCollege = String(college);
    if (budget) whereClause.rent = { lte: parseFloat(String(budget)) };
    if (type) whereClause.type = String(type);
    if (roomType) whereClause.roomType = String(roomType);
    if (sharingType) whereClause.sharingType = String(sharingType);
    if (gender) whereClause.gender = String(gender);

    if (wifi === 'true') whereClause.wifi = true;
    if (ac === 'true') whereClause.ac = true;
    if (parking === 'true') whereClause.parking = true;
    if (food === 'true') whereClause.food = true;
    if (laundry === 'true') whereClause.laundry = true;
    if (petFriendly === 'true') whereClause.petFriendly = true;

    if (search) {
      whereClause.OR = [
        { name: { contains: String(search) } },
        { address: { contains: String(search) } },
        { nearbyCollege: { contains: String(search) } },
      ];
    }

    let orderBy: any = {};
    if (sort === 'price_asc') {
      orderBy = { rent: 'asc' };
    } else if (sort === 'price_desc') {
      orderBy = { rent: 'desc' };
    } else if (sort === 'rating') {
      orderBy = { safetyScore: 'desc' };
    } else {
      orderBy = { id: 'asc' };
    }

    const properties = await prisma.property.findMany({
      where: whereClause,
      orderBy,
    });

    res.json(properties);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// AI Recommendation Engine
router.post('/recommendations', async (req, res) => {
  try {
    const { budget, college, gender, amenities } = req.body;
    
    if (!budget || !college || !gender) {
      return res.status(400).json({ error: 'Budget, college, and gender preferences are required.' });
    }

    const recommendations = await getAIRecommendations({
      budget: parseFloat(String(budget)),
      college: String(college),
      gender: gender as any,
      amenities: amenities || {},
    });

    res.json(recommendations);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Chatbot Process Endpoint
router.post('/chatbot', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const chatbotResult = await processChatbotMessage(message);
    res.json(chatbotResult);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Owner: Create a Property Listing with Fraud Scan
router.post('/', authenticateJWT, requireRole(['OWNER', 'ADMIN']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      name,
      type,
      rent,
      deposit,
      address,
      city,
      nearbyCollege,
      roomType,
      sharingType,
      gender,
      furnished,
      latitude,
      longitude,
      wifi,
      ac,
      parking,
      food,
      laundry,
      petFriendly,
      images,
      videoTour,
      virtualTour360,
    } = req.body;

    const rentVal = parseFloat(String(rent));

    // Run Fraud Detection scan
    const fraudScan = await scanListingForFraud({
      name,
      rent: rentVal,
      nearbyCollege,
      city,
      images,
      address,
    });

    // Auto-verify if NOT suspicious. Otherwise require admin verification.
    const isVerified = !fraudScan.isSuspicious;

    const property = await prisma.property.create({
      data: {
        name,
        type,
        rent: rentVal,
        deposit: parseFloat(String(deposit)),
        address,
        city,
        nearbyCollege,
        roomType,
        sharingType,
        gender,
        furnished,
        latitude: parseFloat(String(latitude || 0)),
        longitude: parseFloat(String(longitude || 0)),
        wifi: wifi === true || wifi === 'true',
        ac: ac === true || ac === 'true',
        parking: parking === true || parking === 'true',
        food: food === true || food === 'true',
        laundry: laundry === true || laundry === 'true',
        petFriendly: petFriendly === true || petFriendly === 'true',
        images,
        videoTour,
        virtualTour360,
        verified: isVerified,
        ownerId: req.user!.id,
        safetyScore: calculateSafetyScore([], parking === true || parking === 'true'),
      },
    });

    res.status(201).json({
      property,
      fraudWarning: fraudScan.isSuspicious ? fraudScan.reasons : null,
      message: fraudScan.isSuspicious 
        ? 'Warning: Listing flagged for manual admin review due to price or visual anomaly.' 
        : 'Listing created and approved successfully.',
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get Property Details & Reviews
router.get('/:id', async (req, res) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id: req.params.id },
      include: {
        owner: {
          select: { id: true, name: true, email: true, profilePic: true },
        },
        reviews: {
          include: {
            student: { select: { name: true, profilePic: true } },
          },
        },
      },
    });

    if (!property) {
      return res.status(404).json({ error: 'Property not found.' });
    }

    res.json(property);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create Property Review (Verified Students Only)
router.post('/:id/reviews', authenticateJWT, requireRole(['STUDENT']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id: propertyId } = req.params;
    const { rating, cleanliness, ownerBehavior, foodQuality, internet, security, noiseLevel, maintenance, comment } = req.body;

    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user || !user.verified) {
      return res.status(403).json({ error: 'Only verified college students can submit reviews.' });
    }

    const review = await prisma.review.create({
      data: {
        rating: parseInt(String(rating)),
        cleanliness: parseInt(String(cleanliness)),
        ownerBehavior: parseInt(String(ownerBehavior)),
        foodQuality: parseInt(String(foodQuality)),
        internet: parseInt(String(internet)),
        security: parseInt(String(security)),
        noiseLevel: parseInt(String(noiseLevel)),
        maintenance: parseInt(String(maintenance)),
        comment,
        studentId: req.user!.id,
        propertyId,
      },
    });

    // Recompute Property Safety Score
    const allReviews = await prisma.review.findMany({ where: { propertyId } });
    const property = await prisma.property.findUnique({ where: { id: propertyId } });
    const safetyScore = calculateSafetyScore(allReviews, property?.parking || false);

    await prisma.property.update({
      where: { id: propertyId },
      data: { safetyScore },
    });

    res.status(201).json(review);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get Bookings for Authenticated Student
router.get('/bookings/student', authenticateJWT, requireRole(['STUDENT']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const bookings = await prisma.bookingRequest.findMany({
      where: { studentId: req.user!.id },
      include: {
        property: {
          select: { name: true, rent: true, images: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(bookings);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get Bookings for Authenticated Owner
router.get('/bookings/owner', authenticateJWT, requireRole(['OWNER', 'ADMIN']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const bookings = await prisma.bookingRequest.findMany({
      where: {
        property: { ownerId: req.user!.id }
      },
      include: {
        property: {
          select: { name: true, rent: true }
        },
        student: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(bookings);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update Booking Request Status (Owner Accept/Reject)
router.put('/bookings/:id', authenticateJWT, requireRole(['OWNER', 'ADMIN']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status } = req.body; // ACCEPTED, REJECTED
    const { id } = req.params;

    const booking = await prisma.bookingRequest.findUnique({
      where: { id },
      include: { property: true }
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking request not found.' });
    }

    if (booking.property.ownerId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Unauthorized to update this booking request.' });
    }

    const updated = await prisma.bookingRequest.update({
      where: { id },
      data: { status }
    });

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Send Booking Request (Student)
router.post('/:id/bookings', authenticateJWT, requireRole(['STUDENT']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { message } = req.body;
    const { id: propertyId } = req.params;

    const existingBooking = await prisma.bookingRequest.findFirst({
      where: { studentId: req.user!.id, propertyId },
    });

    if (existingBooking) {
      return res.status(400).json({ error: 'You have already requested a booking for this property.' });
    }

    const booking = await prisma.bookingRequest.create({
      data: {
        studentId: req.user!.id,
        propertyId,
        message,
      },
    });

    res.status(201).json(booking);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
