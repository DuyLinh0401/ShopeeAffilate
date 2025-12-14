import { useState, useEffect } from 'react'
import { ShoppingBag, ExternalLink, Search, Tag, TrendingUp } from 'lucide-react'

// Cấu hình - hardcode để test trước
const MOCKAPI_URL = 'https://693c4a16b762a4f15c4019a5.mockapi.io/products'
const APP_NAME = 'Shopee Affiliate'

function UserPage() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredProducts, setFilteredProducts] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    if (searchTerm) {
      const filtered = products.filter(product =>
        product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredProducts(filtered)
    } else {
      setFilteredProducts(products)
    }
  }, [searchTerm, products])

  const fetchProducts = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch(MOCKAPI_URL)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      console.log('Fetched products:', data)
      setProducts(data || [])
      setFilteredProducts(data || [])
    } catch (error) {
      console.error('Lỗi tải sản phẩm:', error)
      setError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  // Hiển thị lỗi nếu có
  if (error) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: '#f9fafb',
        padding: '20px'
      }}>
        <div style={{
          background: 'white',
          padding: '40px',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          textAlign: 'center',
          maxWidth: '500px'
        }}>
          <h2 style={{ color: '#dc2626', marginBottom: '16px' }}>❌ Lỗi tải dữ liệu</h2>
          <p style={{ color: '#6b7280', marginBottom: '20px' }}>{error}</p>
          <button
            onClick={fetchProducts}
            style={{
              padding: '10px 24px',
              background: '#2563eb',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Thử lại
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(to bottom right, #fff7ed, #fef2f2, #fce7f3)' }}>
      {/* Header */}
      <header style={{ 
        background: 'linear-gradient(to right, #f97316, #dc2626)', 
        color: 'white',
        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem 1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <ShoppingBag size={48} />
            <div>
              <h1 style={{ fontSize: '2.25rem', fontWeight: 'bold', margin: 0 }}>{APP_NAME}</h1>
              <p style={{ color: '#fed7aa', fontSize: '0.875rem', margin: 0 }}>Săn deal hot mỗi ngày</p>
            </div>
          </div>
          
          {/* Search Bar */}
          <div style={{ maxWidth: '42rem', margin: '0 auto' }}>
            <div style={{ position: 'relative' }}>
              <Search 
                style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} 
                size={20} 
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm kiếm sản phẩm..."
                style={{
                  width: '100%',
                  paddingLeft: '3rem',
                  paddingRight: '1rem',
                  paddingTop: '0.75rem',
                  paddingBottom: '0.75rem',
                  borderRadius: '9999px',
                  border: 'none',
                  outline: 'none',
                  fontSize: '1rem',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Stats Bar */}
      <div style={{ background: 'white', boxShadow: '0 1px 3px 0 rgba(0,0,0,0.1)', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp style={{ color: '#f97316' }} size={20} />
              <span style={{ color: '#374151' }}>
                <strong>{filteredProducts.length}</strong> sản phẩm hot
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Tag style={{ color: '#10b981' }} size={20} />
              <span style={{ color: '#374151' }}>Ưu đãi hấp dẫn</span>
            </div>
          </div>
        </div>
      </div>

      <main style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem 1rem' }}>
        {/* Loading State */}
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '5rem 0' }}>
            <div style={{ 
              display: 'inline-block',
              width: '3rem',
              height: '3rem',
              border: '4px solid #f97316',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}></div>
            <p style={{ color: '#6b7280', marginTop: '1rem' }}>Đang tải sản phẩm...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '5rem 3rem',
            background: 'white',
            borderRadius: '0.75rem',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
          }}>
            <ShoppingBag style={{ margin: '0 auto', color: '#d1d5db', marginBottom: '1rem' }} size={80} />
            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#374151', marginBottom: '0.5rem' }}>
              {searchTerm ? 'Không tìm thấy sản phẩm' : 'Chưa có sản phẩm'}
            </h3>
            <p style={{ color: '#6b7280' }}>
              {searchTerm ? 'Thử tìm kiếm với từ khóa khác' : 'Vui lòng quay lại sau'}
            </p>
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '1.5rem'
          }}>
            {filteredProducts.map((product) => (
              <div 
                key={product.id}
                style={{
                  background: 'white',
                  borderRadius: '1rem',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  overflow: 'hidden',
                  transition: 'all 0.3s'
                }}
              >
                <div style={{ position: 'relative' }}>
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    style={{ width: '100%', height: '14rem', objectFit: 'cover' }}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/400x300?text=Shopee+Product'
                    }}
                  />
                  {product.commission && (
                    <div style={{
                      position: 'absolute',
                      top: '0.75rem',
                      right: '0.75rem',
                      background: '#10b981',
                      color: 'white',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      fontWeight: 'bold',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                    }}>
                      🎁 {product.commission}
                    </div>
                  )}
                </div>
                
                <div style={{ padding: '1rem' }}>
                  <h3 style={{ 
                    fontWeight: 'bold', 
                    fontSize: '1.125rem', 
                    marginBottom: '0.5rem',
                    color: '#1f2937',
                    minHeight: '3.5rem'
                  }}>
                    {product.name}
                  </h3>
                  <p style={{ 
                    color: '#6b7280',
                    fontSize: '0.875rem',
                    marginBottom: '0.75rem',
                    minHeight: '2.5rem'
                  }}>
                    {product.description}
                  </p>
                  
                  <div style={{ 
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '1rem'
                  }}>
                    <span style={{ 
                      color: '#ea580c',
                      fontWeight: 'bold',
                      fontSize: '1.5rem'
                    }}>
                      {product.price}
                    </span>
                  </div>
                  
                  <a
                    href={product.affiliateLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      padding: '0.75rem 1rem',
                      background: 'linear-gradient(to right, #f97316, #dc2626)',
                      color: 'white',
                      borderRadius: '0.75rem',
                      textDecoration: 'none',
                      fontWeight: '600',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                      transition: 'all 0.3s'
                    }}
                  >
                    <ExternalLink size={18} />
                    Mua Ngay Trên Shopee
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ 
        background: 'linear-gradient(to right, #f97316, #dc2626)',
        color: 'white',
        marginTop: '4rem',
        padding: '2rem 0'
      }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1rem' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <ShoppingBag size={32} />
              <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>Shopee Deals</h3>
            </div>
            <p style={{ color: '#fed7aa', marginBottom: '1rem', margin: 0 }}>
              Săn deal hot - Mua sắm thông minh mỗi ngày
            </p>
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.3)', paddingTop: '1rem', marginTop: '1rem' }}>
              <p style={{ fontSize: '0.875rem', color: '#fed7aa', margin: 0 }}>
                © 2024 Shopee Affiliate. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default UserPage