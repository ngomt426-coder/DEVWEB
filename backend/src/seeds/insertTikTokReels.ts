import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/User.js';
import { Location } from '../models/Location.js';
import { Reel } from '../models/Reel.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tripla';

const run = async () => {
  try {
    console.log(`Connecting to MongoDB at: ${MONGODB_URI}`);
    await mongoose.connect(MONGODB_URI);

    // 1. Resolve Locations
    console.log('Seeding/resolving TikTok reel locations...');
    
    // a. Nha Trang Mud Bath
    let locNhaTrang = await Location.findOne({ title: 'I-Resort Mud Bath (Nha Trang)' });
    if (!locNhaTrang) {
      locNhaTrang = await Location.create({
        title: 'I-Resort Mud Bath (Nha Trang)',
        city: 'Nha Trang',
        country: 'Vietnam',
        latitude: 12.2829,
        longitude: 109.1869,
        description: 'Famous mud bath and hot mineral springs resort in Nha Trang, offering relaxing mineral mud therapy, hot pools, and waterslides in a lush tropical setting.',
        category: 'attraction',
        images: ['https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=60'],
        rating: 4.7,
        reviewsCount: 15
      });
    }

    // Retrieve other locations in Da Nang, Phu Quoc, and Saigon
    const locGoldenBridge = await Location.findOne({ title: 'Golden Bridge (Ba Na Hills)' });
    const locMarbleMountains = await Location.findOne({ title: 'Marble Mountains' });
    const locDragonBridge = await Location.findOne({ title: 'Dragon Bridge (Cau Rong)' });
    const locMyKheBeach = await Location.findOne({ title: 'My Khe Beach' });
    const locReplyCafe = await Location.findOne({ title: 'Reply 1988 Cafe' });

    let locPhuQuocGuinness = await Location.findOne({ title: 'Guinness Seaside Restaurant (Hon Thom)' });
    if (!locPhuQuocGuinness) {
      locPhuQuocGuinness = await Location.create({
        title: 'Guinness Seaside Restaurant (Hon Thom)',
        city: 'Phu Quoc',
        country: 'Vietnam',
        latitude: 10.0272,
        longitude: 104.0152,
        description: 'Located on Hon Thom Island, this venue holds the Guinness World Record for the largest coastal restaurant, serving fresh seafood with an incredible ocean sunset view.',
        category: 'restaurant',
        images: ['https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&auto=format&fit=crop&q=60'],
        rating: 4.6,
        reviewsCount: 8
      });
    }

    let locCaiRang = await Location.findOne({ title: 'Cai Rang Floating Market (Can Tho)' });
    if (!locCaiRang) {
      locCaiRang = await Location.create({
        title: 'Cai Rang Floating Market (Can Tho)',
        city: 'Cần Thơ',
        country: 'Vietnam',
        latitude: 10.0050,
        longitude: 105.7469,
        description: 'A bustling floating market in the Mekong Delta, famous for boat vendors selling local fruits, breakfast noodles, and central river-culture souvenirs.',
        category: 'attraction',
        images: ['https://images.unsplash.com/photo-1528127269322-539801943592?w=800&auto=format&fit=crop&q=60'],
        rating: 4.8,
        reviewsCount: 42
      });
    }

    const locSaigonSkydeck = await Location.findOne({ title: 'Saigon Skydeck (Bitexco Financial Tower)' });

    // 2. Resolve TikTok Creator Users
    console.log('Seeding/resolving TikTok creator accounts...');
    const creatorNames = [
      'embecuachongnguumavuong',
      'thanktrip.com',
      'rooty.trip.phu.quoc',
      'tourkhachle',
      'xiaomai204'
    ];

    const creatorIds: { [name: string]: any } = {};

    for (const name of creatorNames) {
      let u = await User.findOne({ name });
      if (!u) {
        u = await User.create({
          name,
          email: `${name.replace(/\.com/g, '')}@tiktok.com`,
          password: 'tiktokpassword123',
          role: 'traveler',
          avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${name}`
        });
      }
      creatorIds[name] = u._id;
    }

    // 3. Clear existing reels from these creators
    await Reel.deleteMany({ creatorId: { $in: Object.values(creatorIds) } });

    // 4. Create Reel documents with stable Google TV mp4 bucket URLs
    console.log('Inserting TikTok reels with stable video URLs and multiple tagged locations...');

    // Resolve Da Nang locations array
    const daNangLocations = [
      locGoldenBridge?._id,
      locMarbleMountains?._id,
      locDragonBridge?._id,
      locMyKheBeach?._id,
      locReplyCafe?._id
    ].filter(Boolean);

    const newReels = [
      {
        creatorId: creatorIds['embecuachongnguumavuong'],
        locationId: locNhaTrang._id,
        taggedLocations: [locNhaTrang._id],
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        caption: 'Trải nghiệm ngâm bùn khoáng nóng và ngâm thảo dược khoáng nóng ở Nha Trang. Cảm giác vô cùng thư giãn, làn da mịn màng tức thì sau khi tắm xong! 💆‍♀️✨',
        hashtags: ['hotspring', 'mudbath', 'tambun', 'dulichnhatrang', 'vietnam'],
        likesCount: 1420,
        viewsCount: 22400
      },
      {
        creatorId: creatorIds['thanktrip.com'],
        locationId: locGoldenBridge?._id || locNhaTrang._id,
        taggedLocations: daNangLocations, // Suggest all 5 locations in Da Nang!
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        caption: 'TOP 5 địa điểm du lịch Việt Nam Xứng TẦM THẾ GIỚI tại Đà Nẵng ✨✨🇻🇳🇻🇳 Khám phá trọn vẹn Cầu Vàng, Ngũ Hành Sơn, Cầu Rồng, biển Mỹ Khê và Reply 1988 Cafe chỉ trong 1 clip!',
        hashtags: ['danang', 'cauvang', 'nguhanhson', 'aurora', 'dulichvietnam', 'explore'],
        likesCount: 3120,
        viewsCount: 45000
      },
      {
        creatorId: creatorIds['rooty.trip.phu.quoc'],
        locationId: locPhuQuocGuinness._id,
        taggedLocations: [locPhuQuocGuinness._id],
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        caption: 'Sun Group mang kỷ lục Guinness thứ 3 về Phú Quốc: "Nhà hàng ven biển lớn nhất thế giới". 🏆 Món ăn ngon, hải sản siêu tươi và chiếc view hoàng hôn triệu đô!',
        hashtags: ['phuquoc', 'sungroup', 'restaurant', 'guinness', 'seafood'],
        likesCount: 980,
        viewsCount: 15400
      },
      {
        creatorId: creatorIds['tourkhachle'],
        locationId: locCaiRang._id,
        taggedLocations: [locCaiRang._id],
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
        caption: 'Về miền Tây, chạm vào vẻ đẹp sông nước và vườn trái cây. Thưởng thức tô hủ tiếu nóng hổi ngay trên ghe lúc sáng sớm là trải nghiệm không thể quên! 🛶🍍',
        hashtags: ['mientay', 'songnuocvietnam', 'floatingmarket', 'cairang', 'dulich'],
        likesCount: 2540,
        viewsCount: 38200
      },
      {
        creatorId: creatorIds['xiaomai204'],
        locationId: locSaigonSkydeck?._id || locNhaTrang._id,
        taggedLocations: [locSaigonSkydeck?._id].filter(Boolean),
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
        caption: 'Du khách nước ngoài tới Việt Nam TP HCM du lịch có trải nghiệm tệ. Các bác xem có chuẩn chưa nhé và cho ý kiến thảo luận nha! 🇻🇳💬',
        hashtags: ['saigon', 'hcmc', 'dulichsaigon', 'vietnamtravel'],
        likesCount: 4720,
        viewsCount: 89000
      }
    ];

    await Reel.create(newReels);
    console.log('Successfully updated all 5 TikTok search reels in the DB!');

    await mongoose.disconnect();
    console.log('Database disconnected successfully.');
  } catch (error) {
    console.error('Error running TikTok reels seed script:', error);
    process.exit(1);
  }
};

run();
