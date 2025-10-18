import React, { useEffect, useState } from 'react';
import {
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  Button,
  Container,
  CircularProgress,
  Box,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  IconButton,
  Pagination,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Autocomplete,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import {
  getAllProducts,
  createProduct,
  getProductsByName,
  getProductsByAuthor,
  getProductsByCathegory,
  getProductsByTechnic,
  getProductsByPictureState,
} from '../services/productService';
import { getAllAuthors } from '../services/authorService';
import { jwtDecode } from 'jwt-decode';
 
const Gallery = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Paginación
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 12;

  // Filtros
  const [filterType, setFilterType] = useState('all'); // all, name, author, cathegory, technic, pictureState
  const [filterValue, setFilterValue] = useState('');
  const [appliedFilter, setAppliedFilter] = useState({ type: 'all', value: '' }); // Filtro aplicado

  // Modal de creación
  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    productName: '',
    description: '',
    cathegory: '',
    technic: '',
    creationDate: '',
    pictureState: 'approved',
    authorId: '',
  });

  // Autores para selector
  const [authors, setAuthors] = useState([]);
  const [authorsLoading, setAuthorsLoading] = useState(false);
  const [selectedAuthor, setSelectedAuthor] = useState(null);

  // Detectar rol del usuario
  const token = localStorage.getItem('token');
  const decoded = token ? jwtDecode(token) : {};
  const userRole = decoded.role;
  const isAdmin = userRole === 'ADMIN';
  const isCritic = userRole === 'CRITIC';
  const canCreate = isAdmin || isCritic;

  useEffect(() => {
    fetchProducts();
  }, [page, appliedFilter]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      let res;

      if (appliedFilter.type === 'all' || !appliedFilter.value.trim()) {
        res = await getAllProducts(page, pageSize);
      } else if (appliedFilter.type === 'name') {
        res = await getProductsByName(appliedFilter.value);
      } else if (appliedFilter.type === 'author') {
        res = await getProductsByAuthor(appliedFilter.value);
      } else if (appliedFilter.type === 'cathegory') {
        res = await getProductsByCathegory(appliedFilter.value);
      } else if (appliedFilter.type === 'technic') {
        res = await getProductsByTechnic(appliedFilter.value);
      } else if (appliedFilter.type === 'pictureState') {
        res = await getProductsByPictureState(appliedFilter.value);
      } else {
        res = await getAllProducts(page, pageSize);
      }

      const list = res?.content ?? res ?? [];

      // Si la respuesta es paginada desde el backend (content presente), usamos esos datos directamente
      if (Array.isArray(res?.content)) {
        setProducts(list);
        setTotalPages(res?.totalPages ?? 1);
      } else {
        // Si la respuesta es un arreglo sin paginar, paginamos en el cliente
        const total = Array.isArray(list) ? list.length : 0;
        const totalPagesLocal = Math.max(1, Math.ceil(total / pageSize));

        // Si la página actual se sale del rango (por cambio de filtro), volvemos a la primera
        const safePage = page >= totalPagesLocal ? 0 : page;
        if (safePage !== page) {
          setPage(0);
        }

        const start = safePage * pageSize;
        const end = start + pageSize;
        const pageItems = Array.isArray(list) ? list.slice(start, end) : [];
        setProducts(pageItems);
        setTotalPages(totalPagesLocal);
      }
    } catch (err) {
      console.error(err);
      setError('No se pudieron cargar los productos');
    } finally {
      setLoading(false);
    }
  };

  // Abrir modal de creación
  const openCreate = () => {
    setFormData({
      productName: '',
      description: '',
      cathegory: '',
      technic: '',
      creationDate: '',
      pictureState: 'pending',
      authorId: '',
    });
    setSelectedAuthor(null);
    setFormError('');
    
    const loadAuthors = async () => {
      setAuthorsLoading(true);
      try {
        const res = await getAllAuthors(0, 200);
        const list = res?.content ?? res ?? [];
        setAuthors(list);
      } catch (e) {
        console.error('Error cargando autores:', e);
      } finally {
        setAuthorsLoading(false);
      }
    };
    loadAuthors();
    setCreateOpen(true);
  };

  const closeCreate = () => {
    setCreateOpen(false);
    setFormError('');
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!formData.productName.trim()) return 'El nombre del producto es requerido';
    if (!formData.description.trim()) return 'La descripción es requerida';
    if (!formData.cathegory.trim()) return 'La categoría es requerida';
    if (!formData.technic.trim()) return 'La técnica es requerida';
    if (!formData.creationDate) return 'La fecha de creación es requerida';
    if (!formData.pictureState.trim()) return 'El estado es requerido';
    if (!formData.authorId || isNaN(Number(formData.authorId)) || Number(formData.authorId) <= 0) 
      return 'Debe seleccionar un autor';
    return '';
  };

  const handleCreate = async () => {
    const err = validate();
    if (err) {
      setFormError(err);
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = {
        productName: formData.productName,
        description: formData.description,
        cathegory: formData.cathegory,
        technic: formData.technic,
        creationDate: formData.creationDate,
        pictureState: formData.pictureState,
        authorId: Number(formData.authorId),
      };
      await createProduct(payload);
      closeCreate();
      setPage(0);
      fetchProducts();
    } catch (error) {
      console.error(error);
      setFormError('Error al crear el producto');
    } finally {
      setSaving(false);
    }
  };

  const handlePageChange = (event, value) => {
    setPage(value - 1); // MUI Pagination es 1-indexed
  };

  const handleFilterApply = () => {
    setPage(0);
    setAppliedFilter({ type: filterType, value: filterValue });
  };

  const handleFilterTypeChange = (newType) => {
    setFilterType(newType);
    setFilterValue('');
    if (newType === 'all') {
      setPage(0);
      setAppliedFilter({ type: 'all', value: '' });
    }
  };

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <Container>
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
            <CircularProgress />
          </Box>
        </Container>
      </ThemeProvider>
    );
  }

  if (error) {
    return (
      <ThemeProvider theme={theme}>
        <Container>
          <Typography color="error" sx={{ mt: 4 }}>{error}</Typography>
        </Container>
      </ThemeProvider>
    );
  }
    
  return (
    <ThemeProvider theme={theme}>
      <Container sx={{ py: 4 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 4, mb: 3 }}>
          <Typography variant="h4">
            Galería de arte
          </Typography>
          {canCreate && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={openCreate}
            >
              Agregar Producto
            </Button>
          )}
        </Stack>

        {/* Filtros */}
        <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Filtrar por</InputLabel>
            <Select
              value={filterType}
              label="Filtrar por"
              onChange={(e) => handleFilterTypeChange(e.target.value)}
            >
              <MenuItem value="all">Todos</MenuItem>
              <MenuItem value="name">Nombre</MenuItem>
              <MenuItem value="author">Autor</MenuItem>
              <MenuItem value="cathegory">Categoría</MenuItem>
              <MenuItem value="technic">Técnica</MenuItem>
              <MenuItem value="pictureState">Estado</MenuItem>
            </Select>
          </FormControl>

          {filterType !== 'all' && filterType !== 'pictureState' && (
            <TextField
              label="Buscar"
              variant="outlined"
              size="small"
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') handleFilterApply();
              }}
              sx={{ flexGrow: 1 }}
            />
          )}

          {filterType === 'pictureState' && (
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Estado</InputLabel>
              <Select
                value={filterValue}
                label="Estado"
                onChange={(e) => {
                  setFilterValue(e.target.value);
                  setPage(0);
                  setAppliedFilter({ type: 'pictureState', value: e.target.value });
                }}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="pending">Pendiente</MenuItem>
                <MenuItem value="approved">Aprobado</MenuItem>
                <MenuItem value="rejected">Rechazado</MenuItem>
              </Select>
            </FormControl>
          )}

          {filterType !== 'all' && filterType !== 'pictureState' && (
            <Button variant="outlined" onClick={handleFilterApply}>
              Buscar
            </Button>
          )}
        </Stack>

        {products.length === 0 ? (
          <Typography variant="body2" color="text.secondary">No hay productos disponibles.</Typography>
        ) : (
          <Grid container spacing={4}>
            {products.map((product) => (
              <Grid item xs={12} sm={6} md={4} key={product.productId}>
                <Card>
                  <CardMedia
                    component="img"
                    height="200"
                    image={product.imageUrls?.[0] || 'https://via.placeholder.com/400x300?text=No+Image'}
                    alt={product.productName}
                  />
                  <CardContent>
                    <Typography variant="h6">{product.productName}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      por {product.authorName || 'Desconocido'}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {product.description || 'Sin descripción'}
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      sx={{ mt: 2 }}
                      onClick={() => navigate(`/product/${product.productId}`)}
                    >
                      Ver detalles
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Paginación */}
        {totalPages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
            <Pagination
              count={totalPages}
              page={page + 1}
              onChange={handlePageChange}
              color="primary"
            />
          </Box>
        )}

        {/* Modal de creación */}
        <Dialog open={createOpen} onClose={closeCreate} fullWidth maxWidth="sm">
          <DialogTitle>Crear Nuevo Producto</DialogTitle>
          <DialogContent>
            <TextField
              margin="dense"
              label="Nombre del producto"
              name="productName"
              fullWidth
              required
              value={formData.productName}
              onChange={handleFormChange}
            />
            <TextField
              margin="dense"
              label="Descripción"
              name="description"
              fullWidth
              required
              multiline
              rows={3}
              value={formData.description}
              onChange={handleFormChange}
            />
            <TextField
              margin="dense"
              label="Categoría"
              name="cathegory"
              fullWidth
              required
              value={formData.cathegory}
              onChange={handleFormChange}
            />
            <TextField
              margin="dense"
              label="Técnica"
              name="technic"
              fullWidth
              required
              value={formData.technic}
              onChange={handleFormChange}
            />
            <TextField
              margin="dense"
              label="Fecha de creación"
              name="creationDate"
              type="date"
              fullWidth
              required
              value={formData.creationDate}
              onChange={handleFormChange}
              InputLabelProps={{ shrink: true }}
            />
            <Autocomplete
              options={authors}
              loading={authorsLoading}
              getOptionLabel={(option) => {
                const name = option?.name || '';
                const surname = option?.surname || '';
                const full = `${name} ${surname}`.trim();
                return full || option?.fullName || 'Autor sin nombre';
              }}
              value={selectedAuthor}
              onChange={(event, newValue) => {
                setSelectedAuthor(newValue);
                setFormData((prev) => ({ ...prev, authorId: newValue ? String(newValue.id ?? newValue.authorId) : '' }));
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  margin="dense"
                  label="Autor"
                  fullWidth
                  required
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {authorsLoading ? <CircularProgress size={20} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
            <TextField
              margin="dense"
              label="Estado"
              name="pictureState"
              fullWidth
              required
              select
              SelectProps={{ native: true }}
              value={formData.pictureState}
              onChange={handleFormChange}
            >
              <option value="pending">Pendiente</option>
              <option value="approved">Aprobado</option>
              <option value="rejected">Rechazado</option>
            </TextField>
            {formError && <Typography color="error" sx={{ mt: 1 }}>{formError}</Typography>}
          </DialogContent>
          <DialogActions>
            <Button onClick={closeCreate}>Cancelar</Button>
            <Button onClick={handleCreate} variant="contained" disabled={saving}>
              {saving ? 'Guardando...' : 'Crear'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </ThemeProvider>
  );
};
 
export default Gallery;