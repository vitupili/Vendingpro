import React, { useEffect,useState } from 'react';
import { API_URL } from '../../apicall/apiPath';

const AddMachine = () => {
  const [machineId, setMachineId] = useState('');
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('');
  const [ip, setIp] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loginToken = localStorage.getItem('token');

    if (!loginToken) {
      setError('Please login first');
      return;
    }
  })
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    // Get login token
    const loginToken = localStorage.getItem('token');

    if (!loginToken) {
      setError('Please login first');
      return;
    }

    // Validation
    if (
      !machineId.trim() ||
      !name.trim() ||
      !location.trim()
    ) {
      setError('Please fill all required fields');
      return;
    }

    setLoading(true);

    try {
      console.log ( machineId ,name,location,status,ip,loginToken);


      const response = await fetch(
        `${API_URL}/machines/createMachine`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            token: loginToken,
          },
          body: JSON.stringify({
            machineId: machineId.trim(),
            name: name.trim(),
            location: location.trim(),
            status,
            ip: ip.trim(),

          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Machine creation failed'
        );
      }

      console.log('Machine creation response:', data);

      setSuccess(
        data.message || 'Machine added successfully'
      );

      // Clear form
      setMachineId('');
      setName('');
      setLocation('');
      setStatus('Active');
      setIp('');

    } catch (err) {
      console.error('Machine creation error:', err);

      setError(
        err.message || 'Something went wrong'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="addMachineSection">

      <h3>Add Machine</h3>

      <form onSubmit={handleSubmit}>

        <label>Machine ID:</label>
        <br />

        <input
          type="text"
          value={machineId}
          onChange={(event) =>
            setMachineId(event.target.value)
          }
          placeholder="Enter your machine ID"
        />

        <br />

        <label>Name:</label>
        <br />

        <input
          type="text"
          value={name}
          onChange={(event) =>
            setName(event.target.value)
          }
          placeholder="Enter your machine name"
        />

        <br />

        <label>Location:</label>
        <br />

        <input
          type="text"
          value={location}
          onChange={(event) =>
            setLocation(event.target.value)
          }
          placeholder="Enter your machine location"
        />

        <br />

        <label>IP Address:</label>
        <br />

        <input
          type="text"
          value={ip}
          onChange={(event) =>
            setIp(event.target.value)
          }
          placeholder="Enter machine IP address"
        />

        <br />

        <label>Status:</label>
        <br />

        <select
          value={status}
          onChange={(event) =>
            setStatus(event.target.value)
          }
        >
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Maintenance">Maintenance</option>
        </select>

        <br />
        <br />

        <button
          type="submit"
          disabled={loading}
        >
          {loading ? 'Adding Machine...' : 'Add Machine'}
        </button>

        <br />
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

export default AddMachine;