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
  Pagination,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import { getFavouritesByUserId } from '../services/favouriteService';
import { jwtDecode } from 'jwt-decode';
import CardPubli from '../components/CardPubli';
import { deleteFavourite } from '../services/favouriteService';

const FavoritesGallery = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(3);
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
      <Box
        sx={{
          minHeight: '100vh',
          backgroundColor: theme.palette.background.default,
          pt: 4, // mismo espacio superior que Inventory/Gallery
          px: 3,
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            borderRadius: 3,
            width: '100%',
            maxWidth: 1280,
            mx: 'auto',
            mt: 4, // igual que Inventory
          }}
        >
          {/* Header con recuadro */}
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              mb: 4,
              borderRadius: 2,
              textAlign: 'center',
              borderColor: theme.palette.divider,
              bgcolor: 'background.paper',
            }}
          >
            <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>
              Mis Favoritos
            </Typography>
            <Typography variant="subtitle1" color="text.secondary">
              Publicaciones que guardaste — un lugar personal para reencontrarte con lo que más te gusta
            </Typography>
          </Paper>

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
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>
                  Aún no guardaste favoritas
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                  Explora obras y guarda las que más te inspiren para verlas aquí.
                </Typography>
                <Button variant="contained" color="primary" onClick={() => navigate('/')}>
                  Explorar obras
                </Button>
              </Paper>
            </Box>
          ) : (
            <>
              <Grid container spacing={4} sx={{ mb: 4 }}>
                {visibleFavorites.map((art) => (
                  <Grid item xs={12} sm={6} md={4} key={art.favouriteId}>
                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                      <Box sx={{ position: 'relative', width: '100%', maxWidth: 360 }}>
                        <CardPubli
                          publicationId={art.publicationId}
                          productName={art.productName}
                          image={
                            art.publicationPicture ||
                            art.image ||
                            'https://via.placeholder.com/400x300?text=Sin+Imagen'
                          }
                          price={art.price}
                          artist={art.authorName}
                        />
                        <IconButton
                          aria-label="Quitar de favoritos"
                          onClick={() => removeFromFavorites(art.favouriteId)}
                          sx={{
                            position: 'absolute',
                            top: 10,
                            right: 10,
                            bgcolor: 'rgba(255,255,255,0.9)',
                            '&:hover': { bgcolor: 'rgba(255,255,255,1)' },
                          }}
                        >
                          <FavoriteIcon color="error" />
                        </IconButton>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                  <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={(e, value) => setCurrentPage(value)}
                    color="primary"
                  />
                </Box>
              )}
            </>
          )}
        </Paper>
      </Box>
    </ThemeProvider>
  );
};

export default FavoritesGallery;
