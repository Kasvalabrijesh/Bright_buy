import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import Header from '@/components/Header';

const Profile = () => {
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  if (!user) {
    navigate('/');
    return null;
  }

  const handleSave = async () => {
    try {
      await updateProfile(formData);
      toast.success('Profile updated successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/40 to-background">
      <Header
        onAuthClick={() => {}}
        onCartClick={() => {}}
        onNotificationClick={() => {}}
        onSearch={() => {}}
      />

      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <Card className="shadow-lg transition-transform duration-300 ease-out hover:shadow-xl hover:-translate-y-0.5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <User className="h-5 w-5 text-primary" />
              </span>
              My Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 animate-slide-up">
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={formData.email} disabled />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 (678) 000-0000"
                />
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="123 Main St, City, ZIP"
                />
              </div>
            </div>

            <Button onClick={handleSave} className="w-full transition-transform duration-200 hover:scale-[1.01]">
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
