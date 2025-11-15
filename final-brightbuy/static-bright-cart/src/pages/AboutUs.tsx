import { Users, Target, Award } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AuthModal from '@/components/AuthModal';
import CartSidebar from '@/components/CartSidebar';
import NotificationPanel from '@/components/NotificationPanel';
import { useState } from 'react';

const AboutUs = () => {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="min-h-screen bg-background">
      <Header
        onAuthClick={() => setAuthModalOpen(true)}
        onCartClick={() => setCartOpen(true)}
        onNotificationClick={() => setNotificationOpen(true)}
        onSearch={setSearchQuery}
      />

      <section className="py-16 px-4">
        <div className="container mx-auto">
          <h1 className="text-4xl font-bold mb-8 text-center">About Us</h1>
          <p className="text-lg text-muted-foreground text-center max-w-3xl mx-auto mb-16">
            At BrightBuy, we're passionate about bringing you the best products at unbeatable prices. 
            Our commitment to quality and customer satisfaction drives everything we do.
          </p>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="text-center animate-slide-up">
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Our Mission</h3>
                <p className="text-muted-foreground">
                  To provide quality products at affordable prices while delivering exceptional customer service.
                </p>
              </CardContent>
            </Card>
            <Card className="text-center animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="h-8 w-8 text-accent" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Our Vision</h3>
                <p className="text-muted-foreground">
                  To become the most trusted online shopping destination for customers worldwide.
                </p>
              </CardContent>
            </Card>
            <Card className="text-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <CardContent className="pt-6">
                <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="h-8 w-8 text-success" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Our Values</h3>
                <p className="text-muted-foreground">
                  Quality, integrity, and customer satisfaction are at the heart of everything we do.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} />
      <NotificationPanel open={notificationOpen} onClose={() => setNotificationOpen(false)} />
      <Footer />
    </div>
  );
};

export default AboutUs;
