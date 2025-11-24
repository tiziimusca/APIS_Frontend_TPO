import React, { useEffect, useState } from 'react';
import { Grid, Typography, IconButton, Box, Button, CircularProgress, Paper, Pagination } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import CardPubli from '../components/CardPubli';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFavorites, removeFavorite, selectFavoritesAreFresh } from '../redux/favoritesSlice.js';

const FavoritesGallery = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items: favorites, status, error, removing } = useSelector((state) => state.favorites);
  const areFresh = useSelector(selectFavoritesAreFresh);

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(3);

  useEffect(() => {
    // Evitar dispatch duplicados: si ya está en progreso no re-disparamos.
    if (status === 'pending') return;

    // Solo fetch si los datos no están frescos
    if (!areFresh) {
      dispatch(fetchFavorites());
    }
    // notar: no incluimos favorites.length en las dependencias para evitar
    // re-ejecuciones cuando la lista cambia tras el fetch
  }, [dispatch, areFresh, status]);

  const pageSize = itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(favorites.length / pageSize));

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
    if (currentPage < 1) setCurrentPage(1);
  }, [itemsPerPage, favorites.length, totalPages, currentPage]);

  const startIndex = (currentPage - 1) * pageSize;
  const visibleFavorites = favorites.slice(startIndex, startIndex + pageSize);

  const handleRemove = (id) => dispatch(removeFavorite(id));

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ minHeight: '100vh', backgroundColor: theme.palette.background.default, pt: 4, px: 3 }}>
        <Paper elevation={3} sx={{ p: 4, borderRadius: 3, width: '100%', maxWidth: 1280, mx: 'auto', mt: 4 }}>
          <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 2, textAlign: 'center', borderColor: theme.palette.divider, bgcolor: 'background.paper' }}>
            <Typography variant="h4" fontWeight="bold" sx={{ mb: 1 }}>Mis Favoritos</Typography>
            <Typography variant="subtitle1" color="text.secondary">Publicaciones que guardaste — un lugar personal para reencontrarte con lo que más te gusta</Typography>
          </Paper>

          {status === 'pending' ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : status === 'failed' ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <Typography color="error">{error || 'Error al cargar favoritos'}</Typography>
            </Box>
          ) : favorites.length === 0 ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <Paper sx={{ p: 4, textAlign: 'center', maxWidth: 640 }} elevation={3}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Aún no guardaste favoritas</Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>Explora obras y guarda las que más te inspiren para verlas aquí.</Typography>
                <Button variant="contained" color="primary" onClick={() => navigate('/marketplace')}>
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
                          image={art.publicationPicture || art.image || 'https://via.placeholder.com/400x300?text=Sin+Imagen'}
                          price={art.price}
                          artist={art.authorName}
                        />
                        <IconButton
                          aria-label="Quitar de favoritos"
                          onClick={() => handleRemove(art.favouriteId)}
                          sx={{ position: 'absolute', top: 10, right: 10, bgcolor: 'rgba(255,255,255,0.9)', '&:hover': { bgcolor: 'rgba(255,255,255,1)' } }}
                          disabled={removing[art.favouriteId] === 'pending'}
                        >
                          <FavoriteIcon color={removing[art.favouriteId] === 'failed' ? 'disabled' : 'error'} />
                        </IconButton>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                  <Pagination count={totalPages} page={currentPage} onChange={(e, value) => setCurrentPage(value)} color="primary" />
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
