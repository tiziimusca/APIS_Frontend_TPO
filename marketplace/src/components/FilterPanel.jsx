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
            id="categoria-autocomplete"
            options={options.categorias || []} // Aseguramos que sea un array
            value={filters.publicationType}
            onChange={(event, newValue) => setters.setPublicationType(newValue)}
            renderInput={(params) => <TextField {...params} label="Categoría" />}
            sx={autocompleteSx}
          />

          {/* ✅ Filtro para PRECIO MÁXIMO (usa el estado 'price') */}
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Precio Máximo
            </Typography>
            <Slider
              value={filters.price}
              onChange={(event, newValue) => setters.setPrice(newValue)}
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