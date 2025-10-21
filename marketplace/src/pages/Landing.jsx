import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Container,
  Grid,
  Card,
  CardMedia,
  CardContent,
  IconButton,
  Fade,
  CircularProgress,
} from "@mui/material";
import { motion } from "framer-motion";
import {
  Palette,
  ShoppingCart,
  Favorite,
  TrendingUp,
  ArrowForward,
  Star,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import theme from "../themes/theme";
import { getAllPublications } from "../services/publicationService";

const MotionBox = motion(Box);
const MotionCard = motion(Card);
const MotionTypography = motion(Typography);

export default function Landing() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);
  const [featuredArt, setFeaturedArt] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY || 0);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const loadFeaturedArt = async () => {
      try {
        setLoading(true);
        const data = await getAllPublications(0, 6, {});
        const publications = data?.content || [];
        setFeaturedArt(publications.slice(0, 3));
      } catch (error) {
        console.error("Error cargando obras destacadas:", error);
      } finally {
        setLoading(false);
      }
    };
    loadFeaturedArt();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.3 },
    },
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6 } },
  };

  const features = [
    {
      icon: <ShoppingCart sx={{ fontSize: 48 }} />,
      title: "Compra Segura",
      description: "Transacciones protegidas y envíos certificados",
    },
    {
      icon: <Palette sx={{ fontSize: 48 }} />,
      title: "Arte Exclusivo",
      description: "Obras seleccionadas de artistas consagrados y emergentes",
    },
    {
      icon: <Favorite sx={{ fontSize: 48 }} />,
      title: "Favoritos",
      description: "Guardá tus obras preferidas y seguilas de cerca",
    },
    {
      icon: <TrendingUp sx={{ fontSize: 48 }} />,
      title: "Inversión",
      description: "Encontrá piezas con potencial de apreciación",
    },
  ];

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ overflow: "hidden" }}>
        {/* Hero Section */}
        <MotionBox
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          sx={{
            minHeight: "100vh",
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
            display: "flex",
            alignItems: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              width: "100%",
              height: "100%",
              opacity: 0.1,
              backgroundImage:
                'url("https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=1200")',
              backgroundSize: "cover",
              backgroundPosition: "center",
              transform: `translateY(${scrollY * 0.3}px)`,
            }}
          />
          <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
            <MotionBox
              initial={{ x: -100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <Typography
                variant="h1"
                sx={{
                  color: "white",
                  fontWeight: "bold",
                  fontSize: { xs: "3rem", md: "5rem" },
                  mb: 2,
                  textShadow: "2px 2px 8px rgba(0,0,0,0.3)",
                  fontFamily: '"Lora", serif',
                }}
              >
                Artic
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  color: "rgba(255,255,255,0.9)",
                  mb: 4,
                  maxWidth: 600,
                  fontFamily: '"Montserrat", sans-serif',
                }}
              >
                Comprá obras de arte seleccionadas con compra segura y envío
                certificado. Descubrí piezas únicas curadas para vos.
              </Typography>
              <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
                <MotionBox whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="contained"
                    color="secondary"
                    size="large"
                    onClick={() => navigate("/marketplace")}
                    endIcon={<ArrowForward />}
                    sx={{ px: 4, py: 1.5, fontFamily: '"Montserrat", sans-serif' }}
                  >
                    Explorar Marketplace
                  </Button>
                </MotionBox>
                <MotionBox whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => navigate("/register")}
                    sx={{
                      borderColor: "white",
                      color: "white",
                      px: 4,
                      py: 1.5,
                      fontFamily: '"Montserrat", sans-serif',
                      "&:hover": {
                        borderColor: "white",
                        bgcolor: "rgba(255,255,255,0.1)",
                      },
                    }}
                  >
                    Registrarse
                  </Button>
                </MotionBox>
              </Box>
            </MotionBox>
          </Container>
        </MotionBox>

        {/* Features Section */}
        <Container maxWidth="lg" sx={{ py: 10 }}>
          <MotionTypography
            variants={itemVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variant="h3"
            textAlign="center"
            fontWeight="bold"
            mb={6}
            sx={{ fontFamily: '"Lora", serif' }}
          >
            ¿Por qué elegirnos?
          </MotionTypography>
          <MotionBox
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <Grid container spacing={4} alignItems="stretch">
              {features.map((feature, index) => (
                <Grid item xs={12} sm={6} md={3} key={index} sx={{ display: "flex" }}>
                  <MotionCard
                    variants={itemVariants}
                    whileHover={{
                      scale: 1.05,
                      boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
                    }}
                    sx={{
                      p: 3,
                      textAlign: "center",
                      height: "100%", // ocupa todo el alto del item
                      borderRadius: 3,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <Typography variant="h6" fontWeight="bold" mb={1} sx={{ fontFamily: '"Montserrat", sans-serif' }}>
                      {feature.title}
                    </Typography>
                    <Typography color="text.secondary" sx={{ fontFamily: '"Montserrat", sans-serif' }}>
                      {feature.description}
                    </Typography>
                    <Box sx={{ color: "primary.main", mt: "auto" }}>
                      {feature.icon}
                    </Box>
                  </MotionCard>
                </Grid>
              ))}
            </Grid>
          </MotionBox>
        </Container>

        {/* Featured Art Section */}
        <Box sx={{ bgcolor: theme.palette.background.default, py: 10 }}>
          <Container maxWidth="lg">
            <MotionTypography
              variants={itemVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variant="h3"
              textAlign="center"
              fontWeight="bold"
              mb={6}
              sx={{ fontFamily: '"Lora", serif' }}
            >
              Obras Destacadas
            </MotionTypography>
            {loading ? (
              <Box display="flex" justifyContent="center" py={6}>
                <CircularProgress />
              </Box>
            ) : (
              <Grid container spacing={4} alignItems="stretch">
                {featuredArt.map((art, index) => (
                  <Grid item xs={12} md={4} key={art.publicationId || index} sx={{ display: "flex" }}>
                    <MotionCard
                      initial={{ opacity: 0, y: 50 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: index * 0.2 }}
                      whileHover={{ y: -10 }}
                      sx={{
                        borderRadius: 3,
                        overflow: "hidden",
                        cursor: "pointer",
                        position: "relative",
                        display: "flex",
                        flexDirection: "column",
                        height: "100%",
                        '&:hover': { zIndex: 2 }, // evita superposición visible en hover
                      }}
                      onClick={() => navigate(`/publication/${art.publicationId}`)}
                    >
                      <CardMedia
                        component="img"
                        height="300"
                        image={art.productPicture || 'https://via.placeholder.com/400x300?text=Sin+Imagen'}
                        alt={art.productName}
                      />
                      <CardContent>
                        <Typography variant="h6" fontWeight="bold" sx={{ fontFamily: '"Montserrat", sans-serif' }}>
                          {art.productName || 'Sin título'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ fontFamily: '"Montserrat", sans-serif' }}>
                          por {art.authorName || 'Desconocido'}
                        </Typography>
                        <Typography variant="h5" color="primary.main" mt={1} sx={{ fontFamily: '"Montserrat", sans-serif' }}>
                          ${art.price || '0'}
                        </Typography>
                      </CardContent>
                    </MotionCard>
                  </Grid>
                ))}
              </Grid>
            )}
          </Container>
        </Box>

        {/* CTA Section */}
        <MotionBox
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          sx={{
            background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.primary.main} 100%)`,
            py: 10,
            textAlign: "center",
            color: "white",
          }}
        >
          <Container maxWidth="md">
            <Typography variant="h3" fontWeight="bold" mb={2} sx={{ fontFamily: '"Lora", serif' }}>
              Obras de calidad seleccionadas
            </Typography>
            <Typography variant="h6" mb={4} sx={{ opacity: 0.9, fontFamily: '"Montserrat", sans-serif' }}>
              Curamos y ofrecemos obras destacadas de artistas consagrados y emergentes. Comprá con confianza y recibí tu obra.
            </Typography>
            <MotionBox whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate("/marketplace")}
                sx={{
                  bgcolor: "white",
                  color: "primary.main",
                  px: 5,
                  py: 2,
                  fontSize: "1.1rem",
                  fontFamily: '"Montserrat", sans-serif',
                  "&:hover": { bgcolor: "grey.100" },
                }}
              >
                Explorar obras
              </Button>
            </MotionBox>
          </Container>
        </MotionBox>

        {/* Footer */}
        <Box sx={{ bgcolor: theme.palette.primary.main, color: "white", py: 4 }}>
          <Container maxWidth="lg">
            <Typography textAlign="center" sx={{ fontFamily: '"Montserrat", sans-serif' }}>
              © 2025 Artic. Todos los derechos reservados.
            </Typography>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
