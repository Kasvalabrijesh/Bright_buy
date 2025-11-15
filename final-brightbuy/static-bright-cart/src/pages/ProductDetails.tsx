import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, Heart, ShoppingCart, Truck, Shield, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Product } from '@/data/products';
import { api, resolveImageUrl } from '@/lib/api';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const { user } = useAuth();

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const numId = Number(id);
        const p = await api.getProduct(numId);
        const mapped: Product = {
          id: String(p.id),
          name: p.name,
          price: p.price,
          image: resolveImageUrl(p.image_url || ''),
          category: p.category || 'All',
          description: p.description || '',
          rating: typeof p.rating === 'number' ? p.rating : 0,
          reviews: 0,
          inStock: !!p.in_stock,
        };
        setProduct(mapped);
      } catch (e) {
        const savedProducts = localStorage.getItem('brightbuy_products');
        const products = savedProducts ? JSON.parse(savedProducts) : [];
        const foundProduct = products.find((p: Product) => p.id === id);
        setProduct(foundProduct || null);
      }
    };
    loadProduct();
  }, [id]);

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Header onAuthClick={() => {}} onCartClick={() => {}} onNotificationClick={() => {}} onSearch={() => {}} />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">Product not found</h1>
          <Button onClick={() => navigate('/')}>Back to Home</Button>
        </div>
        <Footer />
      </div>
    );
  }

  const handleAddToCart = () => {
    if (!user) {
      toast({
        title: "Please login",
        description: "You need to be logged in to add items to cart",
        variant: "destructive",
      });
      return;
    }
    // Add product to cart multiple times based on quantity
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    toast({
      title: "Added to cart",
      description: `${quantity} x ${product.name} added to your cart`,
    });
  };

  const handleWishlistToggle = () => {
    if (!user) {
      toast({
        title: "Please login",
        description: "You need to be logged in to use wishlist",
        variant: "destructive",
      });
      return;
    }
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      toast({ title: "Removed from wishlist" });
    } else {
      addToWishlist(product);
      toast({ title: "Added to wishlist" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header onAuthClick={() => {}} onCartClick={() => {}} onNotificationClick={() => {}} onSearch={() => {}} />
      
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Product Image */}
          <div className="rounded-lg overflow-hidden bg-muted/30 p-8">
            <img
              src={product.image || (product as any).image_url}
              alt={product.name}
              className="w-full h-auto object-contain max-h-[500px]"
            />
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <Badge className="mb-2">{product.category}</Badge>
              <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center">
                  <Star className="h-5 w-5 fill-warning text-warning mr-1" />
                  <span className="font-semibold">{product.rating}</span>
                  <span className="text-muted-foreground ml-2">({product.reviews} reviews)</span>
                </div>
                {product.inStock ? (
                  <Badge variant="outline" className="border-success text-success">In Stock</Badge>
                ) : (
                  <Badge variant="outline" className="border-destructive text-destructive">Out of Stock</Badge>
                )}
              </div>
              <p className="text-4xl font-bold text-primary mb-4">
                ${product.price.toFixed(2)}
              </p>
              <p className="text-muted-foreground text-lg leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <label className="font-semibold">Quantity:</label>
              <div className="flex items-center border rounded-md">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  -
                </Button>
                <span className="px-6 py-2 font-semibold">{quantity}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Button
                size="lg"
                className="flex-1"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to Cart
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleWishlistToggle}
              >
                <Heart
                  className={`h-5 w-5 ${isInWishlist(product.id) ? 'fill-current text-destructive' : ''}`}
                />
              </Button>
            </div>

            {/* Features */}
            <div className="border-t pt-6 space-y-4">
              <div className="flex items-center gap-3">
                <Truck className="h-5 w-5 text-primary" />
                <span>Free delivery on orders over $50</span>
              </div>
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-primary" />
                <span>Secure payment & data protection</span>
              </div>
              <div className="flex items-center gap-3">
                <RefreshCw className="h-5 w-5 text-primary" />
                <span>30-day return policy</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ProductDetails;
