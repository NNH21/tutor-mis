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
const sampleUsers = [
  {
    email: 'admin@tutormis.com',
    password: 'admin123456',
    fullName: 'Quản trị viên hệ thống',
    role: 'admin',
    phone: '0123456789',
    status: 'active',
    isEmailVerified: true,
    provider: ['local']
  },
  {
    email: 'tutor1@example.com',
    password: 'password123',
    fullName: 'Nguyễn Văn Minh',
    role: 'tutor',
    phone: '0987654321',
    status: 'active',
    isEmailVerified: true,
    provider: ['local'],
    dateOfBirth: new Date('1990-05-15'),
    gender: 'male',
    address: {
      street: '123 Đường Nguyễn Du',
      ward: 'Phường Bến Nghé',
      district: 'Quận 1',
      city: 'TP. Hồ Chí Minh'
    }
  },
  {
    email: 'tutor2@example.com',
    password: 'password123',
    fullName: 'Trần Thị Lan',
    role: 'tutor',
    phone: '0965432187',
    status: 'active',
    isEmailVerified: true,
    provider: ['local'],
    dateOfBirth: new Date('1992-08-20'),
    gender: 'female',
    address: {
      street: '456 Đường Lê Lợi',
      ward: 'Phường Bến Thành',
      district: 'Quận 1',
      city: 'TP. Hồ Chí Minh'
    }
  },
  {
    email: 'student1@example.com',
    password: 'password123',
    fullName: 'Lê Văn Nam',
    role: 'student',
    phone: '0912345678',
    status: 'active',
    isEmailVerified: true,
    provider: ['local'],
    dateOfBirth: new Date('2005-03-10'),
    gender: 'male',
    address: {
      street: '789 Đường Pasteur',
      ward: 'Phường Bến Nghé',
      district: 'Quận 1',
      city: 'TP. Hồ Chí Minh'
    }
  },
  {
    email: 'student2@example.com',
    password: 'password123',
    fullName: 'Phạm Thị Hoa',
    role: 'student',
    phone: '0934567890',
    status: 'active',
    isEmailVerified: true,
    provider: ['local'],
    dateOfBirth: new Date('2006-07-25'),
    gender: 'female',
    address: {
      street: '321 Đường Hai Bà Trưng',
      ward: 'Phường Tân Định',
      district: 'Quận 1',
      city: 'TP. Hồ Chí Minh'
    }
  },
  {
    email: 'parent1@example.com',
    password: 'password123',
    fullName: 'Hoàng Văn Dũng',
    role: 'parent',
    phone: '0956789012',
    status: 'active',
    isEmailVerified: true,
    provider: ['local'],
    dateOfBirth: new Date('1980-11-12'),
    gender: 'male',
    address: {
      street: '654 Đường Nguyễn Huệ',
      ward: 'Phường Bến Nghé',
      district: 'Quận 1',
      city: 'TP. Hồ Chí Minh'
    }
  },
  {
    email: 'parent2@example.com',
    password: 'password123',
    fullName: 'Vũ Thị Mai',
    role: 'parent',
    phone: '0978901234',
    status: 'active',
    isEmailVerified: true,
    provider: ['local'],
    dateOfBirth: new Date('1985-02-28'),
    gender: 'female',
    address: {
      street: '987 Đường Đồng Khởi',
      ward: 'Phường Bến Nghé',
      district: 'Quận 1',
      city: 'TP. Hồ Chí Minh'
    }
  }
];

const sampleSubjects = [
  {
    name: 'Toán học',
    description: 'Môn toán từ cấp tiểu học đến đại học',
    category: 'academic',
    isActive: true
  },
  {
    name: 'Vật lý',
    description: 'Môn vật lý từ cấp trung học đến đại học',
    category: 'academic',
    isActive: true
  },
  {
    name: 'Hóa học',
    description: 'Môn hóa học từ cấp trung học đến đại học',
    category: 'academic',
    isActive: true
  },
  {
    name: 'Tiếng Anh',
    description: 'Tiếng Anh giao tiếp và học thuật',
    category: 'language',
    isActive: true
  },
  {
    name: 'Văn học',
    description: 'Ngữ văn và văn học Việt Nam',
    category: 'academic',
    isActive: true
  },
  {
    name: 'Lịch sử',
    description: 'Lịch sử Việt Nam và thế giới',
    category: 'academic',
    isActive: true
  },
  {
    name: 'Địa lý',
    description: 'Địa lý tự nhiên và kinh tế',
    category: 'academic',
    isActive: true
  },
  {
    name: 'Sinh học',
    description: 'Sinh học từ cấp trung học đến đại học',
    category: 'academic',
    isActive: true
  },
  {
    name: 'Piano',
    description: 'Học đàn piano cơ bản và nâng cao',
    category: 'music',
    isActive: true
  },
  {
    name: 'Guitar',
    description: 'Học đàn guitar acoustic và electric',
    category: 'music',
    isActive: true
  }
];

// Seeder functions
const seedUsers = async () => {
  try {
    console.log('🌱 Seeding users...');
    
    // Clear existing users
    await User.deleteMany({});
    console.log('✅ Cleared existing users');
    
    // Create new users
    const users = [];
    for (const userData of sampleUsers) {
      const user = new User(userData);
      await user.save();
      users.push(user);
      console.log(`✅ Created user: ${userData.fullName} (${userData.role})`);
    }
    
    console.log(`🎉 Successfully seeded ${users.length} users`);
    return users;
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    throw error;
  }
};

