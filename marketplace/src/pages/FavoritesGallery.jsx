import React, { useEffect, useState } from 'react';
import {
  Grid,
  Typography,
  IconButton,
  Box,
  Button,
  CircularProgress,
  Paper,
  useTheme,
  useMediaQuery,
  Stack,
} from '@mui/material';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import { getFavouritesByUserId } from '../services/favouriteService';
import { jwtDecode } from 'jwt-decode';
import CardPubli from '../components/CardPubli';
import { deleteFavourite } from '../services/favouriteService';
import imagen from '../assets/imagen.jpg';

const FavoritesGallery = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(3); // change this number to change items per page
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const decode = token ? jwtDecode(token) : {};


  const fetchFavorites = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getFavouritesByUserId(decode.userId);
      const items = Array.isArray(data) ? data : data?.content || [];
      setFavorites(items);
      const pagesLocal = Math.max(1, Math.ceil(items.length / itemsPerPage));
      setCurrentPage((p) => Math.min(p, pagesLocal));
    } catch (err) {
      console.error('Error loading favourites', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    if (decode?.userId && mounted) {
      fetchFavorites();
    } else {
      setLoading(false);
    }
    return () => (mounted = false);
  }, [token]);

  const removeFromFavorites = async (favouriteId) => {
    // Optimistic UI: remove locally first
    const prev = favorites;
    setFavorites((p) => p.filter((art) => art.favouriteId !== favouriteId));
    try {
  await deleteFavourite(favouriteId);
  // After successful delete, refresh the list from server to keep in sync
  await fetchFavorites();
    } catch (err) {
      console.error('Error removing favourite', err);
      // Revert optimistic update on failure
      setFavorites(prev);
      setError(err);
    }
  };

  const pageSize = itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(favorites.length / pageSize));

  React.useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
    if (currentPage < 1) setCurrentPage(1);
  }, [itemsPerPage, favorites.length, totalPages]);

  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const visibleFavorites = favorites.slice(startIndex, endIndex);

  const goPrev = () => setCurrentPage((p) => Math.max(1, p - 1));
  const goNext = () => setCurrentPage((p) => Math.min(totalPages, p + 1));
  const goTo = (n) => setCurrentPage(Math.max(1, Math.min(totalPages, n)));

  return (
    <ThemeProvider theme={theme}>

      <Box sx={{ mb: 6, mx: 9, maxWidth: 1200, mt: 2 }}>
        {/* Hero */}
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>
            Mis Favoritos
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Obras de arte que guardaste — un lugar personal para redescubrir arte
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <Typography color="error">No se encontraron favoritos.</Typography>
          </Box>
        ) : favorites.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <Paper sx={{ p: 4, textAlign: 'center', maxWidth: 640 }} elevation={3}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Aún no guardaste favoritas</Typography>
              <Typography color="text.secondary" sx={{ mb: 3 }}>Explora obras y guarda las que más te inspiren para verlas aquí.</Typography>
              <Button variant="contained" color="primary" onClick={() => navigate('/')}>Explorar obras</Button>
            </Paper>
          </Box>
        ) : (
          <>
            <Grid container spacing={4} sx={{ mb: 4 }}>
            {visibleFavorites.map((art) => {
              return (
                <Grid item xs={12} sm={6} md={4} key={art.favouriteId}>
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <Box sx={{ position: 'relative', width: '100%', maxWidth: 360 }}>
                      <CardPubli
                        publicationId={art.publicationId}
                        productName={art.publicationType}
                        image={art.image}
                        price={art.price}
                        artist={art.userName}
                      />

                        <IconButton
                          aria-label="Quitar de favoritos"
                          onClick={() => removeFromFavorites(art.favouriteId)}
                          sx={{ position: 'absolute', top: 10, right: 10, bgcolor: 'rgba(255,255,255,0.9)', '&:hover': { bgcolor: 'rgba(255,255,255,1)' } }}
                        >
                          <FavoriteIcon color="error" />
                        </IconButton>
                      </Box>
                    </Box>
                  </Grid>
                );
              })}
            </Grid>
            {/* Pagination controls */}
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 2, mt: 1 }}>
              <IconButton onClick={goPrev} disabled={currentPage === 1} aria-label="Anterior">
                <ArrowBackIosNewIcon />
              </IconButton>

              <Stack direction="row" spacing={1}>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <Button
                    key={i}
                    size="small"
                    variant={currentPage === i + 1 ? 'contained' : 'text'}
                    onClick={() => goTo(i + 1)}
                    sx={{ minWidth: 32, px: 1 }}
                  >
                    {i + 1}
                  </Button>
                ))}
              </Stack>

                <IconButton onClick={goNext} disabled={currentPage === totalPages} aria-label="Siguiente">
                  <ArrowForwardIosIcon />
                </IconButton>
              </Box>
              </>
          )}
      </Box>

    </ThemeProvider>
  );
};

export default FavoritesGallery;
