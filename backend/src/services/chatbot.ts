import { PrismaClient, Property } from '@prisma/client';

const prisma = new PrismaClient();

interface ChatbotResponse {
  message: string;
  properties: Property[];
}

export async function processChatbotMessage(text: string): Promise<ChatbotResponse> {
  const query = text.toLowerCase();
  
  // Build query filters dynamically
  const whereClause: any = {
    verified: true, // Only show verified listings in chatbot
  };

  const reasons: string[] = [];

  // 1. Detect Property Type
  if (query.includes('pg') || query.includes('paying guest')) {
    whereClause.type = 'PG';
    reasons.push('paying guest (PG) properties');
  } else if (query.includes('hostel')) {
    whereClause.type = 'HOSTEL';
    reasons.push('hostels');
  } else if (query.includes('apartment') || query.includes('flat')) {
    whereClause.type = 'APARTMENT';
    reasons.push('apartments');
  } else if (query.includes('shared')) {
    whereClause.type = 'SHARED';
    reasons.push('shared rooms');
  }

  // 2. Detect Gender preference
  if (query.includes('girl') || query.includes('female') || query.includes('women')) {
    whereClause.gender = 'GIRLS';
    reasons.push('for girls');
  } else if (query.includes('boy') || query.includes('male') || query.includes('men')) {
    whereClause.gender = 'BOYS';
    reasons.push('for boys');
  } else if (query.includes('coed') || query.includes('co-ed') || query.includes('mixed') || query.includes('unisex')) {
    whereClause.gender = 'COED';
    reasons.push('co-ed');
  }

  // 3. Detect Price threshold
  const rentMatch = query.match(/(?:below|under|less than|within|₹|\brs\.?\b)\s*(\d+)/) || query.match(/(\d+)\s*(?:below|under|budget)/);
  if (rentMatch) {
    const maxRent = parseInt(rentMatch[1]);
    if (!isNaN(maxRent)) {
      whereClause.rent = { lte: maxRent };
      reasons.push(`with rent under ₹${maxRent}`);
    }
  }

  // 4. Detect Amenities
  if (query.includes('wifi') || query.includes('wi-fi') || query.includes('internet')) {
    whereClause.wifi = true;
    reasons.push('with Wi-Fi');
  }
  if (query.includes('ac ') || query.includes(' air conditioning') || query.includes(' ac')) {
    whereClause.ac = true;
    reasons.push('with AC');
  }
  if (query.includes('parking') || query.includes('garage')) {
    whereClause.parking = true;
    reasons.push('with parking');
  }
  if (query.includes('food') || query.includes('meals') || query.includes('tiffin') || query.includes('mess')) {
    whereClause.food = true;
    reasons.push('including food');
  }
  if (query.includes('laundry') || query.includes('washing')) {
    whereClause.laundry = true;
    reasons.push('with laundry');
  }
  if (query.includes('pet') || query.includes('dog') || query.includes('cat')) {
    whereClause.petFriendly = true;
    reasons.push('pet-friendly');
  }

  // 5. Detect College or Location
  // We fetch colleges in DB or just do a general search. 
  // For robustness, let's query all distinct nearbyCollege values from DB to see if any matches the query text.
  const propertiesColleges = await prisma.property.findMany({
    select: { nearbyCollege: true },
    distinct: ['nearbyCollege'],
  });
  
  let matchedCollege = '';
  for (const item of propertiesColleges) {
    const collegeName = item.nearbyCollege.toLowerCase();
    // check if query contains the college name (e.g. "delhi university" or parts of it like "du")
    if (query.includes(collegeName) || (collegeName === 'delhi university' && query.includes('du'))) {
      matchedCollege = item.nearbyCollege;
      break;
    }
  }

  if (matchedCollege) {
    whereClause.nearbyCollege = matchedCollege;
    reasons.push(`near ${matchedCollege}`);
  } else {
    // Check if query specifies a city (e.g. Delhi, Mumbai, Jalandhar)
    const cities = ['delhi', 'mumbai', 'jalandhar', 'pune', 'bangalore'];
    for (const city of cities) {
      if (query.includes(city)) {
        whereClause.city = { contains: city };
        reasons.push(`in ${city.charAt(0).toUpperCase() + city.slice(1)}`);
        break;
      }
    }
  }

  // 6. Sorting requests
  let orderBy: any = {};
  if (query.includes('cheapest') || query.includes('low price') || query.includes('budget-friendly')) {
    orderBy = { rent: 'asc' };
    reasons.unshift('cheapest');
  } else if (query.includes('safest') || query.includes('high safety')) {
    orderBy = { safetyScore: 'desc' };
    reasons.unshift('safest');
  } else if (query.includes('best') || query.includes('highly rated')) {
    orderBy = { safetyScore: 'desc' }; // or ratings
    reasons.unshift('highest safety-rated');
  }

  // Fetch properties matching criteria
  const properties = await prisma.property.findMany({
    where: whereClause,
    orderBy: Object.keys(orderBy).length > 0 ? orderBy : undefined,
    take: 5,
  });

  // Construct natural message
  let message = '';
  if (properties.length > 0) {
    const filtersUsed = reasons.join(', ');
    message = `Here are the top ${properties.length} matches I found ${filtersUsed}:`;
  } else {
    // Fallback: search general
    const fallbackProperties = await prisma.property.findMany({
      where: { verified: true },
      take: 3,
    });
    message = `I couldn't find any direct matches for your request. However, here are some verified properties you might like:`;
    return {
      message,
      properties: fallbackProperties,
    };
  }

  return {
    message,
    properties,
  };
}
