import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Globe, Target, Heart, Shield, Sparkles, Compass, X, Menu } from 'lucide-react';

export default function About() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0F0F1F] text-white">
      <Helmet>
        <title>About Us - Travel Buddy</title>
        <meta name="description" content="Learn about Travel Buddy's mission to make travel accessible and unforgettable. Discover our story, values, and commitment to exceptional service." />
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
              <Button onClick={() => navigate('/about')} variant="ghost" className="text-white">
                About
              </Button>
              <Button onClick={() => navigate('/contact')} variant="ghost" className="text-gray-300 hover:text-white hover:bg-white/10">
                Contact
              </Button>
              <Button onClick={() => navigate('/travel-tips')} variant="ghost" className="text-gray-300 hover:text-white hover:bg-white/10">
                Travel Tips
              </Button>
              <Button onClick={() => navigate('/profile')} variant="ghost" className="text-gray-300 hover:text-white hover:bg-white/10">
                My Trips
              </Button>
              <Button onClick={() => navigate('/profile')} className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700 shadow-lg shadow-orange-500/20">
                Account
              </Button>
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
              <Button onClick={() => { navigate('/about'); setMobileMenuOpen(false); }} variant="ghost" className="w-full justify-start text-white">
                About
              </Button>
              <Button onClick={() => { navigate('/contact'); setMobileMenuOpen(false); }} variant="ghost" className="w-full justify-start text-gray-300 hover:text-white hover:bg-white/10">
                Contact
              </Button>
              <Button onClick={() => { navigate('/travel-tips'); setMobileMenuOpen(false); }} variant="ghost" className="w-full justify-start text-gray-300 hover:text-white hover:bg-white/10">
                Travel Tips
              </Button>
              <Button onClick={() => { navigate('/profile'); setMobileMenuOpen(false); }} variant="ghost" className="w-full justify-start text-gray-300 hover:text-white hover:bg-white/10">
                My Trips
              </Button>
              <div className="border-t border-gray-700 pt-3 mt-3 space-y-2">
                <Button onClick={() => { navigate('/profile'); setMobileMenuOpen(false); }} className="w-full bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700">
                  Account Settings
                </Button>
                <Button onClick={() => { setMobileMenuOpen(false); setMobileMenuOpen(false); }} variant="outline" className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10">
                  Logout
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-block bg-cyan-500/10 backdrop-blur-sm border border-cyan-500/30 px-6 py-2 rounded-full mb-6">
            <span className="text-sm font-semibold text-cyan-300">Your Journey Starts Here</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            About <span className="bg-gradient-to-r from-orange-500 via-pink-500 to-cyan-500 bg-clip-text text-transparent">Travel Buddy</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            We're not just a booking platform—we're your trusted companion in creating unforgettable travel experiences around the world.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="bg-gradient-to-br from-orange-900/20 via-pink-900/20 to-transparent backdrop-blur-xl border-gray-800 hover:border-orange-500/50 transition-all">
              <CardContent className="p-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center mb-6">
                  <Target className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
                <p className="text-gray-300 leading-relaxed">
                  To empower travelers with seamless booking experiences, curated destinations, and personalized service that transforms dreams into reality. We believe every journey should be extraordinary.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-cyan-900/20 via-blue-900/20 to-transparent backdrop-blur-xl border-gray-800 hover:border-cyan-500/50 transition-all">
              <CardContent className="p-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center mb-6">
                  <Compass className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold mb-4">Our Vision</h2>
                <p className="text-gray-300 leading-relaxed">
                  To be the world's most trusted travel companion, connecting people to places and cultures through innovative technology and exceptional experiences that inspire wanderlust.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 px-4 bg-gradient-to-b from-transparent via-gray-900/20 to-transparent">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-12">
            Our <span className="bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent">Core Values</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-black/40 backdrop-blur-xl border-gray-800 hover:border-cyan-500/50 transition-all group">
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-cyan-500/10 border-2 border-cyan-500/30 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <Shield className="h-10 w-10 text-cyan-400" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Trust & Safety</h3>
                <p className="text-gray-400">
                  Your security is our priority. We ensure every booking is protected with secure payments and verified destinations.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-black/40 backdrop-blur-xl border-gray-800 hover:border-orange-500/50 transition-all group">
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-orange-500/10 border-2 border-orange-500/30 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <Heart className="h-10 w-10 text-orange-400" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Passion for Travel</h3>
                <p className="text-gray-400">
                  We love travel as much as you do. Every destination is handpicked to deliver authentic, memorable experiences.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-black/40 backdrop-blur-xl border-gray-800 hover:border-pink-500/50 transition-all group">
              <CardContent className="p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-pink-500/10 border-2 border-pink-500/30 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <Sparkles className="h-10 w-10 text-pink-400" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Innovation</h3>
                <p className="text-gray-400">
                  Cutting-edge technology meets timeless hospitality. We continuously evolve to serve you better.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-2">
                150+
              </div>
              <p className="text-gray-400 font-semibold">Destinations</p>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent mb-2">
                50K+
              </div>
              <p className="text-gray-400 font-semibold">Happy Travelers</p>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent mb-2">
                4.9
              </div>
              <p className="text-gray-400 font-semibold">Average Rating</p>
            </div>
            <div className="text-center">
              <div className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent mb-2">
                24/7
              </div>
              <p className="text-gray-400 font-semibold">Support</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Card className="bg-gradient-to-br from-orange-900/30 via-pink-900/30 to-cyan-900/30 backdrop-blur-xl border-gray-800">
            <CardContent className="p-12">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Ready to Start Your <span className="bg-gradient-to-r from-orange-500 to-cyan-500 bg-clip-text text-transparent">Adventure?</span>
              </h2>
              <p className="text-xl text-gray-300 mb-8">
                Join thousands of travelers who trust Travel Buddy for their journeys worldwide.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={() => navigate('/destinations')}
                  className="bg-gradient-to-r from-orange-600 to-pink-600 hover:from-orange-700 hover:to-pink-700 h-12 px-8 text-lg"
                >
                  Explore Destinations
                </Button>
                <Button
                  onClick={() => navigate('/contact')}
                  variant="outline"
                  className="border-gray-700 hover:bg-white/10 h-12 px-8 text-lg"
                >
                  Contact Us
                </Button>
              </div>
            </CardContent>
          </Card>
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