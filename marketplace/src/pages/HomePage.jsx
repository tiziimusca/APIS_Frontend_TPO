import { Box, Typography, Slider, Button } from "@mui/material";
import { useEffect, useState } from "react";
import CardPubli from "../components/CardPubli";
import imagen from "../assets/imagen.jpg";
import imagen2 from "../assets/imagen2.jpg";
import { ThemeProvider } from '@mui/material/styles';
import { Autocomplete, TextField } from "@mui/material";
import Pagination from '@mui/material/Pagination';
import theme from '../themes/theme';


export default function HomePage() {
  const publicaciones = [
    { id: 1, title: "Obra Maestra 1", artist: "Artista 1", image: imagen, price: 100, category: "Pintura", technique: "Óleo" },
    { id: 2, title: "Obra Maestra 2", artist: "Artista 2", image: imagen2, price: 200, category: "Escultura", technique: "Acuarela" },
    { id: 3, title: "Obra Maestra 3", artist: "Artista 3", image: imagen, price: 300, category: "Fotografía", technique: "Digital" },
    { id: 4, title: "Obra Maestra 4", artist: "Artista 4", image: imagen2, price: 400, category: "Pintura", technique: "Óleo" },
    { id: 5, title: "Obra Maestra 5", artist: "Artista 5", image: imagen, price: 500, category: "Escultura", technique: "Acuarela" },
    { id: 6, title: "Obra Maestra 6", artist: "Artista 1", image: imagen2, price: 600, category: "Fotografía", technique: "Digital" },
    { id: 7, title: "Obra Maestra 7", artist: "Artista 2", image: imagen, price: 700, category: "Pintura", technique: "Óleo" },
    { id: 8, title: "Obra Maestra 8", artist: "Artista 3", image: imagen2, price: 800, category: "Escultura", technique: "Acuarela" },
    { id: 9, title: "Obra Maestra 9", artist: "Artista 4", image: imagen, price: 900, category: "Fotografía", technique: "Digital" },
    { id: 10, title: "Obra Maestra 10", artist: "Artista 5", image: imagen2, price: 1000, category: "Pintura", technique: "Óleo" },
    { id: 11, title: "Obra Maestra 11", artist: "Artista 1", image: imagen, price: 1100, category: "Escultura", technique: "Acuarela" },
    { id: 12, title: "Obra Maestra 12", artist: "Artista 2", image: imagen2, price: 1200, category: "Fotografía", technique: "Digital" },
    { id: 13, title: "Obra Maestra 13", artist: "Artista 3", image: imagen, price: 1300, category: "Pintura", technique: "Óleo" },
    { id: 14, title: "Obra Maestra 14", artist: "Artista 4", image: imagen2, price: 1400, category: "Escultura", technique: "Acuarela" }, 
    { id: 15, title: "Obra Maestra 15", artist: "Artista 5", image: imagen, price: 1500, category: "Fotografía", technique: "Digital" },
    { id: 16, title: "Obra Maestra 16", artist: "Artista 1", image: imagen2, price: 1600, category: "Pintura", technique: "Óleo" },
    { id: 17, title: "Obra Maestra 17", artist: "Artista 2", image: imagen, price: 1700, category: "Escultura", technique: "Acuarela" },
    { id: 18, title: "Obra Maestra 18", artist: "Artista 3", image: imagen2, price: 1800, category: "Fotografía", technique: "Digital" },
    { id: 19, title: "Obra Maestra 19", artist: "Artista 4", image: imagen, price: 1900, category: "Pintura", technique: "Óleo" },
    { id: 20, title: "Obra Maestra 20", artist: "Artista 5", image: imagen2, price: 2000, category: "Escultura", technique: "Acuarela" },
  ];

  const names = ["Artista 1", "Artista 2", "Artista 3"];
  const categorias = ["Pintura", "Escultura", "Fotografía"];
  const tecnicas = ["Óleo", "Acuarela", "Digital"];

  const [personName, setPersonName] = useState([]);
  const [categoria, setCategoria] = useState([]);
  const [tecnica, setTecnica] = useState([]);
  const [precio, setPrecio] = useState(10000);
  const [filteredPublications, setFilteredPublications] = useState(publicaciones);
  const [paginaActual, setPagina] = useState(1);
  const publicacionesPorPagina = 6;
  const indexUltimaPublicacion = paginaActual * publicacionesPorPagina;
  const indexPrimeraPublicacion = indexUltimaPublicacion - publicacionesPorPagina;
  const publicacionesActuales = filteredPublications.slice(indexPrimeraPublicacion, indexUltimaPublicacion);
  const paginate = (pageNumber) => setPagina(pageNumber);


  useEffect(() => {
    const result = publicaciones.filter((pub) => {
      return (!personName.length || personName.includes(pub.artist)) &&
            (!categoria.length || categoria.includes(pub.category)) &&
            (!tecnica.length || tecnica.includes(pub.technique)) &&
            (pub.price <= precio);
    });
    setFilteredPublications(result);
    setPagina(1); 
    }, [personName, categoria, tecnica, precio]);

  const handleClearFilters = () => {
    setPersonName([]);
    setCategoria([]);
    setTecnica([]);
    setPrecio(10000);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{
          display: "flex",
          gap: 4,
          px: 6,
          py: 4,
          bgcolor: "#fafafa",
          minHeight: "100vh",
        }}>
        {/* FILTROS */}
        <Box
          sx={{
            width: 250,
            flexShrink: 0,
            background: "linear-gradient(to bottom, #ffffff, #f2f3f7)",
            borderRadius: 3,
            border: "1px solid #e0e0e0",
            p: 3,
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            flexDirection: "column",
            display: "flex",
            justifyContent: "space-between",
            height: "fit-content",
            position: "sticky",
            top: 50,
          }}
          >
          <Box>
          <Typography variant="subtitle1" sx={{
                fontWeight: 700,
                mb: 2,
                color: "#333",
                letterSpacing: "0.5px",
              }}>
            Filtros
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {/* --- AUTOR --- */}
            <Autocomplete
                size="small"
                multiple
                limitTags={2}
                id="autores-autocomplete"
                options={names}
                value={personName}
                onChange={(event, newValue) => setPersonName(newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Autores"
                    placeholder="Seleccionar..."
                    size="small"
                  />
                )}
                sx={{
                  backgroundColor: "white",
                  borderRadius: 1,
                  "& .MuiOutlinedInput-root": { borderRadius: 2 },
                }}
              />

              {/* --- TÉCNICA --- */}
              <Autocomplete
                size="small"
                multiple
                limitTags={2}
                id="tecnica-autocomplete"
                options={tecnicas}
                value={tecnica}
                onChange={(event, newValue) => setTecnica(newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Técnica"
                    placeholder="Seleccionar..."
                    size="small"
                  />
                )}
                sx={{
                  backgroundColor: "white",
                  borderRadius: 1,
                  "& .MuiOutlinedInput-root": { borderRadius: 2 },
                }}
              />

              {/* --- CATEGORÍA --- */}
              <Autocomplete
                size="small"
                multiple
                limitTags={2}
                id="categoria-autocomplete"
                options={categorias}
                value={categoria}
                onChange={(event, newValue) => setCategoria(newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Categoría"
                    placeholder="Seleccionar..."
                    size="small"
                  />
                )}
                sx={{
                  backgroundColor: "white",
                  borderRadius: 1,
                  "& .MuiOutlinedInput-root": { borderRadius: 2 },
                }}
              />

              {/* --- PRECIO --- */}
              <Typography variant="body2" sx={{ fontWeight: 600, mt: 2 }}>
                Precio
              </Typography>
              <Slider
                value={precio}
                onChange={(e, newValue) => setPrecio(newValue)}
                valueLabelDisplay="auto"
                step={50}
                min={0}
                max={10000}
              />
            </Box>
          </Box>

          <Button
            variant="outlined"
            color="primary"
            onClick={handleClearFilters}
            sx={{ mt: 3, borderRadius: 2, textTransform: "none" }}
          >
            Limpiar filtros
          </Button>
        </Box>

        {/* GALERÍA */}
        <Box 
              sx={{ 
                maxWidth: '1200px', // Un límite razonable, puedes ajustarlo
                mx: 'auto',        // Margen automático en los ejes X para centrarlo
                px: 2              // Un poco de padding para que no toque los bordes en pantallas chicas
              }}
            >
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" sx={{ color: "#222", mb: 3, fontWeight: 600 }}>
              Obras de Arte
            </Typography>

            {/* ✅ Este Box es el contenedor de la grilla. Las propiedades ya están correctas. */}
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
              {publicacionesActuales.map((value) => (
                <Box
                  key={value.id}
                  sx={{
                    width: { 
                      xs: '100%', 
                      sm: 'calc(50% - 12px)', 
                      md: 'calc(33.333% - 16px)' 
                    },
                  }}
                >
                  <CardPubli
                    id={value.id}
                    title={value.title}
                    artist={value.artist}
                    image={value.image}
                    price={value.price}
                  />
                </Box>
              ))}
            </Box>

            {/* ✅ Ponemos la paginación AFUERA de la grilla y la centramos */}
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination 
                count={Math.ceil(filteredPublications.length / publicacionesPorPagina)} 
                page={paginaActual} 
                variant="outlined" 
                color="primary" 
                onChange={(event, page) => paginate(page)} 
              />
            </Box>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}