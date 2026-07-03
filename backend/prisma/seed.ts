import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing existing data...');
  await prisma.chatMessage.deleteMany({});
  await prisma.comment.deleteMany({});
  await prisma.post.deleteMany({});
  await prisma.complaint.deleteMany({});
  await prisma.expense.deleteMany({});
  await prisma.roommateProfile.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.bookingRequest.deleteMany({});
  await prisma.property.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Seeding users...');
  
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('admin123', salt);
  const ownerPassword = await bcrypt.hash('owner123', salt);
  const studentPassword = await bcrypt.hash('student123', salt);

  // Admin
  const admin = await prisma.user.create({
    data: {
      email: 'admin@studenthousing.com',
      password: adminPassword,
      name: 'Super Admin',
      role: 'ADMIN',
      verified: true,
      profilePic: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    },
  });

  // Owners
  const owner1 = await prisma.user.create({
    data: {
      email: 'john@owner.com',
      password: ownerPassword,
      name: 'John Doe',
      role: 'OWNER',
      verified: true,
      profilePic: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    },
  });

  const owner2 = await prisma.user.create({
    data: {
      email: 'sarah@owner.com',
      password: ownerPassword,
      name: 'Sarah Jenkins',
      role: 'OWNER',
      verified: true,
      profilePic: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    },
  });

  // Students
  const student1 = await prisma.user.create({
    data: {
      email: 'student1@student.com',
      password: studentPassword,
      name: 'Alex Rivers',
      role: 'STUDENT',
      verified: true,
      profilePic: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    },
  });

  const student2 = await prisma.user.create({
    data: {
      email: 'student2@student.com',
      password: studentPassword,
      name: 'Emma Watson',
      role: 'STUDENT',
      verified: true,
      profilePic: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    },
  });

  const student3 = await prisma.user.create({
    data: {
      email: 'student3@student.com',
      password: studentPassword,
      name: 'Raj Malhotra',
      role: 'STUDENT',
      verified: true,
      profilePic: 'https://images.unsplash.com/photo-1624561172888-ac93c696e10c?w=150',
    },
  });

  const student4 = await prisma.user.create({
    data: {
      email: 'student4@student.com',
      password: studentPassword,
      name: 'Sophia Lee',
      role: 'STUDENT',
      verified: false, // Email verification test
      profilePic: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    },
  });

  console.log('Seeding roommate profiles...');
  
  await prisma.roommateProfile.create({
    data: {
      gender: 'MALE',
      age: 20,
      college: 'Delhi University',
      budget: 8000,
      studyHours: 'EVENING',
      sleepSchedule: 'LATE',
      smoking: false,
      drinking: false,
      foodPref: 'BOTH',
      language: 'English, Hindi',
      cleanliness: 'HIGH',
      hobbies: 'Gaming, Football, Reading',
      userId: student1.id,
    },
  });

  await prisma.roommateProfile.create({
    data: {
      gender: 'FEMALE',
      age: 21,
      college: 'Delhi University',
      budget: 10000,
      studyHours: 'MORNING',
      sleepSchedule: 'EARLY',
      smoking: false,
      drinking: false,
      foodPref: 'VEG',
      language: 'English',
      cleanliness: 'HIGH',
      hobbies: 'Painting, Yoga, Cooking',
      userId: student2.id,
    },
  });

  await prisma.roommateProfile.create({
    data: {
      gender: 'MALE',
      age: 19,
      college: 'IIT Bombay',
      budget: 13000,
      studyHours: 'NIGHT',
      sleepSchedule: 'LATE',
      smoking: true,
      drinking: true,
      foodPref: 'NON_VEG',
      language: 'English, Marathi',
      cleanliness: 'MEDIUM',
      hobbies: 'Coding, Guitar, Anime',
      userId: student3.id,
    },
  });

  console.log('Seeding properties...');

  const prop1 = await prisma.property.create({
    data: {
      name: 'St. Stephen Boys PG',
      type: 'PG',
      rent: 6500,
      deposit: 10000,
      address: 'Hudson Lane, GTB Nagar',
      city: 'Delhi',
      nearbyCollege: 'Delhi University',
      roomType: 'DOUBLE',
      sharingType: 'SHARED',
      gender: 'BOYS',
      furnished: 'SEMI',
      latitude: 28.6912,
      longitude: 77.2065,
      safetyScore: 8.8,
      wifi: true,
      ac: false,
      parking: true,
      food: true,
      laundry: true,
      petFriendly: false,
      images: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=500,https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=500',
      videoTour: 'https://www.w3schools.com/html/mov_bbb.mp4',
      virtualTour360: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1000',
      verified: true,
      availability: true,
      ownerId: owner1.id,
    },
  });

  const prop2 = await prisma.property.create({
    data: {
      name: 'Saraswati Girls PG & Hostel',
      type: 'HOSTEL',
      rent: 9800,
      deposit: 15000,
      address: 'Vijay Nagar, near North Campus',
      city: 'Delhi',
      nearbyCollege: 'Delhi University',
      roomType: 'SINGLE',
      sharingType: 'PRIVATE',
      gender: 'GIRLS',
      furnished: 'FULLY',
      latitude: 28.6942,
      longitude: 77.2115,
      safetyScore: 9.6,
      wifi: true,
      ac: true,
      parking: false,
      food: true,
      laundry: true,
      petFriendly: false,
      images: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=500,https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=500',
      videoTour: 'https://www.w3schools.com/html/mov_bbb.mp4',
      virtualTour360: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1000',
      verified: true,
      availability: true,
      ownerId: owner2.id,
    },
  });

  const prop3 = await prisma.property.create({
    data: {
      name: 'Powai Lakeshore Apartments',
      type: 'APARTMENT',
      rent: 14000,
      deposit: 30000,
      address: 'Hiranandani Gardens, Powai',
      city: 'Mumbai',
      nearbyCollege: 'IIT Bombay',
      roomType: 'SINGLE',
      sharingType: 'PRIVATE',
      gender: 'COED',
      furnished: 'FULLY',
      latitude: 19.1254,
      longitude: 72.9166,
      safetyScore: 9.1,
      wifi: true,
      ac: true,
      parking: true,
      food: false,
      laundry: true,
      petFriendly: true,
      images: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=500,https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=500',
      videoTour: 'https://www.w3schools.com/html/mov_bbb.mp4',
      virtualTour360: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1000',
      verified: true,
      availability: true,
      ownerId: owner1.id,
    },
  });

  const prop4 = await prisma.property.create({
    data: {
      name: 'LPU Nesting Shared Space',
      type: 'SHARED',
      rent: 4200,
      deposit: 5000,
      address: 'Law Gate, Jalandhar',
      city: 'Jalandhar',
      nearbyCollege: 'LPU',
      roomType: 'TRIPLE',
      sharingType: 'SHARED',
      gender: 'COED',
      furnished: 'UNFURNISHED',
      latitude: 31.2536,
      longitude: 75.7037,
      safetyScore: 7.5,
      wifi: true,
      ac: false,
      parking: true,
      food: false,
      laundry: false,
      petFriendly: false,
      images: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500',
      videoTour: null,
      virtualTour360: null,
      verified: true,
      availability: true,
      ownerId: owner2.id,
    },
  });

  const propPune = await prisma.property.create({
    data: {
      name: 'Fergusson Vista Rooms',
      type: 'PG',
      rent: 7800,
      deposit: 12000,
      address: 'FC Road, Shivajinagar',
      city: 'Pune',
      nearbyCollege: 'Fergusson College',
      roomType: 'DOUBLE',
      sharingType: 'SHARED',
      gender: 'COED',
      furnished: 'SEMI',
      latitude: 18.5226,
      longitude: 73.8398,
      safetyScore: 9.0,
      wifi: true,
      ac: false,
      parking: true,
      food: true,
      laundry: true,
      petFriendly: false,
      images: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=500',
      verified: true,
      availability: true,
      ownerId: owner1.id,
    },
  });

  const propBlr = await prisma.property.create({
    data: {
      name: 'Green Glen PG for Girls',
      type: 'HOSTEL',
      rent: 11000,
      deposit: 20000,
      address: 'Koramangala 4th Block',
      city: 'Bengaluru',
      nearbyCollege: 'Christ University',
      roomType: 'SINGLE',
      sharingType: 'PRIVATE',
      gender: 'GIRLS',
      furnished: 'FULLY',
      latitude: 12.9362,
      longitude: 77.6058,
      safetyScore: 9.5,
      wifi: true,
      ac: true,
      parking: false,
      food: true,
      laundry: true,
      petFriendly: false,
      images: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=500',
      verified: true,
      availability: true,
      ownerId: owner2.id,
    },
  });

  const propChennai = await prisma.property.create({
    data: {
      name: 'Adyar Student Apartments',
      type: 'APARTMENT',
      rent: 15500,
      deposit: 35000,
      address: 'Sardar Patel Road, Adyar',
      city: 'Chennai',
      nearbyCollege: 'IIT Madras',
      roomType: 'SINGLE',
      sharingType: 'PRIVATE',
      gender: 'COED',
      furnished: 'FULLY',
      latitude: 12.9915,
      longitude: 80.2336,
      safetyScore: 9.2,
      wifi: true,
      ac: true,
      parking: true,
      food: false,
      laundry: true,
      petFriendly: true,
      images: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=500',
      verified: true,
      availability: true,
      ownerId: owner1.id,
    },
  });

  const propKota = await prisma.property.create({
    data: {
      name: 'Kota Achievers Residency',
      type: 'PG',
      rent: 5500,
      deposit: 8000,
      address: 'Rajeev Gandhi Nagar',
      city: 'Kota',
      nearbyCollege: 'Career Point University',
      roomType: 'DOUBLE',
      sharingType: 'SHARED',
      gender: 'BOYS',
      furnished: 'SEMI',
      latitude: 25.0441,
      longitude: 75.8340,
      safetyScore: 8.5,
      wifi: true,
      ac: false,
      parking: true,
      food: true,
      laundry: false,
      petFriendly: false,
      images: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500',
      verified: true,
      availability: true,
      ownerId: owner2.id,
    },
  });

  // Suspicious Cheap listing for fraud testing
  const prop5 = await prisma.property.create({
    data: {
      name: 'Unbelievably Cheap Powai PG',
      type: 'PG',
      rent: 1200, // standard Powai rent is 10k+
      deposit: 2000,
      address: 'Slums, near IIT gate',
      city: 'Mumbai',
      nearbyCollege: 'IIT Bombay',
      roomType: 'DOUBLE',
      sharingType: 'SHARED',
      gender: 'BOYS',
      furnished: 'UNFURNISHED',
      latitude: 19.1230,
      longitude: 72.9120,
      safetyScore: 3.5,
      wifi: false,
      ac: false,
      parking: false,
      food: false,
      laundry: false,
      petFriendly: false,
      images: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=500', // duplicate image URL (same as prop 4)
      videoTour: null,
      virtualTour360: null,
      verified: false,
      availability: true,
      ownerId: owner1.id,
    },
  });

  console.log('Seeding reviews...');

  await prisma.review.create({
    data: {
      rating: 5,
      cleanliness: 5,
      ownerBehavior: 5,
      foodQuality: 4,
      internet: 5,
      security: 5,
      noiseLevel: 4,
      maintenance: 5,
      comment: 'Absolutely amazing location and great food! Safe for students.',
      studentId: student1.id,
      propertyId: prop1.id,
    },
  });

  await prisma.review.create({
    data: {
      rating: 4,
      cleanliness: 4,
      ownerBehavior: 4,
      foodQuality: 3,
      internet: 4,
      security: 4,
      noiseLevel: 3,
      maintenance: 4,
      comment: 'Nice place but GTB nagar noise is high. Otherwise owner is helpful.',
      studentId: student2.id,
      propertyId: prop1.id,
    },
  });

  await prisma.review.create({
    data: {
      rating: 5,
      cleanliness: 5,
      ownerBehavior: 5,
      foodQuality: 5,
      internet: 5,
      security: 5,
      noiseLevel: 5,
      maintenance: 5,
      comment: 'Super secure girls PG. Wi-Fi speed is fast. The warden is very sweet.',
      studentId: student2.id,
      propertyId: prop2.id,
    },
  });

  console.log('Seeding bookings...');
  
  await prisma.bookingRequest.create({
    data: {
      studentId: student1.id,
      propertyId: prop1.id,
      status: 'ACCEPTED',
      message: 'Hello, looking forward to renting starting next week.',
    },
  });

  await prisma.bookingRequest.create({
    data: {
      studentId: student2.id,
      propertyId: prop2.id,
      status: 'PENDING',
      message: 'Hi, is this room available for moving in from 10th July?',
    },
  });

  console.log('Seeding expenses...');
  
  await prisma.expense.createMany({
    data: [
      { studentId: student1.id, category: 'RENT', amount: 6500, date: new Date('2026-06-01'), description: 'Rent for June' },
      { studentId: student1.id, category: 'FOOD', amount: 2500, date: new Date('2026-06-05'), description: 'Monthly Mess Bill' },
      { studentId: student1.id, category: 'ELECTRICITY', amount: 600, date: new Date('2026-06-10'), description: 'AC electricity split' },
      { studentId: student1.id, category: 'INTERNET', amount: 350, date: new Date('2026-06-12'), description: 'Wi-Fi shared plan' },
      { studentId: student1.id, category: 'TRAVEL', amount: 1200, date: new Date('2026-06-20'), description: 'Metro travel expenses' },
      
      { studentId: student2.id, category: 'RENT', amount: 9800, date: new Date('2026-06-01'), description: 'Single Room Rent' },
      { studentId: student2.id, category: 'FOOD', amount: 3000, date: new Date('2026-06-05'), description: 'PG food charge' },
      { studentId: student2.id, category: 'TRAVEL', amount: 800, date: new Date('2026-06-15'), description: 'Auto-rickshaw fares' },
    ],
  });

  console.log('Seeding complaints...');

  await prisma.complaint.create({
    data: {
      category: 'WIFI',
      description: 'The Wi-Fi speed is extremely slow (less than 2Mbps) since last night.',
      status: 'PENDING',
      studentId: student1.id,
      propertyId: prop1.id,
      ownerId: owner1.id,
    },
  });

  console.log('Seeding community posts...');

  const post1 = await prisma.post.create({
    data: {
      title: 'Best eateries near GTB Nagar?',
      content: 'Hey guys! Just moved near North Campus. Where can I find affordable and hygienic meals?',
      studentId: student1.id,
      likesCount: 5,
    },
  });

  await prisma.comment.create({
    data: {
      content: 'Try out Tom Late and Hudson Cafe. They have great student offers!',
      studentId: student2.id,
      postId: post1.id,
    },
  });

  console.log('Seeding chat messages...');
  
  await prisma.chatMessage.createMany({
    data: [
      { senderId: student1.id, receiverId: owner1.id, content: 'Hello John, is the St Stephen Boys PG vacant?', createdAt: new Date(Date.now() - 3600000) },
      { senderId: owner1.id, receiverId: student1.id, content: 'Yes Alex, we have 2 sharing slots left. When would you like to visit?', createdAt: new Date(Date.now() - 1800000) },
      { senderId: student1.id, receiverId: owner1.id, content: 'I can visit tomorrow afternoon. Around 2 PM works?', createdAt: new Date(Date.now() - 600000) },
    ],
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
