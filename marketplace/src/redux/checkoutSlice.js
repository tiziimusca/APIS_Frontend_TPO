import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { createPurchase } from '../services/purchaseService';
import { createPurchaseDetail } from '../services/purchaseDetailService';
import { clearCart, selectCartItems, selectCartTotal } from './cartSlice';
import { patchProduct } from '../services/productService';
import { updateInventory, getInventoryByUserAndProduct } from '../services/inventoryService';
import { invalidateRecordsCache, fetchRecords } from './RecordSlice';
import { invalidateInventoryCache, fetchInventoryByUserId } from './inventorySlice';

export const SHIPPING_RATES = {
  'Estados Unidos': { standard: 10.00, express: 20.00 },
  'Canada': { standard: 12.00, express: 22.00 },
  'Brasil': { standard: 15.00, express: 25.00 },
  'Argentina': { standard: 14.00, express: 24.00 },
  'Alemania': { standard: 18.00, express: 30.00 },
  'Japon': { standard: 20.00, express: 35.00 },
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
    method: 'CARD',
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

    const countryRates = SHIPPING_RATES[shipping.country];
    const shippingCost = countryRates ? countryRates[shipping.shippingType] : 0;
    const total = subtotal + shippingCost;

    const buyerId = state.auth?.user?.userId;
    if (!buyerId) return rejectWithValue('Usuario no autenticado');

    const mailingAddressParts = [shipping.address, shipping.city, shipping.state, shipping.country, shipping.zip].filter(Boolean);
    const mailingAddress = mailingAddressParts.join(', ');

    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const localDateStr = `${yyyy}-${mm}-${dd}`;

    const purchasePayload = {
      buyerId: Number(buyerId),
      totalAmount: Math.round(total),
      purchaseState: 'CREATED',
      mailingAddress,
      date: localDateStr,
      paymentMethod: payment.method || 'CARD',
      purchaseDetailIds: [],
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

      try {
        const ownerId = state.auth?.user?.userId;
        if (ownerId && item.productId) {
          try {
            const inv = await getInventoryByUserAndProduct(ownerId, item.productId);
            if (inv && typeof inv.stock === 'number') {
              const newStock = Math.max(0, inv.stock - item.quantity);
              await updateInventory(inv.inventoryId || inv.id, { ...inv, stock: newStock });
            }
          } catch (ignoreInventoryErr) {
            if (item.productId) {
              try {
                if (typeof item.stockAvailable === 'number') {
                  const newGlobalStock = Math.max(0, item.stockAvailable - item.quantity);
                  await patchProduct(item.productId, { stockAvailable: newGlobalStock });
                }
              } catch (ignoreProductErr) {
              }
            }
          }
        } else if (item.productId && typeof item.stockAvailable === 'number') {
          try {
            const newGlobalStock = Math.max(0, item.stockAvailable - item.quantity);
            await patchProduct(item.productId, { stockAvailable: newGlobalStock });
          } catch (ignoreProductErr2) {
          }
        }
      } catch (stockErrOuter) {
        console.warn('Problema con el stock', item.productId, stockErrOuter?.message);
      }
    }

    dispatch(clearCart());
    dispatch(invalidateRecordsCache());
    dispatch(fetchRecords());
    try {
      if (buyerId) {
        dispatch(invalidateInventoryCache(buyerId));
        dispatch(fetchInventoryByUserId(buyerId));
      }
    } catch {}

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
    resetOrderStatus: (state) => {
      state.order.status = 'idle';
      state.order.error = null;
      state.order.purchaseId = null;
      state.order.items = [];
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

export const { setShippingField, setPaymentField, resetCheckout, resetOrderStatus } = checkoutSlice.actions;

export const selectShipping = state => state.checkout.shipping;
export const selectPayment = state => state.checkout.payment;
export const selectOrder = state => state.checkout.order;

export default checkoutSlice.reducer;
