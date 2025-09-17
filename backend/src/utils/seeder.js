const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Tutor, Subject } = require('../models');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tutor_mis', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Sample data
const subjects = [
  { 
    name: 'Toán học', 
    nameEn: 'Mathematics',
    category: 'mathematics',
    icon: 'fas fa-calculator', 
    color: '#3b82f6', 
    description: 'Môn Toán học từ cơ bản đến nâng cao',
    popularityScore: 100,
    averageRate: 300000,
    tutorCount: 0
  },
  { 
    name: 'Vật lý', 
    nameEn: 'Physics',
    category: 'science',
    icon: 'fas fa-atom', 
    color: '#ef4444', 
    description: 'Môn Vật lý các cấp độ',
    popularityScore: 85,
    averageRate: 350000,
    tutorCount: 0
  },
  { 
    name: 'Hóa học', 
    nameEn: 'Chemistry',
    category: 'science',
    icon: 'fas fa-flask', 
    color: '#10b981', 
    description: 'Môn Hóa học từ THCS đến THPT',
    popularityScore: 80,
    averageRate: 320000,
    tutorCount: 0
  },
  { 
    name: 'Sinh học', 
    nameEn: 'Biology',
    category: 'science',
    icon: 'fas fa-dna', 
    color: '#f59e0b', 
    description: 'Môn Sinh học các cấp độ',
    popularityScore: 70,
    averageRate: 300000,
    tutorCount: 0
  },
  { 
    name: 'Ngữ văn', 
    nameEn: 'Literature',
    category: 'language',
    icon: 'fas fa-book-open', 
    color: '#8b5cf6', 
    description: 'Môn Ngữ văn Việt Nam',
    popularityScore: 95,
    averageRate: 280000,
    tutorCount: 0
  },
  { 
    name: 'Tiếng Anh', 
    nameEn: 'English',
    category: 'language',
    icon: 'fas fa-language', 
    color: '#06b6d4', 
    description: 'Tiếng Anh giao tiếp và học thuật',
    popularityScore: 120,
    averageRate: 400000,
    tutorCount: 0
  },
  { 
    name: 'Lịch sử', 
    nameEn: 'History',
    category: 'social_studies',
    icon: 'fas fa-landmark', 
    color: '#84cc16', 
    description: 'Môn Lịch sử Việt Nam và thế giới',
    popularityScore: 60,
    averageRate: 250000,
    tutorCount: 0
  },
  { 
    name: 'Địa lý', 
    nameEn: 'Geography',
    category: 'social_studies',
    icon: 'fas fa-globe', 
    color: '#f97316', 
    description: 'Môn Địa lý tự nhiên và kinh tế',
    popularityScore: 55,
    averageRate: 250000,
    tutorCount: 0
  },
  { 
    name: 'Tin học', 
    nameEn: 'Computer Science',
    category: 'technology',
    icon: 'fas fa-laptop-code', 
    color: '#6366f1', 
    description: 'Tin học văn phòng và lập trình',
    popularityScore: 90,
    averageRate: 500000,
    tutorCount: 0
  }
];

