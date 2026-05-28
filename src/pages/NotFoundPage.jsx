import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <section className="empty-state">
      <h2>هذه الصفحة غير متوفرة</h2>
      <p>الرابط الذي فتحته غير صحيح. يمكنك العودة إلى الصفحة الرئيسية.</p>
      <Link className="btn-link" to="/">
        العودة للرئيسية
      </Link>
    </section>
  );
}

export default NotFoundPage;
