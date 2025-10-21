import React, { useState, useEffect } from "react";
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
import {
  getInventoriesByUserId,
  deleteInventory,
  createInventory,
  updateInventory,
} from "../services/inventoryService";
import { getAllProducts, getProductById } from "../services/productService";

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [toDeleteId, setToDeleteId] = useState(null);
  const [open, setOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({ productId: "", stock: 1 });

  const loadInventories = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const decoded = jwtDecode(token);
      const userId = decoded.userId;
      const inventories = await getInventoriesByUserId(userId);
      

      const mappedProductsPromises = (inventories || []).map(async (inventory) => {
        
        const productId = inventory.productId;
        const invId = inventory.inventoryId ?? inventory.id;
        const title = inventory.productName ?? inventory.product_name;
        const stock = inventory.stock ?? inventory.stock_quantity ?? 1;
        const status = Number(stock) > 0 ? "Disponible" : "Sin stock";
        
        let imageUrl = '';
        try {
          const productDetails = await getProductById(productId);
          const imageUrls = productDetails.imageUrls ?? productDetails.image_urls ?? [];
          if (Array.isArray(imageUrls) && imageUrls.length > 0) {
            imageUrl = imageUrls[0];
          }
        } catch (error) {
          console.error(`Error al obtener detalles del producto ${productId}:`, error);
        }
        
        return {
          id: productId,
          invId,
          title,
          image: imageUrl,
          status,
          stock,
        };
      });
      const mappedProducts = await Promise.all(mappedProductsPromises);
      setProducts(mappedProducts);
    } catch (error) {
      console.error("Error al cargar productos:", error);
    }
  };

  useEffect(() => {
    loadInventories();
  }, []);

  const handleOpenCreate = async () => {
    setEditingProduct(null);
    setFormData({ productId: "", stock: 1 });
    try {
      setProductsLoading(true);
      const res = await getAllProducts(0, 500);
      const list = res?.content ?? res ?? [];
      setProductsList(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error("Error al cargar productos:", error);
    } finally {
      setProductsLoading(false);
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
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Token not found");

      const stockValue = Number(formData.stock);
      if (isNaN(stockValue) || stockValue < 0) {
        console.error("El stock debe ser 0 o positivo");
        return;
      }

      const decoded = jwtDecode(token);
      const userId = decoded.userId;

      if (editingProduct) {
        await updateInventory(editingProduct.invId, { stock: stockValue });
      } else {
        if (!formData.productId) {
          console.error("Debes seleccionar un producto");
          return;
        }
        await createInventory({
          userId,
          productId: Number(formData.productId),
          stock: stockValue,
        });
      }

      await loadInventories();
      setOpen(false);
      setEditingProduct(null);
    } catch (error) {
      console.error("Error al guardar inventario:", error);
    }
  };

  const openDelete = (row) => {
    setToDeleteId({ productId: row.id, inventoryId: row.invId });
    setDeleteDialogOpen(true);
  };

  const cancelDelete = () => {
    setDeleteDialogOpen(false);
    setToDeleteId(null);
  };

  const confirmDelete = async () => {
    if (!toDeleteId) return;
    try {
      if (toDeleteId.inventoryId) {
        await deleteInventory(toDeleteId.inventoryId);
      }
      await loadInventories();
    } catch (error) {
      console.error("Error al eliminar inventario:", error);
    } finally {
      setDeleteDialogOpen(false);
      setToDeleteId(null);
    }
  };

  const handleClose = () => setOpen(false);

  const columns = [
    {
      field: "image",
      headerName: "Imagen",
      width: 100,
      flex: 1,
      renderCell: (params) => (
        <img
          src={params.value || "https://via.placeholder.com/70?text=Sin+imagen"}
          alt="product"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://via.placeholder.com/70?text=Sin+imagen";
          }}
          style={{
            width: 70,
            height: 70,
            objectFit: "cover",
            borderRadius: 8,
          }}
        />
      ),
    },
    { field: "title", headerName: "Título", width: 150, flex: 1 },
    { field: "stock", headerName: "Stock", width: 100, flex: 1 },
    { field: "status", headerName: "Estado", width: 150, flex: 1 },
    {
      field: "actions",
      headerName: "Acciones",
      width: 100,
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          <IconButton color="primary" size="small" onClick={() => handleEdit(params.row)}>
            <EditIcon />
          </IconButton>
          <IconButton color="error" size="small" onClick={() => openDelete(params.row)}>
            <DeleteIcon />
          </IconButton>
        </Stack>
      ),
    },
  ];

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
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h4" fontWeight="bold" color="text.primary">
              Mi Inventario
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenCreate}
              sx={{
                borderRadius: 2,
                textTransform: "none",
                px: 3,
                py: 1,
                fontWeight: 600,
              }}
            >
              Nuevo producto
            </Button>
          </Box>

          <DataGrid
            columns={columns}
            rows={products}
            disableColumnMenu
            disableRowSelectionOnClick
            initialState={{
              pagination: { paginationModel: { pageSize: 5, page: 0 } },
            }}
            pageSizeOptions={[5, 10]}
            sx={{
              borderRadius: 2,
              border: `1px solid ${theme.palette.divider}`,
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: theme.palette.grey[200],
                fontWeight: "bold",
              },
            }}
            autoHeight
          />

          <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
            <DialogTitle sx={{ color: "primary.main", fontWeight: "bold" }}>
              {editingProduct ? "Editar producto" : "Agregar nuevo producto"}
            </DialogTitle>
            <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
              {!editingProduct && (
                <FormControl fullWidth>
                  <InputLabel>Producto</InputLabel>
                  <Select
                    label="Producto"
                    value={formData.productId || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, productId: e.target.value })
                    }
                    disabled={productsLoading || productsList.length === 0}
                  >
                    {productsLoading && (
                      <MenuItem disabled>
                        <CircularProgress size={18} /> Cargando productos...
                      </MenuItem>
                    )}
                    {!productsLoading &&
                      productsList.length > 0 &&
                      productsList.map((p) => (
                        <MenuItem key={p.id ?? p.productId} value={String(p.id ?? p.productId)}>
                          {p.productName}
                        </MenuItem>
                      ))}
                  </Select>
                </FormControl>
              )}
              <TextField
                label="Stock"
                type="number"
                value={formData.stock}
                onChange={(e) =>
                  setFormData({ ...formData, stock: Number(e.target.value) || 0 })
                }
                error={Number(formData.stock) < 0}
                helperText={Number(formData.stock) < 0 ? "El stock debe ser 0 o positivo" : ""}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleClose}>Cancelar</Button>
              <Button variant="contained" onClick={handleSave}>
                {editingProduct ? "Guardar cambios" : "Guardar"}
              </Button>
            </DialogActions>
          </Dialog>

          <Dialog open={deleteDialogOpen} onClose={cancelDelete}>
            <DialogTitle>Confirmar eliminación</DialogTitle>
            <DialogContent>
              <Typography>¿Seguro que deseas eliminar este producto del inventario?</Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={cancelDelete}>Cancelar</Button>
              <Button onClick={confirmDelete} color="error" variant="contained">
                Eliminar
              </Button>
            </DialogActions>
          </Dialog>
        </Paper>
      </Box>
    </ThemeProvider>
  );
}
