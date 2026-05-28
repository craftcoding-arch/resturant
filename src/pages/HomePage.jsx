import { useEffect, useState } from 'react';
import { getRestaurants } from '../services/restaurantService';
import RestaurantCard from '../components/RestaurantCard';

function HomePage({ cartCount, openCart }) {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadRestaurants() {
      try {
        const data = await getRestaurants();
        setRestaurants(data || []);
      } catch (err) {
        console.error(err);
        setError('حدث خطأ أثناء تحميل قائمة المطاعم.');
      } finally {
        setLoading(false);
      }
    }

    loadRestaurants();
  }, []);

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <h2>المطاعم</h2>
          <p>اختر المطعم وابدأ بإضافة الأصناف إلى السلة.</p>
        </div>
        <button className="btn-link" type="button" onClick={openCart}>
          السلة ({cartCount})
        </button>
      </div>
      {loading ? (
        <div className="empty-state">
          <h2>جاري تحميل المطاعم...</h2>
        </div>
      ) : error ? (
        <div className="empty-state">
          <h2>{error}</h2>
        </div>
      ) : (
        <div className="cards-grid">
          {restaurants.length > 0 ? (
            restaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.objectId} restaurant={restaurant} />
            ))
          ) : (
            <div className="empty-state">
              <h2>لا توجد مطاعم متاحة حالياً</h2>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default HomePage;
