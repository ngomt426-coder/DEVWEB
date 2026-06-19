'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeft, MapPin, Star, Share2, Heart, Award, ArrowRight, ShieldCheck, Wifi, Sparkles, Coffee, Utensils, HelpCircle } from 'lucide-react';
import axios from 'axios';
import Link from 'next/link';
import { useAuthStore } from '../../../../store/useAuthStore';

export default function HotelDetail() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const [hotel, setHotel] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'rooms' | 'facilities' | 'reviews'>('rooms');

  useEffect(() => {
    if (params && params.id && params.id !== 'undefined') {
      fetchHotelDetails();
    }
  }, [params.id]);

  const fetchHotelDetails = async () => {
    if (!params || !params.id || params.id === 'undefined') return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/hotels/${params.id}`);
      setHotel(res.data);
    } catch (err) {
      console.error('Error fetching hotel details', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#22C55E]" />
        <p className="text-xs text-[#64748B] mt-2">Đang tải thông tin khách sạn...</p>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-white space-y-4">
        <p className="text-sm text-[#64748B]">Không tìm thấy thông tin khách sạn.</p>
        <button 
          onClick={() => router.back()} 
          className="text-[#22C55E] text-xs font-bold flex items-center space-x-1"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Quay lại</span>
        </button>
      </div>
    );
  }

  // Fallback room configurations if none exist
  const roomsList = hotel.rooms && hotel.rooms.length > 0 ? hotel.rooms : [
    { roomType: 'Superior King Room', price: hotel.pricePerNight, capacity: 2, available: true },
    { roomType: 'Deluxe Suite Sea View', price: Math.floor(hotel.pricePerNight * 1.5), capacity: 3, available: true },
    { roomType: 'Executive Family Suite', price: Math.floor(hotel.pricePerNight * 2.2), capacity: 4, available: true }
  ];

  const formatPrice = (price: number) => {
    // Show USD for consistent lodging rates
    return `$${price}`;
  };

  return (
    <div className="relative min-h-[calc(100vh-64px)] py-8 px-4 sm:px-6 lg:px-8 bg-slate-50 text-left">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Navigation Breadcrumbs */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => router.push('/explore')}
            className="inline-flex items-center text-xs font-bold text-[#64748B] hover:text-[#0F172A] space-x-1 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Quay lại Explore</span>
          </button>
          
          <div className="flex items-center space-x-2">
            <button className="p-2 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 text-[#64748B] transition-all">
              <Share2 className="h-4 w-4" />
            </button>
            <button className="p-2 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 text-[#64748B] transition-all">
              <Heart className="h-4 w-4 text-red-500 fill-red-500" />
            </button>
          </div>
        </div>

        {/* Gallery / Images Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[380px] rounded-3xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
          <div className="md:col-span-2 h-full overflow-hidden relative group">
            <img
              src={hotel.images[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&auto=format&fit=crop&q=80'}
              alt={hotel.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          </div>
          <div className="hidden md:flex flex-col gap-4 h-full">
            <div className="h-[182px] overflow-hidden group">
              <img
                src={hotel.images[1] || 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&auto=format&fit=crop&q=80'}
                alt={hotel.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="h-[182px] overflow-hidden group relative">
              <img
                src={hotel.images[2] || hotel.images[0] || 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&auto=format&fit=crop&q=80'}
                alt={hotel.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white text-xs font-bold cursor-pointer hover:bg-black/50 transition-colors">
                <span>Xem thêm + 12 ảnh</span>
              </div>
            </div>
          </div>
        </div>

        {/* Hotel Heading Info */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-3">
            <div className="flex items-center space-x-1.5 bg-[#22C55E]/10 text-[#16A34A] px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase w-fit">
              <Award className="h-3.5 w-3.5" />
              <span>Đối tác Agoda Preferred</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-[#0F172A] leading-tight">
              {hotel.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
              <div className="flex items-center text-yellow-500 font-bold bg-yellow-50 px-2 py-0.5 rounded">
                <Star className="h-3.5 w-3.5 fill-yellow-500 mr-1" />
                <span>{hotel.rating} / 5</span>
              </div>
              <span className="text-slate-300">•</span>
              <div className="flex items-center font-medium">
                <MapPin className="h-4 w-4 mr-1 text-[#22C55E]" />
                <span>{hotel.address}, {hotel.city}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl shrink-0 w-full md:w-fit text-center md:text-right space-y-1">
            <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-semibold">Giá phòng trung bình</span>
            <div className="flex items-baseline justify-center md:justify-end space-x-1">
              <span className="text-2xl font-black text-[#16A34A]">{formatPrice(hotel.pricePerNight)}</span>
              <span className="text-[11px] text-[#64748B]">/đêm</span>
            </div>
            <span className="text-[9px] text-[#22C55E] font-bold block">Miễn phí hoàn huỷ hôm nay</span>
          </div>
        </div>

        {/* Details Grid & Booking Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main info (left column) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Tabs */}
            <div className="flex border-b border-slate-200">
              <button
                onClick={() => setActiveTab('rooms')}
                className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 px-6 transition-all ${
                  activeTab === 'rooms'
                    ? 'border-[#22C55E] text-[#16A34A]'
                    : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                🛏️ Loại phòng trống
              </button>
              <button
                onClick={() => setActiveTab('facilities')}
                className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 px-6 transition-all ${
                  activeTab === 'facilities'
                    ? 'border-[#22C55E] text-[#16A34A]'
                    : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                🏊 Tiện ích khách sạn
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 px-6 transition-all ${
                  activeTab === 'reviews'
                    ? 'border-[#22C55E] text-[#16A34A]'
                    : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                💬 Nhận xét (24)
              </button>
            </div>

            {/* TAB CONTENT: ROOMS LIST */}
            {activeTab === 'rooms' && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h3 className="font-extrabold text-base text-[#0F172A] font-display">Chọn loại phòng lưu trú</h3>
                  <p className="text-xs text-[#64748B]">Tất cả giá phòng đã bao gồm ưu đãi thành viên và ăn sáng đầy đủ.</p>
                </div>

                <div className="space-y-4">
                  {roomsList.map((room: any, index: number) => (
                    <div 
                      key={index} 
                      className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm flex flex-col md:flex-row hover:border-[#86EFAC] transition-all"
                    >
                      {/* Room Photo Mock */}
                      <div className="w-full md:w-[220px] bg-slate-100 shrink-0 h-[170px] relative">
                        <img
                          src={
                            index === 0
                              ? 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=400&auto=format&fit=crop&q=80'
                              : index === 1
                              ? 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=400&auto=format&fit=crop&q=80'
                              : 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=400&auto=format&fit=crop&q=80'
                          }
                          alt={room.roomType}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-2 left-2 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded font-semibold">
                          Ảnh minh hoạ
                        </span>
                      </div>

                      {/* Room Inclusions */}
                      <div className="p-5 flex-grow flex flex-col justify-between text-xs space-y-3">
                        <div className="space-y-1">
                          <h4 className="font-extrabold text-sm text-[#0F172A] font-display">{room.roomType}</h4>
                          <div className="flex items-center gap-1.5 text-[10px] text-[#64748B] font-medium pt-0.5">
                            <span>Sức chứa: {room.capacity} Người lớn</span>
                            <span>•</span>
                            <span className="text-[#16A34A] font-bold">Còn trống</span>
                          </div>
                        </div>

                        {/* Badges */}
                        <div className="grid grid-cols-2 gap-1.5 text-[10px] text-slate-600 font-semibold">
                          <span className="flex items-center text-[#16A34A]">✓ Ăn sáng miễn phí</span>
                          <span className="flex items-center text-[#16A34A]">✓ Hoàn tiền 100% trước 24h</span>
                          <span className="flex items-center">✓ 1 Giường lớn King</span>
                          <span className="flex items-center">✓ Wi-Fi tốc độ cao</span>
                        </div>
                      </div>

                      {/* Price & Action */}
                      <div className="p-5 bg-slate-50 border-t md:border-t-0 md:border-l border-slate-150 flex flex-col justify-center items-center shrink-0 w-full md:w-[180px] space-y-2 text-center">
                        <div>
                          <span className="text-[10px] text-[#64748B]">Giá phòng / đêm</span>
                          <p className="font-extrabold text-lg text-[#16A34A]">{formatPrice(room.price)}</p>
                          <span className="text-[9px] text-[#64748B]">Chưa gồm thuế phí</span>
                        </div>

                        <Link
                          href={`/checkout/stay?hotelId=${hotel._id}&roomType=${encodeURIComponent(room.roomType)}&price=${room.price}&checkIn=${new Date().toISOString().split('T')[0]}`}
                          className="w-full py-2 bg-[#22C55E] hover:bg-[#16A34A] text-white font-bold rounded-xl text-xs shadow-sm shadow-[#22C55E]/10 transition-all block text-center"
                        >
                          Đặt phòng ngay
                        </Link>
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT: FACILITIES */}
            {activeTab === 'facilities' && (
              <div className="bg-white p-6 border border-slate-200 rounded-3xl space-y-6">
                <h3 className="font-extrabold text-base text-[#0F172A] font-display">Tiện ích dịch vụ & Tiêu chuẩn</h3>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs text-[#0F172A]">
                  <div className="p-4 bg-slate-50 rounded-2xl flex items-center space-x-3">
                    <div className="p-2 bg-[#22C55E]/10 text-[#16A34A] rounded-xl shrink-0">
                      <Wifi className="h-4 w-4" />
                    </div>
                    <div>
                      <h5 className="font-bold">Wi-Fi miễn phí</h5>
                      <p className="text-[9px] text-[#64748B]">Toàn bộ khuôn viên</p>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl flex items-center space-x-3">
                    <div className="p-2 bg-[#22C55E]/10 text-[#16A34A] rounded-xl shrink-0">
                      <Coffee className="h-4 w-4" />
                    </div>
                    <div>
                      <h5 className="font-bold">Bữa sáng buffet</h5>
                      <p className="text-[9px] text-[#64748B]">Hơn 100 món ăn</p>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl flex items-center space-x-3">
                    <div className="p-2 bg-[#22C55E]/10 text-[#16A34A] rounded-xl shrink-0">
                      <Utensils className="h-4 w-4" />
                    </div>
                    <div>
                      <h5 className="font-bold">Nhà hàng cao cấp</h5>
                      <p className="text-[9px] text-[#64748B]">Tiêu chuẩn 5 sao</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <h4 className="font-bold text-xs text-[#64748B] uppercase tracking-wider">Mô tả chi tiết</h4>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    {hotel.description} Khách sạn tọa lạc tại một vị trí cực kỳ đắc địa, giao thông thuận tiện và dịch vụ lễ tân phục vụ chuyên nghiệp 24/24. Phòng được dọn dẹp sạch sẽ, tiệt trùng kỹ lưỡng trước khi nhận khách. Đội ngũ nhân viên giàu kinh nghiệm, chu đáo và thân thiện sẽ làm hài lòng quý du khách.
                  </p>
                </div>
              </div>
            )}

            {/* TAB CONTENT: REVIEWS */}
            {activeTab === 'reviews' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs text-[#64748B]">
                  <span>Hiển thị nhận xét từ khách hàng thực tế</span>
                  <span className="font-bold text-[#16A34A]">Xác thực bởi Agoda Verified Reviewers</span>
                </div>

                <div className="bg-white p-5 border border-slate-200 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold">Minh Triết</span>
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.25 rounded">Gia đình trẻ</span>
                    </div>
                    <div className="flex items-center text-yellow-500 font-bold text-[11px]">
                      <Star className="h-3 w-3 fill-yellow-500 mr-0.5" />
                      <span>5.0</span>
                    </div>
                  </div>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    Dịch vụ trên cả mong đợi! Khách sạn vô cùng sạch sẽ, hồ bơi sân thượng view siêu đẹp ngắm toàn cảnh bờ biển Mỹ Khê Đà Nẵng. Đồ ăn sáng ngon và đa dạng món ăn địa phương. Chắc chắn sẽ quay lại.
                  </p>
                </div>
              </div>
            )}

          </div>

          {/* Right column: Highlights and Policies */}
          <div className="space-y-6">
            
            {/* Visual Static Map Box */}
            <div className="bg-white border border-slate-200 p-5 rounded-3xl shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm text-[#0F172A] font-display flex items-center space-x-1.5">
                <MapPin className="h-4 w-4 text-[#22C55E]" />
                <span>Vị trí trên bản đồ</span>
              </h3>

              <div className="h-[200px] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 relative">
                {/* Visual Map Layout Mock */}
                <div className="absolute inset-0 bg-[#E3F2FD] flex items-center justify-center">
                  <div className="absolute inset-0 bg-cover opacity-70" style={{ backgroundImage: "url('https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/108.24,16.06,12/400x200?access_token=mock')" }} />
                  <div className="absolute w-6 h-6 bg-[#22C55E]/30 rounded-full flex items-center justify-center animate-ping" />
                  <div className="absolute w-3.5 h-3.5 bg-[#22C55E] border-2 border-white rounded-full shadow-md shadow-[#22C55E]/30" />
                  
                  {/* Visual Map controls mockup */}
                  <div className="absolute bottom-2 right-2 bg-white px-2 py-1 rounded shadow text-[8px] font-bold text-slate-500 flex flex-col space-y-0.5">
                    <span>Da Nang Coast</span>
                    <span>{hotel.city}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-[11px] text-[#64748B] space-y-1 text-left">
                <p className="font-bold text-[#0F172A]">Địa chỉ:</p>
                <p>{hotel.address}</p>
                <a 
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.name + ' ' + hotel.address)}`}
                  target="_blank"
                  className="text-[#16A34A] font-bold hover:underline block pt-1"
                >
                  Mở Google Maps →
                </a>
              </div>
            </div>

            {/* Invoices safety policy card */}
            <div className="bg-gradient-to-br from-slate-900 to-[#1e293b] border border-slate-800 p-6 rounded-3xl text-white space-y-4">
              <div className="flex items-center space-x-2 text-[#86EFAC]">
                <ShieldCheck className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-wider font-display">Bảo chứng Tripla Secure</span>
              </div>
              <h4 className="font-bold text-sm leading-tight">Yên tâm đặt phòng khách sạn</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Hợp tác chiến lược cùng đối tác Agoda cho phép Tripla mang lại chính sách giá tốt nhất, xác nhận đặt phòng tức thời, và đảm bảo có phòng 100% tại điểm đến.
              </p>
              <div className="pt-2 border-t border-slate-800 text-[9px] text-slate-500">
                Mã đại lý liên kết Agoda: AGD-921-TRIPLA
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
