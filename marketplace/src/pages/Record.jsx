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
import { ThemeProvider } from "@mui/material/styles";
import theme from "../themes/theme";

export default function Record() {
  const [purchases, setPurchases] = useState([
    {id: 1, image: "url", productName: "Product A", date: "2023-10-01", price: "100", paymentMethod: "Credit Card", type: "Venta"},
    {id: 2, image: "url", productName: "Product B", date: "2023-10-02", price: "150", paymentMethod: "PayPal", type: "Compra"},
    {id: 3, image: "url", productName: "Product C", date: "2023-10-03", price: "200", paymentMethod: "Debit Card", type: "Venta"},
    {id: 4, image: "url", productName: "Product D", date: "2023-10-04", price: "250", paymentMethod: "Credit Card", type: "Compra"},
    {id: 5, image: "url", productName: "Product E", date: "2023-10-05", price: "300", paymentMethod: "PayPal", type: "Venta"},
    {id: 6, image: "url", productName: "Product F", date: "2023-10-06", price: "350", paymentMethod: "Debit Card", type: "Compra"},
    {id: 7, image: "url", productName: "Product G", date: "2023-10-07", price: "400", paymentMethod: "Credit Card", type: "Venta"},
    {id: 8, image: "url", productName: "Product H", date: "2023-10-08", price: "450", paymentMethod: "PayPal", type: "Compra"},
    {id: 9, image: "url", productName: "Product I", date: "2023-10-09", price: "500", paymentMethod: "Debit Card", type: "Venta"},
    {id: 10, image: "url", productName: "Product J", date: "2023-10-10", price: "550", paymentMethod: "Credit Card", type: "Compra"},
]);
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
    { field: "type", headerName: "Tipo", flex: 0.8, minWidth: 100 },
  ];


  return (
    <ThemeProvider theme={theme}>
      <Paper sx={{ height: "80vh", width: "90%", m: "auto", mt: 4, p: 2 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h5" color="primary">
                  <u>Historial de Operaciones</u>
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
