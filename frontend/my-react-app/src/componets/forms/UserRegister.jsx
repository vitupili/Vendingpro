import React, { useState } from 'react';
import { API_URL } from '../../apicall/apiPath';

const UserRegister = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

      if (!username.trim() || !email.trim() || !password.trim()) {
    setError('Please fill all fields');
    return;
  }


    // Basic validation
    if (!username || !email || !password) {
      setError('Please fill all fields');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/users/createUser`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      console.log('Registration response:', data);

      setSuccess(data.message || 'User registered successfully');

      // Clear form
      setUsername('');
      setEmail('');
      setPassword('');

    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Something went wrong');

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="userloginSection">
      <h3>User Register</h3>

      <form onSubmit={handleSubmit}>

        <label>Name:</label>
        <br />

        <input
          type="text"
          name="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter your username"
        />

        <br />

        <label>Email:</label>
        <br />

        <input
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
        />

        <br />

        <label>Password:</label>
        <br />

        <input
          type="password"
          name="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
        />

        <br />

        <button type="submit" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>

        <br />

        {error && (
          <p style={{ color: 'red' }}>
            {error}
          </p>
        )}

        {success && (
          <p style={{ color: 'green' }}>
            {success}
          </p>
        )}

      </form>
    </div>
  );
};

export default UserRegister;