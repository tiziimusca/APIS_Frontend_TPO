import React, { useEffect, useState, useCallback } from 'react';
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
import theme from '../themes/theme';
import { getAllAuthors, createAuthor, updateAuthor, deleteAuthor, getAuthorByName, getAuthorsByNationality } from '../services/authorService';
import { getProductsByName } from '../services/productService';
import { jwtDecode } from 'jwt-decode';

// util simple para normalizar strings
const normalize = (s='') => s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();

// 🧩 Componente para mostrar cada autor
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
      console.error('Error localizando producto por nombre:', e);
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
      {/* Modal de error para navegación de producto */}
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

const PAGE_SIZE = 200; // Traemos más autores de una sola vez para filtrar localmente

const initialForm = { name:'', surname:'', bio:'', birthDate:'', deathDate:'', nationality:'', birthPlace:'' };

const AuthorProfile = () => {
  // Detectar si el usuario es crítico decodificando el JWT localmente
  const token = localStorage.getItem('token');
  const decoded = token ? jwtDecode(token) : {};
  const userRole = decoded.role;
  const isAdmin = userRole === 'ADMIN';
  const isCritic = userRole === 'CRITIC';

  const [authors, setAuthors] = useState([]); // lista filtrada mostrada
  const [allAuthors, setAllAuthors] = useState([]); // cache completa
  const [page, setPage] = useState(1); // 1-based UI
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // filtros
  const [nameFilter, setNameFilter] = useState('');
  const [nationalityFilter, setNationalityFilter] = useState('');

  // dialog estado
  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // estado del dialogo de eliminación
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [authorToDelete, setAuthorToDelete] = useState(null);

  // nuevo estado para nacionalidades únicas
  const [nationalities, setNationalities] = useState([]);

  const fetchAuthors = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const raw = await getAllAuthors(0, PAGE_SIZE);
      const list = raw.content || raw || [];
      setAllAuthors(Array.isArray(list) ? list : []);
      setAuthors(Array.isArray(list) ? list : []);
      if (raw.totalPages) setTotalPages(raw.totalPages); else setTotalPages(1);
    } catch (e) {
      console.error(e);
      setError('No se pudieron cargar los autores');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAuthors();
  }, [fetchAuthors]);

  useEffect(() => {
    // Calcular nacionalidades únicas solo a partir de allAuthors iniciales
    const fetchAllNats = async () => {
      const raw = await getAllAuthors(0, PAGE_SIZE);
      const list = raw.content || raw || [];
      const allNats = (Array.isArray(list) ? list : []).map(a => a.nationality).filter(Boolean);
      const uniqueNats = Array.from(new Set(allNats)).sort();
      setNationalities(uniqueNats);
    };
    fetchAllNats();
  }, []);


  // Buscar autores en el backend solo al presionar Buscar
  const handleBuscarAutores = async () => {
    setLoading(true);
    setError('');
    try {
      let list = [];
      let totalPages = 1;
      // Si ambos filtros, primero busca por nombre, luego filtra por nacionalidad en front
      if (nameFilter.trim() && nationalityFilter.trim()) {
        const res = await getAuthorByName(nameFilter.trim());
        let arr = res.content || res || [];
        if (!Array.isArray(arr)) arr = [arr];
        list = arr.filter(a => normalize(a.nationality) === normalize(nationalityFilter.trim()));
      } else if (nameFilter.trim()) {
        const res = await getAuthorByName(nameFilter.trim());
        let arr = res.content || res || [];
        if (!Array.isArray(arr)) arr = [arr];
        list = arr;
      } else if (nationalityFilter.trim()) {
        const res = await getAuthorsByNationality(nationalityFilter.trim());
        let arr = res.content || res || [];
        if (!Array.isArray(arr)) arr = [arr];
        list = arr;
      } else {
        const res = await getAllAuthors(0, PAGE_SIZE);
        let arr = res.content || res || [];
        if (!Array.isArray(arr)) arr = [arr];
        list = arr;
        totalPages = res.totalPages || 1;
      }
      setAllAuthors(list);
      setAuthors(list);
      setPage(1);
      setTotalPages(totalPages);
    } catch (e) {
      setError('No se pudieron buscar los autores');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (_evt, value) => { setPage(value); };

  const handleResetFilters = () => {
    setNameFilter('');
    setNationalityFilter('');
  };

  const openCreate = () => {
    setEditingId(null);
    setFormData(initialForm);
    setFormError('');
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
    setFormError('');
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
    if (v) { setFormError(v); return; }
    try {
      setSaving(true);
      setFormError('');
      const payload = { ...formData };
      // Convertir strings vacíos de fechas a null
      if (!payload.birthDate) payload.birthDate = null;
      if (!payload.deathDate) payload.deathDate = null;
      if (editingId) {
        await updateAuthor(editingId, payload);
      } else {
        await createAuthor(payload);
      }
      setOpenDialog(false);
      await fetchAuthors();
    } catch (err) {
      console.error(err);
      setFormError('No se pudo guardar el autor');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRequest = (author) => {
    setAuthorToDelete(author);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!authorToDelete) return;
    try {
      setSaving(true);
      await deleteAuthor(authorToDelete.id);
      setDeleteDialogOpen(false);
      setAuthorToDelete(null);
      await fetchAuthors();
    } catch (err) {
      alert('No se pudo eliminar el autor');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setAuthorToDelete(null);
  };

  // paginación local (si quisieras paginar la lista filtrada manualmente)
  const pageSizeLocal = 20;
  const paginatedAuthors = authors.slice((page-1)*pageSizeLocal, page*pageSizeLocal);
  const totalPagesLocal = Math.ceil(authors.length / pageSizeLocal) || 1;

  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="md" sx={{ mt: 4, mb:8 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
            Autores
          </Typography>
          <Box>
            <IconButton onClick={() => fetchAuthors()} disabled={loading} sx={{ mr: isCritic ? 1 : 0 }}>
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

        {error && <Alert severity="error" sx={{ mb:2 }}>{error}</Alert>}
        {loading && (
          <Box display="flex" justifyContent="center" py={6}>
            <CircularProgress />
          </Box>
        )}

        {!loading && paginatedAuthors.length === 0 && !error && (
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
      </Container>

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
            {formError && <Alert severity="error" sx={{ mt:2 }}>{formError}</Alert>}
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
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} disabled={saving}>Cancelar</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" disabled={saving}>{saving ? 'Eliminando...' : 'Eliminar'}</Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
};

export default AuthorProfile;
