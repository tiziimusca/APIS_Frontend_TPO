import { Link as RouterLink } from "react-router-dom"
import { Box, Container, Typography, Button, Grid, Paper, Avatar } from "@mui/material"
import { Image as ImageIcon, Lock as LockIcon, People as PeopleIcon } from "@mui/icons-material"

export default function HomePage() {
  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          minHeight: "600px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
          py: 8,
        }}
      >
        <Container maxWidth="lg">
          <Box textAlign="center">
            <Typography
              variant="h1"
              sx={{
                fontFamily: '"Playfair Display", serif',
                fontWeight: 700,
                fontSize: { xs: "2.5rem", md: "4rem", lg: "5rem" },
                mb: 3,
              }}
            >
              Discover Extraordinary Art
            </Typography>
            <Typography variant="h5" color="text.secondary" sx={{ mb: 4, maxWidth: "800px", mx: "auto" }}>
              Explore a curated collection of unique artworks from talented artists worldwide
            </Typography>
            <Box sx={{ display: "flex", gap: 2, justifyContent: "center", flexWrap: "wrap" }}>
              <Button
                component={RouterLink}
                to="/marketplace"
                variant="contained"
                size="large"
                sx={{ px: 4, py: 1.5, fontWeight: 600 }}
              >
                Explore Marketplace
              </Button>
              <Button
                component={RouterLink}
                to="/register"
                variant="outlined"
                size="large"
                sx={{ px: 4, py: 1.5, fontWeight: 600 }}
              >
                Get Started
              </Button>
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Features Section */}
      <Box sx={{ py: 10, bgcolor: "background.default" }}>
        <Container maxWidth="lg">
          <Typography
            variant="h2"
            align="center"
            sx={{
              fontFamily: '"Playfair Display", serif',
              fontWeight: 700,
              mb: 8,
            }}
          >
            Why Choose ArtMarket
          </Typography>
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  textAlign: "center",
                  height: "100%",
                  bgcolor: "background.paper",
                }}
              >
                <Avatar
                  sx={{
                    width: 64,
                    height: 64,
                    bgcolor: "primary.light",
                    color: "primary.main",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  <ImageIcon sx={{ fontSize: 32 }} />
                </Avatar>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: '"Playfair Display", serif',
                    fontWeight: 600,
                    mb: 2,
                  }}
                >
                  Curated Collection
                </Typography>
                <Typography color="text.secondary">
                  Hand-picked artworks from verified artists ensuring quality and authenticity
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  textAlign: "center",
                  height: "100%",
                  bgcolor: "background.paper",
                }}
              >
                <Avatar
                  sx={{
                    width: 64,
                    height: 64,
                    bgcolor: "primary.light",
                    color: "primary.main",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  <LockIcon sx={{ fontSize: 32 }} />
                </Avatar>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: '"Playfair Display", serif',
                    fontWeight: 600,
                    mb: 2,
                  }}
                >
                  Secure Transactions
                </Typography>
                <Typography color="text.secondary">Safe and secure payment processing with buyer protection</Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={4}>
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  textAlign: "center",
                  height: "100%",
                  bgcolor: "background.paper",
                }}
              >
                <Avatar
                  sx={{
                    width: 64,
                    height: 64,
                    bgcolor: "primary.light",
                    color: "primary.main",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  <PeopleIcon sx={{ fontSize: 32 }} />
                </Avatar>
                <Typography
                  variant="h5"
                  sx={{
                    fontFamily: '"Playfair Display", serif',
                    fontWeight: 600,
                    mb: 2,
                  }}
                >
                  Support Artists
                </Typography>
                <Typography color="text.secondary">
                  Connect directly with artists and support their creative journey
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box
        sx={{
          py: 10,
          bgcolor: "primary.main",
          color: "primary.contrastText",
        }}
      >
        <Container maxWidth="lg">
          <Box textAlign="center">
            <Typography
              variant="h2"
              sx={{
                fontFamily: '"Playfair Display", serif',
                fontWeight: 700,
                mb: 2,
              }}
            >
              Start Your Collection Today
            </Typography>
            <Typography variant="h6" sx={{ mb: 4, opacity: 0.9 }}>
              Join thousands of art enthusiasts discovering unique pieces
            </Typography>
            <Button
              component={RouterLink}
              to="/marketplace"
              variant="contained"
              size="large"
              sx={{
                bgcolor: "background.paper",
                color: "primary.main",
                px: 4,
                py: 1.5,
                fontWeight: 600,
                "&:hover": {
                  bgcolor: "background.default",
                },
              }}
            >
              Browse Artworks
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  )
}
