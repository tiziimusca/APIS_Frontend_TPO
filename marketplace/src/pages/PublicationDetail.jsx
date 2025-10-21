import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Button,
  Avatar,
  IconButton,
  Fade,
  Paper,
  TextField,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { Chip } from "@mui/material";
import {
  ArrowBackIos,
  ArrowForwardIos,
  ShoppingCart,
  Favorite,
} from "@mui/icons-material";
import { useParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import theme from "../themes/theme";
import { ThemeProvider } from "@mui/material/styles";
import { getPublicationById } from "../services/publicationService";
import { getProductsByName } from "../services/productService";
import { Delete } from "@mui/icons-material";
import {
  getCommentsByPublicationId,
  createComment,
  deleteComment,
} from "../services/commentService";
import { getAuthorByName } from "../services/authorService";
import {
  getFavouritesByUserId,
  deleteFavourite,
  createFavourite,
} from "../services/favouriteService";
import { jwtDecode } from "jwt-decode";
import { getInventoryByUserAndProduct } from "../services/inventoryService";

export default function PublicationDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [pub, setPub] = useState(null);
  const [comentarios, setComentarios] = useState([]);
  const [index, setIndex] = useState(0);
  const [nuevo, setNuevo] = useState("");
  const [fav, setFav] = useState(false);
  const [favorito, setFavorito] = useState(null);
  const [product, setProduct] = useState(null);
  const [author, setAuthor] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [userId, setUserId] = useState(null);
  const [userRole,setUserRole] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [cantidad, setCantidad] = useState(1);
  const [errorCantidad, setErrorCantidad] = useState("");
  const [openPurchaseModal, setOpenPurchaseModal] = useState(false);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [purchaseError, setPurchaseError] = useState("");
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const currentUserAvatar = user?.image || null;

  // Precio con promoción (mismo criterio que CardPubli)
  const { hasDiscount, finalPrice, percentDiscount, safePrice } = useMemo(() => {
    const p = typeof pub?.price === 'number' && !Number.isNaN(pub?.price) ? pub.price : Number(pub?.price) || 0;
    const d = typeof pub?.discount === 'number' && !Number.isNaN(pub?.discount) ? pub.discount : Number(pub?.discount) || 0;
    const has = d > 0 && p > 0 && d < p;
    const final = has ? Math.max(0, p - d) : p;
    const percent = has ? Math.round((d / p) * 100) : 0;
    return { hasDiscount: has, finalPrice: final, percentDiscount: percent, safePrice: p };
  }, [pub?.price, pub?.discount]);

  const currency = useMemo(() => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }), []);

  // intenta distintas variantes del nombre del autor hasta encontrar uno que devuelva resultado
  const fetchAuthorWithFallback = async (authorName) => {
    if (!authorName) return null;
    const variants = [];
    const trimmed = authorName.trim();
    variants.push(trimmed); // original
    variants.push(encodeURIComponent(trimmed)); // encoded por si acaso
    const parts = trimmed.split(/\s+/);
    if (parts.length > 1) {
      variants.push(parts.slice(-1).join(" ")); // último token (apellido)
      variants.push(parts.slice(-2).join(" ")); // últimos dos tokens (ej. "Van Gogh")
      variants.push(parts[0]); // primer nombre
    }
    // quitar duplicados preservando orden
    const tried = [];
    for (const v of variants) {
      if (!v) continue;
      if (tried.includes(v)) continue;
      tried.push(v);
      try {
        const a = await getAuthorByName(v);
        if (a) return a;
      } catch (err) {
        // Si 404 probamos la siguiente variante silenciosamente
        if (err?.response?.status === 404) {
          console.info(`Autor no encontrado con variante "${v}", intentando otra variante.`);
          continue;
        }
        // otros errores los relanzamos para debug
        throw err;
      }
    }
    return null;
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const token = localStorage.getItem("token");
        let localUserId = null;
        let userNameDecoded = "";
        let userRoleDecoded = "";

        if (token) {
          try {
            const decoded = jwtDecode(token);
            localUserId = decoded.userId;
            setUserId(localUserId);
            userNameDecoded = decoded.sub;
            setUserName(userNameDecoded);
            userRoleDecoded = decoded.role;
            setUserRole(userRoleDecoded);
            setIsLoggedIn(true);
          } catch (e) {
            console.error("Error decodificando token:", e);
            setIsLoggedIn(false);
          }
        }

        // Obtener publicación
        const publicationData = await getPublicationById(id);
        console.log("Publicación recibida:", publicationData);
        setPub(publicationData);

        // Obtener producto
        try {
          const productData = await getProductsByName(publicationData.productName);
          console.log("Producto recibido:", productData);
          if (productData && productData.length > 0) {
            setProduct(productData);

            console.log("UserId para inventario:", localUserId);
            console.log("ProductId para inventario:", productData[0].productId);

            // usar localUserId (no el state userId, que puede no estar actualizado aún)
            if (localUserId) {
              try {
                const inventoryData = await getInventoryByUserAndProduct(localUserId, productData[0].productId);
                console.log("Inventario recibido:", inventoryData);
                setInventory(inventoryData);
              } catch (invErr) {
                console.error("Error al obtener inventario:", invErr);
                setInventory(null);
              }
            }

            // Obtener autor solo si hay un producto y un nombre de autor
            if (productData[0].authorName) {
              try {
                const authorData = await fetchAuthorWithFallback(productData[0].authorName);
                if (authorData) {
                  console.log("Autor recibido:", authorData);
                  setAuthor(authorData);
                } else {
                  console.info(`No se encontró autor para "${productData[0].authorName}".`);
                  setAuthor(null);
                }
              } catch (authorError) {
                console.error("Error al obtener autor:", authorError);
                setAuthor(null);
              }
            }
          }
        } catch (productError) {
          console.error("Error al obtener producto:", productError);
          setProduct(null);
        }

        // Cargar comentarios
        try {
          const comments = await getCommentsByPublicationId(publicationData.publicationId);
          const comentariosConUsuario = comments.map((c) => ({
            id: c.commentId,
            userId: c.userId,
            usuario: c.userName || "Anónimo",
            texto: c.description,
            fecha: c.commentDate,
            esCritico: c.userRole === "CRITIC",
            avatar: c.userImage || c.userPhoto || null,
          }));
          setComentarios(comentariosConUsuario);
        } catch (commentsError) {
          console.error("Error al cargar comentarios:", commentsError);
          setComentarios([]);
        }

        // Cargar favoritos solo si el usuario está logueado y no es crítico
        if (localUserId && userRoleDecoded !== 'CRITIC') {
          try {
            const favoritos = await getFavouritesByUserId(localUserId);
            const favoritoActual = favoritos.find(
              (f) => f.publicationId === publicationData.publicationId
            );
            setFav(!!favoritoActual);
            setFavorito(favoritoActual || null);
          } catch (favoritesError) {
            console.error("Error al cargar favoritos:", favoritesError);
          }
        }
      } catch (error) {
        console.error("Error general al cargar datos:", error);
        setPub(null);
      }
    };

    loadData();
  }, [id]);

  const addComment = async () => {
    if (!nuevo.trim()) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    // decodificar token y obtener campos posibles
    const decoded = jwtDecode(token);
    const uid = decoded.userId ?? decoded.sub ?? decoded.id;
    const urole = decoded.role ?? "";

    const currentDate = new Date().toLocaleDateString("en-CA"); // "YYYY-MM-DD"

    const commentData = {
      publicationId: pub.publicationId,
      userId: uid,
      description: nuevo,
      commentDate: currentDate,
    };

    try {
      const nuevoComentario = await createComment(commentData);

      // normalizar id/fecha/texto desde la respuesta del servidor si vienen
      const createdId =
        nuevoComentario.commentId ?? nuevoComentario.id ?? nuevoComentario.comment_id;
      const createdDate = nuevoComentario.commentDate ?? nuevoComentario.comment_date ?? currentDate;
      const createdText = nuevoComentario.description ?? commentData.description;

      // Mostrar el mismo formato de nombre que el backend entrega en listados (nombre + apellido)
      const displayName =
        nuevoComentario.userName ??
        (decoded.firstName && decoded.lastName
          ? `${decoded.firstName} ${decoded.lastName}`
          : decoded.name ?? decoded.sub ?? "Tú");

      const commentObj = {
        id: createdId ?? `temp-${Date.now()}`, // fallback temporal si backend no devuelve id
        userId: uid,
        usuario: displayName,
        avatar: currentUserAvatar || null,
        texto: createdText,
        fecha: createdDate,
        esCritico: urole === "CRITIC",
      };

      setComentarios((prev) => [...prev, commentObj]);
      setNuevo("");
    } catch (error) {
      console.error("Error al enviar comentario:", error);
      // opcional: mostrar modal/feedback de error
    }
  };

  if (!pub || !product || product.length === 0)
    return (
      <Box display="flex" justifyContent="center" mt={10}>
        <CircularProgress />
      </Box>
    );

  const handleFav = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const { userId } = jwtDecode(token);

    console.log("Estado actual de fav:", fav);
    console.log("Favorito actual:", favorito);

    if (fav) {
      await deleteFavourite(favorito.favouriteId);
      setFavorito(null);
    } else {
      const favouriteData = {
        publicationId: pub.publicationId,
        userId: userId,
      };

      const nuevoFav = await createFavourite(favouriteData);
      setFavorito(nuevoFav);
      setFav(true);
    }

    setFav(!fav);
  };

  const handleDeleteComment = async (id) => {
    try {
      await deleteComment(id);
      setComentarios(comentarios.filter((c) => c.id !== id));
    } catch (error) {
      console.error("Error al eliminar comentario:", error);
    }
  };
  
  const handleOpenModal = () => setOpenModal(true);
  const handleCloseModal = () => {
    setCantidad(1);
    setOpenModal(false);
  };

  const handlePurchaseModalOpen = () => {
    setPurchaseQuantity(1);
    setPurchaseError("");
    setOpenPurchaseModal(true);
  };

  const handlePurchaseModalClose = () => {
    setOpenPurchaseModal(false);
    setPurchaseError("");
  };

  const handleAddToCart = () => {
    // usar exclusivamente inventory.stock como fuente de verdad
    const stockDisponible = Number(inventory?.stock ?? 0);

    if (stockDisponible <= 0) {
      setPurchaseError("No hay stock disponible para este producto.");
      return;
    }

    if (purchaseQuantity < 1) {
      setPurchaseError("La cantidad debe ser mayor a 0.");
      return;
    }

    if (purchaseQuantity > stockDisponible) {
      setPurchaseError(`Solo hay ${stockDisponible} unidades disponibles.`);
      return;
    }

    // Simular localmente la resta de stock (sin llamar al backend)
    setInventory((prev) => {
      if (!prev) return prev;
      const prevStock = Number(prev.stock ?? 0);
      const newStock = Math.max(0, prevStock - Number(purchaseQuantity));
      return { ...prev, stock: newStock };
    });

    // En esta etapa no persistimos carrito ni emitimos eventos globales
    handlePurchaseModalClose();
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: '100vh',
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
            width: '100%',
            maxWidth: 1280,
            mx: 'auto',
            mt: 4,
          }}
        >
          {/* Imagen principal */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              gap: 2,
            }}
          >
            <Box sx={{ flex: 1, position: "relative" }}>
              <Fade in timeout={600}>
                <Box
                  component="img"
                  src={product[0].imageUrls?.[index]}
                  alt={pub.productName}
                  sx={{
                    width: "100%",
                    height: { xs: 300, md: "70vh" },
                    borderRadius: 2,
                    objectFit: "cover",
                    boxShadow: 3,
                  }}
                />
              </Fade>

              {product[0].imageUrls?.length > 1 && (
                <>
                  <IconButton
                    onClick={() =>
                      setIndex((i) =>
                        i === 0 ? product[0].imageUrls.length - 1 : i - 1
                      )
                    }
                    sx={{
                      position: "absolute",
                      top: "50%",
                      left: 10,
                      bgcolor: "background.paper",
                    }}
                  >
                    <ArrowBackIos />
                  </IconButton>
                  <IconButton
                    onClick={() =>
                      setIndex((i) =>
                        i === product[0].imageUrls.length - 1 ? 0 : i + 1
                      )
                    }
                    sx={{
                      position: "absolute",
                      top: "50%",
                      right: 10,
                      bgcolor: "background.paper",
                    }}
                  >
                    <ArrowForwardIos />
                  </IconButton>
                </>
              )}
            </Box>

            {/* Datos de la publicación */}
            <Box
              sx={{
                flex: 1,
                bgcolor: "primary.light",
                p: 3,
                borderRadius: 2,
                boxShadow: 3,
              }}
            >
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography variant="h5" fontWeight="bold">
                  {pub.productName}
                </Typography>
                {isLoggedIn && userRole !== "CRITIC" && (
                  <IconButton
                    onClick={handleFav}
                    color={fav ? "error" : "default"}
                  >
                    <Favorite />
                  </IconButton>
                )}
              </Box>
              <Typography color="text.secondary">
                {author ? `${author.name || ''} ${author.surname || ''}` : 'Autor desconocido'}
              </Typography>
              <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                <Typography variant="h6" color="primary" sx={{ fontWeight: 800 }}>
                  {currency.format(finalPrice)}
                </Typography>
                {hasDiscount && (
                  <Typography variant="body2" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                    {currency.format(safePrice)}
                  </Typography>
                )}
                {hasDiscount && (
                  <Chip label={`${percentDiscount}% OFF`} color="secondary" size="small" />
                )}
              </Box>

              <Typography variant="subtitle1" mt={2}>Stock</Typography>
              <Typography color="text.secondary">
                {inventory && inventory.stock != null ? Number(inventory.stock) : 'No disponible'}
              </Typography>
              {isLoggedIn && userRole !== 'CRITIC' &&(
                <Button
                onClick={handlePurchaseModalOpen}
                fullWidth
                variant="contained"
                startIcon={<ShoppingCart />}
                sx={{ my: 2 }}
              >
                Comprar
              </Button>
              )}
              <Typography variant="subtitle1">Descripción</Typography>
              <Typography color="text.secondary">
                {product[0].description}
              </Typography>
              <Typography variant="subtitle1" mt={2}>
                Fecha de Creación
              </Typography>
              <Typography color="text.secondary">
                {product[0].creationDate}
              </Typography>
              <Typography variant="subtitle1" mt={2}>
                Técnica
              </Typography>
              <Typography color="text.secondary">{product[0].technic}</Typography>
            </Box>
          </Box>

          {/* Comentarios */}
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
                  bgcolor: c.esCritico ? "primary.light" : "background.paper",
                }}
              >
                <Avatar
                  src={c.avatar || (String(c.userId) === String(userId) ? currentUserAvatar : undefined)}
                >
                  {!(c.avatar || (String(c.userId) === String(userId) && currentUserAvatar)) ? (c.usuario?.[0] || "?") : null}
                </Avatar>
                <Box sx={{ flexGrow: 1 }}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography fontWeight="bold">{c.usuario}</Typography>
                    {c.esCritico && (
                      <Typography
                        variant="caption"
                        color="primary"
                        fontWeight="bold"
                      >
                        - Crítico
                      </Typography>
                    )}
                  </Box>
                  <Typography>{c.texto}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {c.fecha}
                  </Typography>
                </Box>
                {String(c.userId) === String(userId)  && (
                  <IconButton
                    onClick={() => handleDeleteComment(c.id)}
                    color="error"
                  >
                    <Delete />
                  </IconButton>
                )}
              </Paper>
            ))}

            {isLoggedIn && <Box display="flex" gap={2} mt={3}>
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
            </Box>}
            
          </Box>
        </Paper>
      </Box>

      {/* Modal de Compra */}
      <Dialog open={openPurchaseModal} onClose={handlePurchaseModalClose}>
        <DialogTitle>Agregar al Carrito</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              fullWidth
              type="number"
              label="Cantidad"
              value={purchaseQuantity}
              onChange={(e) => {
                // permitir escritura libre pero no permitir valores negativos; validación final en handleAddToCart
                const val = Number(e.target.value) || 0;
                setPurchaseQuantity(val);
                setPurchaseError("");
              }}
              error={!!purchaseError}
              helperText={purchaseError}
              InputProps={{
                inputProps: {
                  min: 1,
                  // max según inventory.stock; si no hay inventory, se muestra 1 pero el botón queda deshabilitado
                  max: inventory ? Number(inventory.stock ?? 0) : 1,
                }
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handlePurchaseModalClose}>Cancelar</Button>
          <Button
            onClick={handleAddToCart}
            variant="contained"
            color="primary"
            // deshabilitar si no hay inventory o stock <= 0
            disabled={!inventory || Number(inventory.stock ?? 0) <= 0}
          >
            Agregar al Carrito
          </Button>
        </DialogActions>
      </Dialog>

      {/* Mensaje de éxito */}
      <Fade in={showSuccessMessage}>
        <Paper
          sx={{
            position: 'fixed',
            bottom: 16,
            right: 16,
            p: 2,
            bgcolor: 'success.main',
            color: 'white',
          }}
        >
          <Typography>¡Producto agregado al carrito!</Typography>
        </Paper>
      </Fade>
    </ThemeProvider>
    
  );
}
