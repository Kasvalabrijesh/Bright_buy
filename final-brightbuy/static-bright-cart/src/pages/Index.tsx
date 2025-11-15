import { useState, useMemo } from 'react';
import { Zap, Shield, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Header from '@/components/Header';
import ProductCard from '@/components/ProductCard';
import AuthModal from '@/components/AuthModal';
import CartSidebar from '@/components/CartSidebar';
import NotificationPanel from '@/components/NotificationPanel';
import Footer from '@/components/Footer';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { MOCK_PRODUCTS, CATEGORIES, Product } from '@/data/products';
import { api, resolveImageUrl } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import sale1 from '@/assets/sales1.png';
const SLIDE_IMAGES = [
  {
    src: sale1,
    alt: 'Christmas Sales',
  },
  {
    src: 'https://source.unsplash.com/1600x600/?winter,sale,shopping',
    alt: 'Winter Sales',
  },
  {
    src: 'https://source.unsplash.com/1600x600/?trending,products,2025,technology',
    alt: 'Trending Products 2025',
  },
];


const Index = () => {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('cat') || 'All';
  const initialQuery = searchParams.get('q') || '';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const { user } = useAuth();

  const { data: productsData } = useQuery<Product[]>({
    queryKey: ['products'],
    queryFn: async () => {
      try {
        const backendProducts = await api.getProducts();
        const mapped: Product[] = backendProducts.map((p: any) => ({
          id: String(p.id),
          name: p.name,
          price: p.price,
          image: resolveImageUrl(p.image_url || ''),
          category: p.category || 'All',
          description: p.description || '',
          rating: typeof p.rating === 'number' ? p.rating : 0,
          reviews: 0,
          inStock: !!p.in_stock,
          isVisible: p.is_visible !== false,
        }));
        localStorage.setItem('brightbuy_products', JSON.stringify(mapped));
        return mapped;
      } catch (e: any) {
        toast.warning(e?.message || 'Failed to load products');
        return [];
      }
    },
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });

  const products = productsData || [];
  const filteredProducts = useMemo(() => {
    return products
      .filter(p => p.isVisible !== false)
      .filter(product => {
        const matchesCategory =
          selectedCategory === 'All' ||
          (product.category || '').toLowerCase() === selectedCategory.toLowerCase();
        const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
      });
  }, [products, selectedCategory, searchQuery]);

  const scrollToProducts = () => {
    const productsSection = document.getElementById('products');
    if (productsSection) {
      productsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Get real trending products from admin-added products
  const trendingProducts = products.slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      <Header
        onAuthClick={() => setAuthModalOpen(true)}
        onCartClick={() => setCartOpen(true)}
        onNotificationClick={() => setNotificationOpen(true)}
        onSearch={(q) => {
          setSearchQuery(q);
          const next = new URLSearchParams(searchParams);
          if (q) next.set('q', q);
          else next.delete('q');
          setSearchParams(next);
        }}
      />

      {/* Festival Offers Carousel */}
      <section className="py-12 px-4 bg-muted/30">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">Festival Offers</h2>
          <Carousel className="w-full max-w-5xl mx-auto">
            <CarouselContent>
              {SLIDE_IMAGES.map((slide, idx) => (
                <CarouselItem key={idx}>
                  <div className="relative h-64 md:h-80 rounded-lg overflow-hidden">
                    <img src={slide.src} alt={slide.alt} className="w-full h-full object-cover" />
                    <div className="absolute bottom-2 left-2 bg-black/50 text-white px-3 py-1 rounded">
                      {slide.alt}
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </section>

      {/* Trending Products */}
      <section className="py-16 px-4 border-b">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">Trending Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {trendingProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAuthRequired={() => setAuthModalOpen(true)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 border-b">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center animate-slide-up">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Fast Delivery</h3>
              <p className="text-muted-foreground">Get your orders delivered in 2-3 business days</p>
            </div>
            <div className="text-center animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Secure Payment</h3>
              <p className="text-muted-foreground">Your transactions are safe and encrypted</p>
            </div>
            <div className="text-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="h-8 w-8 text-success" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Free Returns</h3>
              <p className="text-muted-foreground">30-day return policy on all products</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-8 px-4 border-b bg-muted/30">
        <div className="container mx-auto">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {CATEGORIES.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? 'default' : 'outline'}
                onClick={() => {
                  setSelectedCategory(category);
                  const next = new URLSearchParams(searchParams);
                  next.set('cat', category);
                  if (!searchQuery) next.delete('q');
                  setSearchParams(next);
                }}
                className="whitespace-nowrap"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section id="products" className="py-16 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold mb-8">
            {selectedCategory === 'All' ? 'Featured Products' : selectedCategory}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onAuthRequired={() => setAuthModalOpen(true)}
              />
            ))}
          </div>
          {filteredProducts.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              <p>No products match your filters.</p>
              <div className="mt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                    const next = new URLSearchParams(searchParams);
                    next.set('cat', 'All');
                    next.delete('q');
                    setSearchParams(next);
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} />
      <NotificationPanel open={notificationOpen} onClose={() => setNotificationOpen(false)} />
      <Footer />
    </div>
  );
};

export default Index;
