import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Globe, MapPin, Star, Calendar, CalendarIcon, Users, CreditCard, ArrowLeft, Menu, X, CheckCircle, LogOut, Plus, Minus } from 'lucide-react';
import { toast } from 'sonner';
import brain from '@/brain';
import type { Destination, BookingCreate, BookingResponse } from '@/brain/data-contracts';
import { MOCK_DESTINATIONS } from '@/data/mockDestinations';
import { useAuth } from '@/lib/auth-context';

interface BookingResponse {
  booking_reference: string;
}

interface StoredBooking {
  id: string;
  user_id: string;
  booking_reference: string;
  destination_id: number;
  destination_name: string;
  destination_image: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  check_in_date: string;
  check_out_date: string;
  number_of_travelers: number;
  total_nights: number;
  price_per_night: number;
  total_amount: number;
  special_requests: string;
  payment_status: string;
  created_at: string;
}

// Mock booking function for demo purposes
const createMockBooking = async (bookingData: any): Promise<{ booking_reference: string }> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Generate booking reference
  const letters = Array.from({ length: 3 }, () => 
    String.fromCharCode(65 + Math.floor(Math.random() * 26))
  ).join('');
  const numbers = Array.from({ length: 3 }, () => 
    Math.floor(Math.random() * 10)
  ).join('');
  const booking_reference = `TB-${letters}${numbers}`;
  
  // Store booking in localStorage
  const storedBooking: StoredBooking = {
    id: Date.now().toString(),
    user_id: bookingData.user_id,
    booking_reference,
    destination_id: bookingData.destination_id,
    destination_name: bookingData.destination_name,
    destination_image: bookingData.destination_image,
    customer_name: bookingData.customer_name,
    customer_email: bookingData.customer_email,
    customer_phone: bookingData.customer_phone,
    check_in_date: bookingData.check_in_date,
    check_out_date: bookingData.check_out_date,
    number_of_travelers: bookingData.number_of_travelers,
    total_nights: bookingData.total_nights,
    price_per_night: bookingData.price_per_night,
    total_amount: bookingData.total_amount,
    special_requests: bookingData.special_requests,
    payment_status: 'confirmed',
    created_at: new Date().toISOString()
  };
  
  // Get existing bookings
  const existingBookings = JSON.parse(localStorage.getItem('travel_buddy_bookings') || '[]');
  existingBookings.push(storedBooking);
  localStorage.setItem('travel_buddy_bookings', JSON.stringify(existingBookings));
  
  // Show toast notification
  toast.success(`📧 Receipt sent to ${bookingData.customer_email}`, {
    description: 'Check your inbox for booking confirmation',
    duration: 5000
  });
  
  return { booking_reference };
};

