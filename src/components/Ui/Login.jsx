import axios from 'axios';
import React from 'react'
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import './Login.css';

const Login = ({ onLoginSuccess }) => {
    const LOGIN_API = 'https://api.escuelajs.co/api/v1/auth/login';

    const [loading, setLoading] = React.useState(false);
    const [formData, setFormData] = React.useState({
        email: 'john@mail.com',
        password: 'changeme'
    });
    
    const navigate = useNavigate();
    
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await axios.post(LOGIN_API, formData);
            localStorage.setItem('token', response.data.access_token);
            onLoginSuccess?.();
            toast.success('Login successful!');
            navigate('/admin');
        } catch (error) {
            const apiMessage = error?.response?.data?.message;
            const message = Array.isArray(apiMessage) ? apiMessage.join(', ') : apiMessage;
            toast.error(message || 'API serverga ulanib bo‘lmadi. Internet yoki endpointni tekshiring.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            onLoginSuccess?.();
            navigate('/admin');
        }
    }, [navigate, onLoginSuccess]);

  return (
    <div className='login-page'>
      <div className='container py-5'>
        <div className='row justify-content-center'>
          <div className='col-12 col-md-6 col-lg-4'>
            <div className='card shadow-sm border-0 login-card'>
              <div className='card-body p-4'>
                <h4 className='mb-3'>Login</h4>
                <p className='text-muted small mb-4'>Default test account is prefilled.</p>
                <form onSubmit={handleSubmit}>
                  <div className='mb-3'>
                    <input
                      type="email"
                      className='form-control login-input'
                      placeholder='Email'
                      name='email'
                      value={formData.email}
                      onChange={handleChange}
                      autoComplete='username'
                    />
                  </div>
                  <div className='mb-3'>
                    <input
                      type="password"
                      className='form-control login-input'
                      placeholder='Password'
                      name='password'
                      value={formData.password}
                      onChange={handleChange}
                      autoComplete='current-password'
                    />
                  </div>
                  <button className='btn w-100 login-submit-btn' type='submit' disabled={loading}>
                    {loading ? 'Loading...' : 'Login'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
