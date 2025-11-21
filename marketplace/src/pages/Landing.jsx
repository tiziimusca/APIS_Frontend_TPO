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
import { motion, useScroll, useTransform } from "framer-motion";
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
import { useDispatch, useSelector } from "react-redux";
import { fetchFeaturedPublications, selectFeaturedAreFresh } from "../redux/publicationsSlice";

const MotionBox = motion(Box);
const MotionCard = motion(Card);
const MotionTypography = motion(Typography);

export default function Landing() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Redux state
  const { featured: featuredArt, featuredStatus } = useSelector((state) => state.publications);
  const featuredAreFresh = useSelector(selectFeaturedAreFresh);
  const loading = featuredStatus === 'pending';

  // Hook de framer-motion para el scroll
  const { scrollY } = useScroll();
  const backgroundY = useTransform(scrollY, [0, 500], [0, 150]);

  useEffect(() => {
    // Solo fetch si cache no está fresco
    if (!featuredAreFresh && featuredStatus !== 'pending') {
      dispatch(fetchFeaturedPublications());
    }
  }, [dispatch, featuredAreFresh, featuredStatus]);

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
      icon: <ShoppingCart sx={{ fontSize: 56 }} />,
      title: "Compra Segura",
      description: "Transacciones protegidas y envíos certificados",
      color: theme.palette.primary.main,
    },
    {
      icon: <Palette sx={{ fontSize: 56 }} />,
      title: "Arte Exclusivo",
      description: "Obras seleccionadas de artistas consagrados y emergentes",
      color: theme.palette.secondary.main,
    },
    {
      icon: <Favorite sx={{ fontSize: 56 }} />,
      title: "Favoritos",
      description: "Guardá tus obras preferidas y seguilas de cerca",
      color: "#e91e63",
    },
    {
      icon: <TrendingUp sx={{ fontSize: 56 }} />,
      title: "Inversión",
      description: "Encontrá piezas con potencial de apreciación",
      color: "#4caf50",
    },
  ];

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ overflow: "hidden" }}>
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
            component={motion.div}
            style={{ y: backgroundY }}
            sx={{
              position: "absolute",
              width: "100%",
              height: "100%",
              opacity: 0.1,
              backgroundImage:
                'url("https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=1200")',
              backgroundSize: "cover",
              backgroundPosition: "center",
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

        <Container maxWidth="lg" sx={{ py: 12 }}>
          <MotionTypography
            variants={itemVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variant="h3"
            textAlign="center"
            fontWeight="bold"
            mb={2}
            sx={{ fontFamily: '"Lora", serif' }}
          >
            ¿Por qué elegirnos?
          </MotionTypography>
          <Typography 
            variant="body1" 
            textAlign="center" 
            color="text.secondary" 
            mb={8}
            sx={{ fontFamily: '"Montserrat", sans-serif', maxWidth: 600, mx: 'auto' }}
          >
            Descubrí una experiencia única en la compra de arte con nuestra plataforma curada y segura
          </Typography>
          <MotionBox
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <Grid container spacing={5} alignItems="stretch" justifyContent="center">
              {features.map((feature, index) => (
                <Grid item xs={12} sm={6} md={3} key={index} sx={{ display: "flex", justifyContent: "center" }}>
                  <MotionCard
                    variants={itemVariants}
                    whileHover={{
                      scale: 1.08,
                      boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
                      transition: { duration: 0.3 },
                      zIndex: 10,
                    }}
                    sx={{
                      p: 4,
                      textAlign: "center",
                      width: '100%',
                      maxWidth: 280,
                      minHeight: 320,
                      borderRadius: 4,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      background: 'linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%)',
                      border: '1px solid',
                      borderColor: 'divider',
                      position: 'relative',
                      overflow: 'visible',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: '4px',
                        background: feature.color,
                        transform: 'scaleX(0)',
                        transformOrigin: 'left',
                        transition: 'transform 0.3s ease',
                      },
                      '&:hover::before': {
                        transform: 'scaleX(1)',
                      }
                    }}
                  >
                    <Box 
                      sx={{ 
                        color: feature.color,
                        mb: 3,
                        p: 2,
                        borderRadius: '50%',
                        bgcolor: `${feature.color}15`,
                        transition: 'all 0.3s ease',
                        width: 80,
                        height: 80,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Typography 
                      variant="h6" 
                      fontWeight="700" 
                      mb={2} 
                      sx={{ fontFamily: '"Montserrat", sans-serif', minHeight: 32 }}
                    >
                      {feature.title}
                    </Typography>
                    <Typography 
                      color="text.secondary" 
                      sx={{ 
                        fontFamily: '"Montserrat", sans-serif',
                        fontSize: '0.95rem',
                        lineHeight: 1.7
                      }}
                    >
                      {feature.description}
                    </Typography>
                  </MotionCard>
                </Grid>
              ))}
            </Grid>
          </MotionBox>
        </Container>

        <Box sx={{ bgcolor: theme.palette.background.default, py: 12 }}>
          <Container maxWidth="lg">
            <MotionTypography
              variants={itemVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variant="h3"
              textAlign="center"
              fontWeight="bold"
              mb={2}
              sx={{ fontFamily: '"Lora", serif' }}
            >
              Obras Destacadas
            </MotionTypography>
            <Typography 
              variant="body1" 
              textAlign="center" 
              color="text.secondary" 
              mb={8}
              sx={{ fontFamily: '"Montserrat", sans-serif', maxWidth: 700, mx: 'auto' }}
            >
              Explorá nuestra selección de obras destacadas, cuidadosamente elegidas para vos
            </Typography>
            {loading ? (
              <Box display="flex" justifyContent="center" py={6}>
                <CircularProgress />
              </Box>
            ) : (
              <Grid container spacing={5} alignItems="stretch">
                {featuredArt.map((art, index) => (
                  <Grid item xs={12} md={4} key={art.publicationId || index} sx={{ display: "flex" }}>
                    <MotionCard
                      initial={{ opacity: 0, y: 50 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, delay: index * 0.15 }}
                      whileHover={{ 
                        y: -12,
                        boxShadow: "0 16px 48px rgba(0,0,0,0.2)",
                        transition: { duration: 0.3 }
                      }}
                      sx={{
                        borderRadius: 4,
                        overflow: "hidden",
                        cursor: "pointer",
                        position: "relative",
                        display: "flex",
                        flexDirection: "column",
                        height: "100%",
                        border: '1px solid',
                        borderColor: 'divider',
                        transition: 'all 0.3s ease',
                      }}
                      onClick={() => navigate(`/publication/${art.publicationId}`)}
                    >
                      <Box sx={{ position: 'relative', overflow: 'hidden' }}>
                        <CardMedia
                          component="img"
                          height="320"
                          image={art.productPicture || 'https://via.placeholder.com/400x300?text=Sin+Imagen'}
                          alt={art.productName}
                          sx={{
                            transition: 'transform 0.4s ease',
                            '&:hover': {
                              transform: 'scale(1.05)'
                            }
                          }}
                        />
                        <Box
                          sx={{
                            position: 'absolute',
                            top: 16,
                            right: 16,
                            bgcolor: 'rgba(255,255,255,0.95)',
                            borderRadius: 2,
                            px: 2,
                            py: 0.5,
                            backdropFilter: 'blur(8px)',
                          }}
                        >
                          <Typography variant="caption" fontWeight="600" color="primary.main">
                            Destacado
                          </Typography>
                        </Box>
                      </Box>
                      <CardContent sx={{ flexGrow: 1, p: 3 }}>
                        <Typography 
                          variant="h6" 
                          fontWeight="700" 
                          mb={1}
                          sx={{ fontFamily: '"Montserrat", sans-serif' }}
                        >
                          {art.productName || 'Sin título'}
                        </Typography>
                        <Typography 
                          variant="body2" 
                          color="text.secondary" 
                          mb={2}
                          sx={{ fontFamily: '"Montserrat", sans-serif' }}
                        >
                          por {art.authorName || 'Desconocido'}
                        </Typography>
                        <Box 
                          sx={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center',
                            pt: 2,
                            borderTop: '1px solid',
                            borderColor: 'divider'
                          }}
                        >
                          <Typography 
                            variant="h5" 
                            color="primary.main" 
                            fontWeight="700"
                            sx={{ fontFamily: '"Montserrat", sans-serif' }}
                          >
                            ${art.price || '0'}
                          </Typography>
                          <IconButton 
                            size="small" 
                            sx={{ 
                              bgcolor: 'primary.main', 
                              color: 'white',
                              '&:hover': { bgcolor: 'primary.dark' }
                            }}
                          >
                            <ArrowForward fontSize="small" />
                          </IconButton>
                        </Box>
                      </CardContent>
                    </MotionCard>
                  </Grid>
                ))}
              </Grid>
            )}
          </Container>
        </Box>

        <MotionBox
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          sx={{
            background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.primary.main} 100%)`,
            py: 12,
            textAlign: "center",
            color: "white",
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(255,255,255,0.1) 0%, transparent 50%)',
              pointerEvents: 'none',
            }
          }}
        >
          <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
            <MotionBox
              initial={{ y: 30, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Typography 
                variant="h3" 
                fontWeight="bold" 
                mb={3} 
                sx={{ fontFamily: '"Lora", serif' }}
              >
                Obras de calidad seleccionadas
              </Typography>
              <Typography 
                variant="h6" 
                mb={5} 
                sx={{ 
                  opacity: 0.95, 
                  fontFamily: '"Montserrat", sans-serif',
                  lineHeight: 1.7,
                  maxWidth: 600,
                  mx: 'auto'
                }}
              >
                Curamos y ofrecemos obras destacadas de artistas consagrados y emergentes. Comprá con confianza y recibí tu obra.
              </Typography>
              <MotionBox whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate("/marketplace")}
                  endIcon={<ArrowForward />}
                  sx={{
                    bgcolor: "white",
                    color: "primary.main",
                    px: 6,
                    py: 2.5,
                    fontSize: "1.1rem",
                    fontFamily: '"Montserrat", sans-serif',
                    fontWeight: 600,
                    borderRadius: 3,
                    boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                    "&:hover": { 
                      bgcolor: "grey.100",
                      boxShadow: '0 12px 32px rgba(0,0,0,0.3)',
                    },
                  }}
                >
                  Explorar obras
                </Button>
              </MotionBox>
            </MotionBox>
          </Container>
        </MotionBox>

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
