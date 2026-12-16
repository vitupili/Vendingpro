import React, { useEffect, useState } from 'react';
import { API_URL } from '../../apicall/apiPath';

const ViewMachines = () => {
  const [machines, setMachines] = useState([]);

  const [selectedMachine, setSelectedMachine] = useState(null);

  const [machineId, setMachineId] = useState('');
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [ip, setIp] = useState('');
  const [status, setStatus] = useState('');

  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ==========================================
  // GET ALL MACHINES
  // ==========================================

  const getAllMachines = async () => {
    const loginToken = localStorage.getItem('token');

    if (!loginToken) {
      setError('Please login first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/machines/getAllMachines`,
        {
          method: 'GET',
          headers: {
            token: loginToken,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Failed to get machines'
        );
      }

      console.log('Machines:', data);

      let machineList = [];

      if (Array.isArray(data)) {
        machineList = data;
      } else if (Array.isArray(data.machines)) {
        machineList = data.machines;
      } else if (Array.isArray(data.data)) {
        machineList = data.data;
      }

      setMachines(machineList);

    } catch (err) {
      console.error(err);

      setError(
        err.message || 'Failed to load machines'
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllMachines();
  }, []);

  // ==========================================
  // EDIT MACHINE
  // ==========================================

  const handleEdit = (machine) => {
    console.log('Editing machine:', machine);

    setSelectedMachine(machine);

    setMachineId(
      machine.machineId || ''
    );

    setName(
      machine.name || ''
    );

    setLocation(
      machine.location || ''
    );

    setIp(
      machine.ip || ''
    );

    setStatus(
      machine.status || 'Active'
    );

    setError('');
    setSuccess('');
  };

  // ==========================================
  // CANCEL EDIT
  // ==========================================

  const handleCancel = () => {
    setSelectedMachine(null);

    setMachineId('');
    setName('');
    setLocation('');
    setIp('');
    setStatus('');

    setError('');
    setSuccess('');
  };

  // ==========================================
  // UPDATE MACHINE
  // ==========================================

  const handleUpdate = async (e) => {
    e.preventDefault();

    const loginToken = localStorage.getItem('token');

    if (!loginToken) {
      setError('Please login first');
      return;
    }

    if (!selectedMachine?._id) {
      setError('Machine not selected');
      return;
    }

    if (!name.trim()) {
      setError('Machine name is required');
      return;
    }

    if (!location.trim()) {
      setError('Location is required');
      return;
    }

    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(
        `${API_URL}/machines/updateMachine/${selectedMachine._id}`,
        {
          method: 'PUT',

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

      console.log(
        'Update machine response:',
        data
      );

      if (!response.ok) {
        throw new Error(
          data.message ||
          'Machine update failed'
        );
      }

      setSuccess(
        data.message ||
        'Machine updated successfully'
      );

      // Reload machine list
      await getAllMachines();

      // Close edit form
      setSelectedMachine(null);

      setMachineId('');
      setName('');
      setLocation('');
      setIp('');
      setStatus('');

    } catch (err) {
      console.error(
        'Update machine error:',
        err
      );

      setError(
        err.message ||
        'Something went wrong'
      );

    } finally {
      setUpdating(false);
    }
  };

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredMachines = machines.filter(
    (machine) => {
      const searchText =
        search.toLowerCase();

      return (
        machine.machineId
          ?.toLowerCase()
          .includes(searchText) ||

        machine.name
          ?.toLowerCase()
          .includes(searchText) ||

        machine.location
          ?.toLowerCase()
          .includes(searchText)
      );
    }
  );

  return (
    <div className="viewMachines">

      <h2>
        Machine Management
      </h2>

      {/* ================================== */}
      {/* SEARCH */}
      {/* ================================== */}

      <div className="machineSearch">

        <input
          type="text"
          placeholder="Search machine..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        <button
          type="button"
          onClick={getAllMachines}
        >
          Refresh
        </button>

      </div>

      <br />

      {/* ================================== */}
      {/* ERROR */}
      {/* ================================== */}

      {error && (
        <p style={{ color: 'red' }}>
          {error}
        </p>
      )}

      {/* ================================== */}
      {/* SUCCESS */}
      {/* ================================== */}

      {success && (
        <p style={{ color: 'green' }}>
          {success}
        </p>
      )}

      {/* ================================== */}
      {/* MACHINE TABLE */}
      {/* ================================== */}

      {loading ? (
        <p>Loading machines...</p>
      ) : (
        <table
          border="1"
          cellPadding="10"
          cellSpacing="0"
          width="100%"
        >

          <thead>
            <tr>

              <th>Machine ID</th>

              <th>Name</th>

              <th>Location</th>

              <th>IP Address</th>

              <th>Status</th>

              <th>Action</th>

            </tr>
          </thead>

          <tbody>

            {filteredMachines.length === 0 ? (

              <tr>
                <td
                  colSpan="6"
                  style={{
                    textAlign: 'center',
                  }}
                >
                  No machines found
                </td>
              </tr>

            ) : (

              filteredMachines.map(
                (machine) => (

                  <tr key={machine._id}>

                    <td>
                      {machine.machineId}
                    </td>

                    <td>
                      {machine.name}
                    </td>

                    <td>
                      {machine.location}
                    </td>

                    <td>
                      {machine.ip || '-'}
                    </td>

                    <td>
                      {machine.status}
                    </td>

                    <td>

                      <button
                        type="button"
                        onClick={() =>
                          handleEdit(machine)
                        }
                      >
                        Edit
                      </button>

                    </td>

                  </tr>

                )
              )

            )}

          </tbody>

        </table>
      )}

      {/* ================================== */}
      {/* EDIT MACHINE */}
      {/* ================================== */}

      {selectedMachine && (

        <div
          className="editMachineSection"
          style={{
            marginTop: '30px',
            padding: '20px',
            border: '1px solid #ccc',
            borderRadius: '8px',
          }}
        >

          <h3>
            Edit Machine
          </h3>

          <form onSubmit={handleUpdate}>

            {/* Machine ID */}

            <label>
              Machine ID:
            </label>

            <br />

            <input
              type="text"
              value={machineId}
              onChange={(e) =>
                setMachineId(
                  e.target.value
                )
              }
            />

            <br />
            <br />

            {/* Name */}

            <label>
              Machine Name:
            </label>

            <br />

            <input
              type="text"
              value={name}
              onChange={(e) =>
                setName(
                  e.target.value
                )
              }
            />

            <br />
            <br />

            {/* Location */}

            <label>
              Location:
            </label>

            <br />

            <input
              type="text"
              value={location}
              onChange={(e) =>
                setLocation(
                  e.target.value
                )
              }
            />

            <br />
            <br />

            {/* IP */}

            <label>
              IP Address:
            </label>

            <br />

            <input
              type="text"
              value={ip}
              onChange={(e) =>
                setIp(
                  e.target.value
                )
              }
            />

            <br />
            <br />

            {/* Status */}

            <label>
              Status:
            </label>

            <br />

            <select
              value={status}
              onChange={(e) =>
                setStatus(
                  e.target.value
                )
              }
            >

              <option value="Active">
                Active
              </option>

              <option value="Inactive">
                Inactive
              </option>

              <option value="Maintenance">
                Maintenance
              </option>

            </select>

            <br />
            <br />

            {/* Buttons */}

            <button
              type="submit"
              disabled={updating}
            >
              {updating
                ? 'Updating...'
                : 'Update Machine'}
            </button>

            {' '}

            <button
              type="button"
              onClick={handleCancel}
              disabled={updating}
            >
              Cancel
            </button>

          </form>

        </div>

      )}

    </div>
  );
};

export default ViewMachines;