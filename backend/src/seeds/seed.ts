import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from '../models/User.js';
import { Creator } from '../models/Creator.js';
import { Location } from '../models/Location.js';
import { Reel } from '../models/Reel.js';
import { Review } from '../models/Review.js';
import { Trip } from '../models/Trip.js';
import { Hotel } from '../models/Hotel.js';
import { Booking } from '../models/Booking.js';
import { Bus } from '../models/Bus.js';
import { BusBooking } from '../models/BusBooking.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tripla';

const seedData = async () => {
  try {
    console.log(`Connecting to database for seeding: ${MONGODB_URI}`);
    await mongoose.connect(MONGODB_URI);

    // Clear existing data
    console.log('Clearing old collections...');
    await User.deleteMany({});
    await Creator.deleteMany({});
    await Location.deleteMany({});
    await Reel.deleteMany({});
    await Review.deleteMany({});
    await Trip.deleteMany({});
    await Hotel.deleteMany({});
    await Booking.deleteMany({});
    await Bus.deleteMany({});
    await BusBooking.deleteMany({});

    console.log('Creating seed users...');
    
    // Create users (hashed automatically via model pre-save hook)
    const adminUser = await User.create({
      name: 'Tripla Admin',
      email: 'admin@tripla.com',
      password: 'admin123',
      role: 'admin',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Admin'
    });

    const creatorUser = await User.create({
      name: 'Elena TravelVlogs',
      email: 'creator@tripla.com',
      password: 'creator123',
      role: 'traveler',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Elena'
    });

    const standardUser = await User.create({
      name: 'Alex Explorer',
      email: 'user@tripla.com',
      password: 'user123',
      role: 'traveler',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex',
      points: 750,
      redeemedVouchers: ['TRIPLAHE30']
    });

    const providerUser = await User.create({
      name: 'Vinpearl Resorts',
      email: 'provider@tripla.com',
      password: 'provider123',
      role: 'provider',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Vinpearl'
    });

    const tiktokUser1 = await User.create({
      name: 'embecuachongnguumavuong',
      email: 'nguumavuong@tiktok.com',
      password: 'tiktokpassword123',
      role: 'traveler',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=embecuachongnguumavuong'
    });

    const tiktokUser2 = await User.create({
      name: 'thanktrip.com',
      email: 'thanktrip@tiktok.com',
      password: 'tiktokpassword123',
      role: 'traveler',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=thanktrip.com'
    });

    const tiktokUser3 = await User.create({
      name: 'rooty.trip.phu.quoc',
      email: 'rootytrip@tiktok.com',
      password: 'tiktokpassword123',
      role: 'traveler',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=rooty.trip.phu.quoc'
    });

    const tiktokUser4 = await User.create({
      name: 'tourkhachle',
      email: 'tourkhachle@tiktok.com',
      password: 'tiktokpassword123',
      role: 'traveler',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=tourkhachle'
    });

    const tiktokUser5 = await User.create({
      name: 'xiaomai204',
      email: 'xiaomai@tiktok.com',
      password: 'tiktokpassword123',
      role: 'traveler',
      avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=xiaomai204'
    });

    // Create Creator stats
    await Creator.create({
      userId: creatorUser._id,
      followers: 12400,
      bio: 'Exploring Southeast Asia one hidden gem at a time 🌴✈️',
      verified: true
    });

    await Creator.create({
      userId: tiktokUser1._id,
      followers: 18000,
      bio: 'Trải nghiệm du lịch bụi & review các điểm đến thú vị khắp Việt Nam 🛵🗺️',
      verified: true
    });

    await Creator.create({
      userId: tiktokUser2._id,
      followers: 45000,
      bio: 'Kênh review ẩm thực & cẩm nang du lịch tự túc hàng đầu cho giới trẻ 🍜🎒',
      verified: true
    });

    await Creator.create({
      userId: tiktokUser3._id,
      followers: 32000,
      bio: 'Review chân thực nhất về đảo ngọc Phú Quốc 🌴 Phú Quốc có gì tụi mình có đó!',
      verified: true
    });

    await Creator.create({
      userId: tiktokUser4._id,
      followers: 15000,
      bio: 'Cung cấp các tour du lịch tự túc, chia sẻ kinh nghiệm khám phá miền Tây sông nước 🛶🌸',
      verified: true
    });

    await Creator.create({
      userId: tiktokUser5._id,
      followers: 8900,
      bio: 'Cùng Tiểu Mỹ khám phá vẻ đẹp ẩm thực & cuộc sống Sài Gòn phồn hoa 🏙️✨',
      verified: false
    });

    console.log('Creating seed locations (Da Nang, Hanoi, HCMC, Phu Quoc)...');

    const locations = [
      // --- DA NANG ---
      {
        title: 'Golden Bridge (Ba Na Hills)',
        city: 'Da Nang',
        country: 'Vietnam',
        latitude: 15.9961,
        longitude: 107.9897,
        description: 'A 150-metre-long pedestrian bridge in the Ba Na Hills resort, near Da Nang, Vietnam. It is designed to connect the cable car station with the gardens and to provide a scenic overlook.',
        category: 'attraction',
        images: [
          'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.8,
        reviewsCount: 2
      },
      {
        title: 'Marble Mountains',
        city: 'Da Nang',
        country: 'Vietnam',
        latitude: 16.0028,
        longitude: 108.2638,
        description: 'Marble Mountains is a cluster of five marble and limestone hills located in Ngu Hanh Son District, south of Da Nang city. The five mountains are named after the five elements.',
        category: 'attraction',
        images: [
          'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.6,
        reviewsCount: 1
      },
      {
        title: 'Dragon Bridge (Cau Rong)',
        city: 'Da Nang',
        country: 'Vietnam',
        latitude: 16.0611,
        longitude: 108.2275,
        description: 'A bridge over the River Hàn in Da Nang, Vietnam. It is shaped like a dragon and is famous for breathing fire and water on weekend nights at 9:00 PM.',
        category: 'attraction',
        images: [
          'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.9,
        reviewsCount: 1
      },
      {
        title: 'My Khe Beach',
        city: 'Da Nang',
        country: 'Vietnam',
        latitude: 16.0656,
        longitude: 108.2483,
        description: 'My Khe Beach is famous for its blue sky, smooth white sand, gentle slope, clear & warm water all year round, and beautiful coconut trees surrounding it.',
        category: 'destination',
        images: [
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.5,
        reviewsCount: 1
      },
      {
        title: 'Reply 1988 Cafe',
        city: 'Da Nang',
        country: 'Vietnam',
        latitude: 16.0592,
        longitude: 108.2223,
        description: 'A cozy, retro-themed cafe inspired by the popular Korean drama Reply 1988. Serves amazing egg coffee, coconut coffee, and pastries in a highly aesthetic interior.',
        category: 'cafe',
        images: [
          'https://images.unsplash.com/photo-1498804103079-a6351b050096?w=800&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.7,
        reviewsCount: 1
      },
      {
        title: 'Thia Go Restaurant (Local Cuisine)',
        city: 'Da Nang',
        country: 'Vietnam',
        latitude: 16.0605,
        longitude: 108.2421,
        description: 'An outstanding local restaurant specialized in Central Vietnamese traditional food, notably Mi Quang, Banh Xeo, and lemongrass pork skewers in a lovely setting.',
        category: 'restaurant',
        images: [
          'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.7,
        reviewsCount: 1
      },

      // --- PHU QUOC ---
      {
        title: 'VinWonders Phu Quoc Ticket',
        city: 'Phu Quoc',
        country: 'Vietnam',
        latitude: 10.3342,
        longitude: 103.8561,
        description: 'The largest theme park in Vietnam and one of the premier entertainment spots in Asia. Features 6 subdivisions with dozens of outdoor rides, waterpark slides, and fantasy shows.',
        category: 'attraction',
        images: [
          'https://images.unsplash.com/photo-1513553404607-988bf2703777?w=800&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.8,
        reviewsCount: 45
      },
      {
        title: 'Vinpearl Safari Phu Quoc Ticket',
        city: 'Phu Quoc',
        country: 'Vietnam',
        latitude: 10.3245,
        longitude: 103.8711,
        description: 'Vietnam\'s first and only open zoo, home to over 150 species of rare animals from South Africa, Europe, India, and Australia.',
        category: 'attraction',
        images: [
          'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.7,
        reviewsCount: 32
      },
      {
        title: 'Hon Thom Cable Car',
        city: 'Phu Quoc',
        country: 'Vietnam',
        latitude: 10.0272,
        longitude: 104.0152,
        description: 'The world\'s longest 3-wire sea-crossing cable car, connecting An Thoi town to Hon Thom Island, offering breathtaking panoramic views of the ocean.',
        category: 'attraction',
        images: [
          'https://images.unsplash.com/photo-1473163928189-364b2c4e1135?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.9,
        reviewsCount: 50
      },

      // --- HO CHI MINH CITY ---
      {
        title: 'Saigon Skydeck (Bitexco Financial Tower)',
        city: 'Hồ Chí Minh',
        country: 'Vietnam',
        latitude: 10.7716,
        longitude: 106.7044,
        description: 'Visit the 49th floor of the Bitexco Financial Tower to get a stunning 360-degree bird\'s-eye view of Ho Chi Minh City and the Saigon River.',
        category: 'attraction',
        images: [
          'https://images.unsplash.com/photo-1509060464153-4466739f78d0?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.6,
        reviewsCount: 22
      },
      {
        title: 'A O Show at Saigon Opera House',
        city: 'Hồ Chí Minh',
        country: 'Vietnam',
        latitude: 10.7766,
        longitude: 106.7032,
        description: 'A unique cultural performance showcasing rural life and urbanization in Vietnam through visual theater, acrobatics, and live bamboo-instrument music.',
        category: 'attraction',
        images: [
          'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.8,
        reviewsCount: 18
      },

      // --- HANOI ---
      {
        title: 'Thang Long Water Puppet Theatre',
        city: 'Hà Nội',
        country: 'Vietnam',
        latitude: 21.0315,
        longitude: 105.8528,
        description: 'Witness the ancient Northern Vietnamese art form of water puppetry, performed in a pool of water with live traditional orchestra accompaniment.',
        category: 'attraction',
        images: [
          'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.5,
        reviewsCount: 40
      },
      {
        title: 'Hoa Lo Prison Relic Tour',
        city: 'Hà Nội',
        country: 'Vietnam',
        latitude: 21.0253,
        longitude: 105.8464,
        description: 'Explore the historic prison built by French colonists, later used to house American POWs during the Vietnam War, locally known as the "Hanoi Hilton".',
        category: 'attraction',
        images: [
          'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.7,
        reviewsCount: 28
      },
      {
        title: 'I-Resort Mud Bath (Nha Trang)',
        city: 'Nha Trang',
        country: 'Vietnam',
        latitude: 12.2829,
        longitude: 109.1869,
        description: 'Famous mud bath and hot mineral springs resort in Nha Trang, offering relaxing mineral mud therapy, hot pools, and waterslides in a lush tropical setting.',
        category: 'attraction',
        images: [
          'https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.7,
        reviewsCount: 15
      },
      {
        title: 'Guinness Seaside Restaurant (Hon Thom)',
        city: 'Phu Quoc',
        country: 'Vietnam',
        latitude: 10.0272,
        longitude: 104.0152,
        description: 'Located on Hon Thom Island, this venue holds the Guinness World Record for the largest coastal restaurant, serving fresh seafood with an incredible ocean sunset view.',
        category: 'restaurant',
        images: [
          'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.6,
        reviewsCount: 8
      },
      {
        title: 'Cai Rang Floating Market (Can Tho)',
        city: 'Cần Thơ',
        country: 'Vietnam',
        latitude: 10.0050,
        longitude: 105.7469,
        description: 'A bustling floating market in the Mekong Delta, famous for boat vendors selling local fruits, breakfast noodles, and central river-culture souvenirs.',
        category: 'attraction',
        images: [
          'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&auto=format&fit=crop&q=60'
        ],
        rating: 4.8,
        reviewsCount: 42
      }
    ];

    const seededLocations = await Location.create(locations);
    console.log(`Seeded ${seededLocations.length} locations/attractions.`);

    const gBridge = seededLocations[0];
    const mMountains = seededLocations[1];
    const dBridge = seededLocations[2];
    const mKheBeach = seededLocations[3];
    const rCafe = seededLocations[4];
    const tRestaurant = seededLocations[5];
    const locNhaTrang = seededLocations[13];
    const locPhuQuocGuinness = seededLocations[14];
    const locCaiRang = seededLocations[15];
    const locSaigonSkydeck = seededLocations[9];

    console.log('Creating sample reviews...');
    await Review.create([
      {
        userId: standardUser._id,
        locationId: gBridge._id,
        rating: 5,
        content: 'Absolutely breathtaking! The hands supporting the bridge look incredibly realistic and ancient.'
      },
      {
        userId: creatorUser._id,
        locationId: gBridge._id,
        rating: 4,
        content: 'Amazing photo spots, but try to arrive early (before 8 AM) to avoid the huge tour crowds!'
      },
      {
        userId: standardUser._id,
        locationId: mMountains._id,
        rating: 4,
        content: 'Fascinating caves and pagodas. Make sure to wear good shoes as the stone steps can get slippery.'
      },
      {
        userId: standardUser._id,
        locationId: dBridge._id,
        rating: 5,
        content: 'The fire-breathing show on Saturday night was spectacular! The whole city gathers around.'
      },
      {
        userId: standardUser._id,
        locationId: mKheBeach._id,
        rating: 4,
        content: 'Beautiful sandy beach. Great spot for swimming and watching the sunrise.'
      },
      {
        userId: standardUser._id,
        locationId: rCafe._id,
        rating: 5,
        content: 'Egg coffee is outstanding and the vintage Korean aesthetic is on point!'
      },
      {
        userId: standardUser._id,
        locationId: tRestaurant._id,
        rating: 5,
        content: 'Best Mi Quang I had in Da Nang. Authentic flavors and very clean.'
      }
    ]);

    console.log('Creating travel reels...');
    const reels = [
      {
        creatorId: creatorUser._id,
        locationId: gBridge._id,
        taggedLocations: [gBridge._id],
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        caption: 'Walking in the clouds at the famous Golden Bridge ☁️🇻🇳 Ba Na Hills is magical!',
        hashtags: ['danang', 'vietnam', 'goldenbridge', 'travelreels'],
        likesCount: 1540,
        viewsCount: 23500,
        likedBy: [standardUser._id],
        savedBy: [standardUser._id]
      },
      {
        creatorId: creatorUser._id,
        locationId: dBridge._id,
        taggedLocations: [dBridge._id],
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
        caption: 'Wait for it... The giant dragon breathing fire over Da Nang! 🔥🐉 Weekends only!',
        hashtags: ['danang', 'dragonbridge', 'vietnamtravel', 'nightlife'],
        likesCount: 890,
        viewsCount: 12800,
        likedBy: [],
        savedBy: []
      },
      {
        creatorId: creatorUser._id,
        locationId: rCafe._id,
        taggedLocations: [rCafe._id],
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        caption: 'Aesthetic egg coffee and retro vibes in Da Nang. Reply 1988 is a must visit! ☕️✨',
        hashtags: ['eggcoffee', 'danangcafe', 'danangfood', 'aesthetic'],
        likesCount: 2310,
        viewsCount: 34000,
        likedBy: [standardUser._id],
        savedBy: [standardUser._id]
      },
      {
        creatorId: creatorUser._id,
        locationId: mKheBeach._id,
        taggedLocations: [mKheBeach._id],
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
        caption: 'Sunrise swim at My Khe Beach. Golden hour hits different here! 🌅🌊',
        hashtags: ['danangbeach', 'mykhebeach', 'sunrise', 'travelgoals'],
        likesCount: 4200,
        viewsCount: 52000,
        likedBy: [adminUser._id],
        savedBy: []
      },
      {
        creatorId: tiktokUser1._id,
        locationId: locNhaTrang._id,
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-hand-dripping-water-in-a-spa-pool-42526-large.mp4',
        caption: 'Trải nghiệm ngâm bùn khoáng nóng và ngâm thảo dược khoáng nóng ở Nha Trang. Cảm giác vô cùng thư giãn, làn da mịn màng tức thì sau khi tắm xong! 💆‍♀️✨',
        hashtags: ['hotspring', 'mudbath', 'tambun', 'dulichnhatrang', 'vietnam'],
        likesCount: 1420,
        viewsCount: 22400,
        likedBy: [],
        savedBy: []
      },
      {
        creatorId: tiktokUser2._id,
        locationId: gBridge._id,
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-a-dense-forest-in-a-mountain-41584-large.mp4',
        caption: 'TOP 5 địa điểm du lịch Việt Nam Xứng TẦM THẾ GIỚI✨✨🇻🇳🇻🇳 Từ vịnh Hạ Long đến Cầu Vàng, bạn đã đi được bao nhiêu nơi rồi?',
        hashtags: ['dulichvietnam', 'explorevietnam', 'wonderofvietnam', 'cauvang'],
        likesCount: 3120,
        viewsCount: 45000,
        likedBy: [],
        savedBy: []
      },
      {
        creatorId: tiktokUser3._id,
        locationId: locPhuQuocGuinness._id,
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-friends-toasting-with-wine-glasses-at-a-dinner-party-43285-large.mp4',
        caption: 'Sun Group mang kỷ lục Guinness thứ 3 về Phú Quốc: "Nhà hàng ven biển lớn nhất thế giới". 🏆 Món ăn ngon, hải sản siêu tươi và chiếc view hoàng hôn triệu đô!',
        hashtags: ['phuquoc', 'sungroup', 'restaurant', 'guinness', 'seafood'],
        likesCount: 980,
        viewsCount: 15400,
        likedBy: [],
        savedBy: []
      },
      {
        creatorId: tiktokUser4._id,
        locationId: locCaiRang._id,
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-rowing-a-boat-on-a-lake-41602-large.mp4',
        caption: 'Về miền Tây, chạm vào vẻ đẹp sông nước và vườn trái cây. Thưởng thức tô hủ tiếu nóng hổi ngay trên ghe lúc sáng sớm là trải nghiệm không thể quên! 🛶🍍',
        hashtags: ['mientay', 'songnuocvietnam', 'floatingmarket', 'cairang', 'dulich'],
        likesCount: 2540,
        viewsCount: 38200,
        likedBy: [],
        savedBy: []
      },
      {
        creatorId: tiktokUser5._id,
        locationId: locSaigonSkydeck._id,
        videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-people-walking-in-a-busy-city-street-41600-large.mp4',
        caption: 'Du khách nước ngoài tới Việt Nam TP HCM du lịch có trải nghiệm tệ. Các bác xem có chuẩn chưa nhé và cho ý kiến thảo luận nha! 🇻🇳💬',
        hashtags: ['saigon', 'hcmc', 'dulichsaigon', 'vietnamtravel'],
        likesCount: 4720,
        viewsCount: 89000,
        likedBy: [],
        savedBy: []
      }
    ];

    await Reel.create(reels);
    console.log('Reels seeded.');

    // Save initial locations to standard user's savedLocations list
    standardUser.savedLocations = [gBridge._id, rCafe._id, mKheBeach._id] as any;
    await standardUser.save();

    console.log('Creating sample trip workspace for standard user...');
    
    const d1 = new Date();
    d1.setDate(d1.getDate() + 5); 
    const d2 = new Date(d1);
    d2.setDate(d2.getDate() + 1);
    const d3 = new Date(d1);
    d3.setDate(d3.getDate() + 2);

    // Trip creation moved below hotel and bus seeding to reference them.

    console.log('Creating sample hotels...');
    const hotels = [
      // --- DA NANG ---
      {
        name: 'InterContinental Danang Sun Peninsula Resort',
        city: 'Đà Nẵng',
        country: 'Vietnam',
        description: 'Experience culinary artistry, luxury and sandy beaches at this award-winning resort designed by Bill Bensley.',
        pricePerNight: 450,
        rating: 4.9,
        latitude: 16.1189,
        longitude: 108.2631,
        images: [
          'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=60'
        ],
        address: 'Tho Quang, Son Tra Peninsula, Da Nang',
        amenities: ['Private Beach', 'Infinity Pool', 'Spa', 'Michelin Restaurant', 'Free WiFi'],
        rooms: [
          { roomType: 'Classic Room Garden View', price: 450, capacity: 2, available: true },
          { roomType: 'Club Peninsula Suite Ocean View', price: 750, capacity: 3, available: true }
        ]
      },
      {
        name: 'Novotel Danang Premier Han River',
        city: 'Đà Nẵng',
        country: 'Vietnam',
        description: 'Uniquely located in Da Nang downtown on the beautifully designed West Bank of the Han River. Offer panoramic views and rooftop bars.',
        pricePerNight: 110,
        rating: 4.6,
        latitude: 16.0792,
        longitude: 108.2241,
        images: [
          'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&auto=format&fit=crop&q=60'
        ],
        address: '36 Bach Dang Street, Hai Chau District, Da Nang',
        amenities: ['Riverview balconies', 'Rooftop Bar', 'Spa', 'Outdoor Pool', 'Gym'],
        rooms: [
          { roomType: 'Superior Room King Bed', price: 110, capacity: 2, available: true },
          { roomType: 'Executive Suite River View', price: 180, capacity: 2, available: true }
        ]
      },
      {
        name: 'Haian Beach Hotel & Spa',
        city: 'Đà Nẵng',
        country: 'Vietnam',
        description: 'Located directly at the beachfront of My Khe Beach. Features a spectacular rooftop infinity pool, sea-view suites, and English tea services.',
        pricePerNight: 85,
        rating: 4.7,
        latitude: 16.0540,
        longitude: 108.2471,
        images: [
          'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&auto=format&fit=crop&q=60'
        ],
        address: '278 Vo Nguyen Giap, My An, Ngu Hanh Son, Da Nang',
        amenities: ['Infinity Pool', 'Spa', 'Beachfront', 'Bar', 'Free WiFi'],
        rooms: [
          { roomType: 'Beachfront Deluxe Double', price: 85, capacity: 2, available: true },
          { roomType: 'Haian Ocean Suite', price: 140, capacity: 2, available: true }
        ]
      },
      {
        name: 'Sala Danang Beach Hotel',
        city: 'Đà Nẵng',
        country: 'Vietnam',
        description: 'Overlooking My Khe Beach, offering elegant lodging, oceanview bathtubs, and gourmet breakfast options.',
        pricePerNight: 70,
        rating: 4.5,
        latitude: 16.0544,
        longitude: 108.2444,
        images: [
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200&auto=format&fit=crop&q=80'
        ],
        address: '36 Lâm Hoành, Phước Mỹ, Sơn Trà, Da Nang',
        amenities: ['Rooftop Pool', 'Gourmet Breakfast', 'Gym', 'WiFi'],
        rooms: [
          { roomType: 'Deluxe Ocean View Double', price: 70, capacity: 2, available: true }
        ]
      },
 
      // --- HANOI ---
      {
        name: 'Sofitel Legend Metropole Hanoi',
        city: 'Hà Nội',
        country: 'Vietnam',
        description: 'A historic award-winning French colonial-style hotel in the heart of Hanoi, offering legendary hospitality and timeless grandeur.',
        pricePerNight: 350,
        rating: 4.9,
        latitude: 21.0253,
        longitude: 105.8523,
        images: [
          'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&auto=format&fit=crop&q=60'
        ],
        address: '15 Ngo Quyen Street, Hoan Kiem District, Hanoi',
        amenities: ['Heritage Courtyard', 'Heated Pool', 'French Bakery', 'Luxury Spa', 'Butler Service'],
        rooms: [
          { roomType: 'Luxury Room Historical Wing', price: 350, capacity: 2, available: true },
          { roomType: 'Grand Prestige Suite', price: 890, capacity: 3, available: true }
        ]
      },
      {
        name: 'Lotte Hotel Hanoi',
        city: 'Hà Nội',
        country: 'Vietnam',
        description: 'Representing the new standard of five-star hotels, located on the upper levels of the magnificent 65-story Lotte Center.',
        pricePerNight: 140,
        rating: 4.8,
        latitude: 21.0318,
        longitude: 105.8118,
        images: [
          'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&auto=format&fit=crop&q=60'
        ],
        address: '54 Lieu Giai Street, Cong Vi, Ba Dinh, Hanoi',
        amenities: ['Skyline views', 'Indoor/Outdoor Pool', 'Gym & Yoga', 'Michelin Chinese Resto', 'Bar'],
        rooms: [
          { roomType: 'Deluxe Double Room City View', price: 140, capacity: 2, available: true }
        ]
      },
 
      // --- HO CHI MINH CITY ---
      {
        name: 'The Reverie Saigon',
        city: 'Hồ Chí Minh',
        country: 'Vietnam',
        description: 'A member of The Leading Hotels of the World, offering unmatched Italian-designed luxury accommodations and panoramic Saigon River vistas.',
        pricePerNight: 320,
        rating: 4.9,
        latitude: 10.7725,
        longitude: 106.7042,
        images: [
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800&auto=format&fit=crop&q=60'
        ],
        address: '22-36 Nguyen Hue Boulevard, District 1, Ho Chi Minh City',
        amenities: ['Italian Design Pool', 'Luxury Spa', 'Royal Lounge', 'Airport Rolls-Royce', 'Riverview'],
        rooms: [
          { roomType: 'Deluxe Room King Bed', price: 320, capacity: 2, available: true },
          { roomType: 'Grand Reverie Suite', price: 780, capacity: 2, available: true }
        ]
      },
      {
        name: 'Fusion Suites Saigon',
        city: 'Hồ Chí Minh',
        country: 'Vietnam',
        description: 'A modern boutique hotel in downtown Saigon, offering all-suite lodging, daily inclusive spa therapies, and floor-to-ceiling glass windows.',
        pricePerNight: 95,
        rating: 4.6,
        latitude: 10.7711,
        longitude: 106.6908,
        images: [
          'https://images.unsplash.com/photo-1568495248636-6432b97bd949?w=800&auto=format&fit=crop&q=60'
        ],
        address: '3-5 Suong Nguyet Anh, District 1, Ho Chi Minh City',
        amenities: ['Daily Spa Included', 'Kitchenettes', 'Cafe', 'WiFi'],
        rooms: [
          { roomType: 'Suite Double Bed', price: 95, capacity: 2, available: true }
        ]
      },
 
      // --- PHU QUOC ---
      {
        name: 'Sol by Meliá Phu Quoc',
        city: 'Phú Quốc',
        country: 'Vietnam',
        description: 'Nestled in a lovely tropical garden, directly at Truong Beach. Ideal for relaxing vacation with infinity pools, hammocks, and beachfront DJs.',
        pricePerNight: 90,
        rating: 4.6,
        latitude: 10.1589,
        longitude: 103.9681,
        images: [
          'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=60'
        ],
        address: 'Duc Viet Tourist Area, Bai Truong, Duong To, Phu Quoc',
        amenities: ['Private Beachfront', 'Outdoor Pools', 'Pet Friendly', 'Beach Bar', 'Free Shuttle'],
        rooms: [
          { roomType: 'House Room Balcony', price: 90, capacity: 2, available: true }
        ]
      },
      {
        name: 'JW Marriott Phu Quoc Emerald Bay Resort & Spa',
        city: 'Phú Quốc',
        country: 'Vietnam',
        description: 'Set on the sands of Khem Beach, a whimsical design by Bill Bensley themed around a mythical 19th-century French university campus.',
        pricePerNight: 350,
        rating: 4.9,
        latitude: 10.0210,
        longitude: 104.0210,
        images: [
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=60'
        ],
        address: 'Khem Beach, An Thoi, Phu Quoc Island',
        amenities: ['Khem Beachfront', 'Shell Pool', 'Award Spa', 'Bensley Bars', 'Free WiFi'],
        rooms: [
          { roomType: 'Emerald Bay Room King', price: 350, capacity: 2, available: true },
          { roomType: 'Rue de Lamarck Suite', price: 620, capacity: 3, available: true }
        ]
      }
    ];

    const seededHotels = await Hotel.create(hotels);
    console.log(`Seeded ${seededHotels.length} hotels.`);

    // Create a sample booking for standardUser
    await Booking.create({
      userId: standardUser._id,
      hotelId: seededHotels[2]._id,
      checkInDate: d1,
      checkOutDate: d3,
      roomType: 'Beachfront Deluxe Double',
      totalPrice: 170,
      guestsCount: 2,
      status: 'confirmed'
    });
    console.log('Seeded sample stay booking.');

    console.log('Creating sample buses...');
    const now_time = new Date();
    
    // Day 5 departure times
    const d5 = new Date(now_time);
    d5.setDate(d5.getDate() + 5);
    
    const b1_dep = new Date(d5); b1_dep.setHours(8, 0, 0, 0);
    const b1_arr = new Date(d5); b1_arr.setHours(15, 0, 0, 0);

    const b2_dep = new Date(d5); b2_dep.setHours(23, 0, 0, 0);
    const b2_arr = new Date(d5); b2_arr.setDate(b2_arr.getDate() + 1); b2_arr.setHours(6, 0, 0, 0);

    const b3_dep = new Date(d5); b3_dep.setHours(10, 0, 0, 0);
    const b3_arr = new Date(d5); b3_arr.setHours(17, 0, 0, 0);

    const b4_dep = new Date(d5); b4_dep.setHours(7, 0, 0, 0);
    const b4_arr = new Date(d5); b4_arr.setHours(13, 0, 0, 0);

    const b5_dep = new Date(d5); b5_dep.setHours(22, 0, 0, 0);
    const b5_arr = new Date(d5); b5_arr.setDate(b5_arr.getDate() + 1); b5_arr.setHours(4, 0, 0, 0);

    const b6_dep = new Date(d5); b6_dep.setHours(8, 30, 0, 0);
    const b6_arr = new Date(d5); b6_arr.setHours(11, 30, 0, 0);

    const b7_dep = new Date(d5); b7_dep.setHours(14, 0, 0, 0);
    const b7_arr = new Date(d5); b7_arr.setHours(17, 0, 0, 0);

    const b8_dep = new Date(d5); b8_dep.setHours(9, 0, 0, 0);
    const b8_arr = new Date(d5); b8_arr.setHours(11, 30, 0, 0);

    const b9_dep = new Date(d5); b9_dep.setHours(14, 30, 0, 0);
    const b9_arr = new Date(d5); b9_arr.setHours(17, 0, 0, 0);

    const buses = [
      // Sài Gòn ⇄ Đà Lạt
      {
        operator: 'Phương Trang (FUTA Bus Lines)',
        busNumber: '51B-281.93',
        origin: 'Sài Gòn',
        destination: 'Đà Lạt',
        departureTime: b1_dep,
        arrivalTime: b1_arr,
        price: 300000,
        classType: 'Giường nằm 40 chỗ',
        seatsAvailable: 38,
        rating: 4.7
      },
      {
        operator: 'Thành Bưởi',
        busNumber: '51B-302.11',
        origin: 'Sài Gòn',
        destination: 'Đà Lạt',
        departureTime: b2_dep,
        arrivalTime: b2_arr,
        price: 380000,
        classType: 'Limousine 34 Phòng VIP',
        seatsAvailable: 34,
        rating: 4.8
      },
      {
        operator: 'Lạc Hồng Limousine',
        busNumber: '49B-015.42',
        origin: 'Đà Lạt',
        destination: 'Sài Gòn',
        departureTime: b3_dep,
        arrivalTime: b3_arr,
        price: 350000,
        classType: 'Limousine 9 Ghế Massage',
        seatsAvailable: 9,
        rating: 4.6
      },

      // Hà Nội ⇄ Sa Pa
      {
        operator: 'Sao Việt',
        busNumber: '29B-192.84',
        origin: 'Hà Nội',
        destination: 'Sa Pa',
        departureTime: b4_dep,
        arrivalTime: b4_arr,
        price: 320000,
        classType: 'Giường nằm 40 chỗ',
        seatsAvailable: 35,
        rating: 4.5
      },
      {
        operator: 'Inter Bus Lines',
        busNumber: '29B-501.29',
        origin: 'Hà Nội',
        destination: 'Sa Pa',
        departureTime: b5_dep,
        arrivalTime: b5_arr,
        price: 450000,
        classType: 'Limousine 34 Phòng VIP',
        seatsAvailable: 32,
        rating: 4.9
      },

      // Hà Nội ⇄ Hạ Long
      {
        operator: 'Phúc Xuyên',
        busNumber: '14B-023.45',
        origin: 'Hà Nội',
        destination: 'Hạ Long',
        departureTime: b6_dep,
        arrivalTime: b6_arr,
        price: 180000,
        classType: 'Limousine 9 Ghế Massage',
        seatsAvailable: 9,
        rating: 4.7
      },
      {
        operator: 'Vân Đồn Xanh Limousine',
        busNumber: '14B-099.11',
        origin: 'Hạ Long',
        destination: 'Hà Nội',
        departureTime: b7_dep,
        arrivalTime: b7_arr,
        price: 260000,
        classType: 'Limousine 9 Ghế Massage',
        seatsAvailable: 8,
        rating: 4.8
      },

      // Đà Nẵng ⇄ Huế
      {
        operator: 'Havel Limousine',
        busNumber: '43B-082.31',
        origin: 'Đà Nẵng',
        destination: 'Huế',
        departureTime: b8_dep,
        arrivalTime: b8_arr,
        price: 180000,
        classType: 'Limousine 9 Ghế Massage',
        seatsAvailable: 9,
        rating: 4.8
      },
      {
        operator: 'Tân Quang Dũng',
        busNumber: '74B-008.21',
        origin: 'Đà Nẵng',
        destination: 'Huế',
        departureTime: b9_dep,
        arrivalTime: b9_arr,
        price: 150000,
        classType: 'Giường nằm 40 chỗ',
        seatsAvailable: 39,
        rating: 4.4
      }
    ];

    const seededBuses = await Bus.create(buses);
    console.log(`Seeded ${seededBuses.length} buses.`);

    // Create a sample bus booking for standardUser
    await BusBooking.create({
      userId: standardUser._id,
      busId: seededBuses[0]._id,
      passengerName: 'Alex Explorer',
      passengerEmail: 'user@tripla.com',
      passengerPhone: '0912345678',
      seatNumber: 'A1-Lower',
      totalPrice: 300000,
      bookingCode: 'TVL-BUS-ALX123',
      status: 'confirmed'
    });
    console.log('Seeded sample bus booking.');

    console.log('Creating sample trip workspace for standard user...');
    await Trip.create({
      userId: standardUser._id,
      title: 'Summer Getaway in Da Nang 🌴',
      coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=60',
      startDate: d1,
      endDate: d3,
      budget: 1500,
      collaborators: [creatorUser._id],
      expenses: [
        {
          description: 'Seafood Diner at Thia Go',
          amount: 85,
          paidBy: standardUser._id,
          splitBetween: [standardUser._id, creatorUser._id]
        },
        {
          description: 'Ba Na Hills Cable Car tickets',
          amount: 90,
          paidBy: creatorUser._id,
          splitBetween: [standardUser._id, creatorUser._id]
        }
      ],
      itinerary: [
        {
          date: d1,
          items: [
            {
              busId: seededBuses[7]._id,
              bookingType: 'bus',
              customTitle: 'Havel Limousine (43B-082.31) - Huế ⇄ Đà Nẵng',
              period: 'morning',
              startTime: '07:00',
              endTime: '09:30',
              notes: 'Di chuyển bằng xe khách giường nằm từ Huế đến Đà Nẵng'
            },
            {
              locationId: mKheBeach._id,
              bookingType: 'location',
              period: 'morning',
              startTime: '10:00',
              endTime: '11:30',
              notes: 'Enjoy the waves, rent a beach chair!'
            },
            {
              locationId: rCafe._id,
              bookingType: 'location',
              period: 'afternoon',
              startTime: '14:00',
              endTime: '16:00',
              notes: 'Egg coffee and taking aesthetic photos.'
            },
            {
              hotelId: seededHotels[2]._id,
              bookingType: 'hotel',
              customTitle: 'Haian Beach Hotel & Spa (Beachfront Deluxe Double)',
              period: 'evening',
              startTime: '16:30',
              endTime: '22:00',
              notes: 'Check-in khách sạn Haian Beach Hotel'
            }
          ]
        },
        {
          date: d2,
          items: [
            {
              locationId: gBridge._id,
              bookingType: 'location',
              period: 'morning',
              startTime: '08:00',
              endTime: '12:00',
              notes: 'Head up early via cable car to avoid peak queues.'
            },
            {
              locationId: tRestaurant._id,
              bookingType: 'location',
              period: 'evening',
              startTime: '18:30',
              endTime: '20:30',
              notes: 'Dinner at Thia Go, try their authentic Mi Quang!'
            }
          ]
        },
        {
          date: d3,
          items: [
            {
              locationId: mMountains._id,
              bookingType: 'location',
              period: 'morning',
              startTime: '09:00',
              endTime: '12:00',
              notes: 'Climb up Ngu Hanh Son, explore the ancient stone caves.'
            },
            {
              locationId: dBridge._id,
              bookingType: 'location',
              period: 'evening',
              startTime: '20:30',
              endTime: '21:30',
              notes: 'Stand on the side of Dragon Bridge to watch it breathe fire at 9 PM!'
            }
          ]
        }
      ]
    });
    console.log('Trip seeded successfully!');

    console.log('\n======================================================');
    console.log('✅ SEEDING COMPLETE');
    console.log('Created accounts:');
    console.log('  - Standard User: user@tripla.com / user123');
    console.log('  - Creator:       creator@tripla.com / creator123');
    console.log('  - Admin:         admin@tripla.com / admin123');
    console.log('======================================================\n');

    await mongoose.disconnect();
  } catch (error: any) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
