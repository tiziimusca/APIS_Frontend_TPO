import React, { useEffect, useState } from 'react';
import {
  Container,
  Avatar,
  Typography,
  Chip,
  Paper,
  Box,
  List,
  ListItem,
  ListItemText,
  Divider,
  ThemeProvider,
  TextField,
  Stack,
  CircularProgress,
  Alert,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Button,
  Grid
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import theme from '../themes/theme';
import { 
  fetchAuthors, 
  searchAuthors, 
  createAuthor, 
  updateAuthor, 
  deleteAuthor,
  fetchNationalities,
  clearSavingError,
  selectAuthorsAreFresh 
} from '../redux/authorsSlice';
import { getProductsByName } from '../services/productService';
import { jwtDecode } from 'jwt-decode';



// Componente para mostrar cada autor
const AuthorCard = ({ author, onEdit, canEdit, canDelete, onDelete }) => {
  const navigate = useNavigate();
  const [opening, setOpening] = useState(false);
  const [errorOpen, setErrorOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleOpenProduct = async (title) => {
    try {
      setOpening(true);
      const res = await getProductsByName(title);
      let list = res?.content ?? res ?? [];
      if (!Array.isArray(list)) list = [list].filter(Boolean);
      const found = list.find((p) => (p.productName || p.name) === title) || list[0];
      const productId = found?.productId ?? found?.id;
      if (productId) {
        navigate(`/product/${productId}`);
      } else {
        setErrorMsg('No se encontró el producto.');
        setErrorOpen(true);
      }
    } catch (e) {
      setErrorMsg('No se pudo abrir el producto.');
      setErrorOpen(true);
    } finally {
      setOpening(false);
    }
  };

  return (
    <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2, position:'relative' }}>
      {canEdit && (
        <IconButton size="small" sx={{ position:'absolute', top:8, right:40 }} onClick={() => onEdit(author)}>
          <EditIcon fontSize="small" />
        </IconButton>
      )}
      {canDelete && (
        <IconButton size="small" color="error" sx={{ position:'absolute', top:8, right:8 }} onClick={() => onDelete(author)}>
          <span style={{fontWeight:'bold'}}>🗑️</span>
        </IconButton>
      )}
      <Box display="flex" alignItems="center" mb={2}>
        <Avatar sx={{ width: 64, height: 64, mr: 2 }}>
          {author.name?.charAt(0)}
        </Avatar>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            {author.name} {author.surname}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {author.bio}
          </Typography>
          <Typography variant="body2">
            Nacionalidad: {author.nationality}
          </Typography>
          <Typography variant="body2">
            Lugar de nacimiento: {author.birthPlace}
          </Typography>
          <Typography variant="body2">
            Fecha de nacimiento: {author.birthDate ? new Date(author.birthDate).toLocaleDateString() : '-'}
          </Typography>
          {author.deathDate && (
            <Typography variant="body2">
              Fecha de fallecimiento: {new Date(author.deathDate).toLocaleDateString()}
            </Typography>
          )}
          <Chip
            label={`Obras publicadas: ${author.productNames?.length || 0}`}
            color="primary"
            size="small"
            sx={{ mt: 1 }}
          />
        </Box>
      </Box>
      {author.productNames?.length > 0 && <Divider sx={{ mb: 2 }} />}
      {author.productNames?.length > 0 && (
        <>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
            Obras destacadas
          </Typography>
          <List dense>
            {author.productNames.map((title, index) => (
              <ListItem key={index} disablePadding>
                <ListItemText
                  primary={`${index + 1}. ${title}`}
                  secondary={
                    <Button size="small" onClick={() => handleOpenProduct(title)} disabled={opening}>
                      Ver producto
                    </Button>
                  }
                />
              </ListItem>
            ))}
          </List>
        </>
      )}
      {/* Modal de error */}
      <Dialog open={errorOpen} onClose={() => setErrorOpen(false)}>
        <DialogTitle>Error</DialogTitle>
        <DialogContent>
          <Typography>{errorMsg}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setErrorOpen(false)} autoFocus>Aceptar</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

const initialForm = { name:'', surname:'', bio:'', birthDate:'', deathDate:'', nationality:'', birthPlace:'' };

const AuthorProfile = () => {
  const dispatch = useDispatch();
  const { items: authors, nationalities, status, error, saving, savingError, deleting } = useSelector((state) => state.authors);
  const areFresh = useSelector(selectAuthorsAreFresh);

  const token = localStorage.getItem('token');
  const decoded = token ? jwtDecode(token) : {};
  const userRole = decoded.role;
  const isAdmin = userRole === 'ADMIN';
  const isCritic = userRole === 'CRITIC';

  const [page, setPage] = useState(1);
  const [nameFilter, setNameFilter] = useState('');
  const [nationalityFilter, setNationalityFilter] = useState('');

  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [authorToDelete, setAuthorToDelete] = useState(null);

  useEffect(() => {
    // Solo fetch si no hay datos frescos (caché de 5 minutos)
    if (!areFresh || authors.length === 0) {
      dispatch(fetchAuthors());
    }
    if (nationalities.length === 0) {
      dispatch(fetchNationalities());
    }
  }, [dispatch, areFresh, authors.length, nationalities.length]);

  const handleBuscarAutores = () => {
    dispatch(searchAuthors({ nameFilter, nationalityFilter }));
    setPage(1);
  };

  const handlePageChange = (_evt, value) => { setPage(value); };

  const handleResetFilters = () => {
    setNameFilter('');
    setNationalityFilter('');
  };

  const openCreate = () => {
    setEditingId(null);
    setFormData(initialForm);
    dispatch(clearSavingError());
    setOpenDialog(true);
  };

  const openEdit = (author) => {
    setEditingId(author.id);
    setFormData({
      name: author.name || '',
      surname: author.surname || '',
      bio: author.bio || '',
      birthDate: author.birthDate || '',
      deathDate: author.deathDate || '',
      nationality: author.nationality || '',
      birthPlace: author.birthPlace || ''
    });
    dispatch(clearSavingError());
    setOpenDialog(true);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    if (!formData.name.trim()) return 'Nombre requerido';
    if (!formData.surname.trim()) return 'Apellido requerido';
    if (!formData.birthDate.trim()) return 'Fecha de nacimiento requerida';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) {
      dispatch(clearSavingError());
      return;
    }
    
    const action = editingId 
      ? await dispatch(updateAuthor({ id: editingId, authorData: formData }))
      : await dispatch(createAuthor(formData));
    
    if (action.type.endsWith('/fulfilled')) {
      setOpenDialog(false);
      dispatch(fetchAuthors());
    }
  };

  const handleDeleteRequest = (author) => {
    setAuthorToDelete(author);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!authorToDelete) return;
    const action = await dispatch(deleteAuthor(authorToDelete.id));
    if (action.type.endsWith('/fulfilled')) {
      setDeleteDialogOpen(false);
      setAuthorToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setAuthorToDelete(null);
  };

  const pageSizeLocal = 20;
  const paginatedAuthors = authors.slice((page-1)*pageSizeLocal, page*pageSizeLocal);
  const totalPagesLocal = Math.ceil(authors.length / pageSizeLocal) || 1;

  const loading = status === 'pending';

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ minHeight: '100vh', backgroundColor: theme.palette.background.default, pt: 4, px: 3 }}>
      <Container maxWidth="md" sx={{ py: 4, backgroundColor: theme.palette.background.default, minHeight: '100vh' }}>
        <Paper elevation={1} sx={{ p: 4, borderRadius: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            Autores
          </Typography>
          <Box>
            <IconButton onClick={() => dispatch(fetchAuthors())} disabled={loading} sx={{ mr: isCritic ? 1 : 0 }}>
              <RefreshIcon />
            </IconButton>
            {(isCritic || isAdmin) && (
              <Button startIcon={<AddIcon />} variant="contained" size="small" onClick={openCreate}>
                Nuevo
              </Button>
            )}
          </Box>
        </Stack>

        {/* Filtros */}
        <Paper sx={{ p:2, mb:3, borderRadius:2 }} elevation={1}>
          <Stack direction={{ xs:'column', sm:'row' }} spacing={2}>
              <TextField
                label="Nombre / Apellido"
                value={nameFilter}
                onChange={(e)=> setNameFilter(e.target.value)}
                size="small"
                fullWidth
              />
              <TextField
                select
                label="Nacionalidad"
                value={nationalityFilter}
                onChange={(e)=> setNationalityFilter(e.target.value)}
                size="small"
                fullWidth
                SelectProps={{ native: true }}
              >
                <option value="">Todas</option>
                {nationalities.map(nat => (
                  <option key={nat} value={nat}>{nat}</option>
                ))}
              </TextField>
              <Button variant="outlined" onClick={handleResetFilters} disabled={loading}>Limpiar</Button>
              <Button variant="contained" onClick={handleBuscarAutores} disabled={loading}>Buscar</Button>
          </Stack>
        </Paper>

        {status === 'failed' && error && <Alert severity="error" sx={{ mb:2 }}>{error}</Alert>}
        {status === 'pending' && (
          <Box display="flex" justifyContent="center" py={6}>
            <CircularProgress />
          </Box>
        )}

        {status === 'succeeded' && paginatedAuthors.length === 0 && (
          <Paper sx={{ p:4, textAlign:'center', borderRadius:2 }}>
            <Typography fontWeight={600}>No se encontraron autores</Typography>
            <Typography variant="body2" color="text.secondary">No hay resultados para los filtros aplicados.</Typography>
          </Paper>
        )}

        {paginatedAuthors.map((author) => (
          <AuthorCard
            key={author.id || author.name+author.surname}
            author={author}
            onEdit={openEdit}
            canEdit={isCritic || isAdmin}
            canDelete={isAdmin}
            onDelete={handleDeleteRequest}
          />
        ))}

        {totalPagesLocal > 1 && (
          <Box display="flex" justifyContent="center" mt={4}>
            <Pagination
              count={totalPagesLocal}
              page={page}
              onChange={handlePageChange}
              variant='outlined'
              color="primary"
            />
          </Box>
        )}

      <Dialog open={openDialog} onClose={() => !saving && setOpenDialog(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editingId ? 'Editar Autor' : 'Nuevo Autor'}</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit} sx={{ mt:1 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField label="Nombre" value={formData.name} onChange={(e)=>handleChange('name', e.target.value)} fullWidth required size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Apellido" value={formData.surname} onChange={(e)=>handleChange('surname', e.target.value)} fullWidth required size="small" />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Biografía"
                  value={formData.bio}
                  onChange={(e)=>handleChange('bio', e.target.value)}
                  fullWidth
                  size="small"
                  multiline
                  minRows={2}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Fecha de nacimiento"
                  type="date"
                  value={formData.birthDate}
                  onChange={(e)=>handleChange('birthDate', e.target.value)}
                  fullWidth
                  required
                  size="small"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Fecha de fallecimiento (opcional)"
                  type="date"
                  value={formData.deathDate}
                  onChange={(e)=>handleChange('deathDate', e.target.value)}
                  fullWidth
                  size="small"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Nacionalidad" value={formData.nationality} onChange={(e)=>handleChange('nationality', e.target.value)} fullWidth size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Lugar de nacimiento" value={formData.birthPlace} onChange={(e)=>handleChange('birthPlace', e.target.value)} fullWidth size="small" />
              </Grid>
            </Grid>
            {savingError && <Alert severity="error" sx={{ mt:2 }}>{savingError}</Alert>}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={()=>setOpenDialog(false)} disabled={saving}>Cancelar</Button>
          <Button onClick={handleSubmit} variant="contained" disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={handleDeleteCancel}>
        <DialogTitle>Confirmar eliminación</DialogTitle>
        <DialogContent>
          <Typography>¿Seguro que quieres eliminar a <b>{authorToDelete?.name} {authorToDelete?.surname}</b>? Esta acción no se puede deshacer.</Typography>
          {authorToDelete && deleting[authorToDelete.id] === 'failed' && (
            <Alert severity="error" sx={{ mt: 2 }}>No se pudo eliminar el autor</Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} disabled={authorToDelete && deleting[authorToDelete.id] === 'pending'}>Cancelar</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" disabled={authorToDelete && deleting[authorToDelete.id] === 'pending'}>
            {authorToDelete && deleting[authorToDelete.id] === 'pending' ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </DialogActions>
      </Dialog>
        </Paper>
      </Container>
      </Box>
    </ThemeProvider>
  );
};

export default AuthorProfile;
