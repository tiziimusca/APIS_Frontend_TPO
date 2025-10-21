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
import { getUserById, patchUser } from '../services/userService';
import { getInventoriesByUserId } from '../services/inventoryService';
import { getCommentsByUserId } from '../services/commentService';
import { getPublicationById } from '../services/publicationService';

// Utilidades simples
const sortCommentsDesc = (comments=[]) =>
  [...comments].sort((a,b) => new Date(b.commentDate || b.date || 0) - new Date(a.commentDate || a.date || 0));

// 🧩 COMPONENTES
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

// 🧠 PÁGINA PRINCIPAL
const Profile = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inventory, setInventory] = useState([]);
  const [comments, setComments] = useState([]);
  const [latestComment, setLatestComment] = useState(null);
  // Edit dialog state
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({ name: '', surname: '', email: '', birthDate: '' });
  // Obtener usuario autenticado
  const token = localStorage.getItem('token');
  const decoded = token ? jwtDecode(token) : {};
  const sessionUserId = decoded.userId;
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const targetUserId = id || sessionUserId;
        const data = await getUserById(targetUserId);
        setUser(data);

        // Inventario validado por usuario (404 => sin productos)
        try {
          const invRes = await getInventoriesByUserId(targetUserId);
          const invList = invRes?.content || invRes || [];
          setInventory(invList);
        } catch (invErr) {
          const status = invErr?.response?.status;
          if (status === 404) {
            // No hay inventario para este usuario
            setInventory([]);
          } else {
            // Otros errores de inventario se propagan al error general
            throw invErr;
          }
        }
        
        // Comentarios por usuario (reseñas)
        const commentsRes = await getCommentsByUserId(targetUserId, 0, 20);
        const commentsList = commentsRes.content || commentsRes || [];
        
        // Enriquecer con publicación cuando haya publicationId
        const enriched = await Promise.all(
          commentsList.map(async (c) => {
            if (c.publicationId) {
              try {
                const pub = await getPublicationById(c.publicationId);
                return { ...c, publication: pub };
              } catch {
                return c;
              }
            }
            return c;
          })
        );
        const sorted = sortCommentsDesc(enriched);
        setComments(sorted);
        setLatestComment(sorted[0] || null);
      } catch (err) {
        setError('No se pudo cargar el perfil');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, sessionUserId]);
  
  const isOwnProfile = user && sessionUserId && String(user.id || user.userId) === String(sessionUserId);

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
    setEditOpen(true);
  };

  const handleFormChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
    try {
      setSaving(true);
      setFormError('');
      const targetId = user.id || user.userId;
      // PATCH: enviar exactamente como funciona en Swagger
      const payload = {
        name: formData.name.trim(),
        surname: formData.surname.trim(),
        email: formData.email.trim(),
        birthDate: formData.birthDate, // formato YYYY-MM-DD
      };
      const updated = await patchUser(targetId, payload);
      setUser(updated || { ...user, ...payload });
      setEditOpen(false);
    } catch (err) {
      console.error(err);
      setFormError('No se pudo actualizar el perfil');
    } finally {
      setSaving(false);
    }
  };
  
  if (loading) return <Container><Typography>Cargando...</Typography></Container>;
  if (error) return <Container><Typography color="error">{error}</Typography></Container>;
  if (!user) return null;
  
  return (
    <ThemeProvider theme={theme}>
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Paper elevation={3} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
          <ProfileHeader user={user} />
          {isOwnProfile && (
            <Box mb={2}>
              <Button variant="contained" color="primary" onClick={openEdit}>Editar perfil</Button>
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
      {/* Edit Profile Dialog */}
      <Dialog open={editOpen} onClose={() => !saving && setEditOpen(false)} fullWidth maxWidth="sm">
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
            {formError && (
              <Typography color="error" sx={{ mt: 2 }}>{formError}</Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditOpen(false)} disabled={saving}>Cancelar</Button>
          <Button onClick={handleSave} variant="contained" disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
}

export default Profile;
