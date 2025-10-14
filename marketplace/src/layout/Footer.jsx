import { Link as RouterLink } from "react-router-dom"
import { Box, Container, Typography, Link, Grid } from "@mui/material"

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        py: 6,
        mt: "auto",
        borderTop: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid item xs={12} sm={6} md={3}>
            <Typography
              variant="h6"
              sx={{
                fontFamily: '"Playfair Display", serif',
                fontWeight: 700,
                mb: 2,
              }}
            >
              ArtMarket
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Descubre y colecciona obras de arte únicas de artistas talentosos de todo el mundo.
            </Typography>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Explorar
            </Typography>
            <Box display="flex" flexDirection="column" gap={1}>
              <Link component={RouterLink} to="/" color="text.secondary" underline="hover">
                Marketplace
              </Link>
              <Link component={RouterLink} to="/authors" color="text.secondary" underline="hover">
                Artistas Destacados
              </Link>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Cuenta
            </Typography>
            <Box display="flex" flexDirection="column" gap={1}>
              <Link component={RouterLink} to="/profile" color="text.secondary" underline="hover">
                Mi Perfil
              </Link>
              <Link component={RouterLink} to="/cart" color="text.secondary" underline="hover">
                Carrito
              </Link>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Soporte
            </Typography>
            <Box display="flex" flexDirection="column" gap={1}>
              <Link component={RouterLink} to="/support" color="text.secondary" underline="hover">
                Centro de Ayuda
              </Link>
              <Link component={RouterLink} to="/support" color="text.secondary" underline="hover">
                Contáctanos
              </Link>
            </Box>
          </Grid>
        </Grid>

        <Box mt={4} pt={3} borderTop={1} borderColor="divider">
          <Typography variant="body2" color="text.secondary" textAlign="center">
            © {new Date().getFullYear()} ArtMarket. Todos los derechos reservados.
          </Typography>
        </Box>
      </Container>
    </Box>
  )
}
