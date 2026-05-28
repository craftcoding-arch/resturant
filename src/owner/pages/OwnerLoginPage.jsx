import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginOwner, setOwnerSession } from '../../services/ownerService';

function OwnerLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await loginOwner(email, password);
      setOwnerSession(user);
      navigate('/dashboard');
    } catch (err) {
      setError('بيانات الدخول غير صحيحة أو حدث خطأ في الاتصال.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="detail-card" style={{ maxWidth: 420, margin: '40px auto' }}>
      <h2>دخول صاحب المطعم</h2>
      <p>استخدم بريدك الإلكتروني وكلمة المرور للوصول إلى لوحة الصاحب.</p>

      <form onSubmit={handleLogin}>
        <div className="input-group">
          <label>البريد الإلكتروني</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="example@mail.com"
          />
        </div>
        <div className="input-group">
          <label>كلمة المرور</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn-link" style={{ width: '100%', textAlign: 'center' }}>
          {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
        </button>

        {error && <p style={{ color: '#e74c3c', marginTop: 16 }}>{error}</p>}
      </form>
    </section>
  );
}

export default OwnerLoginPage;
