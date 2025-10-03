import { useState, useEffect } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { artworkService } from "../services/api"
import { useCart } from "../contexts/CartContext"
import { formatPrice } from "../utils/format"
import LoadingSpinner from "../components/LoadingSpinner"
import Button from "../components/Button"

export default function ArtworkDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [artwork, setArtwork] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [addingToCart, setAddingToCart] = useState(false)
  const { addToCart } = useCart()

  useEffect(() => {
    loadArtwork()
  }, [id])

  const loadArtwork = async () => {
    try {
      setLoading(true)
      const data = await artworkService.getById(id)
      setArtwork(data)
    } catch (err) {
      setError("Failed to load artwork")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async () => {
    setAddingToCart(true)
    const result = await addToCart(artwork)
    if (result.success) {
      navigate("/cart")
    }
    setAddingToCart(false)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !artwork) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="rounded-md bg-destructive/10 p-4 text-destructive">{error || "Artwork not found"}</div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Image */}
        <div className="aspect-square overflow-hidden rounded-lg bg-muted">
          <img
            src={artwork.imageUrl || `/placeholder.svg?height=800&width=800&query=${artwork.title}`}
            alt={artwork.title}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="mb-6">
            <h1 className="font-serif text-4xl font-bold mb-2">{artwork.title}</h1>
            <Link to={`/artist/${artwork.artistId}`}>
              <p className="text-lg text-muted-foreground hover:text-foreground transition-colors">
                by {artwork.artistName}
              </p>
            </Link>
          </div>

          <div className="mb-6">
            <p className="font-serif text-3xl font-bold text-primary">{formatPrice(artwork.price)}</p>
          </div>

          <div className="mb-6 space-y-4">
            <div>
              <h3 className="font-semibold mb-1">Description</h3>
              <p className="text-muted-foreground leading-relaxed">
                {artwork.description || "No description available."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-semibold">Category</p>
                <p className="text-muted-foreground capitalize">{artwork.category}</p>
              </div>
              <div>
                <p className="font-semibold">Medium</p>
                <p className="text-muted-foreground">{artwork.medium || "N/A"}</p>
              </div>
              <div>
                <p className="font-semibold">Dimensions</p>
                <p className="text-muted-foreground">{artwork.dimensions || "N/A"}</p>
              </div>
              <div>
                <p className="font-semibold">Year</p>
                <p className="text-muted-foreground">{artwork.year || "N/A"}</p>
              </div>
            </div>
          </div>

          <div className="mt-auto space-y-3">
            <Button
              className="w-full"
              size="lg"
              onClick={handleAddToCart}
              disabled={addingToCart || !artwork.available}
            >
              {addingToCart ? "Adding..." : artwork.available ? "Add to Cart" : "Sold Out"}
            </Button>
            <Link to={`/artist/${artwork.artistId}`}>
              <Button variant="outline" className="w-full bg-transparent" size="lg">
                View Artist Profile
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
