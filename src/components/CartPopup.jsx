import { useMemo } from 'react';

function CartPopup({
  open,
  onClose,
  cartItems,
  onRemove,
  onQtyChange,
  customerName,
  onNameChange,
  customerAddress,
  onAddressChange,
  customerPhone,
  onPhoneChange,
  onSelectLocation,
  locationMessage,
  canSendOrder,
  buildWhatsAppLink,
  orderNotification,
  onOrderNotify,
}) {
  const total = useMemo(
    () => cartItems.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0),
    [cartItems],
  );

  if (!open) return null;

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog" onClick={(event) => event.stopPropagation()}>
        <div className="dialog-header">
          <h3>سلة الطلب</h3>
          <button type="button" className="btn-link" style={{ background: '#6b7280' }} onClick={onClose}>
            إغلاق
          </button>
        </div>

        {orderNotification && <div className="toast-message">{orderNotification}</div>}

        {cartItems.length === 0 ? (
          <p>السلة فارغة. أضف أصنافاً من صفحة المطعم.</p>
        ) : (
          cartItems.map((item) => (
            <div key={`${item.objectId}-${item.restaurantId}`} className="cart-item">
              <div>
                <strong>{item.name}</strong>
                <p style={{ margin: 6, color: '#475569' }}>
                  {item.restaurantName}
                </p>
                <p>{item.price} ل.س</p>
              </div>
              <div className="cart-quantity">
                <button type="button" onClick={() => onQtyChange(item.objectId, -1)}>-</button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => onQtyChange(item.objectId, 1)}>+</button>
              </div>
              <button
                type="button"
                className="btn-link"
                style={{ background: '#ef4444', minWidth: 'auto' }}
                onClick={() => onRemove(item.objectId)}
              >
                حذف
              </button>
            </div>
          ))
        )}

        <div className="input-group">
          <label>الاسم</label>
          <input type="text" value={customerName} onChange={(e) => onNameChange(e.target.value)} />
        </div>
        <div className="input-group">
          <label>العنوان</label>
          <input type="text" value={customerAddress} onChange={(e) => onAddressChange(e.target.value)} />
        </div>
        <button type="button" className="btn-link" style={{ width: '100%', background: '#f59e0b' }} onClick={onSelectLocation}>
          تحديد موقع
        </button>
        {locationMessage && <p style={{ marginTop: 8, color: '#0f766e' }}>{locationMessage}</p>}
        <div className="input-group">
          <label>رقم الهاتف</label>
          <input type="text" value={customerPhone} onChange={(e) => onPhoneChange(e.target.value)} placeholder="099XXXXXXX" />
        </div>
        <div className="cart-summary" style={{ marginTop: 16, marginBottom: 16 }}>
          <strong>المجموع:</strong> {total} ل.س
        </div>
        <a
          className="btn-link"
          style={{ width: '100%', textAlign: 'center', background: canSendOrder ? '#22c55e' : '#94a3b8' }}
          href={canSendOrder ? buildWhatsAppLink() : '#'}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => {
            if (!canSendOrder) {
              e.preventDefault();
              onOrderNotify('يرجى ملء الاسم، العنوان، رقم الهاتف وإضافة صنف واحد على الأقل.');
            }
          }}
        >
          اتمام الطلب عبر واتساب
        </a>
      </div>
    </div>
  );
}

export default CartPopup;
