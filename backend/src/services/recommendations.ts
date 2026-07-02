import { PrismaClient, Property } from '@prisma/client';

const prisma = new PrismaClient();

interface RecommendationCriteria {
  budget: number;
  college: string;
  gender: 'BOYS' | 'GIRLS' | 'COED';
  amenities: {
    wifi?: boolean;
    ac?: boolean;
    parking?: boolean;
    food?: boolean;
    laundry?: boolean;
    petFriendly?: boolean;
  };
  city?: string;
}

interface ScoredProperty {
  property: Property;
  matchPercentage: number;
  matchingCriteria: string[];
}

export async function getAIRecommendations(criteria: RecommendationCriteria): Promise<ScoredProperty[]> {
  // Fetch all active properties
  const properties = await prisma.property.findMany({
    where: {
      availability: true,
      verified: true, // Only recommend verified listings
    },
    include: {
      reviews: true,
    },
  });

  const scoredProperties: ScoredProperty[] = [];

  for (const property of properties) {
    let score = 0;
    let maxPossibleScore = 20; // Normalizing denominator
    const matchingCriteria: string[] = [];

    // Rule 1: Gender compatibility (Hard filter or negative impact)
    // A girls PG is not suitable for boys, and vice-versa
    if (property.gender !== 'COED' && property.gender !== criteria.gender) {
      continue; // Skip completely
    }
    score += 5; // Gender matched or COED
    matchingCriteria.push('Gender Suitability');

    // Rule 2: College proximity
    if (property.nearbyCollege.toLowerCase() === criteria.college.toLowerCase()) {
      score += 5;
      matchingCriteria.push('Near Your College');
    }

    // Rule 3: Budget check
    if (property.rent <= criteria.budget) {
      score += 4;
      matchingCriteria.push('Within Budget');
    } else if (property.rent <= criteria.budget * 1.15) {
      score += 2;
      matchingCriteria.push('Slightly Above Budget');
    }

    // Rule 4: Amenities checks
    let requestedAmenitiesCount = 0;
    let matchedAmenitiesCount = 0;

    const checkAmenity = (key: keyof typeof criteria.amenities, name: string) => {
      if (criteria.amenities[key]) {
        requestedAmenitiesCount++;
        if (property[key] === true) {
          matchedAmenitiesCount++;
          score += 1;
        }
      }
    };

    checkAmenity('wifi', 'Wi-Fi');
    checkAmenity('ac', 'AC');
    checkAmenity('parking', 'Parking');
    checkAmenity('food', 'Food');
    checkAmenity('laundry', 'Laundry');
    checkAmenity('petFriendly', 'Pet Friendly');

    if (requestedAmenitiesCount > 0 && matchedAmenitiesCount > 0) {
      matchingCriteria.push(`${matchedAmenitiesCount}/${requestedAmenitiesCount} Requested Amenities`);
    }

    // Rule 5: Safety Score impact
    if (property.safetyScore >= 8.5) {
      score += 2;
      matchingCriteria.push('High Safety Rating');
    }

    // Calculate Match Percentage
    // Cap score at maxPossibleScore and normalize to 0-100%
    const finalScore = Math.min(maxPossibleScore, score);
    const matchPercentage = Math.round((finalScore / maxPossibleScore) * 100);

    // Filter out low matches (below 40%) to keep recommendations relevant
    if (matchPercentage >= 40) {
      const { reviews, ...propertyData } = property; // Strip reviews relation
      scoredProperties.push({
        property: propertyData as Property,
        matchPercentage,
        matchingCriteria,
      });
    }
  }

  // Sort by match percentage descending, then by rent ascending
  return scoredProperties.sort((a, b) => {
    if (b.matchPercentage !== a.matchPercentage) {
      return b.matchPercentage - a.matchPercentage;
    }
    return a.property.rent - b.property.rent;
  });
}
