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

const mainContainerSx = {
  display: "flex",
  gap: 4,
  px: 6,
  py: 4,
  pb: 6, // Espacio para el footer
};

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
  maxHeight: "calc(100vh - 120px)", // Limitar altura máxima
  overflowY: "auto", // Scroll interno si es necesario
  position: "sticky",
  top: 100, // Mantener fijo con margen desde arriba
  alignSelf: "flex-start", // Alinear al inicio
};

const autocompleteSx = {
  backgroundColor: "white",
  borderRadius: 1,
  "& .MuiOutlinedInput-root": { borderRadius: 2 },
};

export default function HomePage() {

  const [publicaciones, setPublicaciones] = useState([]); 
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredPublications, setFilteredPublications] = useState([]);
  const [totalPages, setTotalPages] = useState(0); 

  const [publicationType, setPublicationType] = useState([]);
  const [hasDiscount, setHasDiscount] = useState(false);
  const [price, setPrice] = useState(10000);
  const [minPrice, setMinPrice] = useState(0);

  const [paginaActual, setPagina] = useState(1);
  const publicacionesPorPagina = 6;

useEffect(() => {
  const loadPublications = async () => {
    try {
      const filters = {
        publicationType: publicationType,
        hasDiscount: hasDiscount,
        maxPrice: price,
        minPrice: minPrice,
      };
      const pageIndex = paginaActual - 1;

      const data = await getAllPublications(pageIndex, publicacionesPorPagina, filters);
      
      if (data && data.content) {
        setPublicaciones(data.content);      // Guardamos el "original"
        setFilteredPublications(data.content); // Mostramos todo al principio
        setTotalPages(data.totalPages);
        console.log("Publicaciones cargadas:", data.content);
      }
    } catch (error) {
      console.error("Error al cargar publicaciones:", error);
    }
  };

  loadPublications();
}, [paginaActual, publicationType, hasDiscount, price, minPrice]);

useEffect(() => {
  let result = publicaciones;

  // Filtro de descuento: solo publicaciones con descuento distinto de 0
  if (hasDiscount) {
    result = result.filter((pub) => Number(pub?.discount ?? 0) !== 0);
  }

  // Filtro de búsqueda por nombre o autor
  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    result = result.filter(
      (pub) =>
        (pub.productName && pub.productName.toLowerCase().includes(term)) ||
        (pub.authorName && pub.authorName.toLowerCase().includes(term))
    );
  }

  setFilteredPublications(result);
}, [searchTerm, publicaciones, hasDiscount]);

  // Función para cambiar de página
  const paginate = (event, pageNumber) => {
    setPagina(pageNumber);
  };
  
  // Función para limpiar filtros
  const handleClearFilters = () => {
    setPublicationType([]);
    setHasDiscount(false);
    setPrice(10000);
    setMinPrice(0);
    setPagina(1); // volvemos a la página 1.
  };

  const filterProps = {
    filters: { publicationType, hasDiscount, price, minPrice },
    setters: { setPublicationType, setHasDiscount, setPrice, setMinPrice },
    options: { categorias: ["listing", "auction", "rental"] },
    onClearFilters: handleClearFilters,
  };


   return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: '100vh',
          backgroundColor: theme.palette.background.default,
          pt: 4,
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
            mt: 4,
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
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              {/* botón para limpiar texto cuando hay contenido */}
              {searchTerm ? (
                <IconButton
                  aria-label="clear"
                  onClick={() => setSearchTerm('')}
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
                  /* mantener la búsqueda reactiva por searchTerm (useEffect). Aquí podemos forzar pagina 1 */
                  setPagina(1);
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
                {filteredPublications.map((value) => (
                  console.log("Rendering CardPubli with id:", value.publicationId),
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
                ))}
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Pagination 
                  count={totalPages} 
                  page={paginaActual} 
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