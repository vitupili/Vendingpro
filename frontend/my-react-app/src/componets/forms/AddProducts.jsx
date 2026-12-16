import React, { useEffect, useState } from 'react';
import { API_URL } from '../../apicall/apiPath';

const AddProducts = () => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [slot, setSlot] = useState('');
  const [stock, setStock] = useState('');
  const [machineId, setMachineId] = useState('');
  const [image, setImage] = useState(null);

  const [machines, setMachines] = useState([]);
  const [loadingMachines, setLoadingMachines] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // --------------------------------
  // Get all machines
  // --------------------------------
  useEffect(() => {
    const getAllMachines = async () => {
      const loginToken = localStorage.getItem('token');

      if (!loginToken) {
        setError('Please login first');
        return;
      }

      setLoadingMachines(true);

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

        console.log('Machines API response:', data);

        /*
          Depending on your API response, this may be:
          
          data.machines
          data.data
          data
        */

        setMachines(data.machines || data.data || data);

      } catch (err) {
        console.error(
          'Get machines error:',
          err
        );

        setError(
          err.message || 'Failed to load machines'
        );
      } finally {
        setLoadingMachines(false);
      }
    };

    getAllMachines();
  }, []);

  // --------------------------------
  // Add Product
  // --------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    const loginToken = localStorage.getItem('token');

    if (!loginToken) {
      setError('Please login first');
      return;
    }

    // Validation
    if (
      !name.trim() ||
      !price ||
      !slot.trim() ||
      !stock ||
      !machineId
    ) {
      setError('Please fill all required fields');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append('name', name.trim());
      formData.append('price', price);
      formData.append('slot', slot.trim());
      formData.append('stock', stock);
      formData.append('machineId', machineId);

      if (image) {
        formData.append('image', image);
      }

      const response = await fetch(
        `${API_URL}/products/createProduct`,
        {
          method: 'POST',
          headers: {
            token: loginToken,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Product creation failed'
        );
      }

      console.log(
        'Product creation response:',
        data
      );

      setSuccess(
        data.message ||
        'Product added successfully'
      );

      // Clear form
      setName('');
      setPrice('');
      setSlot('');
      setStock('');
      setMachineId('');
      setImage(null);

      const fileInput =
        document.getElementById('productImage');

      if (fileInput) {
        fileInput.value = '';
      }

    } catch (err) {
      console.error(
        'Product creation error:',
        err
      );

      setError(
        err.message ||
        'Something went wrong'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="addProductSection">

      <h3>Add Product</h3>

      <form onSubmit={handleSubmit}>

        {/* Machine */}
        <label>Machine:</label>
        <br />

        <select
          value={machineId}
          onChange={(event) =>
            setMachineId(event.target.value)
          }
          disabled={loadingMachines}
        >
          <option value="">
            {loadingMachines
              ? 'Loading machines...'
              : 'Select Machine'}
          </option>

          {machines.map((machine) => (
            <option
              key={machine._id}
              value={machine._id}
            >
              {machine.machineId || machine._id}
            </option>
          ))}
        </select>

        <br />
        <br />

        {/* Product Name */}
        <label>Product Name:</label>
        <br />

        <input
          type="text"
          value={name}
          onChange={(event) =>
            setName(event.target.value)
          }
          placeholder="Enter product name"
        />

        <br />
        <br />

        {/* Price */}
        <label>Price:</label>
        <br />

        <input
          type="number"
          min="0"
          value={price}
          onChange={(event) =>
            setPrice(event.target.value)
          }
          placeholder="Enter product price"
        />

        <br />
        <br />

        {/* Slot */}
        <label>Slot:</label>
        <br />

        <input
          type="text"
          value={slot}
          onChange={(event) =>
            setSlot(event.target.value)
          }
          placeholder="Example: 1 or A1"
        />

        <br />
        <br />

        {/* Stock */}
        <label>Stock:</label>
        <br />

        <input
          type="number"
          min="0"
          value={stock}
          onChange={(event) =>
            setStock(event.target.value)
          }
          placeholder="Enter stock quantity"
        />

        <br />
        <br />

        {/* Image */}
        <label>Product Image:</label>
        <br />

        <input
          id="productImage"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) =>
            setImage(event.target.files[0])
          }
        />

        <br />
        <br />

        {/* Image Preview */}
        {image && (
          <div>
            <p>
              Selected image: {image.name}
            </p>

            <img
              src={URL.createObjectURL(image)}
              alt="Product preview"
              width="150"
            />
          </div>
        )}

        <br />

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || loadingMachines}
        >
          {loading
            ? 'Adding Product...'
            : 'Add Product'}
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

export default AddProducts;