import React from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Button,
  Grid,
  Box,
} from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
 
// 🎨 Mock de datos
const artwork = {
  artist: 'Sarah Miller',
  title: 'Chromatic Harmony',
  medium: 'Acrylic on Canvas',
  size: '24 × 36 inches',
  year: 2023,
  framing: 'Unframed',
  price: '$750',
  imageUrl: 'https://via.placeholder.com/600x400?text=Chromatic+Harmony', // Imagen simulada
  description:
    'Una exploración del color y la forma, usando pinceladas audaces y una paleta rica para crear una composición dinámica que evoca movimiento y emoción.',
};
 
const ProductDetail = () => {
  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="md" sx={{ mt: 5 }}>
        <Card>
          <CardMedia
            component="img"
            height="400"
            image={artwork.imageUrl}
            alt={artwork.title}
          />
          <CardContent>
            <Typography variant="h3" gutterBottom>
              {artwork.title}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              por {artwork.artist}
            </Typography>
            <Typography variant="body1" sx={{ mt: 2 }}>
              {artwork.description}
            </Typography>
  
            <Grid container spacing={2} sx={{ mt: 3 }}>
              <Grid item xs={6}>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>Especificaciones</Typography>
                <Box>
                  <Typography variant="body2"><strong>Tecnica:</strong> {artwork.medium}</Typography>
                  <Typography variant="body2"><strong>Tamaño:</strong> {artwork.size}</Typography>
                  <Typography variant="body2"><strong>Año:</strong> {artwork.year}</Typography>
                  <Typography variant="body2"><strong>Framing:</strong> {artwork.framing}</Typography>
                </Box>
              </Grid>
              <Grid item xs={6} display="flex" flexDirection="column" alignItems="center">
                <Typography variant="h4" color="primary">Valuada en</Typography>
                <Typography variant="h4" color="primary">{artwork.price}</Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Container>
    </ThemeProvider>
  );
}
 
export default ProductDetail;