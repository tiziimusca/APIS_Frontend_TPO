import { Box, Typography, Slider, Button } from "@mui/material";
import { useEffect, useState } from "react";
import CardPubli from "../components/CardPubli";
import { ThemeProvider } from '@mui/material/styles';
import Pagination from '@mui/material/Pagination';
import theme from '../themes/theme';
import FilterPanel from "../components/FilterPanel";
import * as React from 'react';
import Paper from '@mui/material/Paper';
import InputBase from '@mui/material/InputBase';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from 'react-router-dom';
import { fetchPublications, selectPublicationsAreFresh, selectCachedPublications, loadCachedPublications } from "../redux/publicationsSlice";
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

  const { items: publicaciones = [], status: publicacionesStatus = 'idle', totalPages: publicacionesTotalPages = 1, currentPage: publicacionesCurrentPage = 0 } = useSelector((state) => state.publications || {});
  const areFresh = useSelector(selectPublicationsAreFresh);

  const filters = useSelector((state) => state.filters || {});

  const publicacionesLastFilters = useSelector((state) => state.publications?.lastFilters || {});
  const publicationsCache = useSelector((state) => state.publications?.cache || {});
  const DEFAULT_SERVER_PAGE_SIZE = 50;

  // build a stable payloadFilters and requested page/size so we can consult cache via a selector
  const payloadFilters = React.useMemo(() => ({
    publicationType: filters.publicationType || [],
    hasDiscount: !!filters.hasDiscount,
    maxPrice: filters.price || 10000,
    minPrice: filters.minPrice || 0,
    query: filters.query || '',
  }), [filters.publicationType, filters.hasDiscount, filters.price, filters.minPrice, filters.query]);

  const requestedPageCache = React.useMemo(() => ((payloadFilters.query || '').trim().length > 0 ? 0 : (filters.page || 0)), [payloadFilters.query, filters.page]);

  const cachedEntry = useSelector((state) => selectCachedPublications(state, requestedPageCache, payloadFilters));

  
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

      // If the user is searching (client-side), avoid server-side search fetch.
      const isSearch = (payloadFilters.query || '').trim().length > 0;

      if (isSearch) {
        // If we already have publications loaded, use client-side filtering (no fetch).
        if ((publicaciones || []).length > 0) return;
        // If there are no publications loaded yet, fetch a baseline page WITHOUT query
        // so client-side search can operate. This avoids sending the query to the backend.
        const requestedSizeInit = filters.pageSize || DEFAULT_SERVER_PAGE_SIZE;
        dispatch(fetchPublications({ page: 0, size: requestedSizeInit, filters: { ...payloadFilters, query: '' } }));
        return;
      }

      // If we have a fresh cached entry for this page+filters, use it instead of refetching.
      if (cachedEntry) {
        // If the UI already has the same items as the cached entry, do nothing.
        try {
          const currentSerialized = JSON.stringify(publicaciones || []);
          const cachedSerialized = JSON.stringify(cachedEntry.items || []);
          if (currentSerialized === cachedSerialized) return;
        } catch (e) {
          // if serialization fails, fall back to loading the cache
        }

        // Load the cached entry into state so the UI shows correct items without refetch
        dispatch(loadCachedPublications({ items: cachedEntry.items, totalPages: cachedEntry.totalPages, page: requestedPageCache, filters: payloadFilters, lastFetch: cachedEntry.lastFetch }));
        return;
      }

      const useFullFetch = (payloadFilters.query || '').trim().length > 0;
      const requestedSize = useFullFetch ? 100 : (filters.pageSize || DEFAULT_SERVER_PAGE_SIZE);
      const requestedPage = useFullFetch ? 0 : (filters.page || 0);

      // debug: confirmar qué filtros/paginación se envían al thunk
      // eslint-disable-next-line no-console
      console.debug('fetchPublications payload', { page: requestedPage, size: requestedSize, filters: payloadFilters });

      dispatch(fetchPublications({ page: requestedPage, size: requestedSize, filters: payloadFilters }));
    }, 300);

    return () => clearTimeout(handler);
  }, [dispatch, filters.publicationType, filters.hasDiscount, filters.price, filters.minPrice, filters.query, filters.pageSize, filters.page, publicacionesStatus, areFresh, publicaciones.length, publicacionesCurrentPage, publicacionesLastFilters]);

useEffect(() => {
  setLocalSearch(filters.query || '');
}, [filters.query]);

  const { visibleSlice, computedTotalPages } = React.useMemo(() => {
    const q = (filters.query || '').trim().toLowerCase();
    if (!q) {
      return { visibleSlice: publicaciones || [], computedTotalPages: publicacionesTotalPages };
    }

    // Build the search pool from cached pages + current items so searches cover what we've fetched
    let list = [];
    const cacheEntries = Object.values(publicationsCache || {});
    if (cacheEntries.length > 0) {
      for (const e of cacheEntries) {
        if (Array.isArray(e.items)) list = list.concat(e.items);
      }
    }
    // ensure current page items are included
    if (Array.isArray(publicaciones)) list = list.concat(publicaciones);
    // dedupe by publicationId
    const seen = new Map();
    list = list.filter((pub) => {
      const id = pub?.publicationId || pub?.id || JSON.stringify(pub);
      if (seen.has(id)) return false;
      seen.set(id, true);
      return true;
    });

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