import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  authApi,
  dashboardApi,
  getAuthToken,
  healthApi,
  historyApi,
  productsApi,
  setAuthToken,
  shipmentsApi,
  verifyApi,
} from '../services/apiClient';
import { mapProductFromApi } from '../services/blockchainAdapter';

const TraceChainContext = createContext(null);

export function TraceChainProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [historyEvents, setHistoryEvents] = useState([]);
  const [rawStats, setRawStats] = useState({
    totalRegisteredProducts: 0,
    totalVerifiedProducts: 0,
    productsInTransit: 0,
    deliveredProducts: 0,
    manufacturingProducts: 0,
    totalShipments: 0,
    totalTransactions: 0,
  });
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState({
    online: false,
    databaseMode: 'checking',
    blockchainIntegration: 'PENDING_SOLIDITY_ETHERS',
  });
  const [notifications, setNotifications] = useState([]);

  const dismissNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const notify = useCallback((type, title, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setNotifications((prev) => [...prev.slice(-3), { id, type, title, message }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 5000);
  }, []);

  const refreshData = useCallback(async (searchParams = {}) => {
    try {
      const [healthRes, prodRes, statsRes, shipRes, histRes] = await Promise.all([
        healthApi.check().catch(() => null),
        productsApi.list(searchParams),
        dashboardApi.stats(),
        shipmentsApi.list(),
        historyApi.listAll(),
      ]);

      if (healthRes) {
        setBackendStatus({
          online: true,
          databaseMode: healthRes.database?.mode || 'connected',
          blockchainIntegration: healthRes.blockchainIntegration || 'PENDING_SOLIDITY_ETHERS',
        });
      } else {
        setBackendStatus((prev) => ({ ...prev, online: true }));
      }

      const histList = histRes?.history || [];
      setHistoryEvents(histList);

      const mappedProducts = (prodRes?.products || []).map((p) => {
        const pHistory = histList
          .filter((h) => h.productId === p.productId)
          .slice()
          .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        return mapProductFromApi(p, pHistory);
      });

      setProducts(mappedProducts);
      setShipments(shipRes?.shipments || []);
      if (statsRes?.stats) {
        setRawStats(statsRes.stats);
      }
      return mappedProducts;
    } catch (err) {
      setBackendStatus((prev) => ({ ...prev, online: false, databaseMode: 'unreachable' }));
      throw err;
    }
  }, []);

  // Bootstrap auth session + initial DB load
  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      try {
        const token = getAuthToken();
        if (token) {
          try {
            const meRes = await authApi.me();
            if (mounted && meRes?.user) {
              setUser(meRes.user);
            }
          } catch {
            setAuthToken('');
            if (mounted) setUser(null);
          }
        }
        await refreshData();
      } catch (err) {
        if (mounted) {
          notify(
            'error',
            'Backend Unavailable',
            err?.message || 'Could not reach TraceChain API server.'
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, [notify, refreshData]);

  const loginWithApi = useCallback(
    async ({ email, password }) => {
      const res = await authApi.login({ email, password });
      setAuthToken(res.token);
      setUser(res.user);
      notify('success', 'Signed In', `Authenticated as ${res.user.role} (${res.user.email}).`);
      return res.user;
    },
    [notify]
  );

  const registerWithApi = useCallback(
    async ({ name, email, password, role, organization }) => {
      const res = await authApi.register({ name, email, password, role, organization });
      setAuthToken(res.token);
      setUser(res.user);
      notify('success', 'Account Created', `Registered ${res.user.role} account for ${res.user.email}.`);
      return res.user;
    },
    [notify]
  );

  const logoutUser = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore network failure on logout
    }
    setAuthToken('');
    setUser(null);
    notify('info', 'Logged Out', 'Session cleared.');
  }, [notify]);

  const registerProduct = useCallback(
    async (formData) => {
      const payload = {
        productId: formData.productId?.trim() || undefined,
        productName: formData.name?.trim(),
        description: formData.description?.trim() || '',
        category: formData.category,
        manufacturerName: formData.manufacturer?.trim() || undefined,
        manufacturingLocation: formData.location?.trim(),
        manufacturingDate: formData.mfgDate,
        currentLocation: formData.location?.trim(),
        productImage: formData.image || '',
      };

      const res = await productsApi.register(payload);
      await refreshData();
      const mapped = mapProductFromApi(res.product, res.initialHistory ? [res.initialHistory] : []);
      notify(
        'success',
        'Product Saved to MongoDB',
        `${mapped.name} (${mapped.id}) registered with QR verification URL.`
      );
      return {
        product: mapped,
        initialHistory: res.initialHistory,
      };
    },
    [notify, refreshData]
  );

  const fetchProductDetails = useCallback(async (productId) => {
    const res = await productsApi.getById(productId);
    const mapped = mapProductFromApi(res.product, res.history || []);
    return {
      product: mapped,
      history: res.history || [],
      shipments: res.shipments || [],
    };
  }, []);

  const updateProductCheckpoint = useCallback(
    async (productId, { currentLocation, currentStatus, notes }) => {
      const res = await productsApi.update(productId, {
        currentLocation,
        currentStatus,
        notes,
      });
      await refreshData();
      notify('success', 'Checkpoint Recorded', `${productId} updated to ${res.product.currentStatus}.`);
      return res;
    },
    [notify, refreshData]
  );

  const createShipment = useCallback(
    async (payload) => {
      const res = await shipmentsApi.create(payload);
      await refreshData();
      notify('success', 'Shipment Created', `Dispatched ${payload.productId} via ${payload.transportMethod}.`);
      return res;
    },
    [notify, refreshData]
  );

  const updateShipmentStatus = useCallback(
    async (shipmentId, payload) => {
      const res = await shipmentsApi.update(shipmentId, payload);
      await refreshData();
      notify('success', 'Shipment Updated', `Shipment status set to ${res.shipment.shipmentStatus}.`);
      return res;
    },
    [notify, refreshData]
  );

  const verifyProductById = useCallback(async (rawId) => {
    const id = String(rawId || '').trim();
    try {
      const res = await verifyApi.verify(id);
      const mapped = mapProductFromApi(res.product, res.history || []);
      return {
        authentic: Boolean(res.verified),
        status: res.status,
        queriedId: id,
        product: mapped,
        manufacturer: res.manufacturer,
        history: res.history || [],
        shipments: res.shipments || [],
        blockchainVerification: res.blockchainVerification,
      };
    } catch (err) {
      if (err.status === 404) {
        return {
          authentic: false,
          status: 'INVALID',
          queriedId: id,
          product: null,
          history: [],
          shipments: [],
          blockchainVerification: err.data?.blockchainVerification || null,
          message: err.message,
        };
      }
      throw err;
    }
  }, []);

  const transactions = useMemo(() => {
    return historyEvents.map((h) => ({
      id: h._id,
      hash: h.transactionHash || null,
      recordDigest: h.recordDigest,
      productId: h.productId,
      previousLocation: h.previousLocation,
      newLocation: h.newLocation,
      previousStatus: h.previousStatus,
      newStatus: h.newStatus,
      updatedByName: h.updatedByName,
      updatedByRole: h.updatedByRole,
      notes: h.notes,
      timestamp: h.timestamp,
      status: h.transactionHash ? 'On-Chain Confirmed' : 'DB Recorded (On-Chain Pending)',
      type: h.newStatus,
    }));
  }, [historyEvents]);

  const dashboardStats = useMemo(
    () => ({
      totalProducts: rawStats.totalRegisteredProducts,
      totalVerifiedProducts: rawStats.totalVerifiedProducts,
      inTransit: rawStats.productsInTransit,
      delivered: rawStats.deliveredProducts,
      manufacturing: rawStats.manufacturingProducts,
      totalShipments: rawStats.totalShipments,
      verifiedTxCount: rawStats.totalTransactions,
    }),
    [rawStats]
  );

  const heroStats = useMemo(
    () => ({
      registered: rawStats.totalRegisteredProducts,
      verifiedTransactions: rawStats.totalTransactions,
      inTransit: rawStats.productsInTransit,
      shipments: rawStats.totalShipments,
    }),
    [rawStats]
  );

  const value = {
    loading,
    backendStatus,
    products,
    shipments,
    transactions,
    user,
    notifications,
    dashboardStats,
    heroStats,
    notify,
    dismissNotification,
    refreshData,
    loginWithApi,
    registerWithApi,
    logoutUser,
    registerProduct,
    fetchProductDetails,
    updateProductCheckpoint,
    createShipment,
    updateShipmentStatus,
    verifyProductById,
  };

  return (
    <TraceChainContext.Provider value={value}>
      {children}
    </TraceChainContext.Provider>
  );
}

export function useTraceChain() {
  const ctx = useContext(TraceChainContext);
  if (!ctx) {
    throw new Error('useTraceChain must be used inside TraceChainProvider');
  }
  return ctx;
}
