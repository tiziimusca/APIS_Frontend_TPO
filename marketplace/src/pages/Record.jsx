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
      <Paper sx={{ width: "90%", m: "auto", mt: 4, p: 4, mb: 10  }}>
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
