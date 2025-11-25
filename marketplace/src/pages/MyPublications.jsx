import React, { useEffect, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Grid,
  Toolbar,
  AppBar,
  MenuItem,
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import CloseIcon from "@mui/icons-material/Close";
import { ThemeProvider } from "@mui/material/styles";
import theme from "../themes/theme";
import { fetchProductsByOwner } from "../redux/productsSlice";
import { fetchPublicationsByOwner, createPublication, updatePublication, deletePublication, selectOwnerPublicationEntry } from "../redux/publicationsSlice";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";


const emptyForm = {
  product: null,
  price: "",
  state: true,
  discount: 0,
  publicationDate: "",
  publicationType: "",
};

const MyPublications = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const authUser = useSelector(state => state.auth.user);
  const uid = authUser?.userId;
  const productsByOwner = useSelector(state => state.products.byOwner?.[uid]?.items ?? []);
  const pubEntry = useSelector(state => selectOwnerPublicationEntry(state, uid));
  const pubsByOwner = pubEntry.items || [];
  const products = productsByOwner || [];
  const publications = pubsByOwner || [];
  const pubStatus = pubEntry.status;
  const pubError = pubEntry.error;
  

  const [openForm, setOpenForm] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [openErrorModal, setOpenErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  
  const productsEntry = useSelector(state => state.products.byOwner?.[uid]);
  const productsLastFetch = productsEntry?.lastFetch || 0;
  const pubLastFetch = pubEntry?.lastFetch || 0;
  
  useEffect(() => {
    if (!uid) return;
    
    const CACHE_TTL = 5 * 60 * 1000;
    const now = Date.now();
    
    const productsAreFresh = now - productsLastFetch < CACHE_TTL;
    const pubsAreFresh = now - pubLastFetch < CACHE_TTL;
    
    if (!productsAreFresh) {
      dispatch(fetchProductsByOwner(uid));
    }
    if (!pubsAreFresh) {
      dispatch(fetchPublicationsByOwner(uid));
    }
  }, [dispatch, uid, productsLastFetch, pubLastFetch]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async () => {
    if (!form.product) {
      setErrorMessage("Seleccioná un producto");
      setOpenErrorModal(true);
      return;
    }
    if (!form.publicationType) {
      setErrorMessage("Seleccioná el tipo de publicación");
      setOpenErrorModal(true);
      return;
    }
    if (Number(form.price) <= 0) {
      setErrorMessage("El precio debe ser mayor a 0");
      setOpenErrorModal(true);
      return;
    }
    if (Number(form.discount) < 0 || Number(form.discount) > 100) {
      setErrorMessage("El descuento debe estar entre 0 y 100");
      setOpenErrorModal(true);
      return;
    }

    const productId = form.product.id || form.product.productId;
    
    if (!editingId && !productId) {
      setErrorMessage("El producto seleccionado no tiene un ID válido");
      setOpenErrorModal(true);
      return;
    }

    let payload;
    if (!editingId) {
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const localDateStr = `${yyyy}-${mm}-${dd}`;
      payload = {
        productId: productId,
        price: Number(form.price),
        state: true,
        discount: Number(form.discount),
        publicationType: form.publicationType,
        publicationDate: localDateStr,
      };
    } else {
      const existingPub = publications.find(p => (p.id || p.publicationId) === editingId) || {};
      const existingDate = form.publicationDate || existingPub.publicationDate;
      payload = {
        productId: productId,
        price: Number(form.price),
        state: true,
        discount: Number(form.discount),
        publicationType: form.publicationType,
        publicationDate: existingDate,
      };
    }

    try {
      if (editingId) {
        if (!productId) {
          delete payload.productId;
        }
        await dispatch(updatePublication({ id: editingId, data: payload, ownerId: uid })).unwrap();
      } else {
        await dispatch(createPublication({ data: payload, ownerId: uid })).unwrap();
      }
      setOpenForm(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      setErrorMessage("Error al guardar la publicación: " + (err.message || "Error desconocido"));
      setOpenErrorModal(true);
    }
  };

  const handleDelete = async (deletingId) => {
    try {
      await dispatch(deletePublication({ id: deletingId, ownerId: uid })).unwrap();
      setOpenConfirm(false);
      setDeletingId(null);
    } catch (error) {
      const errorMsg = error?.message || error || "";
      if (errorMsg.toLowerCase().includes("foreign key") || errorMsg.toLowerCase().includes("constraint")) {
        setErrorMessage("No se puede eliminar esta publicación porque ya tiene compras asociadas. Podés desactivarla editándola.");
      } else {
        setErrorMessage("No se pudo eliminar la publicación. Verificá tu sesión o permisos.");
      }
      setOpenErrorModal(true);
    }
  };

  const handleOpenNewPublication = () => {
    setForm(emptyForm);
    setEditingId(null);
    setOpenForm(true);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: '100vh',
          backgroundColor: theme.palette.background.default,
          pt: 4,
          px: 3,
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 4,
            borderRadius: 3,
            width: '100%',
            maxWidth: 1280,
            mx: 'auto',
            mt: 4,
          }}
        >
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h4" fontWeight="bold" color="text.primary">
              Mis Publicaciones
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleOpenNewPublication}
              sx={{ borderRadius: 2, textTransform: 'none', px: 3, py: 1, fontWeight: 600 }}
            >
              Nueva Publicación
            </Button>
          </Box>

          {pubStatus === 'pending' && (
            <Typography variant="body1" sx={{ mb: 2 }}>Cargando publicaciones...</Typography>
          )}
          {pubError && (
            <Typography variant="body2" color="error" sx={{ mb: 2 }}>Error: {pubError}</Typography>
          )}
          <Grid container spacing={3}>
            {(publications || []).map((pub) => {
              const productName = pub.productName || pub.product?.productName || pub.product?.title || 'Sin nombre';
              const imageUrl = pub.productPicture || pub.product_picture || pub.product?.imageUrls?.[0] || 'https://via.placeholder.com/300x140?text=Sin+Imagen';
              
              return (
              <Grid item xs={12} md={6} lg={4} key={pub.id || pub.publicationId}>
                <Paper
                  elevation={2}
                  sx={{
                    p: 3,
                    borderRadius: 3,
                    transition: "0.2s",
                    cursor: "pointer",
                    "&:hover": { boxShadow: 6, transform: "scale(1.02)" },
                  }}
                  onClick={() => navigate(`/publication/${pub.id || pub.publicationId}`)}
                >
                  <Box>
                    <img
                      src={imageUrl}
                      alt={productName}
                      style={{
                        width: "100%",
                        height: 140,
                        objectFit: "cover",
                        borderRadius: 8,
                      }}
                    />
                  </Box>
                  <Typography variant="subtitle1" fontWeight="600" mt={1} mb={1}>
                    {productName}
                  </Typography>
                  <Typography color="text.secondary">
                    <b>Precio:</b> ${pub.price || 0}
                  </Typography>
                  <Typography color="text.secondary">
                    <b>Estado:</b> {pub.state ? "Activo" : "Inactivo"}
                  </Typography>
                  <Typography color="text.secondary">
                    <b>Descuento:</b> {pub.discount || 0}%
                  </Typography>
                  <Typography color="text.secondary">
                    <b>Fecha:</b> {pub.publicationDate || 'N/A'}
                  </Typography>
                  <Typography color="text.secondary" mb={2}>
                    <b>Tipo:</b> {pub.publicationType || 'N/A'}
                  </Typography>
                  <Box
                    sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}
                  >
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingId(pub.id || pub.publicationId);
                        const productId = pub.productId || pub.product_id || pub.product?.productId || pub.product?.id;
                        const foundProduct = products.find(p => {
                          const pId = p.id || p.productId;
                          return pId === productId || String(pId) === String(productId);
                        });
                        const productToUse = foundProduct || {
                          id: productId,
                          productId: productId,
                          productName: pub.productName,
                          title: pub.productName
                        };
                        setForm({
                          product: productToUse,
                          price: pub.price,
                          state: pub.state,
                          discount: pub.discount,
                          publicationDate: pub.publicationDate,
                          publicationType: pub.publicationType,
                        });
                        setOpenForm(true);
                      }}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingId(pub.id || pub.publicationId);
                        setOpenConfirm(true);
                      }}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                </Paper>
              </Grid>
              );
            })}
          </Grid>
        </Paper>
      </Box>

      <Dialog
        open={openForm}
        onClose={() => setOpenForm(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {editingId ? "Editar Publicación" : "Agregar Publicación"}
          <IconButton onClick={() => setOpenForm(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {editingId ? (
            <TextField
              label="Producto"
              value={form.product?.productName || form.product?.title || 'Sin producto'}
              fullWidth
              margin="dense"
              disabled
              helperText="No se puede cambiar el producto al editar"
            />
          ) : (
            <TextField
              select
              label="Producto"
              name="product"
              value={form.product?.id || form.product?.productId || ""}
              onChange={(e) => {
                const selected = products.find((p) => (p.id === e.target.value || p.productId === e.target.value));
                setForm({ ...form, product: selected });
              }}
              fullWidth
              margin="dense"
            >
              {(products || []).map((p) => (
                <MenuItem key={p.id || p.productId} value={p.id || p.productId}>
                  {p.productName || p.title || 'Sin nombre'}
                </MenuItem>
              ))}
            </TextField>
          )}
          <TextField
            fullWidth
            margin="dense"
            label="Precio"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Descuento (%)"
            name="discount"
            type="number"
            value={form.discount}
            onChange={handleChange}
          />
          <TextField
            fullWidth
            margin="dense"
            label="Tipo de Publicación"
            name="publicationType"
            value={form.publicationType}
            onChange={handleChange}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenForm(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} variant="contained">
            Guardar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          Eliminar Publicación
          <IconButton onClick={() => setOpenConfirm(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Typography>
            ¿Estás seguro que querés eliminar esta publicación?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenConfirm(false)}>Cancelar</Button>
          <Button onClick={() => handleDelete(deletingId)} variant="contained" color="error">
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openErrorModal}
        onClose={() => setOpenErrorModal(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          Error
          <IconButton onClick={() => setOpenErrorModal(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Typography>{errorMessage}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenErrorModal(false)} variant="contained">
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
};

export default MyPublications;