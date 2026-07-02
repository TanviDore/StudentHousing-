import { Review } from '@prisma/client';

export function calculateSafetyScore(
  reviews: Review[],
  hasSecurity: boolean = true,
  policeStationDistKm: number = 1.2
): number {
  // Base score from physical parameters (max 4.0 points)
  let baseScore = 6.0; // Start with 6.0 as a baseline

  if (hasSecurity) baseScore += 1.0;
  
  // Police station distance impact
  if (policeStationDistKm < 1.0) {
    baseScore += 1.0;
  } else if (policeStationDistKm < 3.0) {
    baseScore += 0.5;
  } else {
    baseScore -= 1.0; // Remote distance penalization
  }

  // Cap base score at 8.0 before review feedback
  baseScore = Math.min(8.0, Math.max(4.0, baseScore));

  if (reviews.length === 0) {
    return Number(baseScore.toFixed(1));
  }

  // Review scores (max 10)
  // Cleanliness, Security, Food, Internet, Noise, Maintenance
  // We care about "security" specifically for safety score, but also ownerBehavior.
  const totalReviewsWeight = reviews.length;
  let avgSecurity = 0;
  let avgOwnerBehavior = 0;
  let avgNoise = 0;

  reviews.forEach((r) => {
    avgSecurity += r.security; // 1-5
    avgOwnerBehavior += r.ownerBehavior; // 1-5
    avgNoise += (6 - r.noiseLevel); // 1-5 (low noise is better)
  });

  avgSecurity /= totalReviewsWeight;
  avgOwnerBehavior /= totalReviewsWeight;
  avgNoise /= totalReviewsWeight;

  // Convert 1-5 reviews into 0-10 scale contribution
  // Security review average: weight 60%
  // Owner Behavior: weight 20%
  // Noise level (low noise is safer/quieter): weight 20%
  const reviewScore = (avgSecurity * 2 * 0.6) + (avgOwnerBehavior * 2 * 0.2) + (avgNoise * 2 * 0.2);

  // Combine baseline parameters (40%) and reviews feedback (60%)
  const finalScore = (baseScore * 0.4) + (reviewScore * 0.6);

  return Number(Math.min(10.0, Math.max(1.0, finalScore)).toFixed(1));
}
