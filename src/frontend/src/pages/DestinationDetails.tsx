import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Globe, MapPin, Star, Calendar, Users, Wifi, Coffee, Utensils, Car, ArrowLeft, Share2, Menu, X, CheckCircle2, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import brain from '@/brain';
import type { Destination } from '@/brain/data-contracts';
import { MOCK_DESTINATIONS } from '@/data/mockDestinations';
import { useAuth } from '@/lib/auth-context';

export default function DestinationDetails() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [searchParams] = useSearchParams();
  const destinationId = searchParams.get('id');
  const [destination, setDestination] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [checkInDate, setCheckInDate] = useState<Date | undefined>(undefined);
  const [checkOutDate, setCheckOutDate] = useState<Date | undefined>(undefined);
  const [guests, setGuests] = useState<number>(2);
  const [showCalendar, setShowCalendar] = useState<'checkin' | 'checkout' | null>(null);

  useEffect(() => {
    if (destinationId) {
      loadDestination(Number.parseInt(destinationId));
    }
  }, [destinationId]);

  const loadDestination = async (id: number) => {
    try {
      const response = await brain.get_destination({ destinationId: id });
      const data = await response.json();
      setDestination(data);
    } catch (error) {
      // Fallback to mock data
      const mock = MOCK_DESTINATIONS.find((d: any) => d.id === id) as any;
      if (mock) {
        setDestination(mock);
      } else {
        toast.error('Failed to load destination details');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    if (!isAuthenticated) {
      toast.error('Please login to make a booking');
      navigate('/login');
      return;
    }
    
    if (destination) {
      navigate(`/booking?destinationId=${destination.id}`);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Successfully logged out');
    navigate('/');
    setMobileMenuOpen(false);
  };

  const calculateNights = () => {
    if (!checkInDate || !checkOutDate) return 0;
    const diff = checkOutDate.getTime() - checkInDate.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const calculateTotalPrice = () => {
    if (!destination) return 0;
    const basePrice = calculateNights() * (destination.price_per_night || 0);
    // Price increases with number of guests (10% per additional person after first)
    const travelerMultiplier = 1 + ((guests - 1) * 0.1);
    return basePrice * travelerMultiplier;
  };

  const handleBooking = () => {
    if (!isAuthenticated) {
      toast.error('Please login to make a booking');
      navigate('/login');
      return;
    }
    
    if (!checkInDate || !checkOutDate) {
      toast.error('Please select check-in and check-out dates');
      return;
    }
    if (checkInDate >= checkOutDate) {
      toast.error('Check-out date must be after check-in date');
      return;
    }
    
    navigate(
      `/booking?id=${destinationId}&checkIn=${checkInDate.toISOString()}&checkOut=${checkOutDate.toISOString()}&guests=${guests}`
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F0F1F] text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="min-h-screen bg-[#0F0F1F] text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Destination not found</h1>
          <Button onClick={() => navigate('/destinations')} className="bg-gradient-to-r from-orange-600 to-pink-600">
            Back to Destinations
          </Button>
        </div>
      </div>
    );
  }

  const nights = calculateNights();
  const totalPrice = calculateTotalPrice();

  return (
    <div className="min-h-screen bg-[#0F0F1F] text-white">
      <Helmet>
        <title>{destination?.name || 'Destination Details'} - Travel Buddy</title>
        <meta name="description" content={destination?.description || 'Explore amazing travel destinations with Travel Buddy'} />
      </Helmet>
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-xl border-b border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-white hover:text-cyan-400 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="font-semibold">Back</span>
            </button>
            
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

            <button className="md:hidden text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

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

      {/* Hero Image */}
      <section className="relative h-[60vh] mt-16 overflow-hidden">
        <img
          src={destination.image_url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&h=600&fit=crop'}
          alt={destination.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&h=600&fit=crop';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F1F] via-[#0F0F1F]/50 to-transparent" />
        
        <div className="absolute bottom-8 left-8 right-8">
          <h1 className="text-5xl font-bold mb-4">{destination.name}</h1>
          <div className="flex items-center gap-4">
            <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/50">{destination.category}</Badge>
            <div className="flex items-center gap-2 text-yellow-400">
              <Star className="h-5 w-5 fill-yellow-400" />
              <span className="font-semibold">{destination.rating} rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="relative z-10 -mt-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <Card className="bg-black/40 backdrop-blur-xl border-gray-800">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold mb-4">About this destination</h2>
                <p className="text-gray-300 leading-relaxed mb-6">{destination.description}</p>
                
                <div className="grid grid-cols-3 gap-6 pt-6 border-t border-gray-700">
                  <div>
                    <p className="text-gray-400 text-sm mb-2">Location</p>
                    <p className="font-semibold flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-cyan-400" />
                      {destination.location}, {destination.country}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-2">Price per Night</p>
                    <p className="text-2xl font-bold text-orange-400">${destination.price_per_night}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-2">Rating</p>
                    <p className="font-semibold flex items-center gap-2">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      {destination.rating}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Highlights */}
            <Card className="bg-black/40 backdrop-blur-xl border-gray-800">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold mb-6">Why you'll love this place</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {['Stunning scenery', 'Local culture', 'Great food', 'Activities', 'Friendly people', 'Affordable prices'].map((item) => (
                    <div key={item} className="flex items-center gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-400 flex-shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20 bg-gradient-to-br from-orange-600/20 via-pink-600/20 to-transparent backdrop-blur-xl border-orange-500/50">
              <CardContent className="p-6 space-y-6">
                <div>
                  <p className="text-gray-400 text-sm mb-2">Price per night</p>
                  <p className="text-3xl font-bold text-orange-400">${destination.price_per_night}</p>
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-semibold text-gray-300">Guests</p>
                  <div className="flex items-center gap-3">
                    <button onClick={() => setGuests(Math.max(1, guests - 1))} className="px-3 py-1 bg-white/10 rounded hover:bg-white/20">−</button>
                    <span className="text-lg font-semibold">{guests}</span>
                    <button onClick={() => setGuests(guests + 1)} className="px-3 py-1 bg-white/10 rounded hover:bg-white/20">+</button>
                  </div>
                  {guests > 1 && (
                    <p className="text-xs text-amber-400">
                      +{((guests - 1) * 10)}% surcharge for additional guests
                    </p>
                  )}
                </div>

                {nights > 0 && (
                  <div className="pt-4 border-t border-gray-700 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">${destination.price_per_night} × {nights} night{nights > 1 ? 's' : ''}</span>
                      <span className="font-semibold">${(destination.price_per_night * nights).toFixed(2)}</span>
                    </div>
                    {guests > 1 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Guest surcharge ({guests} guests)</span>
                        <span className="font-semibold text-amber-400">+${(calculateTotalPrice() - (destination.price_per_night * nights)).toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-gray-700">
                      <span className="font-bold">Total</span>
                      <span className="text-2xl font-bold text-orange-400">${totalPrice.toFixed(2)}</span>
                    </div>
                  </div>
                )}

                <Button onClick={handleBookNow} className="w-full bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700 text-white font-semibold py-3">
                  Book Now
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}