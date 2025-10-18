import React, { useState } from "react";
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
import { getInventoriesByUserId } from "../services/inventoryService";
import {jwtDecode} from "jwt-decode";
import { useEffect } from "react";
import {deleteInventory } from "../services/inventoryService";
import { createInventory } from "../services/inventoryService";
import { ThemeProvider } from '@mui/material/styles';
import theme from "../themes/theme";
import { getAllProducts, getProductById } from "../services/productService";
import { updateInventory } from "../services/inventoryService";



export default function Inventory() {
  // Carga de inventarios (reutilizable)
  const loadInventories = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const decoded = jwtDecode(token);
      const userId = decoded.userId;
      // GET inventarios por usuario
      const inventories = await getInventoriesByUserId(userId);

      // Mapear a formato tabla (aceptando snake_case y camelCase)
      const mappedProducts = [];
      (inventories || []).forEach((inventory) => {
        const productId = inventory.productId ?? inventory.product_id;
        const invId = inventory.id ?? inventory.inventoryId ?? inventory.inventory_id;
        const title = inventory.productName ?? inventory.product_name;
        const imageUrls = inventory.imageUrls ?? inventory.image_urls;
        const stock = inventory.stock ?? inventory.stock_quantity ?? 1;
        let status = Number(stock) > 0 ? "Disponible" : "Sin stock";
        mappedProducts.push({
          id: productId,
          invId,
          title,
          image: imageUrls?.[0] || "https://via.placeholder.com/70",
          status,
          stock,
        });
      });

      setProducts(mappedProducts);
    } catch (error) {
      console.error("Error al cargar productos:", error);
    }
  };

  useEffect(() => {
    loadInventories();
  }, []);

  const [products, setProducts] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [toDeleteId, setToDeleteId] = useState(null);

  // Estado del modal
const [open, setOpen] = useState(false);

// Estado para saber si estamos editando o creando
const [editingProduct, setEditingProduct] = useState(null);

// Estado del formulario
  const [formData, setFormData] = useState({
  productId: "",
  stock: 1,
});

  // --- Handlers ---

  const handleOpenCreate = async () => {
  setEditingProduct(null);
  setFormData({
    productId: "",
    stock: 1,
  });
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

// 🟦 Al presionar "editar" solo permite cambiar el stock
  const handleEdit = (row) => {
  setEditingProduct(row);
  setFormData({
    productId: row.id,
    stock: row.stock,
  });
  setOpen(true);
};


const handleChange = (e, index = 0) => {
  // Esta función ya no es necesaria, pero la mantenemos por compatibilidad
};

// 🟨 Guardar (añadir o editar inventario)
const handleSave = async () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Token not found");

    const stockValue = Number(formData.stock);
    if (isNaN(stockValue) || stockValue < 0) {
      console.error('El stock debe ser 0 o positivo');
      return;
    }

    const decoded = jwtDecode(token);
    const userId = decoded.userId;

    if (editingProduct) {
      // Solo actualizar el stock del inventario
      await updateInventory(editingProduct.invId, { stock: stockValue });
    } else {
      // Añadir producto existente al inventario
      if (!formData.productId) {
        console.error('Debes seleccionar un producto');
        return;
      }
      await createInventory({ userId, productId: Number(formData.productId), stock: stockValue });
    }

    await loadInventories();
    setOpen(false);
    setEditingProduct(null);
  } catch (error) {
    console.error("Error al guardar inventario:", error);
  }
};


  const openDelete = (row) => {
    // Guardamos ambos IDs para eliminar correctamente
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
      // Eliminar solo el inventario
      if (toDeleteId.inventoryId) {
        await deleteInventory(toDeleteId.inventoryId);
      }
      // Recargar inventarios para reflejar el cambio
      await loadInventories();
    } catch (error) {
      console.error("Error al eliminar inventario:", error);
    } finally {
      setDeleteDialogOpen(false);
      setToDeleteId(null);
    }
  };


