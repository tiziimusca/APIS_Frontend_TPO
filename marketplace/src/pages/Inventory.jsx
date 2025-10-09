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

export default function Inventory() {
  const [products, setProducts] = useState([
    {
      id: 1,
      image: "https://plus.unsplash.com/premium_photo-1731442837021-3929f70e1710?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      title: "Whispers of the Wind",
      status: "For Sale",
      actions: "-",
      
      
    },
    {
      id: 2,
      image: "https://via.placeholder.com/50",
      title: "Golden Hour Serenity",
      status: "Sold",
      actions: "-",
    },
    {
      id: 3,
      image: "https://via.placeholder.com/50",
      title: "Reflections of Grace",
      status: "Draft",
      actions: "-",
    },
    {
      id: 4,
      image: "https://via.placeholder.com/50",
      title: "Eternal Embrace",
      status: "For Sale",
      actions: "-",
    },
    {
      id: 5,
      image: "https://via.placeholder.com/50",
      title: "Whispers of the Wind",
      status: "For Sale",
      actions: "-",
      
      
    },
    {
      id: 6,
      image: "https://via.placeholder.com/50",
      title: "Golden Hour Serenity",
      status: "Sold",
      actions: "-",
    },
    {
      id: 7,
      image: "https://via.placeholder.com/50",
      title: "Reflections of Grace",
      status: "Draft",
      actions: "-",
    },
    {
      id: 8,
      image: "https://via.placeholder.com/50",
      title: "Eternal Embrace",
      status: "For Sale",
      actions: "-",
    },
  ]);

  // Estado del modal
  const [open, setOpen] = useState(false);

  // Estado para saber si estamos editando o creando
  const [editingProduct, setEditingProduct] = useState(null);

  // Estado del formulario
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    author: "",
    creationDate: "",
    technic: "",
    image: "",
    status: "",
  });

  // --- Handlers ---

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({
      title: "",
      description: "",
      category: "",
      author: "",
      creationDate: "",
      technic: "",
      image: "",
      status: "",
    });
    setOpen(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData(product);
    setOpen(true);
  };

  const handleDelete = (id) => {
    setProducts(products.filter((p) => p.id !== id));
  };

  const handleClose = () => setOpen(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    if (editingProduct) {
      // Editar producto existente
      setProducts(
        products.map((p) =>
          p.id === editingProduct.id ? { ...p, ...formData } : p
        )
      );
    } else {
      // Crear nuevo producto
      setProducts([...products, { ...formData, id: Date.now() }]);
    }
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
    <Paper sx={{ height: "80vh", width: "90%", m: "auto", mt: 4, p: 2 }}>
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
          border: "1px solid #1b08c4ff",
          color: "black",
          borderTopLeftRadius: "12px",
          borderTopRightRadius: "12px",
          overflow: "hidden",
          "& .MuiDataGrid-cell": {
            justifyContent: "center",
            alignItems: "center",
            borderRight: '1px solid #1b08c4ff',
            borderLeft: '1px solid #1b08c4ff',
            borderBottom: '1px solid #1b08c4ff',
            display: "flex",
            fontSize: "15px",
          },
          "& .MuiDataGrid-columnHeaders": {
            borderRight: '1px solid #1b08c4ff',
            borderLeft: '1px solid #1b08c4ff',
            borderBottom: '1px solid #1b08c4ff',
            borderTop: '1px solid #1b08c4ff',
            borderTopLeftRadius: "12px",
            borderTopRightRadius: "12px",
            overflow: "hidden",
            fontWeight: "bold",
            fontSize: "20px",
            textAlign: "center",

          },
          "& .MuiDataGrid-columnHeader": {
            backgroundColor: "#d5d9e2ff",
            borderRight: '1px solid #1b08c4ff',
            borderLeft: '1px solid #1b08c4ff',
            borderTop: '1px solid #1b08c4ff',
            borderBottom: '1px solid #1b08c4ff',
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
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm" >
        <DialogTitle sx={{color: "primary.main" }}>
          {editingProduct ? "Editar producto" : "Agregar nuevo producto"}
        </DialogTitle>
        <DialogContent
          sx={{display: "flex", flexDirection: "column", gap: 2, mt: 1 }}
        >
          <TextField
            name="title"
            label="Título"
            value={formData.title}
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
            name="category"
            label="Categoría"
            value={formData.category}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            name="author"
            label="Autor"
            value={formData.author}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            name="creationDate"
            label="Fecha de creación"
            value={formData.creationDate}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            name="technic"
            label="Técnica"
            value={formData.technic}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            name="status"
            label="Estado"
            value={formData.status}
            onChange={handleChange}
            fullWidth
          />
          <TextField
            name="image"
            label="URL de la imagen"
            value={formData.image}
            onChange={handleChange}
            fullWidth
          />
        </DialogContent>
        <DialogActions >
          <Button onClick={handleClose}>Cancelar</Button>
          <Button variant="contained" onClick={handleSave}>
            {editingProduct ? "Guardar cambios" : "Guardar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}
