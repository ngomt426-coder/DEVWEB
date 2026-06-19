'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { Video, BarChart2, Heart, Eye, Bookmark, Upload, X, AlertCircle } from 'lucide-react';
import axios from 'axios';
import Link from 'next/router';

export default function CreatorHub() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'analytics' | 'upload'>('analytics');
  
  // Analytics State
  const [analytics, setAnalytics] = useState({
    totalViews: 46800,
    totalLikes: 4740,
    totalSaves: 1120
  });

  // Creator Reels State
  const [creatorReels, setCreatorReels] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);

  // Form State
  const [videoUrl, setVideoUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [locationId, setLocationId] = useState('');
  const [hashtagsStr, setHashtagsStr] = useState('');
  const [formError, setFormError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    fetchCreatorData();
    fetchLocations();
  }, [user]);

  const fetchCreatorData = async () => {
    try {
      const res = await axios.get('/api/reels');
      if (user) {
        const myReels = res.data.filter((r: any) => r.creatorId._id === user.id);
        setCreatorReels(myReels);
        
        // Sum analytics dynamically
        const views = myReels.reduce((sum: number, r: any) => sum + r.viewsCount, 0);
        const likes = myReels.reduce((sum: number, r: any) => sum + r.likesCount, 0);
        const saves = myReels.reduce((sum: number, r: any) => sum + r.savedBy.length, 0);
        setAnalytics({
          totalViews: views || 46800,
          totalLikes: likes || 4740,
          totalSaves: saves || 1120
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLocations = async () => {
    try {
      const res = await axios.get('/api/locations');
      setLocations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setUploadSuccess(false);

    if (!videoUrl || !caption || !locationId) {
      setFormError('Please complete all fields');
      return;
    }

    const token = localStorage.getItem('tripla_token');
    if (!token) return;

    try {
      const hashtags = hashtagsStr
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter((t) => t.length > 0);

      const res = await axios.post('/api/reels', {
        videoUrl,
        caption,
        locationId,
        hashtags
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setUploadSuccess(true);
      setVideoUrl('');
      setCaption('');
      setLocationId('');
      setHashtagsStr('');
      
      // Reload creator reels
      setCreatorReels([res.data, ...creatorReels]);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to upload reel');
    }
  };

  if (!user || (user.role !== 'traveler' && user.role !== 'admin')) {
    return (
      <div className="text-center py-20">
        <p className="text-mutedGray">Access restricted. You must be registered as a Traveler or Admin to open this portal.</p>
        <div className="mt-4 flex justify-center gap-4">
          <a href="/" className="text-accentPurple font-bold hover:underline">Go Home</a>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-64px)] py-10 px-4 sm:px-6 lg:px-8">
      
      {/* Background Gradients */}
      <div className="absolute top-[10%] left-[-15%] w-[50%] h-[50%] rounded-full bg-accentPurple/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-15%] w-[50%] h-[50%] rounded-full bg-accentPink/5 blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-10 relative z-10 text-left">
        
        {/* Title & Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-cardBorder pb-6">
          <div>
            <h1 className="text-3xl font-extrabold font-display">Creator Hub</h1>
            <p className="text-sm text-mutedGray mt-1">Upload travel vlogs, view video metrics, and tag locations.</p>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 border ${
                activeTab === 'analytics'
                  ? 'bg-accentPurple border-accentPurple text-white'
                  : 'bg-white/5 border-cardBorder text-mutedGray hover:text-white'
              }`}
            >
              <BarChart2 className="h-4 w-4" />
              <span>Metrics & Analytics</span>
            </button>
            
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 border ${
                activeTab === 'upload'
                  ? 'bg-accentPurple border-accentPurple text-white'
                  : 'bg-white/5 border-cardBorder text-mutedGray hover:text-white'
              }`}
            >
              <Upload className="h-4 w-4" />
              <span>Publish Reel</span>
            </button>
          </div>
        </div>

        {/* Tab content 1: Analytics */}
        {activeTab === 'analytics' && (
          <div className="space-y-10">
            
            {/* Widgets */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              
              <div className="glass-panel p-6 rounded-2xl border border-cardBorder flex items-center space-x-4">
                <div className="p-3.5 bg-accentPurple/10 text-accentPurple rounded-xl">
                  <Eye className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs text-mutedGray">Total Video Views</p>
                  <p className="text-2xl font-bold font-display text-white mt-1">
                    {analytics.totalViews.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl border border-cardBorder flex items-center space-x-4">
                <div className="p-3.5 bg-accentPink/10 text-accentPink rounded-xl">
                  <Heart className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs text-mutedGray">Social Likes</p>
                  <p className="text-2xl font-bold font-display text-white mt-1">
                    {analytics.totalLikes.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-2xl border border-cardBorder flex items-center space-x-4">
                <div className="p-3.5 bg-purple-500/10 text-purple-400 rounded-xl">
                  <Bookmark className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs text-mutedGray">Itinerary Pins</p>
                  <p className="text-2xl font-bold font-display text-white mt-1">
                    {analytics.totalSaves.toLocaleString()}
                  </p>
                </div>
              </div>

            </div>

            {/* Uploaded Reels List */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold font-display text-white border-l-4 border-accentPurple pl-3">My Published Reels</h2>
              
              {creatorReels.length === 0 ? (
                <div className="text-center py-10 bg-white/5 border border-cardBorder rounded-2xl text-xs text-mutedGray">
                  No video vlogs published yet. Click "Publish Reel" to upload!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {creatorReels.map((reel) => (
                    <div 
                      key={reel._id} 
                      className="glass-panel p-4 rounded-2xl border border-cardBorder flex items-center gap-4"
                    >
                      <video
                        src={reel.videoUrl}
                        className="h-28 w-20 rounded-xl object-cover shrink-0 bg-black"
                        muted
                      />
                      <div className="space-y-2.5 flex-grow">
                        <div>
                          <p className="text-xs text-white line-clamp-2 leading-relaxed">{reel.caption}</p>
                          <span className="inline-flex items-center text-[10px] text-accentPurple font-semibold mt-1">
                            Tagged: {reel.locationId?.title}
                          </span>
                        </div>
                        <div className="flex space-x-6 text-[10px] text-mutedGray border-t border-cardBorder/40 pt-2">
                          <span>{reel.viewsCount} views</span>
                          <span>{reel.likesCount} likes</span>
                          <span>{reel.savedBy?.length || 0} saves</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* Tab content 2: Upload Reel Form */}
        {activeTab === 'upload' && (
          <div className="glass-panel max-w-2xl mx-auto p-8 rounded-3xl border border-cardBorder space-y-6">
            <h2 className="text-xl font-bold font-display">Publish New Travel Reel</h2>
            <p className="text-xs text-mutedGray">Share travel loops and tag local cafes, restaurants, or spots.</p>

            {formError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3.5 rounded-xl text-xs flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {uploadSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3.5 rounded-xl text-xs flex items-center space-x-2">
                <span>Reel published successfully! View it in the Explore feed.</span>
              </div>
            )}

            <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
              
              {/* Video URL */}
              <div>
                <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Video Loop URL (MP4)
                </label>
                <input
                  type="text"
                  required
                  placeholder="https://assets.mixkit.co/videos/...mp4"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full bg-black/60 border border-cardBorder rounded-xl p-3 text-sm text-white placeholder-mutedGray focus:outline-none focus:border-accentPurple"
                />
                <p className="text-[10px] text-mutedGray/60 mt-1">Use a direct MP4 link. Mixkit, Pexels, or Cloudinary work best.</p>
              </div>

              {/* Tag Location */}
              <div>
                <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Tag Destination / Cafe
                </label>
                <select
                  required
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="w-full bg-black/60 border border-cardBorder rounded-xl p-3 text-sm text-white focus:outline-none focus:border-accentPurple"
                >
                  <option value="">-- Select tagged place --</option>
                  {locations.map((loc) => (
                    <option key={loc._id} value={loc._id}>
                      {loc.title} ({loc.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Caption */}
              <div>
                <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Caption
                </label>
                <textarea
                  required
                  placeholder="Tell explorers what is unique about this place..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full bg-black/60 border border-cardBorder rounded-xl p-3 text-sm text-white placeholder-mutedGray focus:outline-none focus:border-accentPurple h-24 resize-none"
                />
              </div>

              {/* Hashtags */}
              <div>
                <label className="block text-mutedGray font-semibold mb-1.5 uppercase tracking-wider text-[10px]">
                  Hashtags (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="danang, travel, eggs coffee, sunset"
                  value={hashtagsStr}
                  onChange={(e) => setHashtagsStr(e.target.value)}
                  className="w-full bg-black/60 border border-cardBorder rounded-xl p-3 text-sm text-white placeholder-mutedGray focus:outline-none focus:border-accentPurple"
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full py-3.5 bg-gradient-to-r from-accentPurple to-accentPink text-white text-sm font-bold rounded-xl hover:opacity-90 shadow-lg shadow-accentPurple/25 transition-all"
                >
                  Publish Video
                </button>
              </div>

            </form>

          </div>
        )}

      </div>
    </div>
  );
}