const sampleUsers = [
  {
    fullName: 'Nguyễn Minh Tuấn',
    email: 'tuannm@email.com',
    password: 'password123',
    phone: '0901234567',
    role: 'tutor',
    gender: 'male',
    isVerified: true,
    dateOfBirth: new Date('1990-05-15'),
    address: 'Quận 1, TP. Hồ Chí Minh'
  },
  {
    fullName: 'Trần Thị Hương',
    email: 'huongtt@email.com',
    password: 'password123',
    phone: '0901234568',
    role: 'tutor',
    gender: 'female',
    isVerified: true,
    dateOfBirth: new Date('1992-08-20'),
    address: 'Quận Ba Đình, Hà Nội'
  },
  {
    fullName: 'Lê Văn Đức',
    email: 'duclv@email.com',
    password: 'password123',
    phone: '0901234569',
    role: 'tutor',
    gender: 'male',
    isVerified: true,
    dateOfBirth: new Date('1988-12-10'),
    address: 'Quận Hai Châu, Đà Nẵng'
  },
  {
    fullName: 'Phạm Thị Lan',
    email: 'lanpt@email.com',
    password: 'password123',
    phone: '0901234570',
    role: 'tutor',
    gender: 'female',
    isVerified: true,
    dateOfBirth: new Date('1991-03-25'),
    address: 'Quận Hải Châu, Hải Phòng'
  },
  {
    fullName: 'Hoàng Minh Khoa',
    email: 'khoahm@email.com',
    password: 'password123',
    phone: '0901234571',
    role: 'tutor',
    gender: 'male',
    isVerified: true,
    dateOfBirth: new Date('1989-07-12'),
    address: 'Quận Ninh Kiều, Cần Thơ'
  }
];

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Tutor.deleteMany({});
    await Subject.deleteMany({});

    console.log('🗑️ Cleared existing data');

    // Create subjects
    const createdSubjects = await Subject.insertMany(subjects);
    console.log(`✅ Created ${createdSubjects.length} subjects`);

    // Create users and tutors
    const createdUsers = [];
    const createdTutors = [];

    for (let i = 0; i < sampleUsers.length; i++) {
      const userData = sampleUsers[i];
      
      // Hash password
      const salt = await bcrypt.genSalt(10);
      userData.password = await bcrypt.hash(userData.password, salt);

      // Create user
      const user = await User.create(userData);
      createdUsers.push(user);

      // Create tutor profile
      const tutorData = {
        user: user._id,
        title: `Gia sư ${createdSubjects[Math.floor(Math.random() * createdSubjects.length)].name}`,
        bio: `Tôi là ${user.fullName}, một gia sư có kinh nghiệm với phương pháp giảng dạy hiệu quả và thân thiện. Tôi luôn tận tâm giúp học sinh đạt được mục tiêu học tập của mình.`,
        experience: Math.floor(Math.random() * 8) + 2, // 2-10 years
        education: [
          {
            degree: 'Cử nhân',
            institution: 'Đại học Quốc gia',
            major: createdSubjects[Math.floor(Math.random() * createdSubjects.length)].name,
            graduationYear: 2015,
            gpa: Math.random() * 1.5 + 2.5 // 2.5-4.0
          }
        ],
        subjects: createdSubjects.slice(0, Math.floor(Math.random() * 3) + 2).map(subject => ({
          subject: subject._id,
          level: ['elementary', 'middle_school', 'high_school'][Math.floor(Math.random() * 3)],
          hourlyRate: (Math.floor(Math.random() * 8) + 2) * 100000 // 200k-1000k
        })),
        availability: {
          monday: [{ startTime: '18:00', endTime: '20:00' }],
          wednesday: [{ startTime: '18:00', endTime: '20:00' }],
          friday: [{ startTime: '18:00', endTime: '20:00' }],
          saturday: [
            { startTime: '08:00', endTime: '10:00' },
            { startTime: '14:00', endTime: '16:00' }
          ],
          sunday: [{ startTime: '08:00', endTime: '10:00' }]
        },
        location: {
          city: userData.address.split(', ')[1] || 'TP. Hồ Chí Minh',
          district: userData.address.split(', ')[0] || 'Quận 1',
          address: userData.address
        },
        rating: Math.random() * 2 + 3, // 3-5 stars
        reviewCount: Math.floor(Math.random() * 50) + 5, // 5-55 reviews
        totalStudents: Math.floor(Math.random() * 100) + 20, // 20-120 students
        completedSessions: Math.floor(Math.random() * 500) + 50, // 50-550 sessions
        responseTime: Math.floor(Math.random() * 12) + 1, // 1-12 hours
        status: 'approved',
        isVerified: Math.random() > 0.3 // 70% verified
      };

      const tutor = await Tutor.create(tutorData);
      createdTutors.push(tutor);
    }

    console.log(`✅ Created ${createdUsers.length} users`);
    console.log(`✅ Created ${createdTutors.length} tutors`);

    console.log('🎉 Database seeding completed successfully!');
    
    // Display summary
    console.log('\n📊 Summary:');
    console.log(`- Subjects: ${createdSubjects.length}`);
    console.log(`- Users: ${createdUsers.length}`);
    console.log(`- Tutors: ${createdTutors.length}`);

    process.exit(0);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();