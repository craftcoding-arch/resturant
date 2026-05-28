import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getOwnerSession, logoutOwner } from '../../services/ownerService';
import {
  getRestaurantsByOwnerEmail,
  getRestaurantsByOwnerId,
  getItemsByRestaurantId,
  createRestaurant,
  createItem,
  updateItem,
  deleteItem,
  uploadItemImage,
  uploadRestaurantImage,
} from '../../services/restaurantService';

function OwnerDashboard() {
  const [restaurants, setRestaurants] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [restaurantName, setRestaurantName] = useState('');
  const [restaurantArea, setRestaurantArea] = useState('وسط المدينة');
  const [restaurantCategory, setRestaurantCategory] = useState('عربي');
  const [restaurantDescription, setRestaurantDescription] = useState('');
  const [showItemForm, setShowItemForm] = useState(false);
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [notification, setNotification] = useState('');
  const notificationTimeoutRef = useRef(null);
  const [itemDescription, setItemDescription] = useState('');
  const [itemImageFile, setItemImageFile] = useState(null);
  const [itemImagePreview, setItemImagePreview] = useState('');
  const [restaurantLogoFile, setRestaurantLogoFile] = useState(null);
  const [restaurantLogoPreview, setRestaurantLogoPreview] = useState('');
  const [editingItemId, setEditingItemId] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [categories, setCategories] = useState(['عربي', 'سعودي', 'ياباني', 'قهوة وحلويات', 'بحري']);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const session = getOwnerSession();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutOwner();
    navigate('/');
  };

  const handleOpenCategoryModal = () => {
    setShowCategoryModal(true);
    setNewCategory('');
  };

  const handleAddCategory = (event) => {
    event.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed) return;

    if (!categories.includes(trimmed)) {
      setCategories((current) => [...current, trimmed]);
    }
    setNewCategory('');
    setShowCategoryModal(false);
  };

  const handleCloseCategoryModal = () => {
    setShowCategoryModal(false);
    setNewCategory('');
  };

  const showNotification = (message) => {
    setNotification(message);
    if (notificationTimeoutRef.current) {
      clearTimeout(notificationTimeoutRef.current);
    }
    notificationTimeoutRef.current = setTimeout(() => {
      setNotification('');
      notificationTimeoutRef.current = null;
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (notificationTimeoutRef.current) {
        clearTimeout(notificationTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    async function loadOwnerData() {
      try {
        let ownerRestaurants = await getRestaurantsByOwnerId(session.ownerId);

        if (!ownerRestaurants || ownerRestaurants.length === 0) {
          ownerRestaurants = await getRestaurantsByOwnerEmail(session.email);
        }

        setRestaurants(ownerRestaurants || []);

        if (ownerRestaurants.length > 0) {
          const restaurantId = ownerRestaurants[0].objectId;
          const restaurantItems = await getItemsByRestaurantId(restaurantId);
          setItems(restaurantItems || []);
        }
      } catch (err) {
        console.error(err);
        setError('حدث خطأ أثناء تحميل بيانات صاحب المطعم.');
      } finally {
        setLoading(false);
      }
    }

    loadOwnerData();
  }, [session.ownerId, session.email]);

  const handleCreateRestaurant = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const logoUrl = restaurantLogoFile ? await uploadRestaurantImage(restaurantLogoFile) : undefined;
      await createRestaurant({
        name: restaurantName,
        cityArea: restaurantArea,
        category: restaurantCategory,
        description: restaurantDescription,
        ownerId: session.ownerId,
        email: session.email,
        logo: logoUrl,
      });

      setRestaurantName('');
      setRestaurantDescription('');
      setRestaurantLogoFile(null);
      setRestaurantLogoPreview('');
      setShowForm(false);
      const ownerRestaurants = await getRestaurantsByOwnerId(session.ownerId);
      setRestaurants(ownerRestaurants || []);

      if (ownerRestaurants.length > 0) {
        const restaurantId = ownerRestaurants[0].objectId;
        const restaurantItems = await getItemsByRestaurantId(restaurantId);
        setItems(restaurantItems || []);
      }
    } catch (err) {
      console.error(err);
      setError('حدث خطأ أثناء إضافة المطعم. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveItem = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const restaurantId = restaurants[0]?.objectId;
      if (!restaurantId) {
        throw new Error('لم يتم العثور على مطعم خاص بك بعد.');
      }

      const imageUrl = itemImageFile ? await uploadItemImage(itemImageFile) : undefined;
      const itemData = {
        name: itemName,
        price: itemPrice,
        category: itemCategory,
        description: itemDescription,
        restaurantId,
      };

      if (editingItemId) {
        const currentItem = items.find((item) => item.objectId === editingItemId);
        await updateItem(editingItemId, {
          ...itemData,
          image: imageUrl || currentItem?.image,
        });
      } else {
        await createItem({
          ...itemData,
          image: imageUrl,
        });
      }

      setItemName('');
      setItemPrice('');
      setItemCategory('');
      setItemDescription('');
      setItemImageFile(null);
      setItemImagePreview('');
      setShowItemForm(false);
      setEditingItemId(null);

      const restaurantItems = await getItemsByRestaurantId(restaurantId);
      setItems(restaurantItems || []);
      showNotification(editingItemId ? 'تم تعديل الصنف بنجاح' : 'تم إضافة الصنف بنجاح');
    } catch (err) {
      console.error(err);
      setError(editingItemId ? 'حدث خطأ أثناء تحديث الصنف. حاول مرة أخرى.' : 'حدث خطأ أثناء إضافة الصنف. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditItem = (item) => {
    setEditingItemId(item.objectId);
    setItemName(item.name || '');
    setItemPrice(item.price || '');
    setItemCategory(item.category || '');
    setItemDescription(item.description || '');
    setItemImageFile(null);
    setItemImagePreview(item.image || '');
    setShowItemForm(false);
    setShowEditModal(true);
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
    setItemName('');
    setItemPrice('');
    setItemCategory('');
    setItemDescription('');
    setItemImageFile(null);
    setItemImagePreview('');
    setShowItemForm(false);
    setShowEditModal(false);
  };

  const handleCancelAdd = () => {
    setItemName('');
    setItemPrice('');
    setItemCategory('');
    setItemDescription('');
    setItemImageFile(null);
    setItemImagePreview('');
    setShowItemForm(false);
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الصنف؟')) {
      return;
    }

    setError('');
    setLoading(true);

    try {
      await deleteItem(itemId);
      const restaurantId = restaurants[0]?.objectId;
      const restaurantItems = await getItemsByRestaurantId(restaurantId);
      setItems(restaurantItems || []);
      showNotification('تم حذف الصنف بنجاح');
    } catch (err) {
      console.error(err);
      setError('حدث خطأ أثناء حذف الصنف. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="detail-card" style={{ padding: 24, margin: '30px auto', maxWidth: 900 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h2>لوحة صاحب المطعم</h2>
          <p>مرحباً، {session.email || 'صاحب المطعم'}.</p>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button
            className="btn-link"
            type="button"
            onClick={() => {
              if (showItemForm) {
                handleCancelAdd();
              } else {
                setShowItemForm(true);
              }
            }}
          >
            {showItemForm ? 'إلغاء إضافة صنف' : 'إضافة صنف جديد'}
          </button>
          <button className="btn-link" style={{ background: '#e11d48' }} onClick={handleLogout}>
            تسجيل الخروج
          </button>
        </div>
      </div>

      {notification && (
        <div className="toast-message">
          {notification}
        </div>
      )}

      {loading ? (
        <div className="empty-state">
          <h2>جاري التحميل...</h2>
        </div>
      ) : error ? (
        <div className="empty-state">
          <h2>{error}</h2>
        </div>
      ) : (
        <>
          {restaurants.length === 0 ? (
            <div className="empty-state">
              <h2>لم يتم العثور على مطعم مرتبط بك</h2>
              <p>يمكنك إنشاء مطعم جديد الآن أو التواصل مع المشرف لربط حسابك بمطعم موجود.</p>
              <button
                className="btn-link"
                style={{ marginTop: 16 }}
                onClick={() => setShowForm(true)}
              >
                إضافة مطعم جديد
              </button>

              {showForm && (
                <form onSubmit={handleCreateRestaurant} style={{ marginTop: 24 }}>
                  <div className="input-group">
                    <label>اسم المطعم</label>
                    <input
                      type="text"
                      value={restaurantName}
                      onChange={(e) => setRestaurantName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label>الحي</label>
                    <input
                      type="text"
                      value={restaurantArea}
                      onChange={(e) => setRestaurantArea(e.target.value)}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label>التصنيف</label>
                    <input
                      type="text"
                      value={restaurantCategory}
                      onChange={(e) => setRestaurantCategory(e.target.value)}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label>وصف المطعم</label>
                    <input
                      type="text"
                      value={restaurantDescription}
                      onChange={(e) => setRestaurantDescription(e.target.value)}
                    />
                  </div>
                  <div className="input-group">
                    <label>لوغو المطعم</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        setRestaurantLogoFile(file || null);
                        setRestaurantLogoPreview(file ? URL.createObjectURL(file) : '');
                      }}
                    />
                    {restaurantLogoPreview && (
                      <img
                        src={restaurantLogoPreview}
                        alt="معاينة اللوغو"
                        style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 18, marginTop: 12 }}
                      />
                    )}
                  </div>
                  <button type="submit" className="btn-link" style={{ width: '100%' }}>
                    حفظ المطعم
                  </button>
                </form>
              )}
            </div>
          ) : (
            restaurants.map((restaurant) => (
              <div key={restaurant.objectId} className="detail-card">
                <h3>{restaurant.name}</h3>
                <p>{restaurant.description}</p>

                <div className="menu-list">
                  {items.length === 0 ? (
                    <p>لا توجد أصناف مسجلة حالياً.</p>
                  ) : (
                    items.map((item) => (
                      <div key={item.objectId} className="menu-item">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            style={{ width: '100%', borderRadius: 12, marginBottom: 12 }}
                          />
                        )}
                        <h4>{item.name}</h4>
                        <p>{item.description}</p>
                        <span>{item.price} ل.س</span>
                        <div className="menu-item-actions">
                          <button
                            type="button"
                            className="btn-link"
                            style={{ background: '#f59e0b' }}
                            onClick={() => handleEditItem(item)}
                          >
                            تعديل
                          </button>
                          <button
                            type="button"
                            className="btn-link"
                            style={{ background: '#ef4444' }}
                            onClick={() => handleDeleteItem(item.objectId)}
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))
          )}
        </>
      )}

      {showCategoryModal && (
        <div className="dialog-overlay" onClick={handleCloseCategoryModal}>
          <div className="dialog" onClick={(event) => event.stopPropagation()}>
            <div className="dialog-header">
              <h3>إضافة تصنيف جديد</h3>
              <button type="button" className="btn-link" style={{ background: '#6b7280' }} onClick={handleCloseCategoryModal}>
                إغلاق
              </button>
            </div>
            <form onSubmit={handleAddCategory}>
              <div className="input-group">
                <label>اسم التصنيف</label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-link" style={{ width: '100%' }}>
                حفظ التصنيف
              </button>
            </form>
          </div>
        </div>
      )}

      {showItemForm && !showEditModal && (
        <div className="dialog-overlay" onClick={handleCancelAdd}>
          <div className="dialog" onClick={(event) => event.stopPropagation()}>
            <div className="dialog-header">
              <h3>إضافة صنف جديد</h3>
              <button type="button" className="btn-link" style={{ background: '#6b7280' }} onClick={handleCancelAdd}>
                إغلاق
              </button>
            </div>
            <form onSubmit={handleSaveItem}>
              <div className="input-group">
                <label>اسم الصنف</label>
                <input
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  required
                />
              </div>
              <div className="input-group">
                <label>السعر (ليرة سورية)</label>
                <input
                  type="text"
                  placeholder="مثال: 12000"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  required
                />
              </div>
              <div className="input-group">
                <label>صورة الصنف</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setItemImageFile(file);
                    setItemImagePreview(file ? URL.createObjectURL(file) : '');
                  }}
                />
                {itemImagePreview && (
                  <img
                    src={itemImagePreview}
                    alt="معاينة الصنف"
                    style={{ width: '100%', borderRadius: 12, marginTop: 10 }}
                  />
                )}
              </div>
              <div className="input-group">
                <label>التصنيف</label>
                <input
                  type="text"
                  list="item-categories"
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                />
                <datalist id="item-categories">
                  {categories.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </div>
              <div className="input-group">
                <label>الوصف</label>
                <input
                  type="text"
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="submit" className="btn-link" style={{ width: '100%', maxWidth: 220 }}>
                  حفظ الصنف
                </button>
                <button
                  type="button"
                  className="btn-link"
                  style={{ background: '#6b7280', width: '100%', maxWidth: 220 }}
                  onClick={handleCancelAdd}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="dialog-overlay" onClick={handleCancelEdit}>
          <div className="dialog" onClick={(event) => event.stopPropagation()}>
            <div className="dialog-header">
              <h3>تعديل الصنف</h3>
              <button type="button" className="btn-link" style={{ background: '#6b7280' }} onClick={handleCancelEdit}>
                إغلاق
              </button>
            </div>
            <form onSubmit={handleSaveItem}>
              <div className="input-group">
                <label>اسم الصنف</label>
                <input
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  required
                />
              </div>
              <div className="input-group">
                <label>السعر (ليرة سورية)</label>
                <input
                  type="text"
                  placeholder="مثال: 12000"
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  required
                />
              </div>
              <div className="input-group">
                <label>صورة الصنف</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setItemImageFile(file);
                    setItemImagePreview(file ? URL.createObjectURL(file) : '');
                  }}
                />
                {itemImagePreview && (
                  <img
                    src={itemImagePreview}
                    alt="معاينة الصنف"
                    style={{ width: '100%', borderRadius: 12, marginTop: 10 }}
                  />
                )}
              </div>
              <div className="input-group">
                <label>التصنيف</label>
                <input
                  type="text"
                  list="item-categories"
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                />
                <datalist id="item-categories">
                  {categories.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </div>
              <div className="input-group">
                <label>الوصف</label>
                <input
                  type="text"
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button type="submit" className="btn-link" style={{ width: '100%', maxWidth: 220 }}>
                  حفظ التعديل
                </button>
                <button
                  type="button"
                  className="btn-link"
                  style={{ background: '#6b7280', width: '100%', maxWidth: 220 }}
                  onClick={handleCancelEdit}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default OwnerDashboard;
