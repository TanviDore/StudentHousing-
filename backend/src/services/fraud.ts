import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface FraudScanResult {
  isSuspicious: boolean;
  reasons: string[];
}

export async function scanListingForFraud(data: {
  name: string;
  rent: number;
  nearbyCollege: string;
  city: string;
  images: string;
  address: string;
}): Promise<FraudScanResult> {
  const reasons: string[] = [];

  // Rule 1: Suspiciously low pricing compared to other listings in the same city/college area.
  // Get average rent of other listings in this college area
  const similarListings = await prisma.property.findMany({
    where: {
      nearbyCollege: data.nearbyCollege,
      city: data.city,
      verified: true, // Only compare against verified properties to avoid skewing
    },
    select: { rent: true },
  });

  if (similarListings.length >= 2) {
    const avgRent = similarListings.reduce((sum, item) => sum + item.rent, 0) / similarListings.length;
    // If new rent is less than 35% of the average rent, flag it
    if (data.rent < avgRent * 0.35) {
      reasons.push(`Extremely low pricing: Rent (₹${data.rent}) is less than 35% of the area average (₹${Math.round(avgRent)}).`);
    }
  } else {
    // Hardcoded safety net: Rent below ₹2000 in major metros is flagged
    if (data.rent < 2000 && (data.city.toLowerCase() === 'delhi' || data.city.toLowerCase() === 'mumbai')) {
      reasons.push(`Suspiciously cheap rent (₹${data.rent}) for a tier 1 metropolitan city.`);
    }
  }

  // Rule 2: Duplicate Images Check
  // Break down images string and see if any image URL matches existing properties
  const imageUrls = data.images.split(',').map((img) => img.trim()).filter(Boolean);
  if (imageUrls.length > 0) {
    const duplicateImageListings = await prisma.property.findMany({
      where: {
        OR: imageUrls.map((url) => ({
          images: {
            contains: url,
          },
        })),
      },
      select: { id: true, name: true },
    });

    if (duplicateImageListings.length > 0) {
      reasons.push(`Duplicate images: Image URL matches existing listings: ${duplicateImageListings.map((l) => l.name).join(', ')}.`);
    }
  }

  // Rule 3: Spam Keywords in title/description/address
  const spamKeywords = ['free money', 'guaranteed cash', 'win cash', 'bitcoin', 'crypto payment only', 'pay advanced deposit before visiting', 'no visit allowed'];
  const textToCheck = `${data.name} ${data.address}`.toLowerCase();
  
  spamKeywords.forEach((keyword) => {
    if (textToCheck.includes(keyword)) {
      reasons.push(`Contains potential scam keyword: "${keyword}".`);
    }
  });

  return {
    isSuspicious: reasons.length > 0,
    reasons,
  };
}
