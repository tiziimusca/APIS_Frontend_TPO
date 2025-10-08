import Paper from '@mui/material/Paper';
import React, { useState } from "react";
import { DataGrid } from "@mui/x-data-grid";


export default function Inventory() {

    const columns = [
  { field: 'image', headerName: 'Imagen', width: '25%' },
  { field: 'title', headerName: 'Título', width: '25%' },
  { field: 'status', headerName: 'Estado', width: '25%' },
  { field: 'actions', headerName: 'Acciones', width: '25%'}];

  const [products, setProducts] = useState([
    {
      id: 1,
      image: "https://via.placeholder.com/50",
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
  return (
    <Paper sx={{ height: 400, width: '100%' }}>
      <DataGrid
        columns={columns}
        rows={products}
        initialState={{ pagination: { paginationModel:{pageSize: 5, page: 2} } }}
        pageSizeOptions={[5, 10]}
        checkboxSelection
        sx={{ border: 1 }}
      />
    </Paper>












  )}