import React, { useState } from 'react';
import {
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  IconButton,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';

// Mock de obras favoritas
const initialFavorites = [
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
];

const FavoritesGallery = () => {
  const [favorites, setFavorites] = useState(initialFavorites);
  const navigate = useNavigate();

  const removeFromFavorites = (id) => {
    setFavorites((prev) => prev.filter((art) => art.id !== id));
  };

  return (
    <ThemeProvider theme={theme}>
    <>
      <Typography variant="h4" gutterBottom sx={{ mt: 4, fontWeight: 'bold' }}>
        Mis Favoritos
      </Typography>
      <Grid container spacing={4}>
        {favorites.map((art) => (
          <Grid item xs={12} sm={6} md={4} key={art.id}>
            <Card sx={{ position: 'relative' }}>
              <CardMedia
                component="img"
                height="200"
                image={art.imageUrl}
                alt={art.title}
              />
              <IconButton
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  color: 'red',
                  backgroundColor: 'white',
                  '&:hover': { backgroundColor: '#f0f0f0' },
                }}
                onClick={() => removeFromFavorites(art.id)}
              >
                <FavoriteIcon />
              </IconButton>
              <CardContent>
                <Typography variant="h6">{art.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  por {art.artist}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {art.price}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {art.medium} · {art.size}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {art.year} · {art.framing}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {art.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </>
    </ThemeProvider>
  );
};

export default FavoritesGallery;
