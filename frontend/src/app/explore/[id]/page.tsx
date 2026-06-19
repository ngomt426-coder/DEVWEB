'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Compass, MapPin, Star, Heart, Bookmark, ChevronLeft, ArrowRight, MessageSquare, Calendar, Ticket } from 'lucide-react';
import axios from 'axios';
import Link from 'next/link';
import { useAuthStore } from '../../../store/useAuthStore';
import { useTripStore } from '../../../store/useTripStore';

export default function DestinationDetail() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const { savedPlaces, fetchSavedPlaces } = useTripStore();
  const [location, setLocation] = useState<any | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Review submission
  const [newRating, setNewRating] = useState(5);
  const [newContent, setNewContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Attraction ticket states
  const [ticketType, setTicketType] = useState('Vé vào cổng tiêu chuẩn');
  const [ticketDate, setTicketDate] = useState(new Date().toISOString().split('T')[0]);
  const [ticketCount, setTicketCount] = useState(1);

  const getTicketPrice = () => {
    if (ticketType === 'Combo Vé cáp treo + Buffet trưa') return 800000;
    if (ticketType === 'Vé VIP Fast Track') return 1200000;
    return 450000;
  };

  const handleGoToAttractionCheckout = () => {
    if (!user) {
      alert('Vui lòng đăng nhập để đặt vé.');
      return;
    }
    router.push(`/checkout/attraction?locationId=${location._id}&ticketType=${encodeURIComponent(ticketType)}&date=${ticketDate}&count=${ticketCount}&price=${getTicketPrice()}`);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  useEffect(() => {
    if (params && params.id && params.id !== 'undefined') {
      fetchLocationDetails();
    }
    if (user) {
      fetchSavedPlaces();
    }
  }, [params.id, user]);

  const fetchLocationDetails = async () => {
    if (!params || !params.id || params.id === 'undefined') return;
    setLoading(true);
    try {
      const res = await axios.get(`/api/locations/${params.id}`);
      setLocation(res.data.location);
      setReviews(res.data.reviews);
    } catch (err) {
      console.error('Error fetching details', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToggle = async () => {
    if (!user) {
      alert('Please log in to save places to your wishlist!');
      return;
    }
    const token = localStorage.getItem('tripla_token');
    try {
      const reelsRes = await axios.get('/api/reels');
      const matchingReel = reelsRes.data.find((r: any) => r.locationId._id === location._id);
      if (matchingReel) {
        await axios.post(`/api/reels/${matchingReel._id}/save`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchSavedPlaces();
      } else {
        alert('Wishlist status updated.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to leave reviews.');
      return;
    }
    if (!newContent.trim()) return;

    const token = localStorage.getItem('tripla_token');
    setIsSubmitting(true);
    try {
      const res = await axios.post(`/api/locations/${params.id}/reviews`, {
        rating: newRating,
        content: newContent
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setReviews([res.data, ...reviews]);
      // Update local rating count
      setLocation({
        ...location,
        reviewsCount: location.reviewsCount + 1,
        rating: Number(((location.rating * location.reviewsCount + newRating) / (location.reviewsCount + 1)).toFixed(1))
      });
      setNewContent('');
      setNewRating(5);
    } catch (err) {
      console.error('Failed to submit review', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentPurple" />
        <p className="text-xs text-mutedGray mt-2">Loading Destination Details...</p>
      </div>
    );
  }

  if (!location) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center bg-background space-y-4">
        <p className="text-sm text-mutedGray">Destination not found.</p>
        <button 
          onClick={() => router.back()} 
          className="text-accentPurple text-xs font-bold flex items-center space-x-1"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Go Back</span>
        </button>
      </div>
    );
  }

  const isSaved = savedPlaces.some((sp: any) => sp._id === location._id);

  return (
    <div className="relative min-h-[calc(100vh-64px)] py-8 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-5xl mx-auto space-y-8 text-left">
        
        {/* Navigation breadcrumb */}
        <button
          onClick={() => router.back()}
          className="inline-flex items-center text-xs font-bold text-mutedGray hover:text-textPrimary space-x-1"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to Explore</span>
        </button>

        {/* Hero Section / Image Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[350px]">
          <div className="md:col-span-2 rounded-2xl overflow-hidden bg-slate-100 h-full border border-cardBorder">
            <img
              src={location.images[0]}
              alt={location.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="hidden md:flex flex-col gap-4 h-full">
            <div className="rounded-2xl overflow-hidden bg-slate-100 flex-grow border border-cardBorder">
              <img
                src={location.images[1] || location.images[0]}
                alt={location.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden bg-slate-100 flex-grow border border-cardBorder relative">
              <img
                src={location.images[0]}
                alt={location.title}
                className="w-full h-full object-cover filter brightness-75"
              />
              <div className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold bg-black/30">
                <span>View Coordinates</span>
              </div>
            </div>
          </div>
        </div>

        {/* Title, Rating & Wishlist button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-cardBorder pb-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold tracking-wider text-accentPurple uppercase bg-accentPurple/10 px-2 py-0.5 rounded">
                {location.category}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold font-display text-textPrimary leading-tight">
              {location.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-mutedGray pt-0.5">
              <div className="flex items-center text-yellow-500 font-bold">
                <Star className="h-4 w-4 fill-yellow-500 mr-1" />
                <span>{location.rating}</span>
              </div>
              <span>•</span>
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-1 text-accentPurple" />
                <span>{location.city}, {location.country}</span>
              </div>
              <span>•</span>
              <span>{location.reviewsCount} verified reviews</span>
            </div>
          </div>

          <button
            onClick={handleSaveToggle}
            className={`w-full sm:w-auto px-5 py-3 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 border transition-all ${
              isSaved
                ? 'bg-accentPurple border-accentPurple text-white shadow-md shadow-accentPurple/25'
                : 'border-cardBorder text-mutedGray hover:text-textPrimary hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-white' : ''}`} />
            <span>{isSaved ? 'Saved to Wishlist' : 'Save to Wishlist'}</span>
          </button>
        </div>

        {/* Main Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-3">
              <h2 className="text-lg font-bold font-display text-textPrimary border-l-4 border-accentPurple pl-2.5">
                Overview & Description
              </h2>
              <p className="text-sm leading-relaxed text-mutedGray">
                {location.description}
              </p>
            </div>

            {/* Coordinates / Map Card */}
            <div className="p-5 bg-cardBg border border-cardBorder rounded-2xl space-y-3">
              <h3 className="font-bold text-sm text-textPrimary">Spatial Location Details</h3>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-mutedGray font-medium">Latitude</span>
                  <p className="font-bold text-textPrimary">{location.latitude}° N</p>
                </div>
                <div className="space-y-1">
                  <span className="text-mutedGray font-medium">Longitude</span>
                  <p className="font-bold text-textPrimary">{location.longitude}° E</p>
                </div>
              </div>
            </div>

            {/* Post Review Form */}
            <div className="p-6 bg-cardBg border border-cardBorder rounded-2xl space-y-4">
              <h3 className="font-bold text-base text-textPrimary font-display">Write a Review</h3>
              
              {user ? (
                <form onSubmit={handlePostReview} className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-mutedGray">Your rating:</span>
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((stars) => (
                        <Star
                          key={stars}
                          onClick={() => setNewRating(stars)}
                          className={`h-4 w-4 cursor-pointer transition-colors ${
                            stars <= newRating ? 'text-yellow-500 fill-yellow-500' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  
                  <textarea
                    required
                    placeholder="Tell us about your experience..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    className="w-full text-sm bg-white border border-cardBorder rounded-xl p-3 placeholder:text-mutedGray focus:outline-none focus:ring-1 focus:ring-accentPurple h-28 resize-none text-textPrimary"
                  />

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 bg-accentPurple text-white text-xs font-bold rounded-xl hover:bg-accentPink transition-colors shadow-sm disabled:opacity-50"
                  >
                    {isSubmitting ? 'Posting...' : 'Post Review'}
                  </button>
                </form>
              ) : (
                <div className="text-center py-4 bg-slate-50 border border-cardBorder/60 rounded-xl">
                  <p className="text-xs text-mutedGray">Please <Link href="/login" className="text-accentPurple font-bold">login</Link> to post reviews.</p>
                </div>
              )}
            </div>

          </div>

          {/* Right Reviews Sidebar */}
          <div className="space-y-6">
            
            {location.category === 'attraction' && (
              <div className="bg-slate-50 border border-cardBorder p-5 rounded-2xl shadow-sm space-y-4">
                <h3 className="font-extrabold text-sm text-textPrimary font-display flex items-center space-x-1.5">
                  <Ticket className="h-4 w-4 text-[#22C55E]" />
                  <span>Mua vé tham quan Xperience</span>
                </h3>
                
                <div className="space-y-3.5 text-xs text-textPrimary">
                  <div>
                    <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider text-[9px]">Chọn hạng vé</label>
                    <select
                      value={ticketType}
                      onChange={(e) => setTicketType(e.target.value)}
                      className="w-full bg-white border border-cardBorder rounded-xl p-3 text-xs"
                    >
                      <option value="Vé vào cổng tiêu chuẩn">Vé vào cổng tiêu chuẩn - 450.000đ</option>
                      <option value="Combo Vé cáp treo + Buffet trưa">Combo Vé + Buffet trưa - 800.000đ</option>
                      <option value="Vé VIP Fast Track">Vé VIP tham quan nhanh - 1.200.000đ</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider text-[9px]">Ngày đi</label>
                      <input
                        type="date"
                        value={ticketDate}
                        onChange={(e) => setTicketDate(e.target.value)}
                        className="w-full bg-white border border-cardBorder rounded-xl p-3 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-semibold mb-1 uppercase tracking-wider text-[9px]">Số lượng</label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={ticketCount}
                        onChange={(e) => setTicketCount(Number(e.target.value))}
                        className="w-full bg-white border border-cardBorder rounded-xl p-3 text-xs text-center"
                      />
                    </div>
                  </div>

                  <div className="pt-3.5 border-t border-cardBorder/60 flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-mutedGray">Tổng thanh toán:</span>
                      <p className="font-extrabold text-sm text-[#16A34A]">{formatPrice(getTicketPrice() * ticketCount)}</p>
                    </div>
                    
                    <button
                      onClick={handleGoToAttractionCheckout}
                      className="px-4 py-2.5 bg-[#22C55E] hover:bg-[#16A34A] text-white font-bold rounded-xl text-[10px] uppercase shadow-sm transition-all"
                    >
                      Đặt vé ngay
                    </button>
                  </div>
                </div>
              </div>
            )}

            <h2 className="text-lg font-bold font-display text-textPrimary border-l-4 border-accentPink pl-2.5">
              Visitor Reviews
            </h2>

            {reviews.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 border border-cardBorder rounded-xl">
                <p className="text-xs text-mutedGray">No reviews yet. Be the first to add one!</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar pr-1">
                {reviews.map((rev) => (
                  <div 
                    key={rev._id} 
                    className="p-4 bg-cardBg border border-cardBorder rounded-2xl space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <img
                          src={rev.userId?.avatar || '/default-avatar.png'}
                          alt={rev.userId?.name}
                          className="h-6 w-6 rounded-full border border-cardBorder"
                        />
                        <div>
                          <h4 className="font-bold text-xs text-textPrimary">{rev.userId?.name}</h4>
                          <span className="text-[9px] text-mutedGray">Verified Guest</span>
                        </div>
                      </div>

                      <div className="flex items-center text-yellow-500 text-xs font-bold">
                        <Star className="h-3 w-3 fill-yellow-500 mr-0.5" />
                        <span>{rev.rating}</span>
                      </div>
                    </div>

                    <p className="text-xs text-mutedGray leading-relaxed">{rev.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
