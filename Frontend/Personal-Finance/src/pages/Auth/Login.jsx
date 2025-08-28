import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Autolayout from '../../components/Layout/Autolayout';
import Input from '../../components/Input/Input';
import axios from '../../Utils/axiosInstance';
import { API_PATHS } from '../../Utils/API'; // ensure path is correct
import { UserContext } from '../../contexts/UserContexts';

const generateCaptcha = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let captcha = '';
  for (let i = 0; i < 5; i++) {
    captcha += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return captcha;
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaText, setCaptchaText] = useState('');
  const [error, setError] = useState(null);
  const { updateUser } = useContext(UserContext);
  const navigate = useNavigate();

  useEffect(() => {
    setCaptchaText(generateCaptcha());
  }, []);

  const refreshCaptcha = () => {
    setCaptchaText(generateCaptcha());
    setCaptchaInput('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !password) {
      setError('Both fields are required.');
      return;
    }

    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (captchaInput.trim().toUpperCase() !== captchaText) {
      setError('Incorrect CAPTCHA. Please try again.');
      return;
    }

    try {
      const response = await axios.post(API_PATHS.DASHBOARD.AUTH.LOGIN, {
        email,
        password,
      });

      localStorage.setItem('token', response.data.token);

      // Call updateUser with user data
      updateUser(response.data.user); // Ensure backend returns user info

      setError(null);
      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      setError('Login failed. Please try again.');
    }
  };

  return (
    <Autolayout>
      <div className="lg:w-[70%] h-3/4 md:h-full flex flex-col justify-center">
        <h3 className="text-xl font-semibold text-black">Welcome Back</h3>
        <p className="text-xs text-slate-700 mt-[5px] mb-6">
          Please enter your details to login
        </p>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <Input
            value={email}
            onChange={({ target }) => setEmail(target.value)}
            label="Email Address"
            placeholder="Enter your email"
            type="email"
          />
          <Input
            value={password}
            onChange={({ target }) => setPassword(target.value)}
            label="Password"
            placeholder="Enter your password"
            type="password"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              CAPTCHA:
            </label>
            <div className="flex items-center gap-3">
              <span className="font-mono tracking-widest text-indigo-600 text-lg bg-gray-100 px-3 py-1 rounded">
                {captchaText}
              </span>
              <button
                type="button"
                onClick={refreshCaptcha}
                title="Reload CAPTCHA"
                className="text-indigo-600 hover:text-indigo-800 text-sm underline"
              >
                Reload
              </button>
            </div>
            <input
              type="text"
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              placeholder="Enter CAPTCHA"
              className="w-full mt-2 px-3 py-2 border rounded"
            />
          </div>

          <button
            type="submit"
            className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition"
          >
            Login
          </button>
        </form>

        <p className="mt-4 text-sm text-center text-gray-600">
          Don’t have an account?{' '}
          <Link to="/signup" className="text-indigo-600 hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </Autolayout>
  );
};

export default Login;
