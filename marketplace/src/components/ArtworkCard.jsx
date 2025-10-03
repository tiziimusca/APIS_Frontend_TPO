import { Card, CardMedia, CardContent, Typography, CardActions, Button } from "@mui/material"
import { useNavigate } from "react-router-dom"
import { formatPrice } from "../utils/format"

export function ArtworkCard({ artwork }) {
  const navigate = useNavigate()

  return (
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: 4,
        },
      }}
    >
      <CardMedia
        component="img"
        height="300"
        image={artwork.imageUrl || `/placeholder.svg?height=300&width=400&query=${encodeURIComponent(artwork.title)}`}
        alt={artwork.title}
        sx={{ objectFit: "cover", cursor: "pointer" }}
        onClick={() => navigate(`/artwork/${artwork.id}`)}
      />
      <CardContent sx={{ flexGrow: 1 }}>
        <Typography
          gutterBottom
          variant="h6"
          component="h2"
          sx={{
            fontFamily: "var(--font-playfair)",
            fontWeight: 600,
            cursor: "pointer",
            "&:hover": { textDecoration: "underline" },
          }}
          onClick={() => router.push(`/artwork/${artwork.id}`)}
        >
          {artwork.title}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          by {artwork.artistName}
        </Typography>
        <Typography variant="h6" color="primary" sx={{ fontWeight: 600 }}>
          {formatPrice(artwork.price)}
        </Typography>
      </CardContent>
      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button fullWidth variant="outlined" onClick={() => navigate(`/artwork/${artwork.id}`)}>
          View Details
        </Button>
      </CardActions>
    </Card>
  )
}

export default ArtworkCard;
