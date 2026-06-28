import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import axios from '../utils/axiosConfig';
import { BACKEND_URL } from '../constants/appConstants';

const defaultWarehouseForm = {
  name: '',
  code: '',
  address: '',
  city: '',
  country: '',
};

const defaultStockForm = {
  productId: '',
  warehouseId: '',
  quantity: 0,
  lowStockThreshold: 5,
};

const defaultTransferForm = {
  productId: '',
  fromWarehouseId: '',
  toWarehouseId: '',
  quantity: 1,
};

const Card = ({ title, value, helper }) => (
  <div className="p-4 bg-white border border-gray-100 shadow-sm rounded-xl">
    <p className="text-sm text-gray-500">{title}</p>
    <p className="mt-2 text-2xl font-bold text-gray-800">{value}</p>
    {helper ? <p className="mt-1 text-xs text-gray-400">{helper}</p> : null}
  </div>
);

const InventoryManagement = ({ token }) => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [overview, setOverview] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [productInventory, setProductInventory] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');

  const [warehouseForm, setWarehouseForm] = useState(defaultWarehouseForm);
  const [stockForm, setStockForm] = useState(defaultStockForm);
  const [transferForm, setTransferForm] = useState(defaultTransferForm);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [productsRes, warehousesRes, overviewRes, alertsRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/api/admin/product/products`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${BACKEND_URL}/api/inventory/warehouses`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${BACKEND_URL}/api/inventory/overview`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${BACKEND_URL}/api/inventory/alerts/low-stock`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (productsRes.data?.success) setProducts(productsRes.data.products || []);
      if (warehousesRes.data?.success) setWarehouses(warehousesRes.data.warehouses || []);
      if (overviewRes.data?.success) setOverview(overviewRes.data.overview || []);
      if (alertsRes.data?.success) setAlerts(alertsRes.data.alerts || []);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load inventory data');
    } finally {
      setLoading(false);
    }
  }, [token]);

  const loadProductInventory = useCallback(async (productId) => {
    if (!productId) {
      setProductInventory([]);
      return;
    }
    try {
      const response = await axios.get(`${BACKEND_URL}/api/inventory/product/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data?.success) {
        setProductInventory(response.data.inventory || []);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not fetch product inventory');
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      loadData();
    }
  }, [token, loadData]);

  const totals = useMemo(() => {
    const totalUnits = overview.reduce((sum, item) => sum + (item.totalUnits || 0), 0);
    const lowStockProducts = overview.reduce((sum, item) => sum + (item.lowStockProducts || 0), 0);
    return {
      warehouses: warehouses.length,
      products: products.length,
      totalUnits,
      openAlerts: alerts.length,
      lowStockProducts,
    };
  }, [overview, warehouses.length, products.length, alerts.length]);

  const handleCreateWarehouse = async (event) => {
    event.preventDefault();
    try {
      const response = await axios.post(`${BACKEND_URL}/api/inventory/warehouses`, warehouseForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data?.success) {
        toast.success('Warehouse created');
        setWarehouseForm(defaultWarehouseForm);
        loadData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create warehouse');
    }
  };

  const handleWarehouseToggle = async (warehouse) => {
    try {
      const response = await axios.patch(
        `${BACKEND_URL}/api/inventory/warehouses/${warehouse._id}`,
        { isActive: !warehouse.isActive },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data?.success) {
        toast.success(`Warehouse ${response.data.warehouse.isActive ? 'activated' : 'deactivated'}`);
        loadData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update warehouse');
    }
  };

  const handleUpsertStock = async (event) => {
    event.preventDefault();
    try {
      const payload = {
        ...stockForm,
        quantity: Number(stockForm.quantity),
        lowStockThreshold: Number(stockForm.lowStockThreshold),
      };
      const response = await axios.post(`${BACKEND_URL}/api/inventory/stock`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data?.success) {
        toast.success('Stock updated successfully');
        loadData();
        if (selectedProduct === stockForm.productId) {
          loadProductInventory(selectedProduct);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update stock');
    }
  };

  const handleTransferStock = async (event) => {
    event.preventDefault();
    try {
      const payload = {
        ...transferForm,
        quantity: Number(transferForm.quantity),
      };
      const response = await axios.post(`${BACKEND_URL}/api/inventory/transfer`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data?.success) {
        toast.success('Inventory transferred');
        loadData();
        if (selectedProduct === transferForm.productId) {
          loadProductInventory(selectedProduct);
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to transfer inventory');
    }
  };

  const handleProductChange = (value) => {
    setSelectedProduct(value);
    loadProductInventory(value);
  };

  return (
    <div className="p-4 space-y-6 sm:p-6 bg-gray-50">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory Management System</h1>
          <p className="text-sm text-gray-500">Manage warehouses, stock levels, transfers, and low-stock alerts.</p>
        </div>
        <button
          onClick={loadData}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          Refresh Inventory
        </button>
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Card title="Warehouses" value={totals.warehouses} />
        <Card title="Products" value={totals.products} />
        <Card title="Total Units" value={totals.totalUnits} />
        <Card title="Low Stock Items" value={totals.lowStockProducts} />
        <Card title="Open Alerts" value={totals.openAlerts} />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <form onSubmit={handleCreateWarehouse} className="p-4 bg-white border border-gray-100 shadow-sm rounded-xl">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">Create Warehouse</h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Object.keys(defaultWarehouseForm).map((key) => (
              <input
                key={key}
                required={['name', 'code', 'address'].includes(key)}
                value={warehouseForm[key]}
                onChange={(event) => setWarehouseForm((prev) => ({ ...prev, [key]: event.target.value }))}
                placeholder={key.replace(/([A-Z])/g, ' $1')}
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
              />
            ))}
          </div>
          <button type="submit" className="px-4 py-2 mt-3 text-sm font-medium text-white rounded-lg bg-emerald-600 hover:bg-emerald-700">
            Save Warehouse
          </button>
        </form>

        <div className="p-4 bg-white border border-gray-100 shadow-sm rounded-xl">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">Warehouses</h2>
          <div className="space-y-2 overflow-y-auto max-h-60">
            {warehouses.map((warehouse) => (
              <div key={warehouse._id} className="flex items-start justify-between gap-3 p-3 border border-gray-100 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{warehouse.name} ({warehouse.code})</p>
                  <p className="text-xs text-gray-500">{warehouse.address}, {warehouse.city || 'N/A'}, {warehouse.country || 'N/A'}</p>
                </div>
                <button
                  onClick={() => handleWarehouseToggle(warehouse)}
                  className={`px-3 py-1 text-xs rounded-full ${warehouse.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}
                >
                  {warehouse.isActive ? 'Active' : 'Inactive'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <form onSubmit={handleUpsertStock} className="p-4 bg-white border border-gray-100 shadow-sm rounded-xl">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">Add / Update Stock</h2>
          <div className="grid gap-2">
            <select
              required
              value={stockForm.productId}
              onChange={(event) => setStockForm((prev) => ({ ...prev, productId: event.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
            >
              <option value="">Select Product</option>
              {products.map((product) => (
                <option key={product._id} value={product._id}>{product.name}</option>
              ))}
            </select>
            <select
              required
              value={stockForm.warehouseId}
              onChange={(event) => setStockForm((prev) => ({ ...prev, warehouseId: event.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
            >
              <option value="">Select Warehouse</option>
              {warehouses.map((warehouse) => (
                <option key={warehouse._id} value={warehouse._id}>{warehouse.name} ({warehouse.code})</option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              value={stockForm.quantity}
              onChange={(event) => setStockForm((prev) => ({ ...prev, quantity: event.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
              placeholder="Quantity"
            />
            <input
              type="number"
              min="0"
              value={stockForm.lowStockThreshold}
              onChange={(event) => setStockForm((prev) => ({ ...prev, lowStockThreshold: event.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
              placeholder="Low stock threshold"
            />
          </div>
          <button type="submit" className="px-4 py-2 mt-3 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
            Save Stock
          </button>
        </form>

        <form onSubmit={handleTransferStock} className="p-4 bg-white border border-gray-100 shadow-sm rounded-xl">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">Transfer Stock</h2>
          <div className="grid gap-2">
            <select
              required
              value={transferForm.productId}
              onChange={(event) => setTransferForm((prev) => ({ ...prev, productId: event.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
            >
              <option value="">Select Product</option>
              {products.map((product) => (
                <option key={product._id} value={product._id}>{product.name}</option>
              ))}
            </select>
            <select
              required
              value={transferForm.fromWarehouseId}
              onChange={(event) => setTransferForm((prev) => ({ ...prev, fromWarehouseId: event.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
            >
              <option value="">From Warehouse</option>
              {warehouses.map((warehouse) => (
                <option key={warehouse._id} value={warehouse._id}>{warehouse.name} ({warehouse.code})</option>
              ))}
            </select>
            <select
              required
              value={transferForm.toWarehouseId}
              onChange={(event) => setTransferForm((prev) => ({ ...prev, toWarehouseId: event.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
            >
              <option value="">To Warehouse</option>
              {warehouses.map((warehouse) => (
                <option key={warehouse._id} value={warehouse._id}>{warehouse.name} ({warehouse.code})</option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              value={transferForm.quantity}
              onChange={(event) => setTransferForm((prev) => ({ ...prev, quantity: event.target.value }))}
              className="px-3 py-2 text-sm border border-gray-200 rounded-lg"
              placeholder="Transfer quantity"
            />
          </div>
          <button type="submit" className="px-4 py-2 mt-3 text-sm font-medium text-white rounded-lg bg-violet-600 hover:bg-violet-700">
            Transfer
          </button>
        </form>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="p-4 bg-white border border-gray-100 shadow-sm rounded-xl">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">Product Inventory Lookup</h2>
          <select
            value={selectedProduct}
            onChange={(event) => handleProductChange(event.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg"
          >
            <option value="">Select Product</option>
            {products.map((product) => (
              <option key={product._id} value={product._id}>{product.name}</option>
            ))}
          </select>
          <div className="mt-3 space-y-2 overflow-y-auto max-h-56">
            {productInventory.map((item) => (
              <div key={item._id} className="p-3 border border-gray-100 rounded-lg">
                <p className="font-medium text-gray-900">{item.warehouseId?.name} ({item.warehouseId?.code})</p>
                <p className="text-sm text-gray-600">Qty: {item.quantity} | Threshold: {item.lowStockThreshold}</p>
              </div>
            ))}
            {!productInventory.length && <p className="text-sm text-gray-500">No inventory rows for the selected product.</p>}
          </div>
        </div>

        <div className="p-4 bg-white border border-gray-100 shadow-sm rounded-xl">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">Low Stock Alerts</h2>
          <div className="overflow-y-auto max-h-64">
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500">
                <tr>
                  <th className="pb-2">Product</th>
                  <th className="pb-2">Warehouse</th>
                  <th className="pb-2">Qty</th>
                  <th className="pb-2">Threshold</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert) => (
                  <tr key={alert._id} className="border-t border-gray-100">
                    <td className="py-2">{alert.productId?.name || 'N/A'}</td>
                    <td className="py-2">{alert.warehouseId?.name || 'N/A'}</td>
                    <td className="py-2 text-red-600">{alert.quantity}</td>
                    <td className="py-2">{alert.threshold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!alerts.length && <p className="mt-2 text-sm text-gray-500">No low stock alerts 🎉</p>}
          </div>
        </div>
      </section>

      {loading && <p className="text-sm text-gray-500">Loading inventory modules...</p>}
    </div>
  );
};

export default InventoryManagement;