import { Link } from 'react-router-dom';

function RestaurantCard({ restaurant }) {
  return (
    <article className="card">
      {(restaurant.logo || restaurant.image) && (
        <img src={restaurant.logo || restaurant.image} alt={restaurant.name} />
      )}
      <div className="card-body">
        <h3>{restaurant.name}</h3>
        <div className="badge">{restaurant.category}</div>
        <p>{restaurant.description}</p>
        <div className="card-footer">
          <Link className="btn-link" to={`/restaurant/${restaurant.objectId}`}>
            عرض المطعم
          </Link>
        </div>
      </div>
    </article>
  );
}

export default RestaurantCard;
