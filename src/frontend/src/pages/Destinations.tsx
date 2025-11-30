import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Globe, Search, MapPin, Star, ArrowRight, Filter, X, SlidersHorizontal, Grid, List, Menu, LogOut, Heart } from 'lucide-react';
import brain from '@/brain';
import type { Destination } from '@/brain/data-contracts';
import { toast } from 'sonner';
import { MOCK_DESTINATIONS, MOCK_CATEGORIES, MOCK_COUNTRIES } from '@/data/mockDestinations';
import { useAuth } from '@/lib/auth-context';

export default function Destinations() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [minPrice, setMinPrice] = useState<number | ''>('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'rating'>('rating');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [minRating, setMinRating] = useState<number>(0);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000]);

  useEffect(() => {
    loadFilters();
  }, []);

  useEffect(() => {
    loadDestinations();
  }, [searchQuery, selectedCategory, selectedCountry, minPrice, maxPrice, sortBy]);

  const loadFilters = async () => {
    try {
      const [categoriesRes, countriesRes] = await Promise.all([
        brain.get_categories(),
        brain.get_countries()
      ]);
      const categoriesData = await categoriesRes.json();
      const countriesData = await countriesRes.json();
      setCategories(categoriesData.categories || []);
      setCountries(countriesData.countries || []);
    } catch (error) {
      // Use mock data as fallback
      setCategories(MOCK_CATEGORIES);
      setCountries(MOCK_COUNTRIES);
    }
  };

  const loadDestinations = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (searchQuery) params.search = searchQuery;
      if (selectedCategory) params.category = selectedCategory;
      if (selectedCountry) params.country = selectedCountry;
      if (minPrice) params.min_price = minPrice;
      if (maxPrice) params.max_price = maxPrice;
      if (sortBy) params.sort_by = sortBy;
      
      const response = await brain.list_destinations(params);
      const data = await response.json();
      let filtered = data.destinations || [];
      
      // Client-side price filtering only when both values are set
      if (minPrice !== '' && maxPrice !== '') {
        filtered = filtered.filter((d: Destination) => 
          d.price_per_night >= (minPrice as number) && d.price_per_night <= (maxPrice as number)
        );
      } else if (minPrice !== '') {
        filtered = filtered.filter((d: Destination) => 
          d.price_per_night >= (minPrice as number)
        );
      } else if (maxPrice !== '') {
        filtered = filtered.filter((d: Destination) => 
          d.price_per_night <= (maxPrice as number)
        );
      }
      
      setDestinations(filtered);
    } catch (error) {
      // Use mock data as fallback
      let filtered = MOCK_DESTINATIONS as any;
      
      // Apply filters to mock data
      if (searchQuery) {
        filtered = filtered.filter((d: any) => 
          d.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
      if (selectedCategory) {
        filtered = filtered.filter((d: any) => d.category === selectedCategory);
      }
      if (selectedCountry) {
        filtered = filtered.filter((d: any) => d.country === selectedCountry);
      }
      if (minPrice !== '') {
        filtered = filtered.filter((d: any) => d.price_per_night >= minPrice);
      }
      if (maxPrice !== '') {
        filtered = filtered.filter((d: any) => d.price_per_night <= maxPrice);
      }
      
      // Apply sorting
      if (sortBy === 'price_asc') {
        filtered.sort((a: any, b: any) => a.price_per_night - b.price_per_night);
      } else if (sortBy === 'price_desc') {
        filtered.sort((a: any, b: any) => b.price_per_night - a.price_per_night);
      } else if (sortBy === 'rating') {
        filtered.sort((a: any, b: any) => (b.rating || 0) - (a.rating || 0));
      }
      
      setDestinations(filtered);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    loadDestinations();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedCountry('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('rating');
  };

  const handleLogout = () => {
    logout();
    toast.success('Successfully logged out');
    navigate('/');
    setMobileMenuOpen(false);
  };

  const activeFiltersCount = [
    searchQuery,
    selectedCategory,
    selectedCountry,
    minPrice,
    maxPrice
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-[#0F0F1F] text-white">
      <Helmet>
        <title>Explore Destinations - Travel Buddy</title>
        <meta name="description" content="Browse our curated collection of amazing travel destinations. Filter by category, country, and price range to find your perfect getaway." />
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
            
            <div className="hidden md:flex items-center gap-6">
              <Button onClick={() => navigate('/destinations')} variant="ghost" className="text-white">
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

            <button className="md:hidden text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-black/95 backdrop-blur-xl border-t border-gray-800">
            <div className="px-4 py-4 space-y-3">
              <Button onClick={() => { navigate('/destinations'); setMobileMenuOpen(false); }} variant="ghost" className="w-full justify-start text-white">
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

      {/* Header */}
      <section className="pt-24 pb-8 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Explore <span className="bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">Destinations</span>
          </h1>
          <p className="text-gray-400 text-lg">Discover your perfect getaway from our curated collection</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 pb-20">
        {/* Search and Controls */}
        <div className="mb-8 space-y-4">
          <Card className="bg-black/40 backdrop-blur-xl border-gray-800">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Search destinations..."
                    className="pl-12 h-12 bg-black/40 border-gray-700 text-white placeholder:text-gray-500 focus:border-cyan-500"
                  />
                </div>
                <Button
                  onClick={handleSearch}
                  className="h-12 px-6 bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700"
                >
                  <Search className="h-5 w-5 md:mr-2" />
                  <span className="hidden md:inline">Search</span>
                </Button>
                <Button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  variant="outline"
                  className="h-12 px-6 border-gray-700 hover:bg-white/10 relative"
                >
                  <SlidersHorizontal className="h-5 w-5 md:mr-2" />
                  <span className="hidden md:inline">Filters</span>
                  {activeFiltersCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold">
                      {activeFiltersCount}
                    </span>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Filters Panel */}
          {mobileMenuOpen && (
            <Card className="bg-black/40 backdrop-blur-xl border-gray-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Filter className="h-5 w-5 text-cyan-400" />
                    Advanced Filters
                  </h3>
                  <Button onClick={clearFilters} variant="ghost" size="sm" className="text-orange-400 hover:text-orange-300">
                    Clear All
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Category</label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="bg-black/40 border-gray-700">
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-900 border-gray-700">
                        <SelectItem value="__all__">All Categories</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Country</label>
                    <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                      <SelectTrigger className="bg-black/40 border-gray-700">
                        <SelectValue placeholder="All Countries" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-900 border-gray-700">
                        <SelectItem value="__all__">All Countries</SelectItem>
                        {countries.map((country) => (
                          <SelectItem key={country} value={country}>{country}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Min Rating</label>
                    <Select value={minRating.toString()} onValueChange={(v) => setMinRating(Number(v))}>
                      <SelectTrigger className="bg-black/40 border-gray-700">
                        <SelectValue placeholder="Any" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-900 border-gray-700">
                        <SelectItem value="0">Any Rating</SelectItem>
                        <SelectItem value="3">3+ Stars</SelectItem>
                        <SelectItem value="4">4+ Stars</SelectItem>
                        <SelectItem value="4.5">4.5+ Stars</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Sort By</label>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="bg-black/40 border-gray-700">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-900 border-gray-700">
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="price_asc">Price: Low to High</SelectItem>
                        <SelectItem value="price_desc">Price: High to Low</SelectItem>
                        <SelectItem value="rating">Rating</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-6">
                  <label className="text-sm font-medium mb-4 block">
                    Price Range: ${priceRange[0]} - ${priceRange[1]}
                  </label>
                  <Slider
                    value={priceRange}
                    onValueChange={(value) => setPriceRange(value as [number, number])}
                    max={10000}
                    step={100}
                    className="w-full"
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Results Header */}
          <div className="flex items-center justify-between">
            <p className="text-gray-400">
              {loading ? 'Loading...' : `${destinations.length} destination${destinations.length !== 1 ? 's' : ''} found`}
            </p>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setViewMode('grid')}
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                className={viewMode === 'grid' ? 'bg-cyan-500 hover:bg-cyan-600' : 'border-gray-700 hover:bg-white/10'}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                onClick={() => setViewMode('list')}
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                className={viewMode === 'list' ? 'bg-cyan-500 hover:bg-cyan-600' : 'border-gray-700 hover:bg-white/10'}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Results Grid/List */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto"></div>
          </div>
        ) : destinations.length > 0 ? (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-6'}>
            {destinations.map((dest) => (
              <Card
                key={dest.id}
                onClick={() => navigate(`/destination-details?id=${dest.id}`)}
                className="group bg-black/40 backdrop-blur-xl border-gray-800 hover:border-cyan-500/50 transition-all cursor-pointer overflow-hidden"
              >
                <div className={`relative ${viewMode === 'grid' ? 'h-56' : 'h-48 md:h-64'} overflow-hidden`}>
                  <img
                    src={dest.image_url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=500&h=400&fit=crop'}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=500&h=400&fit=crop';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  
                  <div className="absolute top-4 right-4 flex gap-2">
                    {dest.category && (
                      <div className="bg-cyan-500/20 backdrop-blur-sm border border-cyan-500/50 px-3 py-1 rounded-full">
                        <span className="text-xs font-semibold text-cyan-300">{dest.category}</span>
                      </div>
                    )}
                  </div>

                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl font-bold mb-1 line-clamp-1">{dest.name}</h3>
                    <p className="text-sm text-gray-300 flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {dest.location}, {dest.country}
                    </p>
                  </div>
                </div>

                <CardContent className="p-6">
                  <p className="text-gray-400 text-sm mb-4 line-clamp-2">{dest.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                        <span className="font-semibold">{dest.rating}</span>
                      </div>
                      <div className="text-lg font-bold text-orange-400">
                        ${dest.price_per_night}<span className="text-xs text-gray-400">/night</span>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700"
                    >
                      View
                      <ArrowRight className="ml-1 h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-black/40 backdrop-blur-xl border-gray-800">
            <CardContent className="p-12 text-center">
              <Filter className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No destinations found</h3>
              <p className="text-gray-400 mb-6">Try adjusting your filters or search query</p>
              <Button onClick={clearFilters} className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700">
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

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