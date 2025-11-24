import React, { useState, useMemo } from 'react';
import {
  Container,
  TextField,
  Button,
  Typography,
  Grid,
  Box,
  InputAdornment,
  Paper,
  Divider
} from '@mui/material';
import {ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import { useDispatch, useSelector } from 'react-redux';
import { setPaymentField, selectPayment, selectShipping } from '../redux/checkoutSlice.js';
import { selectCartTotal } from '../redux/cartSlice.js';
import { SHIPPING_RATES } from '../redux/checkoutSlice.js';

const Cart3 = () => {
  const dispatch = useDispatch();
  const paymentStore = useSelector(selectPayment);
  const shippingStore = useSelector(selectShipping);
  const subtotal = useSelector(selectCartTotal);
  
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
  const currency = useMemo(() => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }), []);
 
  const handleChange = (e) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({ ...prev, [name]: value }));
    dispatch(setPaymentField({ field: name, value }));
  };
 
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
                  label="Numero de tarjeta"
                  name="cardNumber"
                  fullWidth
                  value={paymentData.cardNumber}
                  onChange={handleChange}
                  InputProps={{
                      inputMode: 'numeric',
                      pattern: '[0-9]*',
                      endAdornment: <InputAdornment position="end">💳</InputAdornment>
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
                  />
              </Grid>
              <Grid item xs={6}>
                  <TextField
                  label="Fecha de expiracion (MM/YY)"
                  name="expiryDate"
                  fullWidth
                  value={paymentData.expiryDate}
                  onChange={handleChange}
                  />
              </Grid>
              <Grid item xs={6}>
                  <TextField
                  label="CVV"
                  name="cvv"
                  fullWidth
                  value={paymentData.cvv}
                  onChange={handleChange}
                  type="password"
                  inputProps={{ maxLength: 4 }}
                  />
              </Grid>
              </Grid>
              <Grid item xs={12}>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body1">Subtotal productos: <strong>{currency.format(subtotal)}</strong></Typography>
                  <Typography variant="body1">Costo de envío: <strong>{currency.format(shippingCost)}</strong></Typography>
                  <Typography variant="h6" sx={{ mt: 1 }}>Total: <strong>{currency.format(total)}</strong></Typography>
              </Grid>
          </Box>
          </Container>
      </Paper>
    </ThemeProvider>
  );
};

export default Cart3;