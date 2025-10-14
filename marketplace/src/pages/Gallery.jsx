import React from 'react';
import {
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  Button,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
 
// Simulación de múltiples obras
export const artworks = [
  {
    id: '1',
    artist: 'Sarah Miller',
    title: 'Chromatic Harmony',
    medium: 'Acrylic on Canvas',
    size: '24 × 36 inches',
    year: 2023,
    framing: 'Unframed',
    price: '$750',
    imageUrl: 'https://via.placeholder.com/400x300?text=Chromatic+Harmony',
    description:
      'Exploración del color y la forma con pinceladas audaces y una paleta rica.',
  },
  {
    id: '2',
    artist: 'Leo Ramirez',
    title: 'Silent Echoes',
    medium: 'Oil on Wood',
    size: '30 × 40 inches',
    year: 2022,
    framing: 'Framed',
    price: '$980',
    imageUrl: 'https://via.placeholder.com/400x300?text=Silent+Echoes',
    description:
      'Una pieza introspectiva que juega con la textura y el silencio visual.',
  },
  {
    id: '3',
    artist: 'Maya Chen',
    title: 'Fragmented Dreams',
    medium: 'Mixed Media',
    size: '20 × 30 inches',
    year: 2021,
    framing: 'Unframed',
    price: '$620',
    imageUrl: 'https://via.placeholder.com/400x300?text=Fragmented+Dreams',
    description:
      'Sueños rotos representados a través de capas y contrastes de color.',
  },
    {
    id: '3',
    artist: 'Maya Chen',
    title: 'Fragmented Dreams',
    medium: 'Mixed Media',
    size: '20 × 30 inches',
    year: 2021,
    framing: 'Unframed',
    price: '$620',
    imageUrl: 'https://via.placeholder.com/400x300?text=Fragmented+Dreams',
    description:
      'Sueños rotos representados a través de capas y contrastes de color.',
  },
    {
    id: '3',
    artist: 'Maya Chen',
    title: 'Fragmented Dreams',
    medium: 'Mixed Media',
    size: '20 × 30 inches',
    year: 2021,
    framing: 'Unframed',
    price: '$620',
    imageUrl: 'https://via.placeholder.com/400x300?text=Fragmented+Dreams',
    description:
      'Sueños rotos representados a través de capas y contrastes de color.',
  },
    {
    id: '3',
    artist: 'Maya Chen',
    title: 'Fragmented Dreams',
    medium: 'Mixed Media',
    size: '20 × 30 inches',
    year: 2021,
    framing: 'Unframed',
    price: '$620',
    imageUrl: 'https://via.placeholder.com/400x300?text=Fragmented+Dreams',
    description:
      'Sueños rotos representados a través de capas y contrastes de color.',
  },
];
 
const Gallery = () => {
    const navigate = useNavigate();
    
    return (
      <ThemeProvider theme={theme}>
        <>
        <Typography variant="h4" gutterBottom sx={{ mt: 4 }}>
            Art Gallery
        </Typography>
        <Grid container spacing={4}>
            {artworks.map((art) => (
            <Grid item xs={12} sm={6} md={4} key={art.id}>
                <Card>
                <CardMedia
                    component="img"
                    height="200"
                    image={art.imageUrl}
                    alt={art.title}
                />
                <CardContent>
                    <Typography variant="h6">{art.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                    por {art.artist}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                    {art.price}
                    </Typography>
                    <Button
                    variant="outlined"
                    size="small"
                    sx={{ mt: 2 }}
                    onClick={() => navigate(`/product/${art.id}`)}
                    >
                    Ver detalles
                    </Button>
                </CardContent>
                </Card>
            </Grid>
            ))}
        </Grid>
        </>
      </ThemeProvider>
    );
};
 
export default Gallery;