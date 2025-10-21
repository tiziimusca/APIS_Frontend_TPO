import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Box,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Stack,
  Button,
  Grid,
  Autocomplete,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductById, updateProduct, deleteProduct } from '../services/productService';
import { getAllAuthors } from '../services/authorService';
import { jwtDecode } from 'jwt-decode';
 
const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Edición
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    productName: '',
    description: '',
    cathegory: '',
    technic: '',
    creationDate: '',
    pictureState: '',
    authorId: '',
  });

  // Autores para selector
  const [authors, setAuthors] = useState([]);
  const [authorsLoading, setAuthorsLoading] = useState(false);
  const [selectedAuthor, setSelectedAuthor] = useState(null);

  // Eliminación
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // Detectar rol del usuario
  const token = localStorage.getItem('token');
  const decoded = token ? jwtDecode(token) : {};
  const userRole = decoded.role;
  const isAdmin = userRole === 'ADMIN';
  const isCritic = userRole === 'CRITIC';

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const data = await getProductById(id);
        setProduct(data);
      } catch (err) {
        console.error(err);
        setError('No se pudo cargar el producto');
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  // Reiniciar índice de imagen al cambiar de producto
  useEffect(() => {
    setCurrentImageIndex(0);
  }, [product?.imageUrls]);

  // Abrir modal de edición
  const openEdit = () => {
    setFormData({
      productName: product.productName || '',
      description: product.description || '',
      cathegory: product.cathegory || '',
      technic: product.technic || '',
      creationDate: product.creationDate ? String(product.creationDate).slice(0, 10) : '',
      pictureState: product.pictureState || '',
      authorId: product.authorId != null ? String(product.authorId) : '',
    });
    setFormError('');
    const loadAuthors = async () => {
      setAuthorsLoading(true);
      try {
        const res = await getAllAuthors(0, 200);
        const list = res?.content ?? res ?? [];
        setAuthors(list);
        const current = list.find((a) => String(a.id ?? a.authorId) === String(product.authorId));
        setSelectedAuthor(current || null);
      } catch (e) {
        console.error('Error cargando autores:', e);
      } finally {
        setAuthorsLoading(false);
        setEditOpen(true);
      }
    };
    loadAuthors();
  };

  // Cerrar modal de edición
  const closeEdit = () => {
    setEditOpen(false);
    setFormError('');
  };

  // Manejar cambios en el formulario
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Validar formulario
  const validate = () => {
    if (!formData.productName.trim()) return 'El nombre del producto es requerido';
    if (!formData.description.trim()) return 'La descripción es requerida';
    if (!formData.cathegory.trim()) return 'La categoría es requerida';
    if (!formData.technic.trim()) return 'La técnica es requerida';
    if (!formData.creationDate) return 'La fecha de creación es requerida';
    if (!formData.pictureState.trim()) return 'El estado es requerido';
    if (!formData.authorId || isNaN(Number(formData.authorId)) || Number(formData.authorId) <= 0) return 'El autor es requerido';
    return '';
  };

  // Guardar cambios
  const handleSave = async () => {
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
      await updateProduct(id, payload);
      const updatedProduct = await getProductById(id);
      setProduct(updatedProduct);
      closeEdit();
    } catch (error) {
      console.error(error);
      setFormError('Error al actualizar el producto');
    } finally {
      setSaving(false);
    }
  };

  // Abrir diálogo de eliminación
  const handleDeleteRequest = () => {
    setDeleteDialogOpen(true);
  };

  // Cancelar eliminación
  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
  };

  // Confirmar eliminación
  const handleDeleteConfirm = async () => {
    try {
      await deleteProduct(id);
      navigate('/gallery');
    } catch (error) {
      console.error('Error al eliminar el producto:', error);
      setError('No se pudo eliminar el producto');
    } finally {
      setDeleteDialogOpen(false);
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

  if (error || !product) {
    return (
      <ThemeProvider theme={theme}>
        <Container>
          <Typography color="error" sx={{ mt: 4 }}>{error || 'Producto no encontrado'}</Typography>
        </Container>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="md" sx={{ mt: 5 }}>
        <Card>
          {/* Visor de imágenes con carrusel simple */}
          <Box sx={{ position: 'relative' }}>
            <CardMedia
              component="img"
              height="400"
              image={(product.imageUrls && product.imageUrls[currentImageIndex]) || product.imageUrls?.[0] || 'https://via.placeholder.com/600x400?text=Sin+Imagen'}
              alt={`${product.productName} - imagen ${currentImageIndex + 1}`}
              sx={{ objectFit: 'cover' }}
            />

            {/* Controles anterior/siguiente */}
            {(product.imageUrls?.length || 0) > 1 && (
              <>
                <IconButton
                  aria-label="Imagen anterior"
                  onClick={() => setCurrentImageIndex((prev) => {
                    const total = product.imageUrls?.length || 1;
                    return (prev - 1 + total) % total;
                  })}
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: 8,
                    transform: 'translateY(-50%)',
                    bgcolor: 'rgba(0,0,0,0.4)',
                    color: 'white',
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.6)' },
                  }}
                  size="large"
                >
                  <ChevronLeftIcon />
                </IconButton>
                <IconButton
                  aria-label="Imagen siguiente"
                  onClick={() => setCurrentImageIndex((prev) => {
                    const total = product.imageUrls?.length || 1;
                    return (prev + 1) % total;
                  })}
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    right: 8,
                    transform: 'translateY(-50%)',
                    bgcolor: 'rgba(0,0,0,0.4)',
                    color: 'white',
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.6)' },
                  }}
                  size="large"
                >
                  <ChevronRightIcon />
                </IconButton>
              </>
            )}
          </Box>

          {/* Miniaturas */}
          {(product.imageUrls?.length || 0) > 1 && (
            <Box sx={{ px: 2, pb: 2, pt: 1 }}>
              <Grid container spacing={1}>
                {product.imageUrls.map((url, idx) => (
                  <Grid item key={idx}>
                    <Box
                      component="img"
                      src={url}
                      alt={`Miniatura ${idx + 1}`}
                      onClick={() => setCurrentImageIndex(idx)}
                      sx={{
                        width: 72,
                        height: 72,
                        objectFit: 'cover',
                        borderRadius: 1,
                        cursor: 'pointer',
                        border: '2px solid',
                        borderColor: idx === currentImageIndex ? 'primary.main' : 'divider',
                      }}
                    />
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
          <CardContent>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                <Typography variant="h3" sx={{ flexGrow: 1 }}>
                  {product.productName}
                </Typography>
                {(isCritic || isAdmin) && (
                  <IconButton onClick={openEdit} color="primary" title="Editar producto">
                    <EditIcon />
                  </IconButton>
                )}
                {isAdmin && (
                  <IconButton onClick={handleDeleteRequest} color="error" title="Eliminar producto">
                    <DeleteIcon />
                  </IconButton>
                )}
              </Stack>
            <Typography variant="subtitle1" color="text.secondary">
              por {product.authorName || 'Desconocido'}
            </Typography>
            <Typography variant="body1" sx={{ mt: 2 }}>
              {product.description || 'Sin descripción disponible.'}
            </Typography>
  
            <Grid container spacing={2} sx={{ mt: 3 }}>
              <Grid item xs={6}>
                <Typography variant="h5" sx={{ fontWeight: 'bold' }}>Especificaciones</Typography>
                <Box>
                  <Typography variant="body2"><strong>Técnica:</strong> {product.technic || 'N/A'}</Typography>
                  <Typography variant="body2"><strong>Categoría:</strong> {product.cathegory || 'N/A'}</Typography>
                  <Typography variant="body2"><strong>Fecha de creación:</strong> {product.creationDate ? new Date(product.creationDate).toLocaleDateString() : 'N/A'}</Typography>
                  <Typography variant="body2"><strong>Estado:</strong> {product.pictureState || 'N/A'}</Typography>
                </Box>
              </Grid>
              <Grid item xs={6} display="flex" flexDirection="column" alignItems="center" sx={{ pl: 40 }}>
                <Typography variant="h5" color="primary">Estado de la obra</Typography>
                <Typography variant="h6" color="text.secondary">
                  {product.pictureState === 'pending' ? '⏳ Pendiente de validación' : 
                   product.pictureState === 'approved' ? '✅ Aprobado' : 
                   product.pictureState === 'rejected' ? '❌ Rechazado' : product.pictureState}
                </Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

          {/* Diálogo de edición */}
          <Dialog open={editOpen} onClose={closeEdit} fullWidth maxWidth="sm">
            <DialogTitle>Editar Producto</DialogTitle>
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
                <option value="">Seleccionar...</option>
                <option value="pending">Pendiente</option>
                <option value="approved">Aprobado</option>
                <option value="rejected">Rechazado</option>
              </TextField>
              {formError && <Typography color="error" sx={{ mt: 1 }}>{formError}</Typography>}
            </DialogContent>
            <DialogActions>
              <Button onClick={closeEdit}>Cancelar</Button>
              <Button onClick={handleSave} variant="contained" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar'}
              </Button>
            </DialogActions>
          </Dialog>

          {/* Diálogo de eliminación */}
          <Dialog open={deleteDialogOpen} onClose={handleCancelDelete}>
            <DialogTitle>Confirmar eliminación</DialogTitle>
            <DialogContent>
              <Typography>
                ¿Está seguro de que desea eliminar el producto <strong>{product?.productName}</strong>? Esta acción no se puede deshacer.
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCancelDelete}>Cancelar</Button>
              <Button onClick={handleDeleteConfirm} color="error" variant="contained">
                Eliminar
              </Button>
            </DialogActions>
          </Dialog>
      </Container>
    </ThemeProvider>
  );
}
 
export default ProductDetail;