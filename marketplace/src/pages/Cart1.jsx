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
  Paper
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { ThemeProvider} from '@mui/material/styles';
import theme from '../themes/theme';
 
const cartItems = [
  {
    id: 1,
    title: "Abstract Landscape",
    artist: "Anya Petrov",
    price: 250.0,
    image: "https://via.placeholder.com/100x100?text=Abstract+Landscape"
  },
  {
    id: 2,
    title: "Cityscape at Dusk",
    artist: "Leo Maxwell",
    price: 200.0,
    image: "https://via.placeholder.com/100x100?text=Cityscape+at+Dusk"
  },
  {
    id: 3,
    title: "Floral Still Life",
    artist: "Clara Bernard",
    price: 180.0,
    image: "https://via.placeholder.com/100x100?text=Floral+Still+Life"
  }
];
 
const Cart1 = () => {
    const subtotal = cartItems.reduce((acc, item) => acc + item.price, 0);
    return (
      <ThemeProvider theme={theme}>
        <Paper elevation={3} sx={{ m:1, padding: 3 }}>
        <Typography variant="h5" gutterBottom>
            🛒 Tu carrito
        </Typography>
        <List>
            {cartItems.map((item) => (
            <ListItem key={item.id} secondaryAction={
                <IconButton edge="end" aria-label="remove">
                <DeleteIcon />
                </IconButton>
            }>
                <ListItemAvatar>
                <Avatar variant="square" src={item.image} />
                </ListItemAvatar>
                <ListItemText
                primary={item.title}
                secondary={`Artista: ${item.artist} — $${item.price.toFixed(2)}`}
                />
            </ListItem>
            ))}
        </List>
 
        <Divider sx={{ my: 2 }} />
 
        <Box display="flex" justifyContent="space-between" mb={2}>
            <Typography variant="subtitle1">Subtotal:</Typography>
            <Typography variant="subtitle1">${subtotal.toFixed(2)}</Typography>
        </Box>
 
        <Typography variant="body2" color="text.secondary" mb={2}>
            El costo de envío se calcula en el siguiente paso.
        </Typography>
        </Paper>
      </ThemeProvider>
    );
};
 
export default Cart1;