// filepath: /home/marceci/uade/apis/APIS_Frontend/marketplace/src/redux/checkoutSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { jwtDecode } from 'jwt-decode';
import { createPurchase } from '../services/purchaseService';
import { createPurchaseDetail } from '../services/purchaseDetailService';
import { clearCart, selectCartItems, selectCartTotal } from './cartSlice';
import { invalidateRecordsCache, fetchRecords } from './RecordSlice';

// Tarifas de envío fijas del ejemplo
export const SHIPPING_RATES = {
  'United States': { standard: 10.00, express: 20.00 },
  'Canada': { standard: 12.00, express: 22.00 },
  'Brazil': { standard: 15.00, express: 25.00 },
  'Argentina': { standard: 14.00, express: 24.00 },
  'Germany': { standard: 18.00, express: 30.00 },
  'Japan': { standard: 20.00, express: 35.00 },
};

const initialState = {
  shipping: {
    fullName: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: '',
    shippingType: 'standard',
    shippingCost: 0,
  },
  payment: {
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: '',
    method: 'CARD', // nombre del método que guardaremos como paidWith
  },
  order: {
    purchaseId: null,
    date: null,
    items: [],
    subtotal: 0,
    shippingCost: 0,
    total: 0,
    status: 'idle', // idle | processing | succeeded | failed
    error: null,
  },
};

export const performCheckout = createAsyncThunk(
  'checkout/perform',
  async (_, { getState, dispatch, rejectWithValue }) => {
    const state = getState();
    const cartItems = selectCartItems(state);
    if (!cartItems || cartItems.length === 0) {
      return rejectWithValue('El carrito está vacío');
    }
    const subtotal = selectCartTotal(state);
    const { shipping, payment } = state.checkout;

    // Recalcular costo de envío
    const countryRates = SHIPPING_RATES[shipping.country];
    const shippingCost = countryRates ? countryRates[shipping.shippingType] : 0;
    const total = subtotal + shippingCost; // total double

    // userId -> buyerId
    const token = localStorage.getItem('token');
    if (!token) return rejectWithValue('Usuario no autenticado');
    let buyerId = null;
    try {
      const decoded = jwtDecode(token);
      buyerId = decoded.userId || decoded.id || decoded.sub;
    } catch {
      return rejectWithValue('Token inválido');
    }
    if (!buyerId) return rejectWithValue('buyerId no encontrado en token');

    // Formatear mailingAddress combinando campos
    const mailingAddressParts = [shipping.address, shipping.city, shipping.state, shipping.country, shipping.zip].filter(Boolean);
    const mailingAddress = mailingAddressParts.join(', ');

    // PurchaseRequestDTO exige:
    // buyerId (Long), totalAmount (int), purchaseState (String), mailingAddress (String), date (LocalDate), paymentMethod (String), purchaseDetailIds (List<Long>)
    const purchasePayload = {
      buyerId: Number(buyerId),
      totalAmount: Math.round(total), // convertimos a int
      purchaseState: 'CREATED', // estado inicial elegido
      mailingAddress,
      date: new Date().toISOString().slice(0, 10), // YYYY-MM-DD
      paymentMethod: payment.method || 'CARD',
      purchaseDetailIds: [], // se llenará luego al crear los detalles
    };

    let purchaseCreated;
    try {
      purchaseCreated = await createPurchase(purchasePayload);
    } catch (err) {
      return rejectWithValue(err?.response?.data?.message || err.message || 'No se pudo crear la compra');
    }

    const purchaseId = purchaseCreated?.purchaseId || purchaseCreated?.id;
    if (!purchaseId) {
      return rejectWithValue('La compra no devolvió purchaseId');
    }

    // Crear detalles y acumular IDs para potencial update futuro (si se requiere)
    const detailIds = [];
    for (const item of cartItems) {
      const detailPayload = {
        purchaseId,
        publicationId: item.publicationId,
        amount: item.quantity,
        unitPrice: item.finalPrice,
      };
      try {
        const createdDetail = await createPurchaseDetail(detailPayload);
        const idDetail = createdDetail?.purchaseDetailId || createdDetail?.id;
        if (idDetail) detailIds.push(idDetail);
      } catch (detailErr) {
        return rejectWithValue(detailErr?.response?.data?.message || detailErr.message || 'Error creando detalle de compra');
      }
    }

    // Limpiar carrito y refrescar historial
    dispatch(clearCart());
    dispatch(invalidateRecordsCache());
    dispatch(fetchRecords());

    return {
      purchaseId,
      date: purchasePayload.date,
      items: cartItems.map(ci => ({ name: ci.name, quantity: ci.quantity, price: ci.finalPrice })),
      subtotal,
      shippingCost,
      total,
      detailIds,
    };
  }
);

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    setShippingField: (state, action) => {
      const { field, value } = action.payload;
      state.shipping[field] = value;
      if (field === 'country' || field === 'shippingType') {
        const rates = SHIPPING_RATES[state.shipping.country];
        state.shipping.shippingCost = rates ? rates[state.shipping.shippingType] : 0;
      }
    },
    setPaymentField: (state, action) => {
      const { field, value } = action.payload;
      state.payment[field] = value;
      if (field === 'method') state.payment.method = value;
    },
    resetCheckout: (state) => {
      Object.assign(state, initialState);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(performCheckout.pending, (state) => {
        state.order.status = 'processing';
        state.order.error = null;
      })
      .addCase(performCheckout.fulfilled, (state, action) => {
        state.order.status = 'succeeded';
        state.order.error = null;
        state.order.purchaseId = action.payload.purchaseId;
        state.order.date = action.payload.date;
        state.order.items = action.payload.items;
        state.order.subtotal = action.payload.subtotal;
        state.order.shippingCost = action.payload.shippingCost;
        state.order.total = action.payload.total;
      })
      .addCase(performCheckout.rejected, (state, action) => {
        state.order.status = 'failed';
        state.order.error = action.payload || 'Error en el checkout';
      });
  }
});

export const { setShippingField, setPaymentField, resetCheckout } = checkoutSlice.actions;

export const selectShipping = state => state.checkout.shipping;
export const selectPayment = state => state.checkout.payment;
export const selectOrder = state => state.checkout.order;

export default checkoutSlice.reducer;
