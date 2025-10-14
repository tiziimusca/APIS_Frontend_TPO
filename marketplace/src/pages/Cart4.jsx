import React from 'react';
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
  Button
} from '@mui/material';
import { useNavigate } from 'react-router';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
 
// 🧪 Mock de datos simulando respuesta del backend
const mockPurchaseData = {
  orderId: 'ORD-2025-00123',
  buyer: 'Sophia Carter',
  date: '2025-10-08',
  items: [
    { name: 'Abstract Landscape', quantity: 1, price: 250.00 },
    { name: 'Cityscape at Dusk', quantity: 1, price: 200.00 },
    { name: 'Floral Still Life', quantity: 1, price: 180.00 }
  ],
  total: 630.00
};
 
const Cart4 = () => {
    const { orderId, buyer, date, items, total } = mockPurchaseData;
    const  navigate = useNavigate();
 
    const handleClick = async () => {
        navigate("/")
    };    
   
    return (
        <ThemeProvider theme={theme}>
            <Container maxWidth="sm">
            <Box sx={{ mt: 4 }}>
                <Typography variant="h4" gutterBottom>
                🎉 Gracias por tu compra!
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                Hola <strong>{buyer}</strong>, tu orden <strong>{orderId}</strong> se ha realizado correctamente el <strong>{date}</strong>.
                </Typography>
    
                <Paper elevation={3} sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                    Resumen de compra
                </Typography>
                <List>
                    {items.map((item, index) => (
                    <React.Fragment key={index}>
                        <ListItem>
                        <ListItemText
                            primary={`${item.name} x${item.quantity}`}
                            secondary={`$${item.price.toFixed(2)} cada uno`}
                        />
                        <Typography variant="body2">
                            ${ (item.price * item.quantity).toFixed(2) }
                        </Typography>
                        </ListItem>
                        <Divider />
                    </React.Fragment>
                    ))}
                </List>
                <Grid container justifyContent="space-between" sx={{ mt: 2 }}>
                    <Typography variant="subtitle1"><strong>Total:</strong></Typography>
                    <Typography variant="subtitle1"><strong>${total.toFixed(2)}</strong></Typography>
                </Grid>
                </Paper>
    
                <Box sx={{ mt: 4 }}>
                <Button variant="contained" color="primary" fullWidth onClick={handleClick}>
                    Regresar a la pagina principal
                </Button>
                </Box>
            </Box>
            </Container>
        </ThemeProvider>
    );
};

export default Cart4;