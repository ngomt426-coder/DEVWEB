'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { useReelsStore, Reel } from '../../store/useReelsStore';
import { useTripStore } from '../../store/useTripStore';
import { 
  Heart, MessageSquare, Send, Image, Compass, Star, Plus, 
  Share2, Bookmark, MapPin, X, Volume2, VolumeX, Eye, Sparkles 
} from 'lucide-react';
import axios from 'axios';

interface Post {
  _id: string;
  user: {
    name: string;
    avatar: string;
    role: string;
  };
  title: string;
  content: string;
  image: string;
  likes: number;
  comments: Comment[];
  hasLiked?: boolean;
  createdAt: string;
}

interface Comment {
  userName: string;
  userAvatar: string;
  content: string;
}

type FeedItem = 
  | { type: 'post'; data: Post }
  | { type: 'reel'; data: Reel };

export default function CommunityFeed() {
  const { user } = useAuthStore();
  const { reels, loading: loadingReels, fetchReels, likeReel, saveReelLocation } = useReelsStore();
  const { savedPlaces, fetchSavedPlaces } = useTripStore();
  
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'reels' | 'posts'>('all');
  const [isMuted, setIsMuted] = useState(true);

  // New Post Submission
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newImage, setNewImage] = useState('');
  const [showAddPostModal, setShowAddPostModal] = useState(false);

  // Comment Submission
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  // Location details & trip states
  const [selectedLocation, setSelectedLocation] = useState<any | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [trips, setTrips] = useState<any[]>([]);
  const [showAddToTripModal, setShowAddToTripModal] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [selectedDayId, setSelectedDayId] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState<'morning' | 'afternoon' | 'evening'>('morning');
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);

  // Sample static stories
  const defaultPosts: Post[] = [
    {
      _id: 'post-1',
      user: {
        name: 'Elena TravelVlogs',
        avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Elena',
        role: 'traveler'
      },
      title: 'Chasing Sunsets at My Khe Beach 🌅',
      content: 'Woke up at 5:00 AM to see the sunrise at My Khe Beach. The golden hour lights up the entire ocean and reflection on the wet sand is spectacular. There were local fishermen pulling nets and warm ocean breeze. Highly recommend visiting early in the morning before it gets hot!',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=60',
      likes: 245,
      comments: [
        {
          userName: 'Alex Explorer',
          userAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex',
          content: 'This picture is so dreamlike! I need to set my alarm next time.'
        }
      ],
      createdAt: new Date().toISOString()
    },
    {
      _id: 'post-2',
      user: {
        name: 'Alex Explorer',
        avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex',
        role: 'traveler'
      },
      title: 'Hidden Gem: Reply 1988 Cafe ☕️',
      content: 'For all KDrama and coffee enthusiasts, this cafe is a absolute hidden gem in Da Nang! The signature egg coffee is incredibly rich, sweet, and custardy without any egg smell. The entire place has a vintage retro vibe filled with cassette tapes and old TVs.',
      image: 'https://images.unsplash.com/photo-1498804103079-a6351b050096?w=800&auto=format&fit=crop&q=60',
      likes: 128,
      comments: [
        {
          userName: 'Elena TravelVlogs',
          userAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Elena',
          content: 'Their coconut coffee is also amazing! Going back tomorrow.'
        }
      ],
      createdAt: new Date(Date.now() - 86400000).toISOString()
    }
  ];

  useEffect(() => {
    // Load posts & reels
    setPosts(defaultPosts);
    setLoadingPosts(false);
    fetchReels();

    if (user) {
      fetchSavedPlaces();
      fetchUserTrips();
    }
  }, [user]);

  const fetchUserTrips = async () => {
    try {
      const token = localStorage.getItem('tripla_token');
      const res = await axios.get('/api/trips', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setTrips(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLocationClick = async (loc: any) => {
    try {
      const res = await axios.get(`/api/locations/${loc._id}`);
      setSelectedLocation(res.data.location);
      setReviews(res.data.reviews);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddReview = async () => {
    if (!newReviewText.trim() || !selectedLocation) return;
    const token = localStorage.getItem('tripla_token');
    if (!token) return;

    try {
      const res = await axios.post(`/api/locations/${selectedLocation._id}/reviews`, 
        { rating: newReviewRating, content: newReviewText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReviews([res.data, ...reviews]);
      setSelectedLocation({
        ...selectedLocation,
        reviewsCount: selectedLocation.reviewsCount + 1,
        rating: Number(((selectedLocation.rating * selectedLocation.reviewsCount + newReviewRating) / (selectedLocation.reviewsCount + 1)).toFixed(1))
      });
      setNewReviewText('');
    } catch (err) {
      console.error('Failed to submit review', err);
    }
  };

  const handleAddToTripSubmit = async () => {
    if (!selectedTripId || !selectedDayId || !selectedLocation) return;
    const token = localStorage.getItem('tripla_token');
    if (!token) return;

    try {
      const tripRes = await axios.get(`/api/trips/${selectedTripId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const trip = tripRes.data;

      const updatedItinerary = trip.itinerary.map((day: any) => {
        if (day._id === selectedDayId) {
          return {
            ...day,
            items: [
              ...day.items,
              {
                locationId: selectedLocation._id,
                period: selectedPeriod,
                startTime: selectedPeriod === 'morning' ? '09:00' : selectedPeriod === 'afternoon' ? '14:00' : '19:00',
                endTime: selectedPeriod === 'morning' ? '11:00' : selectedPeriod === 'afternoon' ? '16:00' : '21:00'
              }
            ]
          };
        }
        return day;
      });

      await axios.put(`/api/trips/${selectedTripId}/itinerary`, 
        { itinerary: updatedItinerary },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setShowAddToTripModal(false);
      alert('Location successfully added to trip!');
    } catch (err) {
      console.error('Failed to add to trip', err);
    }
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to share stories!');
      return;
    }
    if (!newTitle.trim() || !newContent.trim()) return;

    const newPost: Post = {
      _id: `post-${Date.now()}`,
      user: {
        name: user.name,
        avatar: user.avatar,
        role: user.role
      },
      title: newTitle,
      content: newContent,
      image: newImage || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=60',
      likes: 0,
      comments: [],
      createdAt: new Date().toISOString()
    };

    setPosts([newPost, ...posts]);
    setNewTitle('');
    setNewContent('');
    setNewImage('');
    setShowAddPostModal(false);
  };

  const handleLikePost = (postId: string) => {
    setPosts(posts.map(post => {
      if (post._id === postId) {
        const hasLiked = post.hasLiked;
        return {
          ...post,
          likes: hasLiked ? post.likes - 1 : post.likes + 1,
          hasLiked: !hasLiked
        };
      }
      return post;
    }));
  };

  const handlePostComment = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to post comments!');
      return;
    }
    if (!commentText.trim()) return;

    setPosts(posts.map(post => {
      if (post._id === postId) {
        return {
          ...post,
          comments: [
            ...post.comments,
            {
              userName: user.name,
              userAvatar: user.avatar,
              content: commentText
            }
          ]
        };
      }
      return post;
    }));

    setCommentText('');
    setActiveCommentPostId(null);
  };

  const handleShareReel = (reel: Reel) => {
    navigator.clipboard.writeText(`${window.location.origin}/locations/${reel.locationId._id}`);
    alert('Location link copied to clipboard!');
  };

  // Build interleaved feed items
  const combinedFeed: FeedItem[] = [];
  if (activeTab === 'all') {
    const maxLength = Math.max(posts.length, reels.length);
    for (let i = 0; i < maxLength; i++) {
      if (i < posts.length) {
        combinedFeed.push({ type: 'post', data: posts[i] });
      }
      if (i < reels.length) {
        combinedFeed.push({ type: 'reel', data: reels[i] });
      }
    }
  } else if (activeTab === 'reels') {
    reels.forEach(r => combinedFeed.push({ type: 'reel', data: r }));
  } else {
    posts.forEach(p => combinedFeed.push({ type: 'post', data: p }));
  }

  const isLoading = loadingPosts || (activeTab !== 'posts' && loadingReels);

  return (
    <div className="relative min-h-[calc(100vh-64px)] py-10 px-4 sm:px-6 lg:px-8 bg-slate-50 mt-16 text-textPrimary">
      <div className="max-w-7xl mx-auto">
        
        {/* Dynamic Columns Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Feed Column */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Header Block */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left bg-white p-6 rounded-2xl border border-cardBorder shadow-sm">
              <div>
                <h1 className="text-3xl font-extrabold font-display tracking-tight text-textPrimary flex items-center gap-2">
                  <Sparkles className="h-7 w-7 text-accentPurple" />
                  <span>Community Feed</span>
                </h1>
                <p className="text-xs text-mutedGray mt-1">Read traveler stories and watch explore reels in one interleaved stream.</p>
              </div>
              <button
                onClick={() => {
                  if (!user) {
                    alert('Please log in to create a post!');
                    return;
                  }
                  setShowAddPostModal(true);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-accentPurple text-white text-xs font-bold hover:bg-accentPink transition-colors shadow-md"
              >
                <Plus className="h-4 w-4" />
                <span>Share Story</span>
              </button>
            </div>

            {/* Tabs Filter */}
            <div className="flex items-center space-x-2 bg-white/60 p-1.5 rounded-xl border border-cardBorder max-w-sm">
              <button
                onClick={() => setActiveTab('all')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'all'
                    ? 'bg-accentPurple text-white shadow-sm'
                    : 'text-mutedGray hover:text-textPrimary hover:bg-white/40'
                }`}
              >
                All Feed
              </button>
              <button
                onClick={() => setActiveTab('reels')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'reels'
                    ? 'bg-accentPurple text-white shadow-sm'
                    : 'text-mutedGray hover:text-textPrimary hover:bg-white/40'
                }`}
              >
                Videos
              </button>
              <button
                onClick={() => setActiveTab('posts')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'posts'
                    ? 'bg-accentPurple text-white shadow-sm'
                    : 'text-mutedGray hover:text-textPrimary hover:bg-white/40'
                }`}
              >
                Stories
              </button>
            </div>

            {/* Combined Feed Stream */}
            {isLoading ? (
              <div className="flex justify-center py-20 bg-white border border-cardBorder rounded-2xl shadow-sm">
                <div className="flex flex-col items-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentPurple" />
                  <p className="text-xs text-mutedGray mt-2">Loading social feed...</p>
                </div>
              </div>
            ) : combinedFeed.length === 0 ? (
              <div className="text-center py-20 bg-white border border-cardBorder rounded-2xl shadow-sm">
                <Compass className="h-10 w-10 text-mutedGray mx-auto opacity-50 mb-2" />
                <p className="text-sm text-mutedGray">No feed items found. Be the first to publish!</p>
              </div>
            ) : (
              <div className="space-y-6">
                {combinedFeed.map((item) => {
                  if (item.type === 'post') {
                    const post = item.data;
                    return (
                      <div 
                        key={post._id} 
                        className="bg-white border border-cardBorder rounded-2xl overflow-hidden shadow-sm text-left flex flex-col md:flex-row hover:border-cardBorder/90 transition-all duration-300"
                      >
                        {/* Post image side */}
                        <div className="w-full md:w-2/5 h-[200px] md:h-auto relative bg-slate-100 shrink-0">
                          <img
                            src={post.image}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-4 left-4 text-[9px] font-extrabold tracking-wider text-white uppercase bg-accentPurple px-2.5 py-1 rounded-md shadow-sm">
                            📝 Story
                          </span>
                        </div>

                        {/* Post content side */}
                        <div className="p-6 flex-grow flex flex-col justify-between space-y-4">
                          <div className="space-y-3">
                            {/* User info */}
                            <div className="flex items-center space-x-2.5">
                              <img
                                src={post.user.avatar}
                                alt={post.user.name}
                                className="h-6 w-6 rounded-full border border-cardBorder"
                              />
                              <div>
                                <div className="flex items-center space-x-1.5">
                                  <h4 className="font-bold text-xs text-textPrimary leading-none">{post.user.name}</h4>
                                  {post.user.role === 'traveler' && (
                                    <span className="text-[9px] bg-accentPurple/10 text-accentPurple font-bold px-1.5 py-0.5 rounded">
                                      Traveler
                                    </span>
                                  )}
                                  {post.user.role === 'provider' && (
                                    <span className="text-[9px] bg-amber-500/10 text-amber-500 font-bold px-1.5 py-0.5 rounded">
                                      Provider
                                    </span>
                                  )}
                                </div>
                                <span className="text-[9px] text-mutedGray">{new Date(post.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>

                            <h3 className="text-lg font-bold text-textPrimary font-display">{post.title}</h3>
                            <p className="text-xs text-mutedGray leading-relaxed">{post.content}</p>
                          </div>

                          <div className="space-y-3 pt-3 border-t border-cardBorder/60">
                            {/* Actions and stats */}
                            <div className="flex items-center space-x-6 text-xs text-mutedGray">
                              <button
                                onClick={() => handleLikePost(post._id)}
                                className={`flex items-center space-x-1.5 transition-colors ${
                                  post.hasLiked ? 'text-red-500 font-bold' : 'hover:text-red-500'
                                }`}
                              >
                                <Heart className={`h-4 w-4 ${post.hasLiked ? 'fill-red-500 text-red-500' : ''}`} />
                                <span>{post.likes} Likes</span>
                              </button>
                              <button
                                onClick={() => setActiveCommentPostId(activeCommentPostId === post._id ? null : post._id)}
                                className="flex items-center space-x-1.5 hover:text-accentPurple transition-colors"
                              >
                                <MessageSquare className="h-4 w-4" />
                                <span>{post.comments.length} Comments</span>
                              </button>
                            </div>

                            {/* Comments section expand */}
                            {activeCommentPostId === post._id && (
                              <div className="space-y-3 pt-2">
                                {post.comments.map((comm, idx) => (
                                  <div key={idx} className="flex items-start space-x-2.5 text-xs bg-slate-50 p-2.5 rounded-lg border border-cardBorder">
                                    <img
                                      src={comm.userAvatar}
                                      alt={comm.userName}
                                      className="h-5 w-5 rounded-full mt-0.5"
                                    />
                                    <div>
                                      <span className="font-bold text-[10px] text-textPrimary block">{comm.userName}</span>
                                      <p className="text-mutedGray text-[11px] mt-0.5 leading-normal">{comm.content}</p>
                                    </div>
                                  </div>
                                ))}

                                {/* Add Comment Input */}
                                {user ? (
                                  <form 
                                    onSubmit={(e) => handlePostComment(e, post._id)}
                                    className="flex items-center space-x-2 pt-1"
                                  >
                                    <input
                                      type="text"
                                      required
                                      placeholder="Write a comment..."
                                      value={commentText}
                                      onChange={(e) => setCommentText(e.target.value)}
                                      className="flex-grow bg-slate-50 border border-cardBorder rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-accentPurple"
                                    />
                                    <button
                                      type="submit"
                                      className="p-2 bg-accentPurple text-white rounded-lg hover:bg-accentPink transition-colors"
                                    >
                                      <Send className="h-3 w-3" />
                                    </button>
                                  </form>
                                ) : (
                                  <p className="text-[10px] text-mutedGray">Please log in to write comments.</p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  } else {
                    const reel = item.data;
                    return (
                      <ReelCardComponent
                        key={reel._id}
                        reel={reel}
                        user={user}
                        isMuted={isMuted}
                        onMuteToggle={() => setIsMuted(!isMuted)}
                        onLocationClick={handleLocationClick}
                        onLike={likeReel}
                        onSave={saveReelLocation}
                        onShare={handleShareReel}
                      />
                    );
                  }
                })}
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR (Desktop) */}
          <div className="hidden lg:block lg:col-span-4 sticky top-24 max-h-[calc(100vh-120px)] overflow-y-auto custom-scrollbar">
            {selectedLocation ? (
              <LocationDetailPanel
                selectedLocation={selectedLocation}
                setSelectedLocation={setSelectedLocation}
                user={user}
                reviews={reviews}
                newReviewRating={newReviewRating}
                setNewReviewRating={setNewReviewRating}
                newReviewText={newReviewText}
                setNewReviewText={setNewReviewText}
                handleAddReview={handleAddReview}
                setShowAddToTripModal={setShowAddToTripModal}
              />
            ) : (
              <DefaultSidebar user={user} setShowAddPostModal={setShowAddPostModal} />
            )}
          </div>

        </div>
      </div>

      {/* MOBILE DRAWER (overlay for location details on smaller screens) */}
      {selectedLocation && (
        <div className="fixed inset-0 z-[1900] lg:hidden bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-white h-full overflow-y-auto custom-scrollbar flex flex-col justify-between shadow-2xl animate-slide-up">
            <LocationDetailPanel
              selectedLocation={selectedLocation}
              setSelectedLocation={setSelectedLocation}
              user={user}
              reviews={reviews}
              newReviewRating={newReviewRating}
              setNewReviewRating={setNewReviewRating}
              newReviewText={newReviewText}
              setNewReviewText={setNewReviewText}
              handleAddReview={handleAddReview}
              setShowAddToTripModal={setShowAddToTripModal}
            />
          </div>
        </div>
      )}

      {/* Modal: Add Post */}
      {showAddPostModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[2000] p-4 animate-fade-in">
          <div className="bg-white border border-cardBorder max-w-md w-full p-6 rounded-3xl animate-slide-up shadow-xl text-left">
            <div className="flex justify-between items-center border-b border-cardBorder pb-3">
              <h3 className="font-bold text-lg text-textPrimary font-display">Share Travel Story</h3>
              <button 
                onClick={() => setShowAddPostModal(false)}
                className="p-1 rounded hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="py-4 space-y-4 text-xs text-textPrimary">
              <div>
                <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Story Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hiking up the Marble Mountains!"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-cardBorder rounded-xl p-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Experience Content
                </label>
                <textarea
                  required
                  placeholder="Share details, tips, and hidden locations..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full bg-slate-50 border border-cardBorder rounded-xl p-3 text-sm h-32 resize-none"
                />
              </div>

              <div>
                <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Cover Image URL (Optional)
                </label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  className="w-full bg-slate-50 border border-cardBorder rounded-xl p-3 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-accentPurple text-white font-bold text-sm rounded-xl hover:bg-accentPink shadow-lg shadow-accentPurple/25 transition-all"
              >
                Publish Post
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Choose Trip and Add Location */}
      {showAddToTripModal && selectedLocation && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[2000] p-4 backdrop-blur-sm">
          <div className="bg-white max-w-sm w-full p-6 rounded-2xl border border-cardBorder shadow-2xl animate-slide-up text-left">
            <div className="flex justify-between items-center border-b border-cardBorder pb-3">
              <h3 className="font-bold text-sm text-textPrimary font-display">Add to Trip Plan</h3>
              <button onClick={() => setShowAddToTripModal(false)}>
                <X className="h-4 w-4 text-mutedGray hover:text-textPrimary" />
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              {/* Select Trip */}
              <div>
                <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Select Trip
                </label>
                <select
                  value={selectedTripId}
                  onChange={(e) => {
                    setSelectedTripId(e.target.value);
                    const trip = trips.find(t => t._id === e.target.value);
                    if (trip && trip.itinerary.length > 0) {
                      setSelectedDayId(trip.itinerary[0]._id);
                    } else {
                      setSelectedDayId('');
                    }
                  }}
                  className="w-full bg-slate-50 border border-cardBorder rounded-lg p-2.5 text-textPrimary"
                >
                  <option value="">-- Choose Trip --</option>
                  {trips.map((t) => (
                    <option key={t._id} value={t._id}>{t.title}</option>
                  ))}
                </select>
              </div>

              {/* Select Day */}
              {selectedTripId && (
                <div>
                  <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                    Select Day
                  </label>
                  <select
                    value={selectedDayId}
                    onChange={(e) => setSelectedDayId(e.target.value)}
                    className="w-full bg-slate-50 border border-cardBorder rounded-lg p-2.5 text-textPrimary"
                  >
                    <option value="">-- Choose Day --</option>
                    {trips
                      .find((t) => t._id === selectedTripId)
                      ?.itinerary.map((day: any, idx: number) => (
                        <option key={day._id} value={day._id}>
                          Day {idx + 1} ({new Date(day.date).toLocaleDateString()})
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {/* Select Period */}
              <div>
                <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Period of Day
                </label>
                <select
                  value={selectedPeriod}
                  onChange={(e: any) => setSelectedPeriod(e.target.value)}
                  className="w-full bg-slate-50 border border-cardBorder rounded-lg p-2.5 text-textPrimary"
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleAddToTripSubmit}
              disabled={!selectedTripId || !selectedDayId}
              className="w-full py-2.5 bg-accentPurple text-white text-xs font-bold rounded-lg hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              Confirm and Add
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

// Reel Card Feed Item Component
function ReelCardComponent({
  reel,
  user,
  isMuted,
  onMuteToggle,
  onLocationClick,
  onLike,
  onSave,
  onShare,
}: {
  reel: Reel;
  user: any;
  isMuted: boolean;
  onMuteToggle: () => void;
  onLocationClick: (loc: any) => void;
  onLike: (id: string) => void;
  onSave: (reelId: string, locId: string) => void;
  onShare: (reel: Reel) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        } else {
          video.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const handlePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const hasLiked = user ? reel.likedBy.includes(user.id) : false;
  const isSaved = user ? user.savedLocations.includes(reel.locationId._id) : false;

  return (
    <div className="bg-white border border-cardBorder rounded-2xl overflow-hidden shadow-sm text-left p-6 flex flex-col md:flex-row gap-6 hover:border-cardBorder/90 transition-all duration-300">
      
      {/* Video Preview */}
      <div className="w-full md:w-[280px] shrink-0 flex justify-center">
        <div className="relative rounded-2xl overflow-hidden bg-black aspect-[9/16] w-full max-h-[420px] shadow-md group">
          <video
            ref={videoRef}
            src={reel.videoUrl}
            loop
            playsInline
            muted={isMuted}
            onClick={handlePlayPause}
            className="w-full h-full object-cover cursor-pointer"
          />
          {/* Mute toggle button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMuteToggle();
            }}
            className="absolute bottom-4 right-4 p-2.5 rounded-full bg-black/60 text-white hover:bg-black/80 backdrop-blur-sm border border-white/10 z-10 transition-colors"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          
          <span className="absolute top-4 left-4 text-[9px] font-extrabold tracking-wider text-white uppercase bg-accentPink px-2.5 py-1 rounded-md shadow-sm z-10">
            🎥 Reel
          </span>
        </div>
      </div>

      {/* Details & Interactions */}
      <div className="flex-grow flex flex-col justify-between space-y-4">
        <div className="space-y-4">
          
          {/* Creator Profile */}
          <div className="flex items-center space-x-2.5">
            <img
              src={reel.creatorId.avatar}
              alt={reel.creatorId.name}
              className="h-6 w-6 rounded-full border border-cardBorder"
            />
            <div>
              <div className="flex items-center space-x-1.5">
                <h4 className="font-bold text-xs text-textPrimary leading-none">{reel.creatorId.name}</h4>
                  <span className="text-[9px] bg-accentPurple/10 text-accentPurple font-bold px-1.5 py-0.5 rounded">
                    Traveler
                  </span>
              </div>
              <span className="text-[9px] text-mutedGray">Travel Video Post</span>
            </div>
          </div>

          {/* Caption */}
          <div>
            <p className="text-xs text-textPrimary leading-relaxed">{reel.caption}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {reel.hashtags?.map((tag, idx) => (
                <span key={idx} className="text-[10px] text-accentPurple font-medium hover:underline cursor-pointer">
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Tagged Locations List */}
          <div className="space-y-2">
            <span className="text-[9px] font-extrabold uppercase tracking-wider text-mutedGray block">Tagged Places:</span>
            <div className="max-h-[180px] overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {((reel.taggedLocations && reel.taggedLocations.length > 0) ? reel.taggedLocations : [reel.locationId]).map((loc, i) => (
                <div key={loc._id || i} className="bg-slate-50 border border-cardBorder p-3 rounded-xl flex items-center justify-between hover:bg-slate-100/50 transition-colors">
                  <div className="flex items-center space-x-3 min-w-0">
                    <div className="p-2 bg-accentPurple/10 text-accentPurple rounded-lg shrink-0">
                      <MapPin className="h-3.5 w-3.5" />
                    </div>
                    <div className="text-left min-w-0">
                      <h5 className="font-bold text-[11px] text-textPrimary leading-tight truncate">{loc.title}</h5>
                      <span className="text-[9px] text-mutedGray block truncate">{loc.city}, {loc.country || 'Vietnam'}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onLocationClick(loc)}
                    className="text-[9px] bg-accentPurple hover:bg-accentPink text-white px-2.5 py-1.5 rounded-lg font-bold transition-all shadow-sm shrink-0"
                  >
                    Explore Place
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action icons */}
        <div className="pt-4 border-t border-cardBorder flex items-center space-x-6 text-xs text-mutedGray">
          <button
            onClick={() => onLike(reel._id)}
            className={`flex items-center space-x-1.5 transition-colors ${
              hasLiked ? 'text-red-500 font-bold' : 'hover:text-red-500'
            }`}
          >
            <Heart className={`h-4.5 w-4.5 ${hasLiked ? 'fill-red-500 text-red-500' : ''}`} />
            <span>{reel.likesCount} Likes</span>
          </button>
          <button
            onClick={() => onSave(reel._id, reel.locationId._id)}
            className={`flex items-center space-x-1.5 transition-colors ${
              isSaved ? 'text-accentPurple font-bold' : 'hover:text-accentPurple'
            }`}
          >
            <Bookmark className={`h-4.5 w-4.5 ${isSaved ? 'fill-accentPurple text-accentPurple' : ''}`} />
            <span>{isSaved ? 'Saved' : 'Save Location'}</span>
          </button>
          <button
            onClick={() => onShare(reel)}
            className="flex items-center space-x-1.5 hover:text-accentPurple transition-colors"
          >
            <Share2 className="h-4.5 w-4.5" />
            <span>Share</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// Default Sidebar Info Panel
function DefaultSidebar({
  user,
  setShowAddPostModal
}: {
  user: any;
  setShowAddPostModal: (val: boolean) => void;
}) {
  return (
    <div className="space-y-6">
      
      {/* Dynamic Profile/Story prompt card */}
      <div className="bg-white border border-cardBorder p-6 rounded-2xl text-left shadow-sm">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-accentPurple/10 text-accentPurple rounded-2xl">
            <Compass className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-textPrimary leading-none font-display">Traveler Network</h4>
            <span className="text-[10px] text-mutedGray mt-1 block">Share details, get tips, unlock routes</span>
          </div>
        </div>
        <p className="text-xs text-mutedGray leading-relaxed mb-4">
          Got a hidden local destination, travel itinerary tips, or hotel reviews to recommend? Write a post to help fellow travelers plan better!
        </p>
        <button
          onClick={() => {
            if (!user) {
              alert('Please log in to publish a story!');
              return;
            }
            setShowAddPostModal(true);
          }}
          className="w-full py-3 bg-slate-50 border border-cardBorder text-textPrimary hover:bg-slate-100 rounded-xl text-xs font-bold transition-all"
        >
          📝 Write a Story
        </button>
      </div>

      {/* Rewards card if logged in */}
      {user && (
        <div className="bg-white border border-cardBorder p-6 rounded-2xl text-left shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 h-24 w-24 bg-accentPurple/5 rounded-full -mr-6 -mt-6" />
          <h4 className="font-bold text-xs text-mutedGray uppercase tracking-wider">Your Loyalty Rewards</h4>
          <div className="flex items-baseline space-x-1.5 mt-2">
            <span className="text-3xl font-extrabold text-textPrimary font-display">{user.points || 0}</span>
            <span className="text-xs font-bold text-accentPurple">Points</span>
          </div>
          <p className="text-[11px] text-mutedGray mt-2 leading-relaxed">
            Submit review comments, write stories, and watch explore videos to gain additional point benefits!
          </p>
        </div>
      )}



    </div>
  );
}

// Active Location Detail Sidebar / Mobile Drawer Panel
function LocationDetailPanel({
  selectedLocation,
  setSelectedLocation,
  user,
  reviews,
  newReviewRating,
  setNewReviewRating,
  newReviewText,
  setNewReviewText,
  handleAddReview,
  setShowAddToTripModal
}: {
  selectedLocation: any;
  setSelectedLocation: (val: any) => void;
  user: any;
  reviews: any[];
  newReviewRating: number;
  setNewReviewRating: (val: number) => void;
  newReviewText: string;
  setNewReviewText: (val: string) => void;
  handleAddReview: () => void;
  setShowAddToTripModal: (val: boolean) => void;
}) {
  return (
    <div className="bg-white border border-cardBorder rounded-2xl shadow-sm text-left overflow-hidden flex flex-col justify-between h-full">
      <div>
        
        {/* Cover Photo */}
        <div className="h-[200px] relative bg-slate-100">
          <img
            src={selectedLocation.images?.[0] || 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&auto=format&fit=crop&q=60'}
            alt={selectedLocation.title}
            className="w-full h-full object-cover"
          />
          <button
            onClick={() => setSelectedLocation(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 backdrop-blur-sm border border-white/10 z-10 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Panel Content Body */}
        <div className="p-6 space-y-6">
          <div>
            <span className="text-[9px] font-extrabold tracking-wider text-accentPurple uppercase bg-accentPurple/10 px-2.5 py-1 rounded-md">
              {selectedLocation.category}
            </span>
            <h2 className="text-xl font-bold mt-2 font-display text-textPrimary leading-snug">{selectedLocation.title}</h2>
            <div className="flex items-center text-xs text-mutedGray space-x-1 mt-1">
              <MapPin className="h-3.5 w-3.5 text-accentPurple shrink-0" />
              <span>{selectedLocation.city}, {selectedLocation.country || 'Vietnam'}</span>
            </div>

            <div className="flex items-center space-x-4 mt-3 pt-3 border-t border-cardBorder/60">
              <div className="flex items-center text-yellow-500 font-bold text-xs">
                <Star className="h-4 w-4 fill-yellow-500 mr-1" />
                <span>{selectedLocation.rating || 5.0}</span>
              </div>
              <div className="text-xs text-mutedGray flex items-center">
                <MessageSquare className="h-4 w-4 mr-1 text-accentPurple" />
                <span>{selectedLocation.reviewsCount || 0} traveler reviews</span>
              </div>
            </div>
          </div>

          <div className="border-t border-cardBorder/60 pt-4">
            <h4 className="text-xs font-bold text-mutedGray uppercase tracking-wider mb-2">Description</h4>
            <p className="text-xs leading-relaxed text-mutedGray">{selectedLocation.description}</p>
          </div>

          {/* User Reviews Section */}
          <div className="border-t border-cardBorder/60 pt-4 space-y-4">
            <h4 className="text-xs font-bold text-textPrimary uppercase tracking-wider">Reviews</h4>
            
            {/* Create review box */}
            {user ? (
              <div className="space-y-2.5 bg-slate-50 p-4 rounded-xl border border-cardBorder">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-mutedGray font-semibold">Rate this location:</span>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((stars) => (
                      <Star
                        key={stars}
                        onClick={() => setNewReviewRating(stars)}
                        className={`h-4 w-4 cursor-pointer transition-colors ${
                          stars <= newReviewRating ? 'text-yellow-500 fill-yellow-500' : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <textarea
                  placeholder="Share your traveler feedback..."
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  className="w-full text-xs bg-white border border-cardBorder rounded-lg p-2.5 text-textPrimary placeholder-mutedGray focus:outline-none focus:ring-1 focus:ring-accentPurple h-16 resize-none"
                />
                <button
                  onClick={handleAddReview}
                  className="w-full py-2 text-xs font-bold bg-accentPurple text-white hover:bg-accentPink rounded-lg transition-colors shadow-sm"
                >
                  Submit Review
                </button>
              </div>
            ) : (
              <p className="text-[10px] text-mutedGray bg-slate-50 p-3 rounded-lg border border-cardBorder text-center">
                Please log in to submit a review.
              </p>
            )}

            {/* List traveler reviews */}
            <div className="space-y-3.5 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
              {reviews.length === 0 ? (
                <p className="text-[10px] text-mutedGray text-center italic py-2">No reviews yet. Be the first!</p>
              ) : (
                reviews.map((rev) => (
                  <div key={rev._id} className="text-xs bg-slate-50 p-3 rounded-lg border border-cardBorder">
                    <div className="flex justify-between items-center mb-1.5">
                      <div className="flex items-center space-x-2">
                        <img
                          src={rev.userId?.avatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=user'}
                          alt={rev.userId?.name}
                          className="h-5 w-5 rounded-full border border-cardBorder"
                        />
                        <span className="font-semibold text-[10px] text-textPrimary">{rev.userId?.name || 'Traveler'}</span>
                      </div>
                      <div className="flex items-center text-yellow-500 font-bold text-[9px]">
                        <Star className="h-3.5 w-3.5 fill-yellow-500 mr-0.5" />
                        <span>{rev.rating}</span>
                      </div>
                    </div>
                    <p className="text-mutedGray text-[10px] leading-relaxed">{rev.content}</p>
                  </div>
                ))
              )}
            </div>

          </div>

        </div>
      </div>

      {/* Add To Trip Itinerary Sticky footer */}
      {user && (
        <div className="p-4 border-t border-cardBorder bg-slate-50 sticky bottom-0 z-10 w-full shrink-0">
          <button
            onClick={() => setShowAddToTripModal(true)}
            className="w-full py-3.5 bg-gradient-to-r from-accentPurple to-accentPink text-white text-xs font-bold rounded-xl flex items-center justify-center space-x-2 shadow-md hover:opacity-95 transition-opacity"
          >
            <Plus className="h-4 w-4" />
            <span>Add to Trip Plan</span>
          </button>
        </div>
      )}

    </div>
  );
}
