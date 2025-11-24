import React, { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import {
  Container,
  Avatar,
  Typography,
  Chip,
  Paper,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Card,
  CardContent,
  Rating,
  ImageList,
  ImageListItem,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText
} from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../themes/theme';  
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserById, updateUserProfile, clearUserDetailSavingError } from '../redux/userDetailSlice';
import { fetchInventoryByUserId, selectInventoryIsFresh } from '../redux/inventorySlice';
import { fetchCommentsByUserId, selectCommentsAreFresh } from '../redux/commentsSlice';
import { useAuth } from '../contexts/AuthContext';

const sortCommentsDesc = (comments=[]) =>
  [...comments].sort((a,b) => new Date(b.commentDate || b.date || 0) - new Date(a.commentDate || a.date || 0));

const ProfileHeader = ({ user }) => (
  <Box display="flex" flexDirection="column" alignItems="center" mb={4}>
    <Avatar src={user.prophilePhoto} sx={{ width: 100, height: 100 }} />
    <Typography variant="h5" sx={{ fontWeight: 'bold' }} mt={2}>
      {user.name} {user.surname}
    </Typography>
    {user.role && (
      <Typography variant="subtitle1">{String(user.role).replace('_', ' ')}</Typography>
    )}
    {typeof user.verification !== 'undefined' && (
      <Chip
        label={user.verification ? '✅ Verificado' : '⚠️ No verificado'}
        color={user.verification ? 'primary' : 'default'}
        sx={{ mt: 1 }}
      />
    )}
  </Box>
);

const SpecialComment = ({ comment }) => (
  <Box mb={4}>
    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
      Comentario Destacado
    </Typography>
    <Paper elevation={2} sx={{ p: 2, mt: 2 }}>
      <Typography variant="body1">{comment.description}</Typography>
      <Typography variant="caption" display="block" mt={1}>
        Por {comment.userName} el {new Date(comment.commentDate).toLocaleDateString()}
      </Typography>
    </Paper>
  </Box>
);

const ValidatedArtworks = ({ inventory }) => (
  <Box mb={4}>
    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
      Obras de Arte Validadas
    </Typography>
    {(!inventory || inventory.length === 0) ? (
      <Typography variant="body2" color="text.secondary">Aún no tiene obras validadas.</Typography>
    ) : (
      <List>
        {inventory.map((item, index) => (
          <ListItem
          key={item.inventoryId || `${item.userId}-${index}`}
          component={Link}
          to={`/product/${item.productId}`}
          button
          >
            <ListItemText
              primary={`${index + 1}. ${item.productName || item.name || 'Obra'}`}
              secondary={`Stock: ${item.stock ?? '-'}`}
            />
          </ListItem>
        ))}
      </List>
    )}
  </Box>
);

const HighlightedReviews = ({ comments }) => (
  <Box mb={4}>
    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
      Reseñas Destacadas
    </Typography>
    {(!comments || comments.length === 0) ? (
      <Typography variant="body2" color="text.secondary">Aún no realizó reseñas.</Typography>
    ) : (
      comments.map((comment) => (
        <Paper key={comment.commentId || comment.id} elevation={2} sx={{ p: 2, mt: 2 }}>
          <Typography variant="body1">{comment.description || comment.text}</Typography>
          <Typography variant="caption" display="block" mt={1}>
            {comment.userName && <>Por {comment.userName} </>}
            {comment.commentDate && <>el {new Date(comment.commentDate).toLocaleDateString()}</>}
          </Typography>
          {comment.publication && (
            <>
              <Typography variant="body2" mt={1} component={Link} to={`/publication/${comment.publicationId}`}>
                🖼️ <strong>{comment.publication.productName}</strong> — {comment.publication.publicationType}
              </Typography>
              <Typography variant="body2">
                💰 ${comment.publication.price} {comment.publication.discount > 0 && `(−${comment.publication.discount}%)`}
              </Typography>
              <Typography variant="caption" display="block">
                Publicado el {new Date(comment.publication.publicationDate).toLocaleDateString()}
              </Typography>
            </>
          )}
        </Paper>
      ))
    )}
  </Box>
);

