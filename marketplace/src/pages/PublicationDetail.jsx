import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Divider,
  CircularProgress,
  Avatar,
  IconButton,
  Fade,
  Paper,
  TextField,
} from "@mui/material";
import {
  ArrowBackIos,
  ArrowForwardIos,
  ShoppingCart,
  Favorite,
  FavoriteBorder,
  Send,
} from "@mui/icons-material";
import { useParams } from "react-router-dom";

const PublicationDetail = () => {
  const { id } = useParams();
  const [publicacion, setPublicacion] = useState(null);
  const [comentarios, setComentarios] = useState([]);
  const [index, setIndex] = useState(0);
  const [nuevoComentario, setNuevoComentario] = useState("");
  const [esFavorito, setEsFavorito] = useState(false);

  const mockPublications = [
    {
      id: 1,
      titulo: "Chromatic Harmony",
      descripcion: "Una obra que explora la relación entre color y emoción.",
      imagenes: [
        "https://picsum.photos/900/600?1",
        "https://picsum.photos/900/600?2",
        "https://picsum.photos/900/600?3",
      ],
      artista: "María López",
      precio: 350,
      comentarios: [
        { id: 1, usuario: "Ana", texto: "Me encanta el uso del color.", tipo: "critico" },
        { id: 2, usuario: "Carlos", texto: "¡Increíble composición!", tipo: "cliente" },
      ],
    },
    {
      id: 2,
      titulo: "Reflejos Urbanos",
      descripcion: "Fotografía conceptual de luces en la ciudad.",
      imagenes: [
        "https://picsum.photos/900/600?4",
        "https://picsum.photos/900/600?5",
        "https://picsum.photos/900/600?6",
      ],
      artista: "Juan Pérez",
      precio: 420,
      comentarios: [
        { id: 1, usuario: "Lucía", texto: "Tiene mucha energía.", tipo: "cliente" },
        { id: 2, usuario: "Diego", texto: "Excelente contraste.", tipo: "critico" },
      ],
    },
  ];

  useEffect(() => {
    const pub = mockPublications.find((p) => p.id === parseInt(id));
    setTimeout(() => {
      setPublicacion(pub);
      setComentarios(pub?.comentarios || []);
    }, 300);
  }, [id]);

  const handlePrev = () => {
    setIndex((prev) => (prev === 0 ? publicacion.imagenes.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setIndex((prev) => (prev === publicacion.imagenes.length - 1 ? 0 : prev + 1));
  };

  const handleAgregarComentario = () => {
    if (nuevoComentario.trim() === "") return;

    const nuevo = {
      id: comentarios.length + 1,
      usuario: "Usuario Actual", 
      texto: nuevoComentario,
      tipo: "cliente",
    };

    setComentarios([...comentarios, nuevo]);
    setNuevoComentario("");
  };

  if (!publicacion) {
    return (
      <Box display="flex" justifyContent="center" mt={10}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 4, maxWidth: "1300px", mx: "auto" }}>
      <Box sx={{ display: "flex", gap: 3, alignItems: "stretch" }}>
        <Box sx={{ flex: "0 0 65%", position: "relative" }}>
          <Fade in timeout={600}>
            <Box
              component="img"
              src={publicacion.imagenes[index]}
              alt={publicacion.titulo}
              sx={{
                width: "100%",
                height: "70vh",
                borderRadius: "16px 0 0 16px",
                boxShadow: 3,
                objectFit: "cover",
              }}
            />
          </Fade>

          <IconButton
            onClick={handlePrev}
            sx={{
              position: "absolute",
              top: "50%",
              left: 15,
              transform: "translateY(-50%)",
              backgroundColor: "rgba(255,255,255,0.7)",
              "&:hover": { backgroundColor: "white" },
            }}
          >
            <ArrowBackIos />
          </IconButton>

          <IconButton
            onClick={handleNext}
            sx={{
              position: "absolute",
              top: "50%",
              right: 15,
              transform: "translateY(-50%)",
              backgroundColor: "rgba(255,255,255,0.7)",
              "&:hover": { backgroundColor: "white" },
            }}
          >
            <ArrowForwardIos />
          </IconButton>
        </Box>

        <Box
          sx={{
            flex: "0 0 35%",
            backgroundColor: "#E3F2FD",
            p: 4,
            borderRadius: "0 16px 16px 0",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxShadow: 3,
          }}
        >
          <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h4" fontWeight="bold">
                {publicacion.titulo}
              </Typography>
              <IconButton
                onClick={() => setEsFavorito(!esFavorito)}
                sx={{ color: esFavorito ? "error.main" : "grey.500" }}
              >
                {esFavorito ? <Favorite /> : <FavoriteBorder />}
              </IconButton>
            </Box>

            <Typography variant="h6" color="text.secondary" mb={2}>
              {publicacion.artista}
            </Typography>
            <Typography variant="h5" color="primary" mb={3}>
              ${publicacion.precio.toLocaleString()}
            </Typography>

            <Button
              variant="contained"
              color="primary"
              size="large"
              fullWidth
              startIcon={<ShoppingCart />}
            >
              Comprar
            </Button>

            <Divider sx={{ my: 3 }} />

            <Typography variant="subtitle1" fontWeight="bold">
              Descripción
            </Typography>
            <Typography variant="body1" color="text.secondary" mt={1}>
              {publicacion.descripcion}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box mt={6}>
        <Typography variant="h6" fontWeight="bold" mb={2}>
          Comentarios
        </Typography>

        {comentarios.map((c) => {
          const esCritico = c.tipo === "critico";
          return (
            <Paper
              key={c.id}
              sx={{
                display: "flex",
                gap: 2,
                p: 2.5,
                mb: 2,
                borderRadius: 3,
                alignItems: "flex-start",
                backgroundColor: esCritico ? "#E3F2FD" : "#f8fafc",
                borderLeft: esCritico ? "4px solid #2196F3" : "4px solid #ccc",
                width: "100%",
              }}
            >
              <Avatar sx={{ width: 48, height: 48 }}>{c.usuario[0]}</Avatar>
              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: esCritico ? "bold" : "normal",
                    color: esCritico ? "#1976D2" : "#333",
                  }}
                >
                  {c.usuario}
                  {esCritico && (
                    <Typography
                      component="span"
                      sx={{
                        ml: 1,
                        fontStyle: "italic",
                        color: "#64B5F6",
                        fontWeight: 500,
                      }}
                    >
                      – Crítico
                    </Typography>
                  )}
                </Typography>
                <Typography variant="body2" sx={{ color: "#555" }}>
                  {c.texto}
                </Typography>
              </Box>
            </Paper>
          );
        })}

        <Paper
          sx={{
            mt: 3,
            p: 2.5,
            borderRadius: 3,
            backgroundColor: "#f1f5f9",
            display: "flex",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Avatar sx={{ width: 48, height: 48 }}>U</Avatar>
          <TextField
            fullWidth
            variant="outlined"
            label="Escribí un comentario..."
            value={nuevoComentario}
            onChange={(e) => setNuevoComentario(e.target.value)}
          />
          <IconButton color="primary" onClick={handleAgregarComentario}>
            <Send />
          </IconButton>
        </Paper>
      </Box>
    </Box>
  );
};

export default PublicationDetail;
