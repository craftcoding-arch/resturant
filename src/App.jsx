import { useEffect, useRef, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import RestaurantPage from './pages/RestaurantPage';
import NotFoundPage from './pages/NotFoundPage';
import CartPopup from './components/CartPopup';

const CART_STORAGE_KEY = 'city-restaurants-cart';

function App() {
  const [cartItems, setCartItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [locationMessage, setLocationMessage] = useState('');
  const [orderNotification, setOrderNotification] = useState('');
  const notificationTimeoutRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    return () => {
      if (notificationTimeoutRef.current) {
        clearTimeout(notificationTimeoutRef.current);
      }
    };
  }, []);

  const handleCartOpenToggle = () => {
    setCartOpen((current) => !current);
  };

  const handleAddToCart = (menuItem, restaurant) => {
    setCartItems((current) => {
      const existing = current.find((item) => item.objectId === menuItem.objectId);
      if (existing) {
        return current.map((item) =>
          item.objectId === menuItem.objectId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [
        ...current,
        {
          ...menuItem,
          quantity: 1,
          restaurantId: restaurant.objectId,
          restaurantName: restaurant.name,
        },
      ];
    });
    setOrderNotification('تمت إضافة الصنف إلى السلة');
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
    }
    notificationTimeoutRef.current = setTimeout(() => {
      setOrderNotification('');
      notificationTimeoutRef.current = null;
    }, 2500);
  };

  const handleRemoveCartItem = (itemId) => {
    setCartItems((current) => current.filter((item) => item.objectId !== itemId));
  };

  const handleUpdateQuantity = (itemId, delta) => {
    setCartItems((current) =>
      current
        .map((item) =>
          item.objectId === itemId
            ? { ...item, quantity: Math.max(1, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleSelectLocation = () => {
    if (!navigator.geolocation) {
      setLocationMessage('المتصفح لا يدعم تحديد الموقع');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`;
        setCustomerAddress(coords);
        setLocationMessage('تم تحديد موقعك بنجاح');
      },
      () => {
        setLocationMessage('تعذر تحديد الموقع. تأكد من سماح المتصفح.');
      },
    );
  };

  const buildWhatsAppLink = () => {
    const phone = '963994817003';
    const lines = [];
    lines.push('طلب عبر موقع المطعم');
    lines.push(`الاسم: ${customerName}`);
    lines.push(`العنوان: ${customerAddress}`);
    lines.push(`رقم الهاتف: ${customerPhone}`);
    lines.push('المنتجات:');
    cartItems.forEach((item) => {
      lines.push(`- ${item.restaurantName}: ${item.name} x ${item.quantity} = ${item.price}`);
    });
    const total = cartItems.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0);
    lines.push(`المجموع: ${total}`);
    const message = encodeURIComponent(lines.join('\n'));
    return `https://wa.me/${phone}?text=${message}`;
  };

  const canSendOrder = cartItems.length > 0 && customerName.trim() && customerAddress.trim() && customerPhone.trim();

  return (
    <div className="app">
      <main>
        <Routes>
          <Route
            path="/"
            element={<HomePage cartCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)} openCart={handleCartOpenToggle} />}
          />
          <Route
            path="/restaurant/:id"
            element={
              <RestaurantPage
                addToCart={handleAddToCart}
                cartCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                openCart={handleCartOpenToggle}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      {orderNotification && !cartOpen && (
        <div className="toast-message">{orderNotification}</div>
      )}

      <CartPopup
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cartItems={cartItems}
        onRemove={handleRemoveCartItem}
        onQtyChange={handleUpdateQuantity}
        customerName={customerName}
        onNameChange={setCustomerName}
        customerAddress={customerAddress}
        onAddressChange={setCustomerAddress}
        customerPhone={customerPhone}
        onPhoneChange={setCustomerPhone}
        onSelectLocation={handleSelectLocation}
        locationMessage={locationMessage}
        canSendOrder={canSendOrder}
        buildWhatsAppLink={buildWhatsAppLink}
        orderNotification={orderNotification}
        onOrderNotify={setOrderNotification}
      />
    </div>
  );
}

export default App;
