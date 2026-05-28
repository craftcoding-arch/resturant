import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getRestaurantById, getItemsByRestaurantId } from '../services/restaurantService';

function RestaurantPage({ addToCart, cartCount, openCart }) {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadRestaurant() {
      try {
        const loadedRestaurant = await getRestaurantById(id);
        setRestaurant(loadedRestaurant);

        if (loadedRestaurant) {
          const restaurantItems = await getItemsByRestaurantId(loadedRestaurant.objectId);
          setItems(restaurantItems || []);
        }
      } catch (err) {
        console.error(err);
        setError('حدث خطأ أثناء تحميل بيانات المطعم.');
      } finally {
        setLoading(false);
      }
    }

    loadRestaurant();
  }, [id]);

  if (loading) {
    return (
      <section className="empty-state">
        <h2>جاري تحميل بيانات المطعم...</h2>
      </section>
    );
  }

  if (error || !restaurant) {
    return (
      <section className="empty-state">
        <h2>المطعم غير موجود</h2>
        <p>ربما تم تغيير الرابط أو لم يتم إضافة هذا المطعم بعد.</p>
        <Link className="btn-link" to="/">
          العودة للرئيسية
        </Link>
      </section>
    );
  }

  const handleAddToCart = (menuItem) => {
    addToCart(menuItem, restaurant);
  };

  return (
    <section className="detail-card">
      <div className="cart-header" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {restaurant.logo && (
            <img
              src={restaurant.logo}
              alt={`${restaurant.name} logo`}
              style={{ width: 90, height: 90, objectFit: 'contain', borderRadius: 18, border: '1px solid #e5e7eb', background: 'white' }}
            />
          )}
          <div>
            <h2>{restaurant.name}</h2>
            <div className="badge">{restaurant.category}</div>
          </div>
        </div>
        <button type="button" className="btn-link" onClick={openCart}>
          السلة ({cartCount})
        </button>
      </div>
      {restaurant.image && <img src={restaurant.image} alt={restaurant.name} />}
      <div>
        <p>{restaurant.description}</p>
      </div>

      <div>
        <h3>قائمة الطعام</h3>
        <div className="menu-list">
          {items.length === 0 ? (
            <p>لا توجد أصناف متاحة حالياً لهذا المطعم.</p>
          ) : (
            items.map((menuItem) => (
              <div key={menuItem.objectId} className="menu-item">
                {(menuItem.image || menuItem.photo) && (
                  <img
                    src={menuItem.image || menuItem.photo}
                    alt={menuItem.name}
                    style={{ width: '100%', borderRadius: 12, marginBottom: 12 }}
                  />
                )}
                <h4>{menuItem.name}</h4>
                <p>{menuItem.description || ''}</p>
                <span>{menuItem.price} ريال</span>
                <button
                  type="button"
                  className="btn-link"
                  style={{ width: '100%', marginTop: 12 }}
                  onClick={() => handleAddToCart(menuItem)}
                >
                  أضف إلى السلة
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <Link className="btn-link" to="/">
        ← العودة للمطاعم
      </Link>
    </section>
  );
}

export default RestaurantPage;
