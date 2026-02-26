import axios from 'axios';
import React, { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'https://api.escuelajs.co/api/v1';
const REQUEST_TIMEOUT = 12000;

const toArray = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  if (Array.isArray(payload?.results)) {
    return payload.results;
  }

  return [];
};

const Admin = ({ onLogout }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('products');

  const cards = useMemo(() => {
    return [
      { title: 'Products', value: products.length },
      { title: 'Users', value: users.length },
      { title: 'Categories', value: categories.length },
      { title: 'Role', value: profile?.role || '-' }
    ];
  }, [products.length, users.length, categories.length, profile?.role]);

  useEffect(() => {
    if (!token) {
      navigate('/', { replace: true });
      return;
    }

    let ignore = false;

    const fetchAdminData = async () => {
      setLoading(true);

      try {
        const [profileRes, productsRes, usersRes, categoriesRes] = await Promise.all([
          axios.get(`${API_BASE}/auth/profile`, {
            headers: { Authorization: `Bearer ${token}` },
            timeout: REQUEST_TIMEOUT
          }),
          axios.get(`${API_BASE}/products`, {
            params: { offset: 0, limit: 10 },
            timeout: REQUEST_TIMEOUT
          }),
          axios.get(`${API_BASE}/users`, {
            params: { offset: 0, limit: 10 },
            timeout: REQUEST_TIMEOUT
          }),
          axios.get(`${API_BASE}/categories`, {
            timeout: REQUEST_TIMEOUT
          })
        ]);

        if (ignore) {
          return;
        }

        setProfile(profileRes?.data?.data || profileRes?.data || null);
        setProducts(toArray(productsRes.data).slice(0, 10));
        setUsers(toArray(usersRes.data).slice(0, 10));
        setCategories(toArray(categoriesRes.data).slice(0, 10));
      } catch (err) {
        if (ignore) {
          return;
        }

        const status = err?.response?.status;
        if (status === 401) {
          localStorage.removeItem('token');
          onLogout?.();
          toast.error('Session expired. Please login again.');
          navigate('/', { replace: true });
          return;
        }

        const apiMessage = err?.response?.data?.message;
        const message = Array.isArray(apiMessage) ? apiMessage.join(', ') : apiMessage;
        toast.error(message || 'Admin data yuklanmadi. API yoki internetni tekshiring.');
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchAdminData();

    return () => {
      ignore = true;
    };
  }, [navigate, token, onLogout]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    onLogout?.();
    toast.info('Logged out');
    navigate('/', { replace: true });
  };

  if (loading) {
    return (
      <div className='container py-5'>
        <div className='alert alert-primary mb-0'>Loading admin data...</div>
      </div>
    );
  }

  return (
    <div className='container py-4'>
      <div className='d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4'>
        <div>
          <h2 className='mb-1'>Admin Panel</h2>
          <p className='text-muted mb-0'>
            API source: {API_BASE}
          </p>
        </div>
        <button className='btn btn-outline-danger' onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className='row g-3 mb-4'>
        {cards.map((card) => (
          <div key={card.title} className='col-12 col-sm-6 col-lg-3'>
            <div className='card h-100 border-0 shadow-sm'>
              <div className='card-body'>
                <p className='text-muted mb-1'>{card.title}</p>
                <h5 className='mb-0'>{card.value}</h5>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className='d-flex flex-wrap gap-2 mb-3'>
        <button
          className={`btn ${activeTab === 'products' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => setActiveTab('products')}
        >
          Products
        </button>
        <button
          className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button
          className={`btn ${activeTab === 'categories' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => setActiveTab('categories')}
        >
          Categories
        </button>
        <button
          className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-outline-primary'}`}
          onClick={() => setActiveTab('profile')}
        >
          Profile
        </button>
      </div>

      {activeTab === 'products' && (
        <div className='card shadow-sm'>
          <div className='card-body table-responsive'>
            <h5 className='card-title'>Latest Products</h5>
            <table className='table table-sm align-middle mb-0'>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Price</th>
                  <th>Category</th>
                </tr>
              </thead>
              <tbody>
                {products.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.title}</td>
                    <td>${item.price}</td>
                    <td>{item.category?.name || '-'}</td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan='4' className='text-muted text-center'>No products found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className='card shadow-sm'>
          <div className='card-body table-responsive'>
            <h5 className='card-title'>Users</h5>
            <table className='table table-sm align-middle mb-0'>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.name}</td>
                    <td>{item.email}</td>
                    <td>{item.role}</td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan='4' className='text-muted text-center'>No users found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className='card shadow-sm'>
          <div className='card-body table-responsive'>
            <h5 className='card-title'>Categories</h5>
            <table className='table table-sm align-middle mb-0'>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Image</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.name}</td>
                    <td>
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{ width: '52px', height: '52px', objectFit: 'cover', borderRadius: '8px' }}
                      />
                    </td>
                  </tr>
                ))}
                {categories.length === 0 && (
                  <tr>
                    <td colSpan='3' className='text-muted text-center'>No categories found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className='card shadow-sm'>
          <div className='card-body'>
            <h5 className='card-title mb-3'>Authenticated Profile</h5>
            <div className='d-flex align-items-center gap-3'>
              <img
                src={profile?.avatar}
                alt={profile?.name || 'avatar'}
                style={{ width: '72px', height: '72px', objectFit: 'cover', borderRadius: '50%' }}
              />
              <div>
                <p className='mb-1'><strong>Name:</strong> {profile?.name || '-'}</p>
                <p className='mb-1'><strong>Email:</strong> {profile?.email || '-'}</p>
                <p className='mb-0'><strong>Role:</strong> {profile?.role || '-'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Admin
