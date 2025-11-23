import React, { useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  List,
  ListItem,
  ListItemText,
  Divider,
  Grid,
  Button,
  Alert
} from '@mui/material';
import { useNavigate } from 'react-router';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import { useDispatch, useSelector } from 'react-redux';
import { performCheckout, selectOrder } from '../redux/checkoutSlice.js';

const Cart4 = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const order = useSelector(selectOrder);

  useEffect(() => {
    // Si aún no se realizó el checkout, intentarlo ahora.
    if (order.status === 'idle') {
      dispatch(performCheckout());
    }
  }, [order.status, dispatch]);

  const handleClick = () => {
    navigate('/marketplace');
  };

  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="sm">
        <Box sx={{ mt: 4 }}>
          <Typography variant="h4" gutterBottom>
            🎉 Gracias por tu compra!
          </Typography>
          {order.status === 'processing' && (
            <Alert severity="info" sx={{ mb: 2 }}>Procesando tu orden...</Alert>
          )}
          {order.status === 'failed' && (
            <Alert severity="error" sx={{ mb: 2 }}>{order.error}</Alert>
          )}
          {order.status === 'succeeded' && (
            <>
              <Typography variant="body1" sx={{ mb: 2 }}>
                Tu orden <strong>{order.purchaseId}</strong> se ha realizado correctamente el <strong>{order.date}</strong>.
              </Typography>
              <Paper elevation={3} sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Resumen de compra
                </Typography>
                <List>
                  {order.items.map((item, index) => (
                    <React.Fragment key={index}>
                      <ListItem>
                        <ListItemText
                          primary={`${item.name} x${item.quantity}`}
                          secondary={`${currency.format(item.price)} cada uno`}
                        />
                        <Typography variant="body2">
                          {currency.format(item.price * item.quantity)}
                        </Typography>
                      </ListItem>
                      <Divider />
                    </React.Fragment>
                  ))}
                </List>
                <Grid container justifyContent="space-between" sx={{ mt: 2 }}>
                  <Typography variant="subtitle1"><strong>Subtotal:</strong></Typography>
                  <Typography variant="subtitle1"><strong>{currency.format(order.subtotal)}</strong></Typography>
                </Grid>
                <Grid container justifyContent="space-between" sx={{ mt: 1 }}>
                  <Typography variant="subtitle1"><strong>Envío:</strong></Typography>
                  <Typography variant="subtitle1"><strong>{currency.format(order.shippingCost)}</strong></Typography>
                </Grid>
                <Divider sx={{ my: 1 }} />
                <Grid container justifyContent="space-between" sx={{ mt: 1 }}>
                  <Typography variant="subtitle1"><strong>Total:</strong></Typography>
                  <Typography variant="subtitle1"><strong>{currency.format(order.total)}</strong></Typography>
                </Grid>
              </Paper>
            </>
          )}
          <Box sx={{ mt: 4 }}>
            <Button variant="contained" color="primary" fullWidth onClick={handleClick} disabled={order.status === 'processing'}>
              Regresar a la pagina principal
            </Button>
          </Box>
        </Box>
      </Container>
    </ThemeProvider>
  );
};

export default Cart4;