const Profile = () => {
  const { id } = useParams();
  const { updateUser } = useAuth();
  const dispatch = useDispatch();
  const { user, status, error, saving: reduxSaving, savingError } = useSelector((state) => state.userDetail);
  const inventoryState = useSelector((state) => state.inventory);
  const commentsState = useSelector((state) => state.comments);
  const [latestComment, setLatestComment] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  // Eliminado: const [saving, setSaving] = useState(false); (usamos reduxSaving)
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({ name: '', surname: '', email: '', birthDate: '' });
  const [photoOpen, setPhotoOpen] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [photoSaving, setPhotoSaving] = useState(false);
  const authUser = useSelector(state => state.auth.user);
  const sessionUserId = authUser?.userId;
  
  useEffect(() => {
    const targetUserId = id || sessionUserId;
    dispatch(fetchUserById(targetUserId));
    // Inventory cache
    if (!selectInventoryIsFresh(inventoryState, targetUserId)) {
      dispatch(fetchInventoryByUserId(targetUserId));
    }
    // Comments cache
    if (!selectCommentsAreFresh(commentsState, targetUserId)) {
      dispatch(fetchCommentsByUserId({ userId: targetUserId, page: 0, size: 20 }));
    }
  }, [id, sessionUserId, dispatch]);
  
  const isOwnProfile = user && sessionUserId && String(user.id || user.userId) === String(sessionUserId);

  // Get inventory/comments from Redux
  const targetUserId = id || sessionUserId;
  const inventory = inventoryState.byUser[targetUserId]?.items || [];
  const comments = commentsState.byUser[targetUserId]?.items || [];
  useEffect(() => {
    // Sort and set latest comment
    if (comments && comments.length > 0) {
      const sorted = [...comments].sort((a,b) => new Date(b.commentDate || b.date || 0) - new Date(a.commentDate || a.date || 0));
      setLatestComment(sorted[0] || null);
    } else {
      setLatestComment(null);
    }
  }, [comments]);

  const openEdit = () => {
    if (!user) return;
    const birth = user.birthDate ? String(user.birthDate).slice(0, 10) : '';
    setFormData({
      name: user.name || '',
      surname: user.surname || '',
      email: user.email || '',
      birthDate: birth,
    });
    setFormError('');
    dispatch(clearUserDetailSavingError());
    setEditOpen(true);
  };

  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const openPhotoDialog = () => {
    setPhotoFile(null);
    setPhotoPreview('');
    setPhotoError('');
    setPhotoOpen(true);
  };

  const closePhotoDialog = () => {
    if (photoSaving) return;
    setPhotoOpen(false);
  };

  const handlePhotoFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    // Validaciones: tipo y tamaño (max 3MB)
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setPhotoError('Formato inválido. Usa JPG, PNG o WEBP.');
      setPhotoFile(null);
      setPhotoPreview('');
      return;
    }
    const maxBytes = 3 * 1024 * 1024;
    if (file.size > maxBytes) {
      setPhotoError('La imagen supera los 3MB. Por favor, elige otra.');
      setPhotoFile(null);
      setPhotoPreview('');
      return;
    }
    setPhotoError('');
    setPhotoFile(file);
    const url = URL.createObjectURL(file);
    setPhotoPreview(url);
  };

  const fileToDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  // Comprime imagen para no exceder limiste
  const compressImage = (file, maxWidth = 400, quality = 0.8) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Error al comprimir imagen'));
              return;
            }
            const compressedReader = new FileReader();
            compressedReader.onload = () => resolve(compressedReader.result);
            compressedReader.onerror = reject;
            compressedReader.readAsDataURL(blob);
          },
          file.type,
          quality
        );
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const handleSavePhoto = async () => {
    if (!photoFile) {
      setPhotoError('Seleccioná una imagen primero.');
      return;
    }
    try {
      setPhotoSaving(true);
      const targetId = user.id || user.userId;
      const dataUrl = await compressImage(photoFile, 400, 0.8);
      // Usar Redux thunk para actualizar foto
      await dispatch(updateUserProfile({ userId: targetId, payload: { prophilePhoto: dataUrl } }));
      const newPhotoUrl = dataUrl; // El slice actualiza el user en Redux
      if (isOwnProfile) {
        updateUser({ image: newPhotoUrl, prophilePhoto: newPhotoUrl });
      }
      setPhotoOpen(false);
    } catch (err) {
      setPhotoError('No se pudo actualizar la foto.');
    } finally {
      setPhotoSaving(false);
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    }
  };

  const validate = () => {
    if (!formData.name.trim()) return 'El nombre es requerido';
    if (!formData.surname.trim()) return 'El apellido es requerido';
    if (!formData.email.trim()) return 'El email es requerido';
    if (!formData.birthDate) return 'La fecha de nacimiento es requerida';
    return '';
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) { setFormError(v); return; }
    setFormError('');
    const targetId = user.id || user.userId;
    const payload = {
      name: formData.name.trim(),
      surname: formData.surname.trim(),
      email: formData.email.trim(),
      birthDate: formData.birthDate,
    };
    try {
      await dispatch(updateUserProfile({ userId: targetId, payload })).unwrap();
      // Cerrar modal si se guardó correctamente
      setEditOpen(false);
    } catch (err) {
      // El slice ya setea savingError; opcionalmente mostramos err si es string
      if (typeof err === 'string') setFormError(err);
    }
  };
  
  if (status === 'pending') return <Container><Typography>Cargando...</Typography></Container>;
  if (error) return <Container><Typography color="error">{error}</Typography></Container>;
  if (!user) return null;
  
  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
          <ProfileHeader user={user} />
          {isOwnProfile && (
            <Box mb={2}>
              <Button variant="contained" color="primary" onClick={openEdit} sx={{ mr: 1 }}>Editar perfil</Button>
              <Button variant="outlined" onClick={openPhotoDialog}>Cambiar foto</Button>
            </Box>
          )}
          {latestComment ? (
            <SpecialComment comment={latestComment} />
          ) : (
            <Box mb={4}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Comentario Destacado</Typography>
              <Typography variant="body2" color="text.secondary">Aún no realizó ningún comentario.</Typography>
            </Box>
          )}
          <ValidatedArtworks inventory={inventory} />
          <HighlightedReviews comments={comments} />
        </Paper>
      </Container>
      <Dialog open={editOpen} onClose={() => !reduxSaving && setEditOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Editar perfil</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSave} sx={{ mt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Nombre"
                  value={formData.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                  fullWidth
                  required
                  size="small"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Apellido"
                  value={formData.surname}
                  onChange={(e) => handleFormChange('surname', e.target.value)}
                  fullWidth
                  required
                  size="small"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleFormChange('email', e.target.value)}
                  fullWidth
                  required
                  size="small"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Fecha de nacimiento"
                  type="date"
                  value={formData.birthDate}
                  onChange={(e) => handleFormChange('birthDate', e.target.value)}
                  fullWidth
                  required
                  size="small"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>
            {(formError || savingError) && (
              <Typography color="error" sx={{ mt: 2 }}>{formError || savingError}</Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)} disabled={reduxSaving}>Cancelar</Button>
          <Button onClick={handleSave} variant="contained" disabled={reduxSaving}>{reduxSaving ? 'Guardando...' : 'Guardar'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={photoOpen} onClose={closePhotoDialog} fullWidth maxWidth="xs">
        <DialogTitle>Cambiar foto de perfil</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" alignItems="center" gap={2} sx={{ mt: 1 }}>
            <Avatar src={photoPreview || user.prophilePhoto} sx={{ width: 120, height: 120 }} />
            <Button component="label" variant="outlined">
              Elegir imagen
              <input type="file" accept="image/*" hidden onChange={handlePhotoFileChange} />
            </Button>
            <Typography variant="body2" color="text.secondary">JPG/PNG/WEBP, máx. 3MB</Typography>
            {photoError && <Typography color="error">{photoError}</Typography>}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closePhotoDialog} disabled={photoSaving}>Cancelar</Button>
          <Button onClick={handleSavePhoto} variant="contained" disabled={photoSaving || !photoFile}>
            {photoSaving ? 'Guardando...' : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
}

export default Profile;
