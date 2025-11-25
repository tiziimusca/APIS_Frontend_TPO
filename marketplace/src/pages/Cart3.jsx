import React, { useState, useMemo, useEffect } from 'react';
import {
  Container,
  TextField,
  Button,
  Typography,
  Grid,
  Box,
  InputAdornment,
  Paper,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useNavigate } from 'react-router';
import {ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import { useDispatch, useSelector } from 'react-redux';
import { setPaymentField, selectPayment, selectShipping, performCheckout, selectOrder } from '../redux/checkoutSlice.js';
import { selectCartTotal, selectCartItems } from '../redux/cartSlice.js';
import { SHIPPING_RATES } from '../redux/checkoutSlice.js';

const Cart3 = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const paymentStore = useSelector(selectPayment);
  const shippingStore = useSelector(selectShipping);
  const subtotal = useSelector(selectCartTotal);
  const cartItems = useSelector(selectCartItems);
  const order = useSelector(selectOrder);
  
  const [paymentData, setPaymentData] = useState({
    cardNumber: paymentStore.cardNumber,
    cardHolder: paymentStore.cardHolder,
    expiryDate: paymentStore.expiryDate,
    cvv: paymentStore.cvv
  });

  const shippingCost = useMemo(() => {
    const country = shippingStore.country || '';
    const shippingType = shippingStore.shippingType || 'standard';
    const countryRates = SHIPPING_RATES[country];
    return countryRates ? countryRates[shippingType] : 0;
  }, [shippingStore.country, shippingStore.shippingType]);

  const total = subtotal + shippingCost;
  const [openConfirm, setOpenConfirm] = useState(false);
  const [localTriggered, setLocalTriggered] = useState(false);
  const currency = useMemo(() => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }), []);
 
  const detectBrand = (digits) => {
    if (/^3[47]\d{0,13}$/.test(digits)) return 'amex';
    if (/^4\d{0,15}$/.test(digits)) return 'visa';
    if (/^(5[1-5]|2[2-7])\d{0,14}$/.test(digits)) return 'mastercard';
    if (/^6(?:011|5)\d{0,12}$/.test(digits)) return 'discover';
    return 'unknown';
  };

  const formatCardNumber = (value, brandHint) => {
    const digits = (value || '').replace(/\D/g, '').slice(0, 19);
    const brand = brandHint || detectBrand(digits);
    if (brand === 'amex') {
      const part1 = digits.slice(0, 4);
      const part2 = digits.slice(4, 10);
      const part3 = digits.slice(10, 15);
      return [part1, part2, part3].filter(Boolean).join(' ');
    }
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (value) => {
    const digits = (value || '').replace(/\D/g, '').slice(0, 4);
    let mm = digits.slice(0, 2);
    let yy = digits.slice(2, 4);
    if (mm.length === 1 && parseInt(mm, 10) > 1) {
      mm = `0${mm}`;
      yy = digits.slice(1, 3);
    }
    if (mm.length === 2) {
      let m = parseInt(mm, 10);
      if (m === 0) m = 1;
      if (m > 12) m = 12;
      mm = String(m).padStart(2, '0');
    }
    return yy ? `${mm}/${yy}` : mm;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({ ...prev, [name]: value }));
  };
  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value);
    setPaymentData(prev => ({ ...prev, cardNumber: formatted }));
  };

  const handleExpiryChange = (e) => {
    const formatted = formatExpiry(e.target.value);
    setPaymentData(prev => ({ ...prev, expiryDate: formatted }));
  };

  const handleCvvChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 3);
    setPaymentData(prev => ({ ...prev, cvv: digits }));
  };

  const handleOpenModal = () => {
    setOpenConfirm(true);
  };

  const handleCloseModal = () => {
    if (order.status !== 'processing') {
      setOpenConfirm(false);
    }
  };

  const handleConfirmPurchase = () => {
    if (order.status === 'idle') {
      setLocalTriggered(true);
      dispatch(performCheckout());
    }
  };

  useEffect(() => {
    if (openConfirm && order.status === 'succeeded') {
      setOpenConfirm(false);
      navigate('/checkout');
    }
  }, [openConfirm, order.status, navigate]);

  return (
    <ThemeProvider theme={theme}>
        <Paper elevation={3} sx={{ m:1, padding: 3 }}>
          <Container maxWidth="sm">
          <Box sx={{ mb: 2}}>
              <Typography variant="h5" gutterBottom mb={1}>
              Método de pago
              </Typography>
              <Grid container spacing={3}>
              <Grid item xs={12}>
                  <TextField
                    label="Número de tarjeta"
                    name="cardNumber"
                    fullWidth
                    placeholder="1234 5678 9012 3456"
                    value={paymentData.cardNumber}
                    onChange={handleCardNumberChange}
                    onBlur={() => handleBlurField('cardNumber')}
                    InputProps={{
                      inputMode: 'numeric',
                      endAdornment: <InputAdornment position="end">💳</InputAdornment>
                    }}
                    inputProps={{
                      'aria-label': 'Número de tarjeta',
                      maxLength: 19
                    }}
                  />
              </Grid>
              <Grid item xs={12}>
                  <TextField
                  label="Nombre del titular"
                  name="cardHolder"
                  fullWidth
                  value={paymentData.cardHolder}
                    onChange={handleChange}
                    onBlur={() => handleBlurField('cardHolder')}
                  />
              </Grid>
              <Grid item xs={6}>
                  <TextField
                    label="Vencimiento (MM/YY)"
                    name="expiryDate"
                    fullWidth
                    placeholder="MM/YY"
                    value={paymentData.expiryDate}
                    onChange={handleExpiryChange}
                    onBlur={() => handleBlurField('expiryDate')}
                    InputProps={{ inputMode: 'numeric' }}
                    inputProps={{ maxLength: 5 }}
                  />
              </Grid>
              <Grid item xs={6}>
                  <TextField
                    label="CVV"
                    name="cvv"
                    fullWidth
                    value={paymentData.cvv}
                    onChange={handleCvvChange}
                    onBlur={() => handleBlurField('cvv')}
                    type="password"
                    placeholder={'3 dígitos'}
                    inputProps={{ maxLength: 3, inputMode: 'numeric' }}
                  />
              </Grid>
              </Grid>
              <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body1">Subtotal productos: <strong>{currency.format(subtotal)}</strong></Typography>
                  <Typography variant="body1">Costo de envío: <strong>{currency.format(shippingCost)}</strong></Typography>
                  <Typography variant="h6" sx={{ mt: 1 }}>Total: <strong>{currency.format(total)}</strong></Typography>
                  <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
                    <Button variant="contained" color="primary" onClick={handleOpenModal} disabled={cartItems.length === 0}>
                      Confirmar compra
                    </Button>
                  </Box>
              </Grid>
          </Box>
          </Container>
      </Paper>

      <Dialog open={openConfirm} onClose={handleCloseModal} fullWidth maxWidth="sm">
        <DialogTitle>Confirmar compra</DialogTitle>
        <DialogContent dividers>
          <Typography variant="subtitle1" gutterBottom>Resumen</Typography>
          {cartItems.map((item, idx) => (
            <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2">{item.name} x{item.quantity}</Typography>
              <Typography variant="body2">{currency.format(item.finalPrice * item.quantity)}</Typography>
            </Box>
          ))}
          <Divider sx={{ my: 1 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2">Subtotal</Typography>
            <Typography variant="body2">{currency.format(subtotal)}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2">Envío</Typography>
            <Typography variant="body2">{currency.format(shippingCost)}</Typography>
          </Box>
          <Divider sx={{ my: 1 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="subtitle2">Total</Typography>
            <Typography variant="subtitle2">{currency.format(total)}</Typography>
          </Box>
          {order.status === 'failed' && (
            <Alert severity="error" sx={{ mt: 2 }}>{order.error}</Alert>
          )}
          {order.status === 'processing' && (
            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={20} />
              <Typography variant="body2">Procesando compra...</Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModal} disabled={order.status === 'processing'}>Cancelar</Button>
          {order.status === 'failed' && (
            <Button onClick={handleConfirmPurchase} color="warning">Reintentar</Button>
          )}
          {order.status === 'idle' && (
            <Button onClick={handleConfirmPurchase} variant="contained" color="primary" disabled={cartItems.length === 0}>Confirmar</Button>
          )}
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
};

export default Cart3;