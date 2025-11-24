import React from "react";
import {
  Box,
  Typography,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  IconButton,
  Paper,
  Chip
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { ThemeProvider} from '@mui/material/styles';
import theme from '../themes/theme';
import { useSelector, useDispatch } from 'react-redux';
import { selectCartItems, selectCartTotal, removeFromCart } from '../redux/cartSlice.js';

const Cart1 = () => {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartTotal);
  const currency = React.useMemo(() => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }), []);

  const handleRemove = (item) => {
    dispatch(removeFromCart({ productId: item.productId, publicationId: item.publicationId }));
  };

  return (
    <ThemeProvider theme={theme}>
      <Paper elevation={3} sx={{ m:1, p:3 }}>
        <Typography variant="h5" gutterBottom>
          🛒 Tu carrito
        </Typography>
        {cartItems.length === 0 ? (
          <Typography color="text.secondary">No hay productos en el carrito.</Typography>
        ) : (
          <List>
            {cartItems.map((item) => (
              <ListItem key={`${item.publicationId}-${item.productId}`} secondaryAction={
                <IconButton edge="end" aria-label="remove" onClick={() => handleRemove(item)}>
                  <DeleteIcon />
                </IconButton>
              }>
                <ListItemAvatar>
                  <Avatar variant="square" src={item.image || undefined} />
                </ListItemAvatar>
                <ListItemText
                  primary={item.name}
                  secondary={
                    <Box display="flex" flexDirection="column" gap={0.5}>
                      <Typography variant="body2">Artista: {item.authorName || 'Desconocido'}</Typography>
                      <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                        <Typography variant="body2">
                          Precio: {currency.format(item.finalPrice)}
                          {item.discount >= 1 && (
                            <Typography component="span" variant="body2" sx={{ textDecoration: 'line-through', color: 'text.secondary', ml: 1 }}>
                              {currency.format(item.price)}
                            </Typography>
                          )}
                        </Typography>
                        {item.discount >= 1 && (
                          <Chip size="small" color="secondary" label={`${Math.round(item.discount)}% OFF`} />
                        )}
                        <Typography variant="body2">Cantidad: {item.quantity}</Typography>
                        <Typography variant="body2" fontWeight={600}>Total: {currency.format(item.finalPrice * item.quantity)}</Typography>
                      </Box>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
        <Divider sx={{ my: 2 }} />
        <Box display="flex" justifyContent="space-between" mb={2}>
          <Typography variant="subtitle1">Subtotal:</Typography>
          <Typography variant="subtitle1">{currency.format(subtotal)}</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" mb={2}>
          El costo de envío se calcula en el siguiente paso.
        </Typography>
      </Paper>
    </ThemeProvider>
  );
};

export default Cart1;