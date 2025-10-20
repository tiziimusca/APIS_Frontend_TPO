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
import { jwtDecode } from "jwt-decode";
import { getProductsByOwnerId } from "../services/productService"; // ajusta path
import { useNavigate } from "react-router-dom";
import {
  getPublicationsByOwnerId,
  createPublication,
  updatePublication,
  deletePublication,
} from "../services/publicationService"; // ajusta path

const emptyForm = {
  product: null,
  price: "",
  state: true,
  discount: 0,
  publicationDate: "",
  publicationType: "",
};

const MyPublications = () => {
  const [publications, setPublications] = useState([]);
  const [products, setProducts] = useState([]);
  const [openForm, setOpenForm] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [openErrorModal, setOpenErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const loadAll = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const { userId } = jwtDecode(token);

        const prodResp = await getProductsByOwnerId(userId);
        const mappedProducts = prodResp.map((p) => ({
          id: p.productId,
          productName: p.productName,
          description: p.description,
          imageUrls: p.imageUrls?.length
            ? p.imageUrls
            : ["https://via.placeholder.com/150"],
        }));
        setProducts(mappedProducts);

        const pubsResp = await getPublicationsByOwnerId(userId);
        const mappedPubs = pubsResp.map((p) => {
          const product =
            mappedProducts.find((mp) => mp.id === p.productId) ||
            mappedProducts.find((mp) => mp.productName === p.productName);

          return {
            id: p.publicationId ?? p.id,
            price: p.price,
            state: p.state,
            discount: p.discount,
            publicationDate: p.publicationDate,
            publicationType: p.publicationType,
            product: {
              id: product?.id ?? p.productId,
              title: p.productName ?? product?.productName ?? "Sin nombre",
              imageUrls: p.imageUrls?.length
                ? p.imageUrls
                : product?.imageUrls ?? ["https://via.placeholder.com/150"],
            },
          };
        });

        setPublications(mappedPubs);
      } catch (err) {
        console.error("Error cargando datos:", err);
      }
    };

    loadAll();
  }, []);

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

    const payload = {
      productId: form.product.id,
      price: Number(form.price),
      state: true, // establecemos state como true por defecto para nuevas publicaciones
      discount: Number(form.discount),
      publicationDate: form.publicationDate || new Date().toISOString().split('T')[0],
      publicationType: form.publicationType,
    };

    try {
      if (editingId) {
        await updatePublication(editingId, payload);
        setPublications((prev) =>
          prev.map((p) =>
            p.id === editingId ? { ...p, ...payload, product: form.product } : p
          )
        );
      } else {
        const created = await createPublication(payload);
        const selectedProduct = products.find(p => p.id === form.product.id);
        const newPublication = {
          id: created.publicationId || created.id,
          price: Number(created.price),
          state: created.state,
          discount: Number(created.discount),
          publicationDate: created.publicationDate,
          publicationType: created.publicationType,
          product: {
            id: selectedProduct.id,
            title: selectedProduct.productName,
            imageUrls: selectedProduct.imageUrls,
          },
        };
        setPublications((prev) => [...prev, newPublication]);
      }
      setOpenForm(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      console.error("Error al guardar publicación:", err);
      setErrorMessage("Error al guardar la publicación: " + (err.message || "Error desconocido"));
      setOpenErrorModal(true);
    }
  };

  const handleDelete = async (deletingId) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setErrorMessage("Debes iniciar sesión");
        setOpenErrorModal(true);
        return;
      }

      await deletePublication(deletingId);
      setPublications((prev) => prev.filter((p) => p.id !== deletingId));
      setOpenConfirm(false);
      setDeletingId(null);
    } catch (error) {
      console.error("Error al eliminar:", error);
      if (error.response?.status === 403) {
        setErrorMessage("No tienes permisos para eliminar esta publicación");
      } else {
        setErrorMessage("Error al conectar con el servidor");
      }
      setOpenErrorModal(true);
    }
  };

  // Modificar el botón de Nueva Publicación para que limpie el formulario
  const handleOpenNewPublication = () => {
    setForm(emptyForm);
    setEditingId(null);
    setOpenForm(true);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ bgcolor: "background.default", minHeight: "100vh", p: 4 }}>
        {/* Encabezado */}
        <AppBar
          position="static"
          elevation={0}
          sx={{ bgcolor: "transparent", mb: 3 }}
        >
          <Toolbar disableGutters>
            <Typography
              variant="h5"
              sx={{ fontWeight: "bold", color: "text.primary", flexGrow: 1 }}
            >
              Mis Publicaciones
            </Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleOpenNewPublication}
              sx={{ borderRadius: 2, textTransform: "none" }}
            >
              Nueva Publicación
            </Button>
          </Toolbar>
        </AppBar>

        {/* Lista de publicaciones */}
        <Grid container spacing={3}>
          {publications.map((pub) => (
            <Grid item xs={12} md={6} lg={4} key={pub.id}>
              <Paper
                elevation={2}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  transition: "0.2s",
                  cursor: "pointer",
                  "&:hover": { boxShadow: 6, transform: "scale(1.02)" },
                }}
                onClick={() => navigate(`/publication/${pub.id}`)}
              >
                <Box>
                  <img
                    src={pub.product.imageUrls[0]}
                    alt={pub.product.title}
                    style={{
                      width: "100%",
                      height: 140,
                      objectFit: "cover",
                      borderRadius: 8,
                    }}
                  />
                </Box>
                <Typography variant="subtitle1" fontWeight="600" mt={1} mb={1}>
                  {pub.product.title}
                </Typography>
                <Typography color="text.secondary">
                  <b>Precio:</b> ${pub.price}
                </Typography>
                <Typography color="text.secondary">
                  <b>Estado:</b> {pub.state ? "Activo" : "Inactivo"}
                </Typography>
                <Typography color="text.secondary">
                  <b>Descuento:</b> {pub.discount}%
                </Typography>
                <Typography color="text.secondary">
                  <b>Fecha:</b> {pub.publicationDate}
                </Typography>
                <Typography color="text.secondary" mb={2}>
                  <b>Tipo:</b> {pub.publicationType}
                </Typography>
                <Box
                  sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}
                >
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingId(pub.id);
                      setForm({
                        product: pub.product,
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
                      setDeletingId(pub.id);
                      setOpenConfirm(true);
                    }}
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>

        {/* Modal Crear/Editar */}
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
            <TextField
              select
              label="Producto"
              name="product"
              value={form.product?.id || ""}
              onChange={(e) => {
                const selected = products.find((p) => p.id === e.target.value);
                setForm({ ...form, product: selected });
              }}
              fullWidth
              margin="dense"
              disabled={!!editingId}
            >
              {products.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.productName}
                </MenuItem>
              ))}
            </TextField>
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
              label="Fecha de Publicación"
              name="publicationDate"
              type="date"
              InputLabelProps={{ shrink: true }}
              value={form.publicationDate}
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

        {/* Modal Confirmación de Eliminación */}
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

        {/* Modal de Error */}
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
      </Box>
    </ThemeProvider>
  );
};

export default MyPublications;
