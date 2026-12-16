import React, { useEffect, useState } from 'react';
import { API_URL } from '../../apicall/apiPath';

const ViewProducts = () => {
  const [products, setProducts] = useState([]);
  const [machines, setMachines] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState(null);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [slot, setSlot] = useState('');
  const [stock, setStock] = useState('');
  const [machineId, setMachineId] = useState('');
  const [image, setImage] = useState(null);

  const [search, setSearch] = useState('');
  const [filterMachine, setFilterMachine] = useState('');

  const [loading, setLoading] = useState(false);
  const [loadingMachines, setLoadingMachines] =
    useState(false);
  const [updating, setUpdating] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // =====================================================
  // GET ALL PRODUCTS
  // =====================================================

  const getAllProducts = async () => {
    const loginToken = localStorage.getItem('token');

    if (!loginToken) {
      setError('Please login first');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/products/getAllProducts`,
        {
          method: 'GET',
          headers: {
            token: loginToken,
          },
        }
      );

      const data = await response.json();

      console.log('Products API response:', data);

      if (!response.ok) {
        throw new Error(
          data.message ||
            'Failed to get products'
        );
      }

      let productList = [];

      if (Array.isArray(data)) {
        productList = data;
      } else if (Array.isArray(data.products)) {
        productList = data.products;
      } else if (Array.isArray(data.data)) {
        productList = data.data;
      }

      setProducts(productList);

    } catch (err) {
      console.error(
        'Get products error:',
        err
      );

      setError(
        err.message ||
          'Failed to load products'
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // GET ALL MACHINES
  // =====================================================

  const getAllMachines = async () => {
    const loginToken = localStorage.getItem('token');

    if (!loginToken) {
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

      console.log('Machines API response:', data);

      if (!response.ok) {
        throw new Error(
          data.message ||
            'Failed to get machines'
        );
      }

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
      console.error(
        'Get machines error:',
        err
      );

      setError(
        err.message ||
          'Failed to load machines'
      );
    } finally {
      setLoadingMachines(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    getAllProducts();
    getAllMachines();
  }, []);

  // =====================================================
  // EDIT PRODUCT
  // =====================================================

  const handleEdit = (product) => {
    console.log(
      'Editing product:',
      product
    );

    setSelectedProduct(product);

    setName(product.name || '');

    setPrice(
      product.price !== undefined
        ? product.price
        : ''
    );

    setSlot(product.slot || '');

    setStock(
      product.stock !== undefined
        ? product.stock
        : ''
    );

    // If machineId is populated object
    if (
      product.machineId &&
      typeof product.machineId === 'object'
    ) {
      setMachineId(
        product.machineId._id
      );
    } else {
      setMachineId(
        product.machineId || ''
      );
    }

    setImage(null);

    setError('');
    setSuccess('');
  };

  // =====================================================
  // CANCEL EDIT
  // =====================================================

  const handleCancel = () => {
    setSelectedProduct(null);

    setName('');
    setPrice('');
    setSlot('');
    setStock('');
    setMachineId('');
    setImage(null);

    setError('');
    setSuccess('');

    const fileInput =
      document.getElementById(
        'editProductImage'
      );

    if (fileInput) {
      fileInput.value = '';
    }
  };

  // =====================================================
  // IMAGE CHANGE
  // =====================================================

  const handleImageChange = (event) => {
    const file =
      event.target.files[0];

    if (!file) {
      setImage(null);
      return;
    }

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(
        'Only JPG, PNG and WEBP images are allowed'
      );

      event.target.value = '';
      setImage(null);

      return;
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      setError(
        'Image size must be less than 5 MB'
      );

      event.target.value = '';
      setImage(null);

      return;
    }

    setError('');
    setImage(file);
  };

  // =====================================================
  // UPDATE PRODUCT
  // =====================================================

  const handleUpdate = async (e) => {
    e.preventDefault();

    const loginToken =
      localStorage.getItem('token');

    if (!loginToken) {
      setError('Please login first');
      return;
    }

    if (!selectedProduct?._id) {
      setError(
        'Product not selected'
      );
      return;
    }

    if (!machineId) {
      setError(
        'Please select a machine'
      );
      return;
    }

    if (!name.trim()) {
      setError(
        'Product name is required'
      );
      return;
    }

    if (
      price === '' ||
      Number(price) < 0
    ) {
      setError(
        'Please enter a valid price'
      );
      return;
    }

    if (!slot.trim()) {
      setError(
        'Product slot is required'
      );
      return;
    }

    if (
      stock === '' ||
      Number(stock) < 0
    ) {
      setError(
        'Please enter valid stock'
      );
      return;
    }

    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const formData =
        new FormData();

      formData.append(
        'name',
        name.trim()
      );

      formData.append(
        'price',
        price
      );

      formData.append(
        'slot',
        slot.trim()
      );

      formData.append(
        'stock',
        stock
      );

      formData.append(
        'machineId',
        machineId
      );

      if (image) {
        console.log("Appending image to formData:", image);

        formData.append("image", image);
        formData.append(
          'image',
          image
        );
      }

      const response =
        await fetch(
          `${API_URL}/products/updateProduct/${selectedProduct._id}`,
          {
            method: 'PUT',

            headers: {
              token: loginToken,
            },

            body: formData,
           
          }
        );
        console.log("update"+formData);
      const data =
        await response.json();

      console.log(
        'Update product response:',
        data
      );

      if (!response.ok) {
        throw new Error(
          data.message ||
            'Product update failed'
        );
      }

      setSuccess(
        data.message ||
          'Product updated successfully'
      );

      // Reload products
      await getAllProducts();

      // Close edit
      handleCancel();

    } catch (err) {
      console.error(
        'Update product error:',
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

  // =====================================================
  // FILTER PRODUCTS
  // =====================================================

  const filteredProducts =
    products.filter((product) => {
      const searchText =
        search.toLowerCase();

      const productMachineId =
        product.machineId &&
        typeof product.machineId ===
          'object'
          ? product.machineId._id
          : product.machineId;

      const matchesSearch =
        product.name
          ?.toLowerCase()
          .includes(searchText) ||

        product.slot
          ?.toString()
          .toLowerCase()
          .includes(searchText);

      const matchesMachine =
        !filterMachine ||
        productMachineId ===
          filterMachine;

      return (
        matchesSearch &&
        matchesMachine
      );
    });

  // =====================================================
  // MACHINE DISPLAY NAME
  // =====================================================

  const getMachineName = (
    productMachineId
  ) => {
    if (
      productMachineId &&
      typeof productMachineId ===
        'object'
    ) {
      return (
        productMachineId.machineId ||
        productMachineId.name ||
        productMachineId._id
      );
    }

    const machine =
      machines.find(
        (m) =>
          m._id ===
          productMachineId
      );

    return (
      machine?.machineId ||
      machine?.name ||
      productMachineId ||
      '-'
    );
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="viewProducts">

      <h2>
        Product Management
      </h2>

      {/* ========================================= */}
      {/* SEARCH + MACHINE FILTER */}
      {/* ========================================= */}

      <div
        className="productFilters"
        style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '20px',
        }}
      >

        <input
          type="text"
          placeholder="Search product or slot..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        <select
          value={filterMachine}
          onChange={(e) =>
            setFilterMachine(
              e.target.value
            )
          }
        >

          <option value="">
            All Machines
          </option>

          {machines.map(
            (machine) => (
              <option
                key={machine._id}
                value={machine._id}
              >
                {machine.machineId ||
                  machine.name ||
                  machine._id}
              </option>
            )
          )}

        </select>

        <button
          type="button"
          onClick={() =>
            getAllProducts()
          }
        >
          Refresh
        </button>

      </div>

      {/* ========================================= */}
      {/* MESSAGES */}
      {/* ========================================= */}

      {error && (
        <p
          style={{
            color: 'red',
          }}
        >
          {error}
        </p>
      )}

      {success && (
        <p
          style={{
            color: 'green',
          }}
        >
          {success}
        </p>
      )}

      {/* ========================================= */}
      {/* PRODUCT TABLE */}
      {/* ========================================= */}

      {loading ? (
        <p>
          Loading products...
        </p>
      ) : (

        <table
          border="1"
          cellPadding="10"
          cellSpacing="0"
          width="100%"
        >

          <thead>

            <tr>
              <th>Image</th>
              <th>Product</th>
              <th>Machine</th>
              <th>Slot</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Action</th>
            </tr>

          </thead>

          <tbody>

            {filteredProducts.length ===
            0 ? (

              <tr>

                <td
                  colSpan="7"
                  style={{
                    textAlign:
                      'center',
                  }}
                >
                  No products found
                </td>

              </tr>

            ) : (

              filteredProducts.map(
                (product) => {

                  const productMachineId =
                    product.machineId &&
                    typeof product.machineId ===
                      'object'
                      ? product.machineId._id
                      : product.machineId;

                  return (

                    <tr
                      key={
                        product._id
                      }
                    >

                      {/* IMAGE */}

                      <td>

                        {product.image ? (

                          <img
                            src={`${API_URL}/uploads/products/${product.image}`}
                            alt={
                              product.name
                            }
                            width="60"
                            height="60"
                            style={{
                              objectFit:
                                'cover',
                              borderRadius:
                                '6px',
                            }}
                          />

                        ) : (
                          'No Image'
                        )}

                      </td>

                      {/* NAME */}

                      <td>
                        {product.name}
                      </td>

                      {/* MACHINE */}

                      <td>
                        {getMachineName(
                          productMachineId
                        )}
                      </td>

                      {/* SLOT */}

                      <td>
                        {product.slot}
                      </td>

                      {/* PRICE */}

                      <td>
                        ₹{product.price}
                      </td>

                      {/* STOCK */}

                      <td>
                        {product.stock}
                      </td>

                      {/* ACTION */}

                      <td>

                        <button
                          type="button"
                          onClick={() =>
                            handleEdit(
                              product
                            )
                          }
                        >
                          Edit
                        </button>

                      </td>

                    </tr>

                  );
                }
              )

            )}

          </tbody>

        </table>

      )}

      {/* ========================================= */}
      {/* EDIT PRODUCT */}
      {/* ========================================= */}

      {selectedProduct && (

        <div
          className="editProductSection"
          style={{
            marginTop: '30px',
            padding: '20px',
            border:
              '1px solid #ccc',
            borderRadius: '8px',
          }}
        >

          <h3>
            Edit Product
          </h3>

          <form
            onSubmit={
              handleUpdate
            }
          >

            {/* MACHINE */}

            <label>
              Machine:
            </label>

            <br />

            <select
              value={machineId}
              onChange={(e) =>
                setMachineId(
                  e.target.value
                )
              }
              disabled={
                loadingMachines ||
                updating
              }
            >

              <option value="">
                Select Machine
              </option>

              {machines.map(
                (machine) => (

                  <option
                    key={
                      machine._id
                    }
                    value={
                      machine._id
                    }
                  >
                    {machine.machineId ||
                      machine.name ||
                      machine._id}
                  </option>

                )
              )}

            </select>

            <br />
            <br />

            {/* NAME */}

            <label>
              Product Name:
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
              disabled={updating}
            />

            <br />
            <br />

            {/* PRICE */}

            <label>
              Price:
            </label>

            <br />

            <input
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) =>
                setPrice(
                  e.target.value
                )
              }
              disabled={updating}
            />

            <br />
            <br />

            {/* SLOT */}

            <label>
              Slot:
            </label>

            <br />

            <input
              type="text"
              value={slot}
              onChange={(e) =>
                setSlot(
                  e.target.value
                )
              }
              disabled={updating}
            />

            <br />
            <br />

            {/* STOCK */}

            <label>
              Stock:
            </label>

            <br />

            <input
              type="number"
              min="0"
              value={stock}
              onChange={(e) =>
                setStock(
                  e.target.value
                )
              }
              disabled={updating}
            />

            <br />
            <br />

            {/* EXISTING IMAGE */}

            {selectedProduct.image && (
              <div>

                <label>
                  Current Image:
                </label>

                <br />

                <img
                  src={`${API_URL}/uploads/products/${selectedProduct.image}`}
                  alt={
                    selectedProduct.name
                  }
                  width="120"
                  height="120"
                  style={{
                    objectFit:
                      'cover',
                    borderRadius:
                      '8px',
                  }}
                />

                <br />
                <br />

              </div>
            )}

            {/* NEW IMAGE */}

            <label>
              Replace Image:
            </label>

            <br />

            <input
              id="editProductImage"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={
                handleImageChange
              }
              disabled={updating}
            />

            <br />
            <br />

            {/* NEW IMAGE PREVIEW */}

            {image && (
              <div>

                <p>
                  New image:{' '}
                  {image.name}
                </p>

                <img
                  src={URL.createObjectURL(
                    image
                  )}
                  alt="New product"
                  width="120"
                  height="120"
                  style={{
                    objectFit:
                      'cover',
                    borderRadius:
                      '8px',
                  }}
                />

              </div>
            )}

            <br />

            {/* BUTTONS */}

            <button
              type="submit"
              disabled={updating}
            >
              {updating
                ? 'Updating...'
                : 'Update Product'}
            </button>

            {' '}

            <button
              type="button"
              onClick={
                handleCancel
              }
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

export default ViewProducts;