const handleClose = () => {
  setOpen(false);
};

  // --- Columnas de la tabla ---
  const columns = [
    {
      field: "image",
      headerName: "Imagen",
      width: 100,
      flex: 1,
      renderCell: (params) => (
        <img
          src={params.value}
          alt="product"
          style={{ width: 70, height: 70, objectFit: "cover", borderRadius: 8 }}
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

  // --- Render principal ---
  return (
    <ThemeProvider theme={theme}>
      <Paper sx={{  width: "90%", m: "auto", mt: 4, p: 4, mb: 10 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" color="primary">
            <u>Mi Inventario</u>
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenCreate}
            sx={{ borderRadius: 2, textTransform: "none", px: 3 }}
          >
            Nuevo producto
          </Button>
        </Box>

        <DataGrid
          columns={columns}
          rows={products}
          sx={{
            border: `1px solid ${theme.palette.primary.main}`,
            color: theme.palette.text.primary,
            borderTopLeftRadius: "12px",
            borderTopRightRadius: "12px",
            overflow: "hidden",
            mb: 2,
            height: 475,
            "& .MuiDataGrid-cell": {
              justifyContent: "center",
              alignItems: "center",
              borderRight: `1px solid ${theme.palette.primary.main}`,
              borderLeft: `1px solid ${theme.palette.primary.main}`,
              borderBottom: `1px solid ${theme.palette.primary.main}`,
              display: "flex",
              fontSize: "15px",
            },
            "& .MuiDataGrid-columnHeaders": {
              borderRight: `1px solid ${theme.palette.primary.main}`,
              borderLeft: `1px solid ${theme.palette.primary.main}`,
              borderBottom: `1px solid ${theme.palette.primary.main}`,
              borderTop: `1px solid ${theme.palette.primary.main}`,
              borderTopLeftRadius: "12px",
              borderTopRightRadius: "12px",
              overflow: "hidden",
              fontWeight: "bold",
              fontSize: "20px",
              textAlign: "center",

            },
            "& .MuiDataGrid-columnHeader": {
              backgroundColor: theme.palette.grey[200],
              borderRight: `1px solid ${theme.palette.primary.main}`,
              borderLeft: `1px solid ${theme.palette.primary.main}`,
              borderTop: `1px solid ${theme.palette.primary.main}`,
              borderBottom: `1px solid ${theme.palette.primary.main}`,
  },
            "& .MuiDataGrid-columnHeaderTitle": {
              flex: 1,
              textAlign: "center",
            },
          }}
          disableColumnMenu
          disableRowSelectionOnClick
          initialState={{
            pagination: { paginationModel: { pageSize: 5, page: 0 } },
          }}
          pageSizeOptions={[5, 10]}
        />

        {/* Diálogo para crear/editar */}
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle sx={{ color: "primary.main" }}>
          {editingProduct ? "Editar producto" : "Agregar nuevo producto"}
        </DialogTitle>
                <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
  {!editingProduct && (
    <FormControl fullWidth>
      <InputLabel>Producto</InputLabel>
      <Select
        label="Producto"
        value={formData.productId || ""}
        onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
        disabled={productsLoading || productsList.length === 0}
      >
        {productsLoading && <MenuItem disabled><CircularProgress size={18} /> Cargando productos...</MenuItem>}
        {!productsLoading && productsList.length === 0 && (
          <MenuItem disabled>No hay productos disponibles</MenuItem>
        )}
        {!productsLoading && productsList.length > 0 && productsList.map((p) => (
          <MenuItem key={p.id ?? p.productId} value={String(p.id ?? p.productId)}>
            {p.productName}
          </MenuItem>
        ))}
      </Select>
      {(!productsLoading && productsList.length === 0) && (
        <Typography color="error" variant="caption" sx={{ mt: 1 }}>
          No se encontraron productos. Crea uno primero en la galería.
        </Typography>
      )}
    </FormControl>
  )}
  <TextField
    label="Stock"
    type="number"
    value={formData.stock}
    onChange={(e) => {
      const val = Number(e.target.value);
      setFormData({ ...formData, stock: isNaN(val) ? 0 : val });
    }}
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

  {/* Delete Confirmation Dialog */}
  <Dialog open={deleteDialogOpen} onClose={cancelDelete}>
    <DialogTitle>Confirmar eliminación</DialogTitle>
    <DialogContent>
      <Typography>¿Seguro que deseas eliminar este producto del inventario?</Typography>
    </DialogContent>
    <DialogActions>
      <Button onClick={cancelDelete}>Cancelar</Button>
      <Button onClick={confirmDelete} color="error" variant="contained">Eliminar</Button>
    </DialogActions>
  </Dialog>
      </Paper>
  </ThemeProvider>
  );
}
