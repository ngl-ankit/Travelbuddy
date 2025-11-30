import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Globe, User, Calendar, MapPin, Settings, LogOut, Menu, X, CheckCircle, Clock, XCircle, DollarSign, Mail, CreditCard, Download, Printer, Heart } from 'lucide-react';
import { toast } from 'sonner';
import brain from '@/brain';
import type { Booking } from '@/brain/data-contracts';
import { useAuth } from '@/lib/auth-context';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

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

export default function Profile() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [bookings, setBookings] = useState<StoredBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [receiptDialogOpen, setReceiptDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<StoredBooking | null>(null);

  useEffect(() => {
    // Redirect to login if not authenticated
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadBookings();
  }, [isAuthenticated, navigate]);

  const loadBookings = async () => {
    try {
      // Load ALL bookings from localStorage
      const allBookings = JSON.parse(localStorage.getItem('travel_buddy_bookings') || '[]');
      
      // Filter bookings for the current user only
      const userBookings = allBookings.filter((booking: StoredBooking) => 
        booking.user_id === user?.id
      );
      
      setBookings(userBookings.reverse()); // Show newest first
      
      // Show helpful message about data persistence
      console.log('📊 Loading bookings for user:', user?.email);
      console.log('🔑 Your User ID:', user?.id);
      console.log('📦 Total bookings in storage:', allBookings.length);
      console.log('✅ Your bookings:', userBookings.length);
      console.log('💡 TIP: Login with the same email to see your bookings!');
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Successfully logged out');
    navigate('/');
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-400" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-400" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'text-green-400';
      case 'pending':
        return 'text-yellow-400';
      case 'cancelled':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const calculateTotalSpent = () => {
    return bookings.reduce((sum, booking) => sum + booking.total_amount, 0);
  };

  const viewReceipt = (booking: StoredBooking) => {
    setSelectedBooking(booking);
    setReceiptDialogOpen(true);
  };

  const printReceipt = () => {
    window.print();
  };

  const downloadReceiptPDF = async () => {
    if (!selectedBooking) return;
    
    try {
      toast.info('Generating PDF...', { duration: 2000 });
      
      // Create a temporary container for the receipt HTML
      const tempContainer = document.createElement('div');
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.width = '800px';
      tempContainer.innerHTML = generateReceiptHTML(selectedBooking);
      document.body.appendChild(tempContainer);
      
      // Wait for images to load
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Convert HTML to canvas
      const canvas = await html2canvas(tempContainer.querySelector('.receipt-container') as HTMLElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      // Remove temporary container
      document.body.removeChild(tempContainer);
      
      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgWidth = 210; // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`TravelBuddy-Receipt-${selectedBooking.booking_reference}.pdf`);
      
      toast.success('Receipt PDF downloaded! 📄', {
        description: 'Check your downloads folder'
      });
    } catch (error) {
      toast.error('Failed to generate PDF. Please try printing instead.');
    }
  };

  const generateReceiptHTML = (booking: StoredBooking) => {
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Travel Buddy - Booking Receipt ${booking.booking_reference}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 40px 20px;
      color: #333;
    }
    .receipt-container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      border-radius: 20px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #ea580c, #ec4899, #0891b2);
      color: white;
      padding: 40px;
      text-align: center;
    }
    .header h1 {
      font-size: 2.5em;
      margin-bottom: 10px;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
    }
    .booking-ref {
      background: rgba(255,255,255,0.2);
      padding: 15px 30px;
      border-radius: 50px;
      margin: 20px auto 0;
      display: inline-block;
      font-size: 1.5em;
      font-weight: bold;
      letter-spacing: 3px;
    }
    .content { padding: 40px; }
    .section { margin-bottom: 30px; }
    .section-title {
      font-size: 1.5em;
      color: #ea580c;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 3px solid #ea580c;
    }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
      margin-top: 20px;
    }
    .info-item {
      background: #f9fafb;
      padding: 20px;
      border-radius: 10px;
      border-left: 4px solid #0891b2;
    }
    .info-label {
      font-size: 0.9em;
      color: #6b7280;
      margin-bottom: 5px;
    }
    .info-value {
      font-size: 1.2em;
      font-weight: 600;
      color: #111827;
    }
    .destination-image {
      width: 100%;
      height: 300px;
      object-fit: cover;
      border-radius: 15px;
      margin-bottom: 20px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    }
    .total-section {
      background: linear-gradient(135deg, #fef3c7, #fde68a);
      padding: 30px;
      border-radius: 15px;
      margin-top: 30px;
      text-align: center;
      border: 3px solid #f59e0b;
    }
    .total-amount {
      font-size: 3em;
      font-weight: bold;
      color: #ea580c;
    }
    .payment-notice {
      background: #fff7ed;
      border-left: 5px solid #f59e0b;
      padding: 25px;
      border-radius: 10px;
      margin-top: 30px;
    }
    .footer {
      background: #f9fafb;
      padding: 30px;
      text-align: center;
      color: #6b7280;
      border-top: 2px solid #e5e7eb;
    }
    @media print {
      body { background: white; padding: 0; }
      .receipt-container { box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="receipt-container">
    <div class="header">
      <h1>🌍 Travel Buddy</h1>
      <p>Booking Receipt</p>
      <div class="booking-ref">📋 ${booking.booking_reference}</div>
    </div>
    <div class="content">
      <div class="section">
        <h2 class="section-title">🏖️ Trip Details</h2>
        ${booking.destination_image ? `<img src="${booking.destination_image}" alt="${booking.destination_name}" class="destination-image" onerror="this.style.display='none'" />` : ''}
        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">📍 Destination</div>
            <div class="info-value">${booking.destination_name}</div>
          </div>
          <div class="info-item">
            <div class="info-label">👤 Guest Name</div>
            <div class="info-value">${booking.customer_name}</div>
          </div>
          <div class="info-item">
            <div class="info-label">📅 Check-in</div>
            <div class="info-value">${new Date(booking.check_in_date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</div>
          </div>
          <div class="info-item">
            <div class="info-label">📅 Check-out</div>
            <div class="info-value">${new Date(booking.check_out_date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</div>
          </div>
          <div class="info-item">
            <div class="info-label">🌙 Total Nights</div>
            <div class="info-value">${booking.total_nights} nights</div>
          </div>
          <div class="info-item">
            <div class="info-label">👥 Travelers</div>
            <div class="info-value">${booking.number_of_travelers} guests</div>
          </div>
          <div class="info-item">
            <div class="info-label">💰 Price per Night</div>
            <div class="info-value">$${booking.price_per_night.toFixed(2)}</div>
          </div>
          <div class="info-item">
            <div class="info-label">📧 Email</div>
            <div class="info-value" style="font-size: 1em;">${booking.customer_email}</div>
          </div>
        </div>
        ${booking.special_requests ? `<div class="special-requests"><div class="info-label">📝 Special Requests</div><div class="info-value" style="font-size: 1em; margin-top: 10px;">${booking.special_requests}</div></div>` : ''}
      </div>
      <div class="total-section">
        <div class="total-label">Total Amount</div>
        <div class="total-amount">$${booking.total_amount.toFixed(2)}</div>
      </div>
      <div class="payment-notice">
        <h3>💵 Payment Information</h3>
        <p><strong>Important:</strong> Payment will be accepted in <strong>cash upon arrival</strong> at the destination.</p>
      </div>
    </div>
    <div class="footer">
      <p><strong>Booked on:</strong> ${new Date(booking.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
      <p style="margin-top: 15px;">© 2025 Travel Buddy. All rights reserved.</p>
      <p>Thank you for choosing Travel Buddy! Safe travels! ✈️</p>
    </div>
  </div>
</body>
</html>`;
  };

  // Add loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F0F1F] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F0F1F] text-white">
      <Helmet>
        <title>My Trips - Travel Buddy</title>
        <meta name="description" content="Manage your bookings, view trip history, and plan your next adventure with Travel Buddy." />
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
              <Button onClick={() => navigate('/profile')} variant="ghost" className="text-white">
                My Trips
              </Button>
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
              <Button onClick={() => { navigate('/profile'); setMobileMenuOpen(false); }} variant="ghost" className="w-full justify-start text-white">
                My Trips
              </Button>
              <div className="border-t border-gray-700 pt-3 mt-3 space-y-2">
                {isAuthenticated ? (
                  <Button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} variant="outline" className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                ) : (
                  <Button onClick={() => { navigate('/login'); setMobileMenuOpen(false); }} className="w-full bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700">
                    Login
                  </Button>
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
            My <span className="bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">Travel Dashboard</span>
          </h1>
          <p className="text-gray-400 text-lg">Welcome back, {user?.name || 'Traveler'}!</p>
        </div>
      </section>

      {/* Quick Actions */}
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-cyan-900/20 via-blue-900/20 to-transparent backdrop-blur-xl border-gray-800 hover:border-cyan-500/50 transition-all cursor-pointer" onClick={() => navigate('/destinations')}>
            <CardContent className="p-6">
              <Globe className="h-8 w-8 text-cyan-400 mb-3" />
              <h3 className="text-lg font-bold mb-2">Explore Destinations</h3>
              <p className="text-sm text-gray-400">Discover your next adventure</p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-red-900/20 via-pink-900/20 to-transparent backdrop-blur-xl border-gray-800 hover:border-red-500/50 transition-all cursor-pointer" onClick={handleLogout}>
            <CardContent className="p-6">
              <LogOut className="h-8 w-8 text-red-400 mb-3" />
              <h3 className="text-lg font-bold mb-2">Logout</h3>
              <p className="text-sm text-gray-400">Sign out of your account</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-20">
        <Tabs defaultValue="bookings" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-8 bg-black/40 backdrop-blur-xl border border-gray-800">
            <TabsTrigger value="bookings" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-600 data-[state=active]:to-pink-600">
              My Bookings
            </TabsTrigger>
            <TabsTrigger value="profile" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-600 data-[state=active]:to-pink-600">
              Profile
            </TabsTrigger>
          </TabsList>

          <TabsContent value="bookings">
            {bookings.length > 0 ? (
              <div className="grid grid-cols-1 gap-6">
                {bookings.map((booking) => (
                  <Card key={booking.id} className="bg-black/40 backdrop-blur-xl border-gray-800 hover:border-cyan-500/50 transition-all">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row gap-6">
                        {booking.destination_image && (
                          <div className="md:w-48 h-48 rounded-xl overflow-hidden flex-shrink-0">
                            <img
                              src={booking.destination_image}
                              alt={booking.destination_name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=300&h=300&fit=crop';
                              }}
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h3 className="text-xl font-bold mb-2">{booking.destination_name}</h3>
                              <p className="text-gray-400 text-sm">Booking Reference: <span className="text-cyan-400 font-mono">{booking.booking_reference}</span></p>
                            </div>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(booking.payment_status)}
                              <span className={`font-semibold capitalize ${getStatusColor(booking.payment_status)}`}>
                                {booking.payment_status}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div className="flex items-center gap-3 text-sm">
                              <Calendar className="h-5 w-5 text-cyan-400" />
                              <div>
                                <p className="text-gray-400">Check-in</p>
                                <p className="font-semibold">{new Date(booking.check_in_date).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                              <Calendar className="h-5 w-5 text-orange-400" />
                              <div>
                                <p className="text-gray-400">Check-out</p>
                                <p className="font-semibold">{new Date(booking.check_out_date).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                              <User className="h-5 w-5 text-pink-400" />
                              <div>
                                <p className="text-gray-400">Travelers</p>
                                <p className="font-semibold">{booking.number_of_travelers} guests</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                              <DollarSign className="h-5 w-5 text-green-400" />
                              <div>
                                <p className="text-gray-400">Total Amount</p>
                                <p className="font-semibold">${booking.total_amount.toFixed(2)}</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Button 
                              size="sm"
                              onClick={() => viewReceipt(booking)}
                              className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700"
                            >
                              <Printer className="h-4 w-4 mr-2" />
                              View Receipt
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-black/40 backdrop-blur-xl border-gray-800">
                <CardContent className="p-12 text-center">
                  <MapPin className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-semibold mb-2">No Bookings Yet</h3>
                  <p className="text-gray-400 mb-6">Start your journey by exploring our amazing destinations</p>
                  <Button 
                    onClick={() => navigate('/destinations')}
                    className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700"
                  >
                    Explore Destinations
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="profile">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-black/40 backdrop-blur-xl border-gray-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5 text-cyan-400" />
                    Personal Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-400">Email</label>
                    <p className="font-semibold flex items-center gap-2 mt-1">
                      <Mail className="h-4 w-4 text-gray-400" />
                      {user?.email || 'guest@travel-buddy.local'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400">Display Name</label>
                    <p className="font-semibold flex items-center gap-2 mt-1">
                      <User className="h-4 w-4 text-gray-400" />
                      {user?.name || 'Guest User'}
                    </p>
                  </div>
                  <Button 
                    onClick={() => navigate('/profile')}
                    className="w-full bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700"
                  >
                    Edit Profile
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-black/40 backdrop-blur-xl border-gray-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-cyan-400" />
                    Booking Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-cyan-500/10 to-cyan-500/5 border border-cyan-500/20 rounded-lg p-4">
                      <p className="text-3xl font-bold text-cyan-400">{bookings.length}</p>
                      <p className="text-sm text-gray-400 mt-1">Total Bookings</p>
                    </div>
                    <div className="bg-gradient-to-br from-orange-500/10 to-orange-500/5 border border-orange-500/20 rounded-lg p-4">
                      <p className="text-3xl font-bold text-orange-400">
                        {bookings.filter(b => b.payment_status === 'confirmed').length}
                      </p>
                      <p className="text-sm text-gray-400 mt-1">Confirmed</p>
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-pink-500/10 to-pink-500/5 border border-pink-500/20 rounded-lg p-4">
                    <p className="text-3xl font-bold text-pink-400">${calculateTotalSpent().toFixed(2)}</p>
                    <p className="text-sm text-gray-400 mt-1">Total Spent</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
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
                  <svg className="w-5 h-5 text-orange-400 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.585-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/></svg>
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

      {/* Receipt Dialog */}
      <Dialog open={receiptDialogOpen} onOpenChange={setReceiptDialogOpen}>
        <DialogContent className="max-w-4xl w-full">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Booking Receipt</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-cyan-500/10 to-cyan-500/5 border border-cyan-500/20 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Globe className="h-6 w-6 text-cyan-400" />
                  <h3 className="text-lg font-semibold">Travel Buddy</h3>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-400">Booking Reference</p>
                  <p className="font-mono text-cyan-400">{selectedBooking?.booking_reference}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Destination</h4>
                  <p className="text-gray-400 mb-2">📍 {selectedBooking?.destination_name}</p>
                  
                  <h4 className="font-semibold mb-3">Guest Information</h4>
                  <p className="text-gray-400 mb-2">👤 {selectedBooking?.customer_name}</p>
                  <p className="text-gray-400 mb-2">📧 {selectedBooking?.customer_email}</p>
                  <p className="text-gray-400 mb-2">📞 {selectedBooking?.customer_phone}</p>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-3">Dates</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-cyan-400" />
                      <p className="text-gray-400">Check-in: {new Date(selectedBooking?.check_in_date).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-orange-400" />
                      <p className="text-gray-400">Check-out: {new Date(selectedBooking?.check_out_date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  
                  <h4 className="font-semibold mb-3 mt-4">Payment</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-400" />
                      <p className="text-gray-400">Total Amount: ${selectedBooking?.total_amount.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-yellow-400" />
                      <p className="text-gray-400">Status: {selectedBooking?.payment_status}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <Button 
                onClick={printReceipt}
                className="flex-1 bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700"
              >
                <Printer className="h-4 w-4 mr-2" />
                Print Receipt
              </Button>
              
              <Button 
                onClick={downloadReceiptPDF}
                className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
              >
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}