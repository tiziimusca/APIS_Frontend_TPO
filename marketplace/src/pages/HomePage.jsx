import { Box, Typography, Slider, Button } from "@mui/material";
import { useEffect, useState } from "react";
import CardPubli from "../components/CardPubli";
import { ThemeProvider } from '@mui/material/styles';
import { Autocomplete, TextField } from "@mui/material";
import Pagination from '@mui/material/Pagination';
import theme from '../themes/theme';
import { getAllPublications } from "../services/publicationService";
import FilterPanel from "../components/FilterPanel";
import * as React from 'react';
import Paper from '@mui/material/Paper';
import InputBase from '@mui/material/InputBase';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import DirectionsIcon from '@mui/icons-material/Directions';
import CloseIcon from '@mui/icons-material/Close';
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from 'react-router-dom';
import { fetchPublications, selectPublicationsAreFresh } from "../redux/publicationsSlice";
import { setFilter, clearFilters, setPage } from '../redux/filtersSlice';

const filtersColumnSx = {
  width: 250,
  flexShrink: 0,
  background: "linear-gradient(to bottom, #ffffff, #f2f3f7)",
  borderRadius: 3,
  border: "1px solid #e0e0e0",
  p: 3,
  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  height: "fit-content",
  maxHeight: "calc(100vh - 120px)",
  overflowY: "auto",
  position: "sticky",
  top: 100,
  alignSelf: "flex-start",
};

export default function HomePage() {

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items: publicaciones = [], status: publicacionesStatus = 'idle', totalPages: publicacionesTotalPages = 1} = useSelector((state) => state.publications || {});
  const areFresh = useSelector(selectPublicationsAreFresh);

  const filters = useSelector((state) => state.filters || {});

  
  const [localSearch, setLocalSearch] = useState(filters.query || '');

  useEffect(() => {
    const t = setTimeout(() => {
      if ((filters.query || '') !== localSearch) {
        dispatch(setFilter({ key: 'query', value: localSearch }));
      }
    }, 350);
    return () => clearTimeout(t);
  }, [localSearch, dispatch]);

useEffect(() => {
  const handler = setTimeout(() => {
    if (publicacionesStatus === 'pending') return;
    // Solo fetch si no hay datos frescos en cache
    if (areFresh && publicaciones.length > 0) return;

    const payloadFilters = {
      publicationType: filters.publicationType || [],
      hasDiscount: filters.hasDiscount || false,
      maxPrice: filters.price || 10000,
      minPrice: filters.minPrice || 0,
      query: filters.query || '',
    };

    const useFullFetch = (filters.query || '').trim().length > 0;
    const requestedSize = useFullFetch ? 100 : (filters.pageSize || 6);
    const requestedPage = useFullFetch ? 0 : (filters.page || 0);

    dispatch(fetchPublications({ page: requestedPage, size: requestedSize, filters: payloadFilters }));
  }, 300);

  return () => clearTimeout(handler);
}, [dispatch, filters.publicationType, filters.hasDiscount, filters.price, filters.minPrice, filters.query, filters.pageSize, filters.page, publicacionesStatus, areFresh, publicaciones.length]);

