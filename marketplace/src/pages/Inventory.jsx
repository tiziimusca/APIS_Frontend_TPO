import React, { useEffect, useState, useRef } from "react";
import {
  Paper,
  Box,
  Typography,
  Stack,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { jwtDecode } from "jwt-decode";
import { ThemeProvider } from "@mui/material/styles";
import theme from "../themes/theme";

// Redux
import { useDispatch, useSelector } from "react-redux";
import {
  fetchInventoryByUserId,
  createInventoryThunk,
  updateInventoryThunk,
  deleteInventoryThunk,
  selectInventoryIsFresh,
} from "../redux/inventorySlice";
import { fetchProducts, selectProductsAreFresh } from "../redux/productsSlice";

export default function Inventory() {
  const dispatch = useDispatch();
  const [userId, setUserId] = useState(null);
  const hasFetchedRef = useRef(false);

  const inventory = useSelector(
    (state) => state.inventory.byUser[userId]?.items || []
  );
  const inventoryStatus = useSelector(
    (state) => state.inventory.byUser[userId]?.status
  );
  const isFresh = useSelector((state) => selectInventoryIsFresh(state, userId));

  // Redux products state
  const productsState = useSelector((state) => state.products);
  const productsAreFresh = useSelector((state) => selectProductsAreFresh(state));
  const productsList = productsState.items || [];
  const productsLoading = productsState.status === 'pending';

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const [open, setOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({ productId: "", stock: 1 });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const decoded = jwtDecode(token);
    setUserId(decoded.userId);
  }, []);

  useEffect(() => {
    if (!userId) return;
    if (hasFetchedRef.current) return; // Ya se hizo el fetch

    // Solo fetch si cache no está fresco
    if (!isFresh && inventoryStatus !== "pending") {
      dispatch(fetchInventoryByUserId(userId));
      hasFetchedRef.current = true;
    }
  }, [userId, isFresh, inventoryStatus, dispatch]);

  const handleOpenCreate = async () => {
    setEditingProduct(null);
    setFormData({ productId: "", stock: 1 });

    // Fetch products from Redux if not fresh
    if (!productsAreFresh && productsState.status !== 'pending') {
      dispatch(fetchProducts({ page: 0, pageSize: 500 }));
    }

    setOpen(true);
  };

  const handleEdit = (row) => {
    setEditingProduct(row);
    setFormData({ productId: row.id, stock: row.stock });
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      const stockValue = Number(formData.stock);
      if (stockValue < 0) return;

      if (editingProduct) {
        await dispatch(
          updateInventoryThunk({
            userId,
            inventoryId: editingProduct.invId,
            stock: stockValue,
          })
        );
      } else {
        await dispatch(
          createInventoryThunk({
            userId,
            productId: Number(formData.productId),
            stock: stockValue,
          })
        );
      }

      setOpen(false);
      setEditingProduct(null);
    } catch (err) {
      console.error(err);
    }
  };

  const openDelete = (row) => {
    setToDelete(row);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;

    await dispatch(
      deleteInventoryThunk({
        userId,
        inventoryId: toDelete.invId,
      })
    );

    setDeleteDialogOpen(false);
    setToDelete(null);
  };

  const columns = [
    {
      field: "image",
      headerName: "Imagen",
      flex: 1,
      renderCell: (params) => {
        const [imgError, setImgError] = React.useState(false);
        const placeholderImg = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='70' height='70'%3E%3Crect fill='%23ddd' width='70' height='70'/%3E%3Ctext fill='%23999' x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='10'%3ESin imagen%3C/text%3E%3C/svg%3E";
        
        return (
          <img
            src={imgError || !params.value ? placeholderImg : params.value}
            alt="product"
            onError={(e) => {
              e.target.onerror = null;
              setImgError(true);
            }}
            style={{
              width: 70,
              height: 70,
              objectFit: "cover",
              borderRadius: 8,
            }}
          />
        );
      },
    },
    { field: "title", headerName: "Título", flex: 1 },
    { field: "stock", headerName: "Stock", flex: 1 },
    { field: "status", headerName: "Estado", flex: 1 },
    {
      field: "actions",
      headerName: "Acciones",
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <IconButton
            color="primary"
            size="small"
            onClick={() => handleEdit(params.row)}
          >
            <EditIcon />
          </IconButton>
          <IconButton
            color="error"
            size="small"
            onClick={() => openDelete(params.row)}
          >
            <DeleteIcon />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const mappedRows = inventory.map((inv) => ({
    id: inv.productId,
    invId: inv.inventoryId ?? inv.id,
    title: inv.productName ?? inv.product_name,
    stock: inv.stock ?? inv.stock_quantity ?? 1,
    status: Number(inv.stock) > 0 ? "Disponible" : "Sin stock",
    image: Array.isArray(inv.imageUrls || inv.image_urls)
      ? (inv.imageUrls || inv.image_urls)[0]
      : null,
  }));

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: "100vh",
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
            width: "100%",
            maxWidth: 1280,
            mx: "auto",
            mt: 4,
            textAlign: "center",
          }}
        >
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Typography variant="h4" fontWeight="bold">
              Mi Inventario
            </Typography>

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenCreate}
            >
              Nuevo producto
            </Button>
          </Box>

          <DataGrid
            columns={columns}
            rows={mappedRows}
            disableColumnMenu
            disableRowSelectionOnClick
            autoHeight
            initialState={{
              pagination: {
                paginationModel: { pageSize: 5, page: 0 },
              },
            }}
            pageSizeOptions={[5, 10]}
          />

          <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
            <DialogTitle>
              {editingProduct ? "Editar producto" : "Agregar nuevo producto"}
            </DialogTitle>

            <DialogContent
              sx={{ display: "flex", flexDirection: "column", gap: 2 }}
            >
              {!editingProduct && (
                <FormControl fullWidth>
                  <InputLabel>Producto</InputLabel>

                  <Select
                    label="Producto"
                    value={formData.productId}
                    onChange={(e) =>
                      setFormData({ ...formData, productId: e.target.value })
                    }
                  >
                    {productsLoading ? (
                      <MenuItem disabled>
                        <CircularProgress size={18} sx={{ mr: 1 }} /> Cargando...
                      </MenuItem>
                    ) : (
                      productsList.map((p) => (
                        <MenuItem key={p.id} value={p.id}>
                          {p.productName}
                        </MenuItem>
                      ))
                    )}
                  </Select>
                </FormControl>
              )}

              <TextField
                label="Stock"
                type="number"
                value={formData.stock}
                onChange={(e) =>
                  setFormData({ ...formData, stock: Number(e.target.value) })
                }
                error={formData.stock < 0}
                helperText={formData.stock < 0 ? "Debe ser positivo" : ""}
              />
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setOpen(false)}>Cancelar</Button>

              <Button variant="contained" onClick={handleSave}>
                {editingProduct ? "Guardar cambios" : "Guardar"}
              </Button>
            </DialogActions>
          </Dialog>

          <Dialog
            open={deleteDialogOpen}
            onClose={() => setDeleteDialogOpen(false)}
          >
            <DialogTitle>Confirmar eliminación</DialogTitle>

            <DialogContent>
              <Typography>¿Eliminar este producto del inventario?</Typography>
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setDeleteDialogOpen(false)}>
                Cancelar
              </Button>

              <Button
                variant="contained"
                color="error"
                onClick={confirmDelete}
              >
                Eliminar
              </Button>
            </DialogActions>
          </Dialog>
        </Paper>
      </Box>
    </ThemeProvider>
  );
}
