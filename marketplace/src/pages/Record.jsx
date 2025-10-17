import React, { useEffect, useState } from "react";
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
import { ThemeProvider } from "@mui/material/styles";
import theme from "../themes/theme";
import { getPurchasesByUserId } from "../services/purchaseService";
import {jwtDecode} from "jwt-decode";

export default function Record() {
  useEffect(() => {
    const loadPurchases = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const decoded = jwtDecode(token); // si estás usando Vite + jwt-decode moderna
        const userId = decoded.userId;
        console.log("User ID from token:", userId);

          const purchases = (await getPurchasesByUserId(userId)) || [];
    console.log("🔍 Purchases recibidas:", purchases);

    const mappedProducts = [];

    purchases.forEach((purchase) => {
      (purchase.purchaseDetails || []).forEach((detail) => {
        const publication = detail.publication;
        const product = publication?.product;

        mappedProducts.push({
          id: product?.productId || detail.purchaseDetailId,
          image: product?.imageUrls?.[0] || "https://via.placeholder.com/150",
          productName: product?.productName || publication?.productName || "Sin título",
          authorName: product?.authorName || publication?.authorName || "Desconocido",
          date: purchase.date,
          price: detail.unitPrice || purchase.totalAmount,
          paymentMethod: purchase.paymentMethod,
          publicationType: publication?.publicationType || detail.publicationType,
          amount: detail.amount,
        });
      });
    });

    setPurchases(mappedProducts);
  } catch (error) {
    console.error("Error loading purchases:", error);
  }
};

    loadPurchases();
  }, []);

    const [purchases, setPurchases] = useState([]);


    const [open, setOpen] = useState(false);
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
    { field: "productName", headerName: "Título", flex: 1.2, minWidth: 150 },
    { field: "date", headerName: "Fecha de Operación", flex: 1.2, minWidth: 160 },
    {
      field: "price",
      headerName: "Precio",
      flex: 0.8,
      minWidth: 100,
      renderCell: (params) => `$${params.value}`,
    },
    { field: "paymentMethod", headerName: "Método de Pago", flex: 1.2, minWidth: 150 },
  ];


  return (
    <ThemeProvider theme={theme}>
      <Paper sx={{ height: "80vh", width: "90%", m: "auto", mt: 4, p: 2 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h5" color="primary">
                  <u>Historial de Compras</u>
              </Typography>
          </Box>
        <DataGrid
          columns={columns}
          rows={purchases}
          sx={{
            border: `1px solid ${theme.palette.primary.main}`,
            color: theme.palette.text.primary,
            borderTopLeftRadius: "12px",
            borderTopRightRadius: "12px",
            overflow: "hidden",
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
              textAlign: "center",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            },
          }}
          disableColumnMenu
          disableRowSelectionOnClick
          initialState={{
            pagination: { paginationModel: { pageSize: 5, page: 0 } },
          }}
          pageSizeOptions={[5, 10]}
        />
      </Paper>
    </ThemeProvider>
  );
}
