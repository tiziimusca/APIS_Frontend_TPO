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
import { getPurchaseDetailsByUserId } from "../services/purchaseDetailService";
import {jwtDecode} from "jwt-decode";

export default function Record() {
  useEffect(() => {
    const loadPurchaseDetails = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const decoded = jwtDecode(token);
        const userId = decoded.userId;
        console.log("User ID from token:", userId);

        // Llama al nuevo endpoint paginado
        const response = await getPurchaseDetailsByUserId(userId, 0, 10);
        const details = response.content || [];
        console.log("🔍 PurchaseDetails recibidas:", details);

        // Mapea los datos directamente
        const mappedDetails = details.map(detail => ({
          id: detail.purchaseDetailId,
          productName: detail.productName,
          productDescription: detail.productDescription,
          date: detail.purchaseDate,
          totalPrice: detail.totalPrice,
          paymentMethod: detail.paidWith,
          publicationType: detail.publicationType,
          amount: detail.amount,
        }));
        setPurchases(mappedDetails);
      } catch (error) {
        console.error("Error loading purchase details:", error);
      }
    };
    loadPurchaseDetails();
  }, []);

    const [purchases, setPurchases] = useState([]);


    const [open, setOpen] = useState(false);
    const columns = [
    { field: "productName", headerName: "Título", flex: 1.2, minWidth: 150 },
    {
      field: "productDescription",
      headerName: "Descripción",
      flex: 2,
      minWidth: 200,
      renderCell: (params) => (
        <Typography variant="body2">{params.value}</Typography>
      ),
    },
    { field: "date", headerName: "Fecha de Operación", flex: 1.2, minWidth: 160 },
    {
      field: "totalPrice",
      headerName: "Precio Total",
      flex: 0.8,
      minWidth: 120,
      renderCell: (params) => `$${params.value}`,
    },
    { field: "paymentMethod", headerName: "Método de Pago", flex: 1.2, minWidth: 150 },
  ];


  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: "100vh",
          backgroundColor: theme.palette.background.default,
          pt: 4, // mismo espacio superior que Inventory/Gallery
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
              Historial de Compras
            </Typography>
            {/* ...si necesitas acciones a la derecha, agrégalas aquí... */}
          </Box>

          <DataGrid
            columns={columns}
            rows={purchases}
            sx={{
              borderRadius: 2,
              border: `1px solid ${theme.palette.divider}`,
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: theme.palette.grey[200],
                fontWeight: "bold",
              },
            }}
            disableColumnMenu
            disableRowSelectionOnClick
            initialState={{
              pagination: { paginationModel: { pageSize: 5, page: 0 } },
            }}
            pageSizeOptions={[5, 10]}
            autoHeight
          />
        </Paper>
      </Box>
    </ThemeProvider>
  );
}
