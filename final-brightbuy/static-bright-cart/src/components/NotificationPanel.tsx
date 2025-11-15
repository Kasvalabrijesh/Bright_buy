import { useState, useEffect } from 'react';
import { X, Package, Truck, CheckCircle, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';

interface Notification {
  id: number;
  userId: number;
  type: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

interface NotificationPanelProps {
  open: boolean;
  onClose: () => void;
}

const NotificationPanel = ({ open, onClose }: NotificationPanelProps) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (user && open) {
      loadNotifications();
    }
  }, [user, open]);

  const loadNotifications = async () => {
    try {
      const data = await api.getNotifications();
      const mapped: Notification[] = data.map((n: any) => ({
        id: n.notification_id,
        userId: n.user_id,
        type: n.type || 'info',
        title: n.title,
        message: n.message,
        date: n.Created_at,
        read: !!n.Is_read,
      }));
      setNotifications(mapped);
    } catch {
      setNotifications([]);
    }
  };

  const markAsRead = async (notificationId: number) => {
    await api.markNotificationRead(notificationId);
    loadNotifications();
  };

  const markAllAsRead = async () => {
    for (const n of notifications) {
      if (!n.read) await api.markNotificationRead(n.id).catch(() => {});
    }
    loadNotifications();
  };

  const clearAllNotifications = async () => {
    for (const n of notifications) {
      await api.deleteNotification(n.id).catch(() => {});
    }
    setNotifications([]);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'order_confirmed':
        return <Package className="h-5 w-5 text-primary" />;
      case 'order_shipped':
        return <Truck className="h-5 w-5 text-accent" />;
      case 'order_delivered':
        return <CheckCircle className="h-5 w-5 text-success" />;
      case 'order_cancelled':
        return <X className="h-5 w-5 text-destructive" />;
      default:
        return <Bell className="h-5 w-5 text-muted-foreground" />;
    }
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between">
            <span>Notifications</span>
            {notifications.length > 0 && (
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={markAllAsRead}>
                  Mark all read
                </Button>
                <Button variant="ghost" size="sm" onClick={clearAllNotifications}>
                  Clear all
                </Button>
              </div>
            )}
          </SheetTitle>
        </SheetHeader>

        <ScrollArea className="h-[calc(100vh-8rem)] mt-6">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Bell className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No notifications yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 rounded-lg border ${
                    notification.read ? 'bg-background' : 'bg-muted/50'
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 mt-1">{getIcon(notification.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-semibold text-sm">{notification.title}</h4>
                        {!notification.read && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => markAsRead(notification.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(notification.date).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
};

export default NotificationPanel;
