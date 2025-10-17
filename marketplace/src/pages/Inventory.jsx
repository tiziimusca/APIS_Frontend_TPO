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
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { getInventoriesByUserId } from "../services/inventoryService";
import {jwtDecode} from "jwt-decode";
import { useEffect } from "react";
import { createProduct } from "../services/productService";
import { deleteProduct} from "../services/productService";
import {deleteInventory } from "../services/inventoryService";
import { createInventory } from "../services/inventoryService";
import { ThemeProvider, createTheme } from '@mui/material/styles';
import theme from "../themes/theme";

export default function Inventory() {
useEffect(() => {
  const loadProducts = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const decoded = jwtDecode(token); // si estás usando Vite + jwt-decode moderna
      const userId = decoded.userId;
      console.log("User ID from token:", userId);
      
      // GET inventarios por usuario
      const inventories = await getInventoriesByUserId(userId);

      // Mapear a formato tabla
      const mappedProducts = [];
      inventories.forEach((inventory) => {
        inventory.products.forEach((product) => {
          mappedProducts.push({
            id: product.productId,
            image:
              product.imageUrls && product.imageUrls.length > 0
                ? product.imageUrls[0]
                : "https://via.placeholder.com/70",
            title: product.productName,
            status: product.pictureState || "Unknown",
          });
        });
      });

      setProducts(mappedProducts);
    } catch (error) {
      console.error("Error al cargar productos:", error);
    }
  };

  loadProducts();
}, []);

const [products, setProducts] = useState([]);

  // Estado del modal
const [open, setOpen] = useState(false);

// Estado para saber si estamos editando o creando
const [editingProduct, setEditingProduct] = useState(null);

// Estado del formulario
const [formData, setFormData] = useState({
  productName: "",
  description: "",
  cathegory: "",
  authorName: "",
  creationDate: "",
  technic: "",
  imageUrls: [""], // lista de URLs, al menos una
  pictureState: "",
});

  // --- Handlers ---

  const handleOpenCreate = () => {
  setEditingProduct(null);
  setFormData({
    productName: "",
    description: "",
    cathegory: "",
    authorName: "",
    creationDate: "",
    technic: "",
    pictureState: "",
    imageUrls: [""],
  });
  setOpen(true);
};

const handleEdit = (product) => {
  setEditingProduct(product);
  setFormData({
    productName: product.title || product.productName,
    description: product.description || "",
    cathegory: product.cathegory || "",
    authorName: product.authorName || "",
    creationDate: product.creationDate || "",
    technic: product.technic || "",
    pictureState: product.status || product.pictureState || "",
    imageUrls: product.imageUrls || [""],
  });
};

const handleChange = (e, index = 0) => {
  if (e.target.name === "imageUrls") {
    const urls = [...formData.imageUrls];
    urls[index] = e.target.value;
    setFormData({ ...formData, imageUrls: urls });
  } else {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }
};

const handleSave = async () => {
  try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Token not found");

      const decoded = jwtDecode(token); // si estás usando Vite + jwt-decode moderna
      const userId = decoded.userId;
      console.log("User ID from token:", userId);
      
    if (editingProduct) {
        setProducts(
          products.map((p) =>
            p.id === editingProduct.id
              ? {
                  ...p,
                  title: formData.productName,
                  description: formData.description,
                  cathegory: formData.cathegory,
                  authorName: formData.authorName,
                  creationDate: formData.creationDate,
                  technic: formData.technic,
                  status: formData.pictureState,
                  image: formData.imageUrls[0] || "https://via.placeholder.com/70",
                  imageUrls: formData.imageUrls,
                }
              : p
          )
        );
      } else {
        // 🚀 Crear el producto en el backend
        const productDTO = {
          productName: formData.productName,
          description: formData.description,
          cathegory: formData.cathegory,
          authorId: formData.authorId, // asegurate que exista este valor en tu form
          creationDate: formData.creationDate,
          technic: formData.technic,
          pictureState: formData.pictureState,
          imageIds: formData.imageIds || [], // IDs de imágenes si existen
        };

        const newProduct = await createProduct(productDTO);

        // 🚀 Crear el inventario asociado al producto
        const inventoryDTO = {
          userId,
          productId: newProduct.id,
          stock: formData.stock || 0,
        };

        await createInventory(inventoryDTO);

        // ✅ Actualizar el estado local con el nuevo producto
        setProducts([
          ...products,
          {
            id: newProduct.id,
            title: newProduct.productName,
            description: newProduct.description,
            cathegory: newProduct.cathegory,
            authorName: formData.authorName,
            creationDate: newProduct.creationDate,
            technic: newProduct.technic,
            status: newProduct.pictureState,
            image: formData.imageUrls?.[0] || "https://via.placeholder.com/70",
            imageUrls: formData.imageUrls || [],
          },
        ]);
      }

      setOpen(false);
    } catch (error) {
    console.error("Error al guardar producto o inventario:", error);
  }
};
const handleDelete = async (id) => {
  try {
    // 1️⃣ Intentar eliminar el inventario asociado
    await deleteInventory(id);

    // 2️⃣ Luego eliminar el producto
    await deleteProduct(id);

    // 3️⃣ Actualizar el estado local
    setProducts(products.filter((p) => p.id !== id));

    console.log(`Producto e inventario con ID ${id} eliminados correctamente`);
  } catch (error) {
    console.error("Error al eliminar producto o inventario:", error);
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
            onClick={() => handleDelete(params.row.id)}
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
      <TextField
        name="productName"
        label="Nombre del producto"
        value={formData.productName}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        name="description"
        label="Descripción"
        value={formData.description}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        name="cathegory"
        label="Categoría"
        value={formData.cathegory}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        name="authorName"
        label="Autor"
        value={formData.authorName}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        name="creationDate"
        label="Fecha de creación"
        type="date"
        value={formData.creationDate}
        onChange={handleChange}
        fullWidth
        InputLabelProps={{ shrink: true }}
      />
      <TextField
        name="technic"
        label="Técnica"
        value={formData.technic}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        name="pictureState"
        label="Estado"
        value={formData.pictureState}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        name="imageUrls"
        label="URL de la imagen principal"
        value={formData.imageUrls[0]}
        onChange={(e) => handleChange(e, 0)}
        fullWidth
      />
      {/* Podés agregar más inputs para otras URLs si querés */}
    </DialogContent>
    <DialogActions>
      <Button onClick={handleClose}>Cancelar</Button>
      <Button variant="contained" onClick={handleSave}>
        {editingProduct ? "Guardar cambios" : "Guardar"}
      </Button>
    </DialogActions>
  </Dialog>
      </Paper>
  </ThemeProvider>
  );
}
