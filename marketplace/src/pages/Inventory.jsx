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
import {deleteInventory } from "../services/inventoryService";
import { createInventory } from "../services/inventoryService";
import { ThemeProvider, createTheme } from '@mui/material/styles';
import theme from "../themes/theme";
import { createProduct, deleteProduct, updateProduct } from "../services/productService";
import api from "../services/api";



export default function Inventory() {
useEffect(() => {
  const loadProducts = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const decoded = jwtDecode(token); 
      const userId = decoded.userId;
      console.log("User ID from token:", userId);
      
      // GET inventarios por usuario
      const inventories = await getInventoriesByUserId(userId);

      // Mapear a formato tabla
      const mappedProducts = [];
        inventories.forEach((inventory) => {
          mappedProducts.push({
            id: inventory.productId,
            title: inventory.productName,
            image: inventory.imageUrls?.[0] || "https://via.placeholder.com/70",
            status: inventory.pictureState || "Disponible",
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

// 🟦 Al presionar "editar"
const handleEdit = async (product) => {
  try {
    const response = await api.get(`/products/${product.id}`);
    const fullProduct = response.data;

    setEditingProduct(fullProduct);
    setFormData({
      productName: fullProduct.productName || "",
      description: fullProduct.description || "",
      cathegory: fullProduct.cathegory || "",
      authorName: fullProduct.authorName || "",
      creationDate: fullProduct.creationDate
        ? new Date(fullProduct.creationDate).toISOString().split("T")[0]
        : "",
      technic: fullProduct.technic || "",
      pictureState: fullProduct.pictureState || "",
      imageUrls: fullProduct.imageUrls || [""],
    });

    setOpen(true);
  } catch (error) {
    console.error("Error al obtener producto:", error);
  }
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

// 🟨 Guardar (tanto edición como creación)
const handleSave = async () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Token not found");

    const decoded = jwtDecode(token);
    const userId = decoded.userId;

    if (editingProduct) {
      // ✏️ Actualizar producto existente
      const updatedData = {
        productName: formData.productName,
        description: formData.description,
        cathegory: formData.cathegory,
        authorId: formData.authorId,
        creationDate: formData.creationDate,
        technic: formData.technic,
        pictureState: formData.pictureState,
        imageUrls: formData.imageUrls,
      };


      const updatedProduct = await updateProduct(editingProduct.id, updatedData);

      // Actualizar en el estado local
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProduct.id
            ? {
                ...p,
                title: updatedProduct.productName,
                description: updatedProduct.description,
                cathegory: updatedProduct.cathegory,
                authorName: updatedProduct.authorName || formData.authorName,
                creationDate: updatedProduct.creationDate,
                technic: updatedProduct.technic,
                status: updatedProduct.pictureState,
                image: updatedProduct.imageUrls?.[0] || "https://via.placeholder.com/70",
                imageUrls: updatedProduct.imageUrls || [],
              }
            : p
        )
      );
    } else {
      // 🆕 Crear producto nuevo
      const productDTO = {
        productName: formData.productName,
        description: formData.description,
        cathegory: formData.cathegory,
        authorId: formData.authorId,
        creationDate: formData.creationDate,
        technic: formData.technic,
        pictureState: formData.pictureState,
        imageUrls: formData.imageUrls,
      };

      const newProduct = await createProduct(productDTO);

      const inventoryDTO = {
        userId,
        productId: newProduct.id,
        stock: formData.stock || 0,
      };

      await createInventory(inventoryDTO);

      setProducts((prev) => [
        ...prev,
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
    setEditingProduct(null);
  } catch (error) {
    console.error("Error al guardar producto o inventario:", error);
  }
};


const handleDelete = async (id) => {
  if (!window.confirm("¿Seguro que deseas eliminar este producto?")) return;

  try {
    await deleteInventory(id);
    await deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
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
  label="Nombre del producto"
  value={formData.productName}
  onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
/>

    <TextField
      label="Descripción"
      value={formData.description}
      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
    />

    <TextField
      label="Categoría"
      value={formData.cathegory}
      onChange={(e) => setFormData({ ...formData, cathegory: e.target.value })}
    />

    <TextField
      label="Autor"
      value={formData.authorName}
      onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
    />

    <TextField
      label="Fecha de creación"
      type="date"
      value={formData.creationDate}
      onChange={(e) => setFormData({ ...formData, creationDate: e.target.value })}
    />

    <TextField
      label="Técnica"
      value={formData.technic}
      onChange={(e) => setFormData({ ...formData, technic: e.target.value })}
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
