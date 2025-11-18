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
  Paper,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import { 
  fetchProducts, 
  searchProducts, 
  createProduct,
  clearSavingError,
  setPage as setReduxPage,
  selectProductsAreFresh 
} from '../redux/productsSlice';
import { fetchAuthors } from '../redux/authorsSlice';
import { jwtDecode } from 'jwt-decode';
import DeleteIcon from '@mui/icons-material/Delete';
import ImageIcon from '@mui/icons-material/Image';
 
const Gallery = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items: products, status, error, totalPages, currentPage, saving, savingError } = useSelector((state) => state.products);
  const areFresh = useSelector(selectProductsAreFresh);
  const { items: authors, status: authorsStatus } = useSelector((state) => state.authors);

  const pageSize = 12;

  const [filterType, setFilterType] = useState('all');
  const [filterValue, setFilterValue] = useState('');
  const [appliedFilter, setAppliedFilter] = useState({ type: 'all', value: '' });

  const [createOpen, setCreateOpen] = useState(false);
  const [formData, setFormData] = useState({
    productName: '',
    description: '',
    cathegory: '',
    technic: '',
    creationDate: '',
    pictureState: 'pending',
    authorId: '',
  });

  const [selectedAuthor, setSelectedAuthor] = useState(null);

  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const token = localStorage.getItem('token');
  const decoded = token ? jwtDecode(token) : {};
  const userRole = decoded.role;
  const isAdmin = userRole === 'ADMIN';
  const isCritic = userRole === 'CRITIC';
  const canCreate = isAdmin || isCritic;

  const handleImgError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Sin+imagen';
  };

  useEffect(() => {
    const shouldFetch = !areFresh || products.length === 0;
    
    if (appliedFilter.type === 'all' && shouldFetch) {
      dispatch(fetchProducts({ page: currentPage, pageSize }));
    } else if (appliedFilter.type !== 'all') {
      dispatch(searchProducts({ 
        filterType: appliedFilter.type, 
        filterValue: appliedFilter.value, 
        page: currentPage, 
        pageSize 
      }));
    }
  }, [dispatch, currentPage, appliedFilter, areFresh, products.length, pageSize]);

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
    setImageFiles([]);
    setImagePreviews([]);
    dispatch(clearSavingError());
    
    // Cargar autores desde Redux si no están ya cargados
    if (authors.length === 0) {
      dispatch(fetchAuthors());
    }
    
    setCreateOpen(true);
  };

  const closeCreate = () => {
    setCreateOpen(false);
    dispatch(clearSavingError());
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB por imagen
    
    const validFiles = files.filter(file => {
      if (!validTypes.includes(file.type)) {
        setFormError(`Archivo ${file.name} tiene formato inválido. Usa JPG, PNG o WEBP.`);
        return false;
      }
      if (file.size > maxSize) {
        setFormError(`Archivo ${file.name} supera los 5MB.`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    setImageFiles(prev => [...prev, ...validFiles]);

    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, { file: file.name, url: reader.result }]);
      };
      reader.readAsDataURL(file);
    });

    setFormError('');
  };

  const handleRemoveImage = (index) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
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
    if (imageFiles.length === 0) return 'Debe cargar al menos una imagen';
    return '';
  };

  const handleCreate = async () => {
    const err = validate();
    if (err) {
      return;
    }

    const action = await dispatch(createProduct({ productData: formData, imageFiles }));
    
    if (action.type.endsWith('/fulfilled')) {
      closeCreate();
      dispatch(setReduxPage(0));
      dispatch(fetchProducts({ page: 0, pageSize }));
    }
  };

  const handlePageChange = (event, value) => {
    dispatch(setReduxPage(value - 1));
  };

  const handleFilterApply = () => {
    dispatch(setReduxPage(0));
    setAppliedFilter({ type: filterType, value: filterValue });
  };

  const handleFilterTypeChange = (newType) => {
    setFilterType(newType);
    setFilterValue('');
    if (newType === 'all') {
      dispatch(setReduxPage(0));
      setAppliedFilter({ type: 'all', value: '' });
    }
  };

  const loading = status === 'pending';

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

  if (status === 'failed' && error) {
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
      <Box sx={{ minHeight: '100vh', backgroundColor: theme.palette.background.default, pt: 4, px: 3 }}>
      <Container sx={{ py: 4, backgroundColor: theme.palette.background.default }}>
        <Paper elevation={1} sx={{ p: { xs: 2, sm: 3, md: 4 }, borderRadius: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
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

          <Box sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            px: 2,
            py: 1.5,
            color: 'text.secondary',
            mb: 3
          }}>
            Explorá y filtrá las obras de nuestro marketplace. Descubrí artistas, técnicas y categorías, y encontrá lo que te inspira.
          </Box>

          <Paper variant="outlined" sx={{ p: 2, mb: 3, borderRadius: 2 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }}>
              <FormControl sx={{ minWidth: 150 }} size="small">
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
                <FormControl sx={{ minWidth: 150 }} size="small">
                  <InputLabel>Estado</InputLabel>
                  <Select
                    value={filterValue}
                    label="Estado"
                    onChange={(e) => {
                      setFilterValue(e.target.value);
                      dispatch(setReduxPage(0));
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
                <Button variant="outlined" onClick={handleFilterApply} size="small">
                  Buscar
                </Button>
              )}
            </Stack>
          </Paper>

          {products.length === 0 ? (
            <Typography variant="body2" color="text.secondary">No hay productos disponibles.</Typography>
          ) : (
            <Grid container spacing={3}>
              {products.map((product) => (
                <Grid item xs={12} sm={6} md={4} key={product.productId}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: '100%',
                      borderRadius: 2,
                      overflow: 'hidden',
                      transition: 'transform .15s ease, box-shadow .2s ease',
                      '&:hover': { transform: 'translateY(-3px)', boxShadow: 3 }
                    }}
                  >
                    <CardMedia
                      component="img"
                      height="200"
                      image={product.imageUrls?.[0] || 'https://via.placeholder.com/400x300?text=Sin+imagen'}
                      alt={product.productName}
                      onError={handleImgError}
                      sx={{ objectFit: 'cover' }}
                    />
                    <CardContent>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>{product.productName}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        por {product.authorName || 'Desconocido'}
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 1 }} noWrap>
                        {product.description || 'Sin descripción'}
                      </Typography>
                      <Button
                        variant="outlined"
                        size="small"
                        sx={{ mt: 2, textTransform: 'uppercase', fontWeight: 600 }}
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

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={totalPages}
                page={currentPage + 1}
                onChange={handlePageChange}
                color="primary"
              />
            </Box>
          )}
        </Paper>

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
              loading={authorsStatus === 'pending'}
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
                        {authorsStatus === 'pending' ? <CircularProgress size={20} /> : null}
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

            <Box sx={{ mt: 2 }}>
              <Button
                variant="outlined"
                component="label"
                startIcon={<ImageIcon />}
                fullWidth
              >
                Seleccionar imágenes
                <input
                  type="file"
                  hidden
                  multiple
                  accept="image/*"
                  onChange={handleImageSelect}
                />
              </Button>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                JPG/PNG/WEBP, máx. 5MB por imagen
              </Typography>
            </Box>

            {imagePreviews.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Imágenes seleccionadas ({imagePreviews.length})
                </Typography>
                <Grid container spacing={1}>
                  {imagePreviews.map((preview, index) => (
                    <Grid item xs={4} key={index}>
                      <Box sx={{ position: 'relative' }}>
                        <Box
                          component="img"
                          src={preview.url}
                          alt={`Preview ${index + 1}`}
                          sx={{
                            width: '100%',
                            height: 100,
                            objectFit: 'cover',
                            borderRadius: 1,
                            border: '1px solid',
                            borderColor: 'divider'
                          }}
                        />
                        <IconButton
                          size="small"
                          onClick={() => handleRemoveImage(index)}
                          sx={{
                            position: 'absolute',
                            top: 4,
                            right: 4,
                            bgcolor: 'background.paper',
                            '&:hover': { bgcolor: 'error.light' }
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            {savingError && <Typography color="error" sx={{ mt: 1 }}>{savingError}</Typography>}
            {saving && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 2 }}>
                <CircularProgress size={20} />
                <Typography variant="body2">Creando producto y subiendo imágenes...</Typography>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={closeCreate} disabled={saving}>Cancelar</Button>
            <Button onClick={handleCreate} variant="contained" disabled={saving}>
              {saving ? 'Creando...' : 'Crear'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
      </Box>
    </ThemeProvider>
  );
};
 
export default Gallery;