import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Globe, MapPin, Star, Search, ArrowRight, TrendingUp, Users, Menu, X, Sparkles, Shield, Headphones, LogOut, Cloud, Sun, Snowflake, Leaf, Heart } from 'lucide-react';
import brain from '@/brain';
import type { Destination } from '@/brain/data-contracts';
import { MOCK_DESTINATIONS } from '@/data/mockDestinations';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';

export default function Home() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [featuredDestinations, setFeaturedDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Dynamic weather/season feature
  const getSeasonalInfo = (destination: Destination) => {
    const currentMonth = new Date().getMonth(); // 0-11
    const categories = destination.category?.toLowerCase() || '';
    
    // Tropical destinations
    if (categories.includes('beach') || categories.includes('tropical')) {
      if (currentMonth >= 5 && currentMonth <= 8) {
        return { text: 'Perfect beach weather!', icon: Sun, color: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/50' };
      }
      return { text: 'Great for sun seekers', icon: Sun, color: 'text-yellow-400', bg: 'bg-yellow-500/20', border: 'border-yellow-500/50' };
    }
    
    // Adventure/Mountain destinations
    if (categories.includes('adventure') || categories.includes('mountain')) {
      if (currentMonth >= 2 && currentMonth <= 5) {
        return { text: 'Ideal hiking season', icon: Leaf, color: 'text-green-400', bg: 'bg-green-500/20', border: 'border-green-500/50' };
      }
      if (currentMonth >= 11 || currentMonth <= 1) {
        return { text: 'Winter sports season', icon: Snowflake, color: 'text-cyan-400', bg: 'bg-cyan-500/20', border: 'border-cyan-500/50' };
      }
      return { text: 'Great for adventures', icon: Cloud, color: 'text-blue-400', bg: 'bg-blue-500/20', border: 'border-blue-500/50' };
    }
    
    // City/Cultural destinations
    if (categories.includes('city') || categories.includes('cultural')) {
      if (currentMonth >= 3 && currentMonth <= 5) {
        return { text: 'Spring blooms & festivals', icon: Leaf, color: 'text-pink-400', bg: 'bg-pink-500/20', border: 'border-pink-500/50' };
      }
      if (currentMonth >= 9 && currentMonth <= 10) {
        return { text: 'Perfect sightseeing weather', icon: Cloud, color: 'text-purple-400', bg: 'bg-purple-500/20', border: 'border-purple-500/50' };
      }
      return { text: 'Year-round destination', icon: Star, color: 'text-orange-400', bg: 'bg-orange-500/20', border: 'border-orange-500/50' };
    }
    
    // Default
    return { text: 'Great time to visit', icon: Sun, color: 'text-cyan-400', bg: 'bg-cyan-500/20', border: 'border-cyan-500/50' };
  };

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await brain.get_featured_destinations({});
        const data = await response.json();
        setFeaturedDestinations(data || []);
      } catch (error) {
        // Use mock data as fallback
        setFeaturedDestinations(MOCK_DESTINATIONS as any);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  // Auto-rotate carousel
  useEffect(() => {
    if (featuredDestinations.length > 0) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % featuredDestinations.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [featuredDestinations]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/destinations?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch(e as unknown as React.FormEvent);
    }
  };

  const handleDestinationClick = (destinationId: number) => {
    navigate(`/destination-details?id=${destinationId}`);
  };

  const handleLogout = () => {
    logout();
    toast.success('Successfully logged out');
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0F0F1F] text-white overflow-x-hidden">
      <Helmet>
        <title>Travel Buddy - Discover Your Next Adventure</title>
        <meta name="description" content="Explore breathtaking destinations worldwide. Book your dream vacation with Travel Buddy - featuring curated travel experiences, expert guides, and seamless booking." />
      </Helmet>
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-xl border-b border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
              <Globe className="h-7 w-7 text-cyan-400" />
              <span className="text-2xl font-bold bg-gradient-to-r from-orange-500 via-pink-500 to-cyan-500 bg-clip-text text-transparent">
                Travel Buddy
              </span>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-6">
              <Button onClick={() => navigate('/destinations')} variant="ghost" className="text-gray-300 hover:text-white hover:bg-white/10">
                Destinations
              </Button>
              <Button onClick={() => navigate('/about')} variant="ghost" className="text-gray-300 hover:text-white hover:bg-white/10">
                About
              </Button>
              <Button onClick={() => navigate('/contact')} variant="ghost" className="text-gray-300 hover:text-white hover:bg-white/10">
                Contact
              </Button>
              <Button onClick={() => navigate('/travel-tips')} variant="ghost" className="text-gray-300 hover:text-white hover:bg-white/10">
                Travel Tips
              </Button>
              {isAuthenticated && (
                <Button onClick={() => navigate('/profile')} variant="ghost" className="text-gray-300 hover:text-white hover:bg-white/10">
                  My Trips
                </Button>
              )}
              {isAuthenticated ? (
                <Button onClick={handleLogout} variant="outline" className="border-red-500/50 text-red-400 hover:bg-red-500/10">
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              ) : (
                <Button onClick={() => navigate('/login')} className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700 shadow-lg shadow-orange-500/20">
                  Login
                </Button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button className="md:hidden text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-black/95 backdrop-blur-xl border-t border-gray-800">
            <div className="px-4 py-4 space-y-3">
              <Button onClick={() => { navigate('/destinations'); setMobileMenuOpen(false); }} variant="ghost" className="w-full justify-start text-gray-300 hover:text-white hover:bg-white/10">
                Destinations
              </Button>
              <Button onClick={() => { navigate('/about'); setMobileMenuOpen(false); }} variant="ghost" className="w-full justify-start text-gray-300 hover:text-white hover:bg-white/10">
                About
              </Button>
              <Button onClick={() => { navigate('/contact'); setMobileMenuOpen(false); }} variant="ghost" className="w-full justify-start text-gray-300 hover:text-white hover:bg-white/10">
                Contact
              </Button>
              <Button onClick={() => { navigate('/travel-tips'); setMobileMenuOpen(false); }} variant="ghost" className="w-full justify-start text-gray-300 hover:text-white hover:bg-white/10">
                Travel Tips
              </Button>
              {isAuthenticated && (
                <Button onClick={() => { navigate('/profile'); setMobileMenuOpen(false); }} variant="ghost" className="w-full justify-start text-gray-300 hover:text-white hover:bg-white/10">
                  My Trips
                </Button>
              )}
              <div className="border-t border-gray-700 pt-3 mt-3 space-y-2">
                {isAuthenticated ? (
                  <Button onClick={handleLogout} variant="outline" className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                ) : (
                  <>
                    <Button onClick={() => { navigate('/login'); setMobileMenuOpen(false); }} className="w-full bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700">
                      Login
                    </Button>
                    <Button onClick={() => { navigate('/register'); setMobileMenuOpen(false); }} variant="outline" className="w-full border-gray-700">
                      Sign Up
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 -left-20 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 -right-20 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/30 px-4 py-2 rounded-full mb-6">
              <Sparkles className="h-4 w-4 text-cyan-400" />
              <span className="text-sm font-semibold text-cyan-300">Explore the World with Confidence</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Discover Your Next <br />
              <span className="bg-gradient-to-r from-orange-500 via-pink-500 to-cyan-500 bg-clip-text text-transparent">
                Adventure
              </span>
            </h1>
            
            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-12">
              Discover breathtaking destinations, curated experiences, and seamless bookings.
              Your dream vacation starts here.
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-8">
              <Card className="bg-black/40 backdrop-blur-xl border-gray-800 shadow-2xl hover:shadow-orange-500/10 transition-all">
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <div className="flex-1 relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Search destinations, countries, or experiences..."
                        className="pl-12 h-14 bg-black/40 border-gray-700 text-white placeholder:text-gray-500 focus:border-cyan-500"
                      />
                    </div>
                    <Button
                      onClick={handleSearch}
                      size="lg"
                      className="h-14 px-8 bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700"
                    >
                      <Search className="h-5 w-5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
              <Card className="bg-black/30 backdrop-blur-xl border-gray-800 hover:border-cyan-500/50 transition-all">
                <CardContent className="p-6 text-center">
                  <TrendingUp className="h-8 w-8 text-cyan-400 mx-auto mb-2" />
                  <p className="text-3xl font-bold text-white">500+</p>
                  <p className="text-sm text-gray-400">Destinations</p>
                </CardContent>
              </Card>
              <Card className="bg-black/30 backdrop-blur-xl border-gray-800 hover:border-orange-500/50 transition-all">
                <CardContent className="p-6 text-center">
                  <Shield className="h-8 w-8 text-orange-400 mx-auto mb-2" />
                  <p className="text-3xl font-bold text-white">100%</p>
                  <p className="text-sm text-gray-400">Secure Booking</p>
                </CardContent>
              </Card>
              <Card className="bg-black/30 backdrop-blur-xl border-gray-800 hover:border-pink-500/50 transition-all">
                <CardContent className="p-6 text-center">
                  <Headphones className="h-8 w-8 text-pink-400 mx-auto mb-2" />
                  <p className="text-3xl font-bold text-white">24/7</p>
                  <p className="text-sm text-gray-400">Support</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Destinations */}
      <section className="py-20 px-4 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">
              Featured <span className="bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">Destinations</span>
            </h2>
            <p className="text-gray-400">Handpicked locations for your next adventure</p>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto"></div>
            </div>
          ) : featuredDestinations.length > 0 ? (
            <>
              {/* Main Carousel */}
              <div className="relative h-[500px] rounded-3xl overflow-hidden mb-8">
                {featuredDestinations.map((dest, index) => {
                  const seasonInfo = getSeasonalInfo(dest);
                  const SeasonIcon = seasonInfo.icon;
                  
                  return (
                    <div
                      key={dest.id}
                      className={`absolute inset-0 transition-opacity duration-1000 ${
                        index === currentSlide ? 'opacity-100' : 'opacity-0'
                      }`}
                    >
                      <img
                        src={dest.image_url || ''}
                        alt={dest.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                      
                      <div className="absolute bottom-0 left-0 right-0 p-12">
                        <div className="max-w-3xl">
                          <div className="flex gap-3 mb-4">
                            {dest.category && (
                              <div className="bg-cyan-500/20 backdrop-blur-sm border border-cyan-500/50 px-4 py-2 rounded-full">
                                <span className="text-sm font-semibold text-cyan-300">{dest.category}</span>
                              </div>
                            )}
                            <div className={`${seasonInfo.bg} backdrop-blur-sm border ${seasonInfo.border} px-4 py-2 rounded-full flex items-center gap-2`}>
                              <SeasonIcon className={`h-4 w-4 ${seasonInfo.color}`} />
                              <span className={`text-sm font-semibold ${seasonInfo.color}`}>{seasonInfo.text}</span>
                            </div>
                          </div>
                          <h3 className="text-5xl font-bold mb-4">{dest.name}</h3>
                          <p className="text-xl text-gray-300 flex items-center gap-2 mb-4">
                            <MapPin className="h-5 w-5" />
                            {dest.location}, {dest.country}
                          </p>
                          <p className="text-gray-300 mb-6 line-clamp-2">{dest.description}</p>
                          <div className="flex flex-wrap items-center gap-6">
                            <div className="flex items-center gap-2">
                              <Star className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                              <span className="text-lg font-semibold">{dest.rating}</span>
                            </div>
                            <div className="text-2xl font-bold text-orange-400">
                              ${dest.price_per_night}<span className="text-sm text-gray-400">/night</span>
                            </div>
                            <Button
                              onClick={() => navigate(`/destination-details?id=${dest.id}`)}
                              className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700"
                            >
                              View Details
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Carousel Indicators */}
              <div className="flex justify-center gap-2 mb-8">
                {featuredDestinations.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`h-2 rounded-full transition-all ${
                      index === currentSlide
                        ? 'w-12 bg-gradient-to-r from-orange-500 to-pink-500'
                        : 'w-2 bg-gray-600 hover:bg-gray-500'
                    }`}
                  />
                ))}
              </div>

              {/* Thumbnail Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {featuredDestinations.slice(0, 4).map((dest) => {
                  const seasonInfo = getSeasonalInfo(dest);
                  const SeasonIcon = seasonInfo.icon;
                  
                  return (
                    <Card
                      key={dest.id}
                      onClick={() => navigate(`/destination-details?id=${dest.id}`)}
                      className="bg-black/40 backdrop-blur-xl border-gray-800 hover:border-cyan-500/50 transition-all cursor-pointer group overflow-hidden"
                    >
                      <div className="relative h-40">
                        <img
                          src={dest.image_url || ''}
                          alt={dest.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                        <div className={`absolute top-2 right-2 ${seasonInfo.bg} backdrop-blur-sm border ${seasonInfo.border} px-2 py-1 rounded-full flex items-center gap-1`}>
                          <SeasonIcon className={`h-3 w-3 ${seasonInfo.color}`} />
                        </div>
                        <div className="absolute bottom-3 left-3 right-3">
                          <p className="font-semibold text-sm line-clamp-1">{dest.name}</p>
                          <p className="text-xs text-gray-300">{dest.country}</p>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </>
          ) : (
            <Card className="bg-black/40 backdrop-blur-xl border-gray-800">
              <CardContent className="p-12 text-center">
                <p className="text-gray-400">No featured destinations available</p>
              </CardContent>
            </Card>
          )}

          <div className="text-center">
            <Button
              onClick={() => navigate('/destinations')}
              size="lg"
              className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700"
            >
              Explore All Destinations
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-gradient-to-br from-gray-900 via-black to-gray-900 border-t border-gray-800 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/50">
                  <Globe className="h-6 w-6 text-white" />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-orange-500 via-pink-500 to-cyan-500 bg-clip-text text-transparent">
                  Travel Buddy
                </span>
              </div>
              <p className="text-sm text-gray-400 leading-relaxed">
                Your trusted partner for unforgettable travel experiences worldwide. Explore dream destinations with confidence.
              </p>
              <div className="flex gap-3 mt-6">
                <div className="w-10 h-10 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center hover:bg-cyan-500/20 transition-all cursor-pointer group">
                  <svg className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </div>
                <div className="w-10 h-10 rounded-full bg-pink-500/10 border border-pink-500/30 flex items-center justify-center hover:bg-pink-500/20 transition-all cursor-pointer group">
                  <svg className="w-5 h-5 text-pink-400 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>
                </div>
                <div className="w-10 h-10 rounded-full bg-orange-500/10 border border-orange-500/30 flex items-center justify-center hover:bg-orange-500/20 transition-all cursor-pointer group">
                  <svg className="w-5 h-5 text-orange-400 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/></svg>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="font-bold text-lg mb-6 text-white flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-cyan-500 to-blue-600 rounded-full"></div>
                Explore
              </h3>
              <ul className="space-y-3 text-sm text-gray-400">
                <li><button onClick={() => navigate('/destinations')} className="hover:text-cyan-400 transition-colors hover:translate-x-1 inline-block duration-200">→ Destinations</button></li>
                <li><button onClick={() => navigate('/travel-tips')} className="hover:text-cyan-400 transition-colors hover:translate-x-1 inline-block duration-200">→ Travel Tips</button></li>
                <li><button onClick={() => navigate('/profile')} className="hover:text-cyan-400 transition-colors hover:translate-x-1 inline-block duration-200">→ My Trips</button></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-bold text-lg mb-6 text-white flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-pink-500 to-orange-600 rounded-full"></div>
                Company
              </h3>
              <ul className="space-y-3 text-sm text-gray-400">
                <li><button onClick={() => navigate('/about')} className="hover:text-pink-400 transition-colors hover:translate-x-1 inline-block duration-200">→ About Us</button></li>
                <li><button onClick={() => navigate('/contact')} className="hover:text-pink-400 transition-colors hover:translate-x-1 inline-block duration-200">→ Contact</button></li>
                <li><button className="hover:text-pink-400 transition-colors hover:translate-x-1 inline-block duration-200">→ Careers</button></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-bold text-lg mb-6 text-white flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-orange-500 to-pink-600 rounded-full"></div>
                Legal
              </h3>
              <ul className="space-y-3 text-sm text-gray-400">
                <li><button className="hover:text-orange-400 transition-colors hover:translate-x-1 inline-block duration-200">→ Privacy Policy</button></li>
                <li><button className="hover:text-orange-400 transition-colors hover:translate-x-1 inline-block duration-200">→ Terms of Service</button></li>
                <li><button className="hover:text-orange-400 transition-colors hover:translate-x-1 inline-block duration-200">→ Cookies</button></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800/50 pt-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-sm text-gray-500">
                © 2025 Travel Buddy. All rights reserved.
              </p>
              <p className="flex items-center gap-2 text-sm text-gray-500">
                Built with <Heart className="h-4 w-4 text-pink-500 fill-pink-500 inline-block animate-pulse" /> by <span className="text-pink-400 font-semibold whitespace-nowrap">Ishika Kapoor</span>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}