const seedSubjects = async () => {
  try {
    console.log('🌱 Seeding subjects...');
    
    // Clear existing subjects
    await Subject.deleteMany({});
    console.log('✅ Cleared existing subjects');
    
    // Create new subjects
    const subjects = [];
    for (const subjectData of sampleSubjects) {
      const subject = new Subject(subjectData);
      await subject.save();
      subjects.push(subject);
      console.log(`✅ Created subject: ${subjectData.name}`);
    }
    
    console.log(`🎉 Successfully seeded ${subjects.length} subjects`);
    return subjects;
  } catch (error) {
    console.error('❌ Error seeding subjects:', error);
    throw error;
  }
};

const seedTutors = async (users, subjects) => {
  try {
    console.log('🌱 Seeding tutor profiles...');
    
    // Clear existing tutor profiles
    await Tutor.deleteMany({});
    console.log('✅ Cleared existing tutor profiles');
    
    // Find tutors from users
    const tutorUsers = users.filter(user => user.role === 'tutor');
    
    const tutorProfiles = [
      {
        user: tutorUsers[0]._id,
        bio: 'Tôi là giảng viên Toán tại trường Đại học Khoa học Tự nhiên với 8 năm kinh nghiệm giảng dạy. Chuyên môn của tôi là Toán cao cấp, Giải tích và Đại số.',
        experience: 8,
        education: [
          {
            degree: 'Thạc sĩ Toán học',
            institution: 'Đại học Khoa học Tự nhiên TP.HCM',
            graduationYear: 2015
          },
          {
            degree: 'Cử nhân Toán học',
            institution: 'Đại học Khoa học Tự nhiên TP.HCM',
            graduationYear: 2013
          }
        ],
        subjects: [subjects[0]._id, subjects[1]._id], // Toán và Vật lý
        hourlyRate: 300000,
        availability: {
          monday: ['09:00-12:00', '14:00-17:00'],
          tuesday: ['09:00-12:00', '14:00-17:00'],
          wednesday: ['09:00-12:00', '14:00-17:00'],
          thursday: ['09:00-12:00', '14:00-17:00'],
          friday: ['09:00-12:00', '14:00-17:00'],
          saturday: ['09:00-12:00'],
          sunday: []
        },
        teachingLocations: ['online', 'student_home', 'tutor_home'],
        status: 'approved',
        rating: 4.8,
        totalReviews: 25,
        totalStudents: 45
      },
      {
        user: tutorUsers[1]._id,
        bio: 'Tôi là giáo viên Tiếng Anh với chứng chỉ IELTS 8.0 và 5 năm kinh nghiệm giảng dạy. Tôi chuyên dạy tiếng Anh giao tiếp, IELTS và tiếng Anh học thuật.',
        experience: 5,
        education: [
          {
            degree: 'Cử nhân Ngôn ngữ Anh',
            institution: 'Đại học Khoa học Xã hội và Nhân văn TP.HCM',
            graduationYear: 2018
          }
        ],
        subjects: [subjects[3]._id], // Tiếng Anh
        hourlyRate: 250000,
        availability: {
          monday: ['18:00-21:00'],
          tuesday: ['18:00-21:00'],
          wednesday: ['18:00-21:00'],
          thursday: ['18:00-21:00'],
          friday: ['18:00-21:00'],
          saturday: ['09:00-12:00', '14:00-17:00'],
          sunday: ['09:00-12:00', '14:00-17:00']
        },
        teachingLocations: ['online', 'student_home'],
        status: 'approved',
        rating: 4.9,
        totalReviews: 18,
        totalStudents: 32,
        certifications: ['IELTS 8.0', 'TESOL Certificate']
      }
    ];
    
    const tutors = [];
    for (const tutorData of tutorProfiles) {
      const tutor = new Tutor(tutorData);
      await tutor.save();
      tutors.push(tutor);
      console.log(`✅ Created tutor profile for user: ${tutorData.user}`);
    }
    
    console.log(`🎉 Successfully seeded ${tutors.length} tutor profiles`);
    return tutors;
  } catch (error) {
    console.error('❌ Error seeding tutors:', error);
    throw error;
  }
};

// Main seeder function
const runSeeder = async () => {
  try {
    console.log('🚀 Starting database seeding...');
    console.log('📊 Database:', process.env.MONGODB_URI || 'mongodb://localhost:27017/tutor_mis');
    
    // Seed users first
    const users = await seedUsers();
    
    // Seed subjects
    const subjects = await seedSubjects();
    
    // Seed tutor profiles
    await seedTutors(users, subjects);
    
    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📋 Sample accounts created:');
    console.log('👑 Admin: admin@tutormis.com / admin123456');
    console.log('👨‍🏫 Tutor 1: tutor1@example.com / password123');
    console.log('👩‍🏫 Tutor 2: tutor2@example.com / password123');
    console.log('👨‍🎓 Student 1: student1@example.com / password123');
    console.log('👩‍🎓 Student 2: student2@example.com / password123');
    console.log('👨‍👩‍👧‍👦 Parent 1: parent1@example.com / password123');
    console.log('👨‍👩‍👧‍👦 Parent 2: parent2@example.com / password123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Clear database function
const clearDatabase = async () => {
  try {
    console.log('🗑️ Clearing database...');
    
    await User.deleteMany({});
    console.log('✅ Cleared users');
    
    await Subject.deleteMany({});
    console.log('✅ Cleared subjects');
    
    await Tutor.deleteMany({});
    console.log('✅ Cleared tutors');
    
    console.log('🎉 Database cleared successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing database:', error);
    process.exit(1);
  }
};

// Check command line arguments
const command = process.argv[2];

if (command === 'clear') {
  clearDatabase();
} else {
  runSeeder();
}