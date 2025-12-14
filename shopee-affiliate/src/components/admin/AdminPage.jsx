import { useState, useEffect, useRef, useCallback } from 'react'
import { 
  ShoppingBag, Plus, Trash2, Edit2, LogOut, LogIn, 
  Eye, BarChart3, Package, TrendingUp, Save, X 
} from 'lucide-react'
import { MOCKAPI_URL, ADMIN_EMAIL, APP_NAME, GOOGLE_CLIENT_ID } from '../../config/config'

function AdminPage() {
  const [products, setProducts] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const googleButtonRef = useRef(null);
  const [googleAvailable, setGoogleAvailable] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    affiliateLink: '',
    imageUrl: '',
    price: '',
    commission: ''
  });

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(MOCKAPI_URL);
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error('Lỗi tải sản phẩm:', error);
      alert('Lỗi tải dữ liệu!');
    }
    setIsLoading(false);
  };
  // Decode a JWT token (base64url) to get the payload
  const decodeJwt = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (err) {
      console.error('Failed to decode JWT', err);
      return null;
    }
  };

  // Callback when Google returns credential
  const handleCredentialResponse = useCallback((response) => {
    const payload = decodeJwt(response.credential);
    if (!payload) {
      alert('Không thể đăng nhập bằng Google.');
      return;
    }

    // Client-side validation
    if (payload.aud && GOOGLE_CLIENT_ID && payload.aud !== GOOGLE_CLIENT_ID) {
      console.warn('Token audience mismatch', payload.aud, 'expected', GOOGLE_CLIENT_ID);
      alert('Token không hợp lệ (aud mismatch). Vui lòng kiểm tra cấu hình Google Client ID.');
      return;
    }

    if (payload.exp && (payload.exp * 1000) < Date.now()) {
      alert('Token đã hết hạn. Vui lòng thử đăng nhập lại.');
      return;
    }

    if (payload.email_verified === false) {
      alert('Email chưa được xác minh bởi Google. Vui lòng sử dụng một tài khoản đã xác minh.');
      return;
    }

    const email = payload.email;
    if (email === ADMIN_EMAIL) {
      setIsAdmin(true);
      setUserEmail(email);
      localStorage.setItem('adminEmail', email);
      // If auto-select was enabled, disable it so users can switch accounts later
      if (window.google && window.google.accounts && window.google.accounts.id && window.google.accounts.id.disableAutoSelect) {
        window.google.accounts.id.disableAutoSelect();
      }
      // Fetch products after logging in
      fetchProducts();
      alert('✅ Đăng nhập thành công!');
    } else {
      alert('❌ Tài khoản không phải admin.');
    }
  }, []);

  // Run once on mount: check login status and fetch products if admin
  useEffect(() => {
    const savedEmail = localStorage.getItem('adminEmail');
    if (savedEmail === ADMIN_EMAIL) {
      // Defer state updates to avoid synchronous setState inside effect
      setTimeout(() => {
        setIsAdmin(true);
        setUserEmail(savedEmail);
        // fetch products after confirming admin
        fetchProducts();
      }, 0);
    }

    // Load Google Identity Services script and initialize button
    const loadGoogleScript = () => {
      return new Promise((resolve, reject) => {
        if (window.google && window.google.accounts && window.google.accounts.id) return resolve();
        const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
        if (existing) {
          existing.addEventListener('load', resolve);
          existing.addEventListener('error', reject);
          return;
        }
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
    };

    loadGoogleScript()
      .then(() => {
        if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.includes('YOUR_GOOGLE_CLIENT_ID')) {
          console.warn('GOOGLE_CLIENT_ID not set in config. Google Sign-In will not be initialized.');
          return;
        }
        if (window.google && window.google.accounts && window.google.accounts.id) {
          window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleCredentialResponse,
            auto_select: false
          });

          setGoogleAvailable(true);

          // Render a Google button into our ref (if the ref exists)
          if (googleButtonRef.current) {
            window.google.accounts.id.renderButton(googleButtonRef.current, {
              theme: 'outline',
              size: 'large',
              width: '100%'
            });
          }
        }
      })
      .catch((err) => {
        console.warn('Failed to load Google Identity Services script', err);
      });
  }, [handleCredentialResponse]);

  const handleGoogleLogin = () => {
    if (googleAvailable) {
      // Show prompt / One Tap (if available)
      window.google.accounts.id.prompt();
    } else if (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.includes('YOUR_GOOGLE_CLIENT_ID')) {
      alert('GOOGLE_CLIENT_ID chưa được cấu hình. Vui lòng thêm Client ID vào `src/config/config.js` và khởi động lại dev server.');
    } else {
      alert('Google Sign-In chưa sẵn sàng. Vui lòng thử lại sau.');
    }
  };

  // Dev fallback: allow login by entering email (useful during development)
  const handleDevLogin = () => {
    const email = prompt('Nhập email admin của bạn (Dev only):');
    if (email === ADMIN_EMAIL) {
      setIsAdmin(true);
      setUserEmail(email);
      localStorage.setItem('adminEmail', email);
      alert('✅ (Dev) Đăng nhập thành công!');
    } else {
      alert('❌ Email không hợp lệ! Chỉ admin mới có thể đăng nhập.');
    }
  };

  const handleLogout = () => {
    if (window.confirm('Bạn có chắc muốn đăng xuất?')) {
      setIsAdmin(false);
      setUserEmail('');
      localStorage.removeItem('adminEmail');
      setShowAddForm(false);
      setEditingProduct(null);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.description || !formData.affiliateLink || !formData.imageUrl || !formData.price) {
      alert('⚠️ Vui lòng điền đầy đủ thông tin bắt buộc (*)');
      return;
    }

    setIsLoading(true);
    try {
      if (editingProduct) {
        await fetch(`${MOCKAPI_URL}/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        alert('✅ Cập nhật sản phẩm thành công!');
      } else {
        await fetch(MOCKAPI_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        alert('✅ Thêm sản phẩm mới thành công!');
      }
      
      fetchProducts();
      resetForm();
    } catch (error) {
      console.error('Lỗi:', error);
      alert('❌ Có lỗi xảy ra! Vui lòng thử lại.');
    }
    setIsLoading(false);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      affiliateLink: product.affiliateLink,
      imageUrl: product.imageUrl,
      price: product.price,
      commission: product.commission || ''
    });
    setShowAddForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Bạn có chắc muốn xóa sản phẩm "${name}"?`)) return;
    
    setIsLoading(true);
    try {
      await fetch(`${MOCKAPI_URL}/${id}`, {
        method: 'DELETE'
      });
      fetchProducts();
      alert('✅ Xóa sản phẩm thành công!');
    } catch (error) {
      console.error('Lỗi:', error);
      alert('❌ Có lỗi xảy ra khi xóa!');
    }
    setIsLoading(false);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      affiliateLink: '',
      imageUrl: '',
      price: '',
      commission: ''
    });
    setShowAddForm(false);
    setEditingProduct(null);
  };

  // Login Screen
  if (!isAdmin) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(to bottom right, #eff6ff, #e0e7ff)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem'
      }}>
        <div style={{
          background: 'white',
          borderRadius: '1rem',
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
          padding: '2rem',
          maxWidth: '28rem',
          width: '100%'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{
              display: 'inline-block',
              padding: '1rem',
              background: '#dbeafe',
              borderRadius: '9999px',
              marginBottom: '1rem'
            }}>
              <ShoppingBag style={{ color: '#2563eb' }} size={48} />
            </div>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '0.5rem' }}>
              Admin Panel
            </h1>
            <p style={{ color: '#6b7280' }}>{APP_NAME}</p>
          </div>
          
          <div style={{ width: '100%' }}>
            {/* Google button will render here when script initialized */}
            <div ref={googleButtonRef} />

            {/* If GOOGLE_CLIENT_ID isn't configured, show instruction & dev fallback */}
            {(!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID.includes('YOUR_GOOGLE_CLIENT_ID')) && (
              <div style={{ marginTop: '1rem', padding: '0.75rem', borderRadius: '0.5rem', background: '#fffbeb', border: '1px solid #fef3c7', color: '#92400e' }}>
                <p style={{ margin: 0, fontSize: '0.95rem' }}><strong>Chú ý:</strong> `GOOGLE_CLIENT_ID` chưa được cài đặt. Để bật đăng nhập bằng Google, tạo Google OAuth Client ID và cập nhật <code>src/config/config.js</code>.</p>
                <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem' }}>
                  Hướng dẫn: <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer" style={{ color: '#92400e', textDecoration: 'underline' }}>Google Cloud Console → Credentials</a> (Authorized JavaScript origins: e.g. http://localhost:5173)
                </p>
                <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={handleDevLogin}
                    style={{ padding: '0.5rem 0.75rem', background: '#2563eb', color: 'white', borderRadius: '0.5rem', border: 'none', cursor: 'pointer' }}
                  >Đăng nhập (Dev)</button>
                </div>
              </div>
            )}

            {/* Fallback / trigger for prompt if needed */}
            <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
              <button
                onClick={handleGoogleLogin}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1.5rem',
                  background: '#2563eb',
                  color: 'white',
                  borderRadius: '0.75rem',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '1.125rem',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  transition: 'background 0.3s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#1d4ed8'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#2563eb'}
              >
                <LogIn size={24} />
                Đăng Nhập Admin
              </button>
            </div>
          </div>
          
          <div style={{
            textAlign: 'center',
            fontSize: '0.875rem',
            color: '#6b7280',
            paddingTop: '1rem',
            marginTop: '1rem',
            borderTop: '1px solid #e5e7eb'
          }}>
            <p>Chỉ tài khoản admin được phép truy cập</p>
          </div>
        </div>
      </div>
    );
  }

  // Admin Dashboard
  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb' }}>
      {/* Admin Header */}
      <header style={{
        background: 'white',
        boxShadow: '0 1px 3px 0 rgba(0,0,0,0.1)',
        borderBottom: '4px solid #2563eb',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '0.5rem', background: '#dbeafe', borderRadius: '0.5rem' }}>
                <ShoppingBag style={{ color: '#2563eb' }} size={32} />
              </div>
              <div>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1f2937' }}>Admin Panel</h1>
                <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Quản lý sản phẩm affiliate</p>
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Xin chào,</p>
                <p style={{ fontWeight: '600', color: '#1f2937' }}>{userEmail}</p>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  transition: 'background 0.3s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#dc2626'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#ef4444'}
              >
                <LogOut size={18} />
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          <div style={{
            background: 'linear-gradient(to bottom right, #3b82f6, #2563eb)',
            borderRadius: '0.75rem',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            padding: '1.5rem',
            color: 'white'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ color: '#bfdbfe', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Tổng sản phẩm</p>
                <h3 style={{ fontSize: '2.25rem', fontWeight: 'bold' }}>{products.length}</h3>
              </div>
              <Package style={{ opacity: 0.8 }} size={48} />
            </div>
          </div>
          
          <div style={{
            background: 'linear-gradient(to bottom right, #10b981, #059669)',
            borderRadius: '0.75rem',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            padding: '1.5rem',
            color: 'white'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ color: '#a7f3d0', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Đang hoạt động</p>
                <h3 style={{ fontSize: '2.25rem', fontWeight: 'bold' }}>{products.length}</h3>
              </div>
              <TrendingUp style={{ opacity: 0.8 }} size={48} />
            </div>
          </div>
          
          <div style={{
            background: 'linear-gradient(to bottom right, #f97316, #ea580c)',
            borderRadius: '0.75rem',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            padding: '1.5rem',
            color: 'white'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ color: '#fed7aa', fontSize: '0.875rem', marginBottom: '0.25rem' }}>Quản lý</p>
                <h3 style={{ fontSize: '2.25rem', fontWeight: 'bold' }}>100%</h3>
              </div>
              <BarChart3 style={{ opacity: 0.8 }} size={48} />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          <button
            onClick={() => {
              setShowAddForm(!showAddForm);
              if (showAddForm) resetForm();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              background: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              fontWeight: '600',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
              transition: 'background 0.3s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#1d4ed8'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#2563eb'}
          >
            {showAddForm ? <X size={20} /> : <Plus size={20} />}
            {showAddForm ? 'Đóng Form' : 'Thêm Sản Phẩm Mới'}
          </button>
        </div>

        {/* Add/Edit Form */}
        {showAddForm && (
          <div style={{
            background: 'white',
            borderRadius: '0.75rem',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            padding: '1.5rem',
            marginBottom: '2rem',
            borderLeft: '4px solid #2563eb'
          }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1f2937' }}>
              {editingProduct ? '✏️ Chỉnh Sửa Sản Phẩm' : '➕ Thêm Sản Phẩm Mới'}
            </h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                  Tên sản phẩm <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="VD: Áo thun nam basic"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '2px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    outline: 'none',
                    transition: 'border 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                  Giá bán <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="VD: 299.000đ"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '2px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    outline: 'none',
                    transition: 'border 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                  Link Affiliate Shopee <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="url"
                  name="affiliateLink"
                  value={formData.affiliateLink}
                  onChange={handleInputChange}
                  placeholder="https://shope.ee/..."
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '2px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    outline: 'none',
                    transition: 'border 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                  URL Hình ảnh <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="url"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                  placeholder="https://..."
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '2px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    outline: 'none',
                    transition: 'border 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                  Hoa hồng
                </label>
                <input
                  type="text"
                  name="commission"
                  value={formData.commission}
                  onChange={handleInputChange}
                  placeholder="VD: 5%"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '2px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    outline: 'none',
                    transition: 'border 0.3s'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem' }}>
                  Mô tả sản phẩm <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Mô tả chi tiết về sản phẩm..."
                  rows="4"
                  style={{
                    width: '100%',
                    padding: '0.75rem 1rem',
                    border: '2px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    outline: 'none',
                    transition: 'border 0.3s',
                    resize: 'none'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#2563eb'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              
              <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 2rem',
                    background: '#10b981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.5rem',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                    opacity: isLoading ? 0.5 : 1,
                    transition: 'background 0.3s'
                  }}
                  onMouseEnter={(e) => !isLoading && (e.currentTarget.style.background = '#059669')}
                  onMouseLeave={(e) => !isLoading && (e.currentTarget.style.background = '#10b981')}
                >
                  <Save size={20} />
                  {isLoading ? 'Đang xử lý...' : (editingProduct ? 'Cập Nhật' : 'Thêm Sản Phẩm')}
                </button>
                {editingProduct && (
                  <button
                    onClick={resetForm}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.75rem 1.5rem',
                      background: '#6b7280',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      cursor: 'pointer',
                      transition: 'background 0.3s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#4b5563'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#6b7280'}
                  >
                    <X size={20} />
                    Hủy
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Products Table */}
        <div style={{
          background: 'white',
          borderRadius: '0.75rem',
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{
            padding: '1rem 1.5rem',
            background: '#f9fafb',
            borderBottom: '1px solid #e5e7eb'
          }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#1f2937' }}>📦 Danh Sách Sản Phẩm</h2>
          </div>
          
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '3rem 0' }}>
              <div style={{ 
                display: 'inline-block',
                width: '3rem',
                height: '3rem',
                border: '4px solid #2563eb',
                borderTopColor: 'transparent',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }}></div>
              <p style={{ color: '#6b7280', marginTop: '1rem' }}>Đang tải...</p>
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 0' }}>
              <Package style={{ margin: '0 auto', color: '#d1d5db', marginBottom: '1rem' }} size={64} />
              <p style={{ color: '#6b7280', fontSize: '1.125rem' }}>Chưa có sản phẩm nào</p>
              <p style={{ color: '#9ca3af', fontSize: '0.875rem', marginTop: '0.5rem' }}>Nhấn "Thêm Sản Phẩm Mới" để bắt đầu</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                  <tr>
                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: 'bold', color: '#374151' }}>Hình ảnh</th>
                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: 'bold', color: '#374151' }}>Tên sản phẩm</th>
                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: 'bold', color: '#374151' }}>Giá</th>
                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: 'bold', color: '#374151' }}>Hoa hồng</th>
                    <th style={{ padding: '1rem 1.5rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: 'bold', color: '#374151' }}>Thao tác</th>
                  </tr>
                </thead>
                <tbody style={{ borderTop: '1px solid #e5e7eb' }}>
                  {products.map((product) => (
                    <tr key={product.id} style={{ borderBottom: '1px solid #e5e7eb', transition: 'background 0.3s' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                    >
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          style={{ width: '4rem', height: '4rem', objectFit: 'cover', borderRadius: '0.5rem', boxShadow: '0 1px 3px 0 rgba(0,0,0,0.1)' }}
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/100?text=No+Image';
                          }}
                        />
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <div style={{ fontWeight: '600', color: '#1f2937' }}>{product.name}</div>
                        <div style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {product.description}
                        </div>
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <span style={{ fontWeight: 'bold', color: '#ea580c' }}>{product.price}</span>
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        {product.commission ? (
                          <span style={{
                            padding: '0.25rem 0.75rem',
                            background: '#d1fae5',
                            color: '#065f46',
                            borderRadius: '9999px',
                            fontSize: '0.875rem',
                            fontWeight: '600'
                          }}>
                            {product.commission}
                          </span>
                        ) : (
                          <span style={{ color: '#d1d5db' }}>-</span>
                        )}
                      </td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                          <a
                            href={product.affiliateLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              padding: '0.5rem',
                              background: '#ede9fe',
                              color: '#7c3aed',
                              borderRadius: '0.5rem',
                              cursor: 'pointer',
                              border: 'none',
                              transition: 'background 0.3s'
                            }}
                            title="Xem sản phẩm"
                            onMouseEnter={(e) => e.currentTarget.style.background = '#ddd6fe'}
                            onMouseLeave={(e) => e.currentTarget.style.background = '#ede9fe'}
                          >
                            <Eye size={18} />
                          </a>
                          <button
                            onClick={() => handleEdit(product)}
                            style={{
                              padding: '0.5rem',
                              background: '#dbeafe',
                              color: '#2563eb',
                              borderRadius: '0.5rem',
                              cursor: 'pointer',
                              border: 'none',
                              transition: 'background 0.3s'
                            }}
                            title="Chỉnh sửa"
                            onMouseEnter={(e) => e.currentTarget.style.background = '#bfdbfe'}
                            onMouseLeave={(e) => e.currentTarget.style.background = '#dbeafe'}
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id, product.name)}
                            style={{
                              padding: '0.5rem',
                              background: '#fee2e2',
                              color: '#dc2626',
                              borderRadius: '0.5rem',
                              cursor: 'pointer',
                              border: 'none',
                              transition: 'background 0.3s'
                            }}
                            title="Xóa"
                            onMouseEnter={(e) => e.currentTarget.style.background = '#fecaca'}
                            onMouseLeave={(e) => e.currentTarget.style.background = '#fee2e2'}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default AdminPage