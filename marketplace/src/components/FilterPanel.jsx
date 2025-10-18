// FilterPanel.jsx
import { 
  Box, 
  Typography, 
  Slider, 
  Button, 
  Autocomplete, 
  TextField, 
  FormControlLabel, 
  Switch 
} from "@mui/material";

const autocompleteSx = {
  backgroundColor: "white",
  borderRadius: 1,
  "& .MuiOutlinedInput-root": { borderRadius: 2 },
};

export default function FilterPanel({
  filters,
  setters,
  options,
  onClearFilters,
  sx // Prop opcional para los estilos del contenedor principal
}) {
  return (
    <Box sx={sx}>
      <Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, color: "#333" }}>
          Filtros
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {/* ✅ Filtro para TIPO DE PUBLICACIÓN (usa el estado 'publicationType') */}
          <Autocomplete
            size="small"
            multiple
            limitTags={2}
            id="tipo-publicacion-autocomplete"
            options={options.categorias || []} // Aseguramos que sea un array
            value={filters.publicationType}
            onChange={(event, newValue) => setters.setPublicationType(newValue)}
            renderInput={(params) => <TextField {...params} label="Tipo de Publicación" />}
            sx={autocompleteSx}
          />

          {/* ✅ Filtro para RANGO DE PRECIO */}
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
              Rango de Precio
            </Typography>
            <Box sx={{ display: "flex", gap: 1, mb: 1 }}>
              <TextField
                size="small"
                type="number"
                label="Mínimo"
                value={filters.minPrice}
                onChange={(e) => setters.setMinPrice(Number(e.target.value))}
                inputProps={{ min: 0 }}
                sx={autocompleteSx}
              />
              <TextField
                size="small"
                type="number"
                label="Máximo"
                value={filters.price}
                onChange={(e) => setters.setPrice(Number(e.target.value))}
                inputProps={{ min: 0 }}
                sx={autocompleteSx}
              />
            </Box>
            <Slider
              value={[filters.minPrice, filters.price]}
              onChange={(event, newValue) => {
                setters.setMinPrice(newValue[0]);
                setters.setPrice(newValue[1]);
              }}
              valueLabelDisplay="auto"
              step={500}
              min={0}
              max={10000}
            />
          </Box>

          {/* ✅ Filtro para DESCUENTO (usa el estado 'hasDiscount') */}
          <FormControlLabel
            control={
              <Switch
                checked={filters.hasDiscount}
                onChange={(event) => setters.setHasDiscount(event.target.checked)}
              />
            }
            label="Publicaciones con descuento"
          />
          {/* Puedes agregar más filtros aquí siguiendo el mismo patrón */}
        </Box>
      </Box>
      
      <Button variant="outlined" color="primary" onClick={onClearFilters} sx={{ mt: 3 }}>
        Limpiar filtros
      </Button>
    </Box>
  );
}