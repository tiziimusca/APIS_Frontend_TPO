import React, { useState, useEffect } from "react";
import {
  Box, Typography, Button, Avatar, IconButton, Fade,
  Paper, TextField, CircularProgress
} from "@mui/material";
import { ArrowBackIos, ArrowForwardIos, ShoppingCart, Favorite } from "@mui/icons-material";
import { useParams } from "react-router-dom";
import theme from "../themes/theme";
import { ThemeProvider } from "@mui/material/styles";

export default function PublicationDetail() {
  const { id } = useParams();
  const [pub, setPub] = useState(null);
  const [comentarios, setComentarios] = useState([]);
  const [index, setIndex] = useState(0);
  const [nuevo, setNuevo] = useState("");
  const [fav, setFav] = useState(false);

  const data = [
    {
      id: 1,
      titulo: "Chromatic Harmony",
      artista: "María López",
      descripcion: "Una obra que explora la relación entre color y emoción.",
      precio: 350,
      imagenes: ["https://picsum.photos/900/600?1", "https://picsum.photos/900/600?2"],
      comentarios: [
        { id: 1, usuario: "Ana", texto: "Me encanta el uso del color.", tipo: "critico" },
        { id: 2, usuario: "Carlos", texto: "¡Increíble composición!", tipo: "cliente" },
      ],
    },
  ];

  useEffect(() => {
    const p = data.find((x) => x.id === parseInt(id));
    setTimeout(() => {
      setPub(p);
      setComentarios(p?.comentarios || []);
    }, 200);
  }, [id]);

  if (!pub)
    return (
      <Box display="flex" justifyContent="center" mt={10}>
        <CircularProgress />
      </Box>
    );

  const addComment = () => {
    if (!nuevo.trim()) return;
    setComentarios([...comentarios, { id: Date.now(), usuario: "Tú", texto: nuevo, tipo: "cliente" }]);
    setNuevo("");
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ p: 2, maxWidth: 1200, mx: "auto" }}>
        <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, gap: 2 }}>
          <Box sx={{ flex: { xs: "1", md: "65%" }, position: "relative" }}>
            <Fade in timeout={600}>
              <Box
                component="img"
                src={pub.imagenes[index]}
                alt={pub.titulo}
                sx={{
                  width: "100%",
                  height: { xs: 300, md: "70vh" },
                  borderRadius: 2,
                  objectFit: "cover",
                  boxShadow: 3,
                }}
              />
            </Fade>
            <IconButton
              onClick={() => setIndex((i) => (i === 0 ? pub.imagenes.length - 1 : i - 1))}
              sx={{ position: "absolute", top: "50%", left: 10, bgcolor: "background.paper" }}
            >
              <ArrowBackIos />
            </IconButton>
            <IconButton
              onClick={() => setIndex((i) => (i === pub.imagenes.length - 1 ? 0 : i + 1))}
              sx={{ position: "absolute", top: "50%", right: 10, bgcolor: "background.paper" }}
            >
              <ArrowForwardIos />
            </IconButton>
          </Box>

          <Box
            sx={{
              flex: { xs: "1", md: "35%" },
              bgcolor: "primary.light",
              p: 3,
              borderRadius: 2,
              boxShadow: 3,
            }}
          >
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h5" fontWeight="bold">
                {pub.titulo}
              </Typography>
              <IconButton onClick={() => setFav(!fav)} color={fav ? "error" : "default"}>
                <Favorite />
              </IconButton>
            </Box>
            <Typography color="text.secondary">{pub.artista}</Typography>
            <Typography variant="h6" color="primary" mt={1}>
              ${pub.precio}
            </Typography>
            <Button fullWidth variant="contained" startIcon={<ShoppingCart />} sx={{ my: 2 }}>
              Comprar
            </Button>
            <Typography variant="subtitle1" fontWeight="bold">
              Descripción
            </Typography>
            <Typography color="text.secondary">{pub.descripcion}</Typography>
          </Box>
        </Box>

        <Box mt={5}>
          <Typography variant="h6" fontWeight="bold" mb={2}>
            Comentarios
          </Typography>

          {comentarios.map((c) => (
            <Paper
              key={c.id}
              sx={{
                display: "flex",
                gap: 2,
                p: 2,
                mb: 2,
                borderRadius: 2,
                bgcolor: c.tipo === "critico" ? "primary.light" : "background.default",
                borderLeft: c.tipo === "critico" ? `4px solid ${theme.palette.primary.main}` : `4px solid ${theme.palette.grey[400]}`,
              }}
            >
              <Avatar>{c.usuario[0]}</Avatar>
              <Box>
                <Typography fontWeight={c.tipo === "critico" ? "bold" : "normal"}>
                  {c.usuario}
                  {c.tipo === "critico" && (
                    <Typography component="span" sx={{ ml: 1, color: "primary.dark", fontStyle: "italic" }}>
                      – Crítico
                    </Typography>
                  )}
                </Typography>
                <Typography>{c.texto}</Typography>
              </Box>
            </Paper>
          ))}

          <Box display="flex" gap={2} mt={3}>
            <TextField
              fullWidth
              size="small"
              placeholder="Escribe un comentario..."
              value={nuevo}
              onChange={(e) => setNuevo(e.target.value)}
            />
            <Button variant="contained" onClick={addComment}>
              Enviar
            </Button>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