useEffect(() => {
  setLocalSearch(filters.query || '');
}, [filters.query]);

  const { visibleSlice, computedTotalPages } = React.useMemo(() => {
    const q = (filters.query || '').trim().toLowerCase();
    if (!q) {
      return { visibleSlice: publicaciones || [], computedTotalPages: publicacionesTotalPages };
    }

    let list = publicaciones || [];
    list = list.filter((pub) => {
      const name = (pub.productName || '').toLowerCase();
      const author = (pub.authorName || '').toLowerCase();
      return name.includes(q) || author.includes(q);
    });

    if (filters.hasDiscount) {
      list = list.filter((pub) => Number(pub?.discount || 0) > 0);
    }

    const pageSize = filters.pageSize || 6;
    const pageIndex = filters.page || 0;
    const total = list.length;
    const totalPagesLocal = Math.max(1, Math.ceil(total / pageSize));
    const start = pageIndex * pageSize;
    const slice = list.slice(start, start + pageSize);
    return { visibleSlice: slice, computedTotalPages: totalPagesLocal };
  }, [publicaciones, filters.query, filters.hasDiscount, filters.page, filters.pageSize, publicacionesTotalPages]);

  const paginate = (event, pageNumber) => {
    dispatch(setPage(pageNumber - 1));
  };
  
  const handleClearFilters = () => {
    dispatch(clearFilters());
  };

  const filterProps = {
    filters: { ...filters },
    setters: {
      setPublicationType: (val) => dispatch(setFilter({ key: 'publicationType', value: val })),
      setHasDiscount: (val) => dispatch(setFilter({ key: 'hasDiscount', value: val })),
      setPrice: (val) => dispatch(setFilter({ key: 'price', value: val })),
      setMinPrice: (val) => dispatch(setFilter({ key: 'minPrice', value: val })),
      setQuery: (val) => dispatch(setFilter({ key: 'query', value: val })),
    },
    options: { categorias: ["listing", "auction", "rental"] },
    onClearFilters: handleClearFilters,
  };

   return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: '1050px',
          backgroundColor: theme.palette.background.default,
          pt: 4,
          px: 3,
          mb: 5,
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            borderRadius: 3,
            width: '90%',
            maxWidth: 1280,
            mx: 'auto',
            mt: 4,
            m: "auto", 
            mb: 2
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
            <Paper
              component="form"
              onSubmit={(e) => e.preventDefault()}
              sx={{
                p: '6px 8px',
                display: 'flex',
                alignItems: 'center',
                width: { xs: '100%', sm: 560 },
                maxWidth: 800,
                borderRadius: 6,
                boxShadow: '0 6px 20px rgba(16,24,40,0.08)',
                bgcolor: '#ffffff',
                border: '1px solid rgba(0,0,0,0.06)'
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', px: 1 }}>
                <SearchIcon color="action" />
              </Box>

              <InputBase
                sx={{ ml: 1, flex: 1, fontSize: 16 }}
                placeholder="Buscar producto, artista..."
                inputProps={{ 'aria-label': 'busca un producto' }}
                value={localSearch}
                onChange={(e) => { setLocalSearch(e.target.value);}}
              />

              {localSearch ? (
                <IconButton
                  aria-label="clear"
                  onClick={() => {
                    setLocalSearch('');
                    dispatch(setFilter({ key: 'query', value: '' }));
                    dispatch(setPage(0));
                  }}
                  sx={{ p: 1 }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              ) : null}

              <Divider sx={{ height: 28, m: 0.5 }} orientation="vertical" />

              <IconButton
                type="button"
                sx={{ p: '8px 12px', ml: 0.5 }}
                aria-label="search"
                onClick={() => {
                  dispatch(setFilter({ key: 'query', value: localSearch }));
                  dispatch(setPage(0));
                }}
              >
                <SearchIcon color="primary" />
              </IconButton>
            </Paper>
          </Box>
          <Box sx={{ display: 'flex', gap: 4 }}>
            <FilterPanel {...filterProps} sx={filtersColumnSx} />
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="h4" sx={{ color: "#222", mb: 3, fontWeight: 600 }}>
                Obras de Arte
              </Typography>

              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                {visibleSlice && visibleSlice.length > 0 ? (
                  visibleSlice.map((value) => (
                    <Box
                      key={value.publicationId}
                      sx={{ width: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(33.333% - 16px)' } }}
                    >
                      <CardPubli 
                        publicationId={value.publicationId}
                        artist={value.authorName || "Artista Desconocido"}
                        productName={value.productName || "Sin Título"}
                        image={value.productPicture || 'https://via.placeholder.com/400x300?text=Sin+Imagen'}
                        price={value.price}
                        discount={value.discount || 0}  
                      />
                    </Box>
                  ))
                ) : (
                  <Box sx={{ width: '100%', textAlign: 'center', py: 8 }}>
                    <Typography variant="h6">No se encontraron resultados</Typography>
                    <Typography color="text.secondary">Intenta con otros términos o borra los filtros.</Typography>
                  </Box>
                )}
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Pagination 
                  count={computedTotalPages} 
                  page={(filters.page || 0) + 1} 
                  variant="outlined" 
                  color="primary" 
                  onChange={paginate} 
                />
              </Box>
            </Box>
          </Box>
        </Paper>
      </Box>
    </ThemeProvider>
  );
}