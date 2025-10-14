import React, { useState } from 'react';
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

const Cart3 = () => {
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: ''
  });
 
  const handleChange = (e) => {
    setPaymentData({ ...paymentData, [e.target.name]: e.target.value });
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
                  <Typography variant="body1">Subtotal productos: <strong>$500</strong></Typography>
                  <Typography variant="body1">Costo de envío: <strong>$20</strong></Typography>
                  <Typography variant="h6" sx={{ mt: 1 }}>Total: <strong>$520</strong></Typography>
              </Grid>
          </Box>
          </Container>
      </Paper>
    </ThemeProvider>
  );
};

export default Cart3;