import React, { useEffect } from "react";
import {
  Paper,
  Box,
  Typography,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { ThemeProvider } from "@mui/material/styles";
import theme from "../themes/theme";

import { useDispatch, useSelector } from "react-redux";
import { fetchRecords, selectRecordsAreFresh } from "../redux/RecordSlice";

export default function Record() {

  const dispatch = useDispatch();
  const { purchases, loading, error } = useSelector((state) => state.record);
  const recordsAreFresh = useSelector(selectRecordsAreFresh);

  useEffect(() => {
    // Solo fetch si el cache no está fresco
    if (!recordsAreFresh && !loading) {
      dispatch(fetchRecords());
    }
  }, [dispatch, recordsAreFresh, loading]);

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

  if (loading) return <p>Cargando historial...</p>;
  if (error) return <p>Error cargando historial: {error}</p>;
  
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
              Historial de Compras
            </Typography>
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