export default function Booking() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, logout } = useAuth();
  const destinationId = searchParams.get('destinationId');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const [destination, setDestination] = useState<Destination | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [bookingReference, setBookingReference] = useState('');
  
  const [formData, setFormData] = useState({
    customerName: user?.name || '',
    customerEmail: user?.email || '',
    customerPhone: '',
    checkInDate: '',
    checkOutDate: '',
    numberOfTravelers: 2,
    specialRequests: ''
  });

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Please login to make a booking');
      navigate('/login');
      return;
    }
    
    if (destinationId) {
      loadDestination();
    } else {
      setLoading(false);
      toast.error('No destination selected');
    }
  }, [destinationId, isAuthenticated]);

  const loadDestination = async () => {
    if (!destinationId) {
      setLoading(false);
      return;
    }

    try {
      // Use mock data directly for reliability
      const mockDest = MOCK_DESTINATIONS.find((d: any) => d.id === Number(destinationId)) as any;
      if (mockDest) {
        setDestination(mockDest);
      } else {
        toast.error('Destination not found');
      }
    } catch (error) {
      toast.error('Destination not found');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalNights = () => {
    if (!formData.checkInDate || !formData.checkOutDate) return 0;
    const checkIn = new Date(formData.checkInDate);
    const checkOut = new Date(formData.checkOutDate);
    const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const calculateTotal = () => {
    if (!destination) return 0;
    const totalNights = calculateTotalNights();
    const basePrice = totalNights * (destination.price_per_night || 0);
    // Price increases with number of travelers (10% per additional person after first)
    const travelerMultiplier = 1 + ((formData.numberOfTravelers - 1) * 0.1);
    return basePrice * travelerMultiplier;
  };

  const handleIncrementTravelers = () => {
    setFormData({ ...formData, numberOfTravelers: formData.numberOfTravelers + 1 });
  };

  const handleDecrementTravelers = () => {
    if (formData.numberOfTravelers > 1) {
      setFormData({ ...formData, numberOfTravelers: formData.numberOfTravelers - 1 });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!destination) {
      toast.error('Destination not found');
      return;
    }
    
    if (!user) {
      toast.error('Please login to make a booking');
      navigate('/login');
      return;
    }
    
    const totalNights = calculateTotalNights();
    if (totalNights <= 0) {
      toast.error('Please select valid check-in and check-out dates');
      return;
    }

    setSubmitting(true);

    try {
      const totalAmount = calculateTotal();
      
      // Use mock booking for demo - now includes user_id
      const result = await createMockBooking({
        user_id: user.id,
        destination_id: destination.id,
        destination_name: destination.name,
        destination_image: destination.image_url,
        customer_name: formData.customerName,
        customer_email: formData.customerEmail,
        customer_phone: formData.customerPhone,
        check_in_date: formData.checkInDate,
        check_out_date: formData.checkOutDate,
        number_of_travelers: formData.numberOfTravelers,
        total_nights: totalNights,
        price_per_night: destination.price_per_night,
        total_amount: totalAmount,
        special_requests: formData.specialRequests,
      });
      
      setBookingReference(result.booking_reference);
      setBookingComplete(true);
      toast.success('Booking confirmed! 🎉');
    } catch (error) {
      toast.error('Failed to create booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Successfully logged out');
    navigate('/');
    setMobileMenuOpen(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F0F1F] text-white flex items-center justify-center">
        <div className="animate-pulse text-cyan-400">Loading...</div>
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="min-h-screen bg-[#0F0F1F] text-white flex items-center justify-center">
        <Card className="bg-black/40 backdrop-blur-xl border-gray-800 p-8 text-center">
          <h3 className="text-xl font-semibold mb-4">Destination not found</h3>
          <Button onClick={() => navigate('/destinations')} variant="outline">
            Browse Destinations
          </Button>
        </Card>
      </div>
    );
  }

  if (bookingComplete) {
    return (
      <div className="min-h-screen bg-[#0F0F1F] text-white">
        <nav className="sticky top-0 z-50 bg-black/20 backdrop-blur-xl border-b border-gray-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-2">
                <Globe className="h-6 w-6 text-cyan-400" />
                <span className="text-xl font-bold bg-gradient-to-r from-orange-500 via-pink-500 to-cyan-500 bg-clip-text text-transparent">
                  Travel Buddy
                </span>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-2xl mx-auto px-4 py-16">
          <Card className="bg-gradient-to-br from-orange-900/30 via-pink-900/30 to-cyan-900/30 backdrop-blur-xl border-gray-800">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-12 w-12 text-green-500" />
              </div>
              
              <h1 className="text-4xl font-bold mb-4">Booking Confirmed!</h1>
              <p className="text-xl text-gray-300 mb-8">
                Your trip to {destination.name} is all set!
              </p>
              
              <div className="bg-black/40 rounded-xl p-6 mb-8">
                <p className="text-sm text-gray-400 mb-2">Booking Reference</p>
                <p className="text-3xl font-mono font-bold text-cyan-400">{bookingReference}</p>
              </div>

              <div className="space-y-3 mb-8 text-left">
                <div className="flex justify-between py-3 border-b border-gray-700">
                  <span className="text-gray-400">Destination</span>
                  <span className="font-semibold">{destination.name}</span>
                </div>
                <div className="flex justify-between py-3 border-b border-gray-700">
                  <span className="text-gray-400">Check-in</span>
                  <span className="font-semibold">{new Date(formData.checkInDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between py-3 border-b border-gray-700">
                  <span className="text-gray-400">Check-out</span>
                  <span className="font-semibold">{new Date(formData.checkOutDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between py-3 border-b border-gray-700">
                  <span className="text-gray-400">Travelers</span>
                  <span className="font-semibold">{formData.numberOfTravelers}</span>
                </div>
                <div className="flex justify-between py-3">
                  <span className="text-gray-400">Total</span>
                  <span className="text-2xl font-bold text-orange-400">${calculateTotal().toFixed(2)}</span>
                </div>
              </div>

              {/* Aesthetic Cash Payment Notice */}
              <div className="bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border-l-4 border-amber-500 rounded-xl p-6 mb-8 text-left">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-amber-500/30 flex items-center justify-center flex-shrink-0">
                    <CreditCard className="h-6 w-6 text-amber-300" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-amber-200 mb-2">💵 Payment Information</h3>
                    <p className="text-gray-200 text-sm leading-relaxed">
                      <strong>Important:</strong> Payment will be accepted in <span className="text-amber-300 font-semibold">cash upon arrival</span> at the destination. 
                      Please have the <span className="text-amber-300 font-semibold">exact amount (${calculateTotal().toFixed(2)})</span> ready for a smooth check-in experience. We look forward to welcoming you!
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-400 mb-8">
                ✉️ A confirmation email has been sent to <span className="text-cyan-400 font-semibold">{formData.customerEmail}</span>
              </p>

              <div className="flex gap-4">
                <Button
                  onClick={() => navigate('/profile')}
                  className="flex-1 bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700"
                >
                  View My Trips
                </Button>
                <Button
                  onClick={() => navigate('/destinations')}
                  variant="outline"
                  className="flex-1 border-gray-700"
                >
                  Browse More
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F0F1F] text-white">
      <Helmet>
        <title>Book Your Trip - Travel Buddy</title>
        <meta name="description" content="Complete your booking with Travel Buddy. Secure payment, instant confirmation, and 24/7 support for your travel plans." />
      </Helmet>
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/20 backdrop-blur-xl border-b border-gray-800/50">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="flex items-center justify-between h-16">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-white hover:text-[#00FFFF] transition-colors"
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

      <div className="max-w-7xl mx-auto px-4 py-24">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">
            Complete Your <span className="bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">Booking</span>
          </h1>
          <p className="text-gray-400">You're just moments away from an unforgettable experience</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Booking Form */}
          <div className="lg:col-span-2">
            <Card className="bg-black/40 backdrop-blur-xl border-gray-800">
              <CardContent className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Guest Information */}
                  <div>
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                      <Users className="h-6 w-6 text-cyan-400" />
                      Guest Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name" className="text-gray-300">Full Name *</Label>
                        <Input
                          id="name"
                          required
                          value={formData.customerName}
                          onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                          className="bg-black/40 border-gray-700 mt-2"
                          placeholder="John Doe"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email" className="text-gray-300">Email *</Label>
                        <Input
                          id="email"
                          type="email"
                          required
                          value={formData.customerEmail}
                          onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                          className="bg-black/40 border-gray-700 mt-2"
                          placeholder="john@example.com"
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone" className="text-gray-300">Phone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.customerPhone}
                          onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                          className="bg-black/40 border-gray-700 mt-2"
                          placeholder="+1 (555) 000-0000"
                        />
                      </div>
                      <div>
                        <Label htmlFor="travelers" className="text-gray-300">Number of Travelers *</Label>
                        <div className="flex items-center gap-3 mt-2">
                          <Button
                            type="button"
                            onClick={handleDecrementTravelers}
                            disabled={formData.numberOfTravelers <= 1}
                            className="h-12 w-12 bg-black/40 border border-gray-700 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
                            variant="outline"
                          >
                            <Minus className="h-5 w-5" />
                          </Button>
                          <Input
                            id="travelers"
                            type="number"
                            min="1"
                            required
                            readOnly
                            value={formData.numberOfTravelers}
                            className="bg-black/40 border-gray-700 text-center text-xl font-bold h-12"
                          />
                          <Button
                            type="button"
                            onClick={handleIncrementTravelers}
                            className="h-12 w-12 bg-black/40 border border-gray-700 hover:bg-white/10"
                            variant="outline"
                          >
                            <Plus className="h-5 w-5" />
                          </Button>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          💡 Price increases by 10% per additional traveler
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Travel Dates */}
                  <div>
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                      <Calendar className="h-6 w-6 text-cyan-400" />
                      Travel Dates
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="checkin" className="text-gray-300">Check-in Date *</Label>
                        <Input
                          id="checkin"
                          type="date"
                          required
                          value={formData.checkInDate}
                          onChange={(e) => setFormData({ ...formData, checkInDate: e.target.value })}
                          className="bg-black/40 border-gray-700 mt-2"
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                      <div>
                        <Label htmlFor="checkout" className="text-gray-300">Check-out Date *</Label>
                        <Input
                          id="checkout"
                          type="date"
                          required
                          value={formData.checkOutDate}
                          onChange={(e) => setFormData({ ...formData, checkOutDate: e.target.value })}
                          className="bg-black/40 border-gray-700 mt-2"
                          min={formData.checkInDate || new Date().toISOString().split('T')[0]}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Special Requests */}
                  <div>
                    <Label htmlFor="requests" className="text-gray-300">Special Requests</Label>
                    <Textarea
                      id="requests"
                      value={formData.specialRequests}
                      onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
                      className="bg-black/40 border-gray-700 mt-2"
                      placeholder="Any special requirements or preferences..."
                      rows={4}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting}
                    size="lg"
                    className="w-full bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700 text-lg py-6"
                  >
                    {submitting ? 'Processing...' : (
                      <>
                        <CreditCard className="mr-2 h-5 w-5" />
                        Confirm Booking
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <Card className="bg-gradient-to-br from-orange-900/30 via-pink-900/30 to-cyan-900/30 backdrop-blur-xl border-gray-800 sticky top-24">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">Booking Summary</h2>
                
                <div className="relative h-40 rounded-xl overflow-hidden mb-4">
                  <img
                    src={destination.image_url || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=500&h=400&fit=crop'}
                    alt={destination.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=500&h=400&fit=crop';
                    }}
                  />
                </div>

                <h3 className="text-lg font-bold mb-2">{destination.name}</h3>
                <p className="text-sm text-gray-400 flex items-center gap-1 mb-4">
                  <MapPin className="h-4 w-4" />
                  {destination.location}, {destination.country}
                </p>

                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Price per night</span>
                    <span className="font-semibold">${destination.price_per_night}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Number of nights</span>
                    <span className="font-semibold">{calculateTotalNights() || '-'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Travelers</span>
                    <span className="font-semibold">{formData.numberOfTravelers}</span>
                  </div>
                  {formData.numberOfTravelers > 1 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Traveler surcharge</span>
                      <span className="font-semibold text-amber-400">+{((formData.numberOfTravelers - 1) * 10)}%</span>
                    </div>
                  )}
                  <div className="border-t border-gray-700 pt-3 flex justify-between">
                    <span className="font-bold">Total</span>
                    <span className="text-2xl font-bold text-orange-400">
                      ${calculateTotal().toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-4 text-xs text-cyan-300">
                  <p className="font-semibold mb-1">Free Cancellation</p>
                  <p>Cancel up to 48 hours before check-in for a full refund</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}