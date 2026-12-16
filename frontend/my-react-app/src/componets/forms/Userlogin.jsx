import React, { useState } from 'react';
import { API_URL } from '../../apicall/apiPath';


const Userlogin = ( { ShowhandleWelcome ,handeleisLoggedInready} ) => {
  console.log("calling logout5")
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    // Basic validation
    if (!email || !password) {
      setError('Please fill all fields');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

     if (response.ok) {
        localStorage.setItem('token', data.token);
        ShowhandleWelcome();
        handeleisLoggedInready();
      }

      if (!response.ok) {

        throw new Error(data.message || 'Login failed');
      }

      console.log('Login response:', data);

      setSuccess(data.message || 'User logged in successfully');

       
    } catch (err) {
      console.error('Login error:', err);
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="userloginSection">
       <h3>User Login</h3>
       <form onSubmit={handleSubmit}>
        <label>Email:</label><br />
        <input
          type="email"
          name='email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
        /><br />
        <label>Password:</label><br />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
        /><br />
        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button ><br />
       </form>
    </div>
  )
}

export default Userlogin