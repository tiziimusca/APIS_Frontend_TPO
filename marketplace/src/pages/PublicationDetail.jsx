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
  Delete,
} from "@mui/icons-material";
import { useParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import theme from "../themes/theme";
import { ThemeProvider } from "@mui/material/styles";
import { fetchPublicationById, selectCurrentPublication, selectPublicationIsFresh } from "../redux/publicationsSlice";
import { searchAuthors, fetchAuthors, fetchAuthorById, selectAuthorEntryById } from "../redux/authorsSlice";
import { createComment as createCommentThunk, removeComment as removeCommentThunk, fetchCommentsByPublication } from "../redux/commentsSlice";
import { searchProducts, selectProductByName, selectProductByNameIsFresh } from "../redux/productsSlice";
import { fetchInventoryByUserId } from "../redux/inventorySlice";
import { addFavorite, removeFavorite, fetchFavorites } from "../redux/favoritesSlice";
import { getInventoryByUserAndProduct } from "../services/inventoryService";
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, selectQuantityInCart } from '../redux/cartSlice.js';

export default function PublicationDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [pub, setPub] = useState(null);
  const [nuevo, setNuevo] = useState("");
  const [favorito, setFavorito] = useState(null);
  const [product, setProduct] = useState(null);   
  const [author, setAuthor] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [userId, setUserId] = useState(null);
  const [userRole,setUserRole] = useState("");
  
  const productLoadedRef = React.useRef({});
  const commentsLoadedRef = React.useRef({});
  const [openModal, setOpenModal] = useState(false);
  const [cantidad, setCantidad] = useState(1);
  const [errorCantidad, setErrorCantidad] = useState("");
  const [openPurchaseModal, setOpenPurchaseModal] = useState(false);
  const [purchaseQuantity, setPurchaseQuantity] = useState(1);
  const [purchaseError, setPurchaseError] = useState("");
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const currentUserAvatar = user?.image || null;

  const dispatch = useDispatch();
  const commentsState = useSelector((state) => state.comments);
  const commentsForThisPub = useSelector((state) => state.comments?.byPublication?.[id]?.items || []);
  const publicationState = useSelector((state) => state.publications);
  const publicationEntry = useSelector(state => state.publications?.byId?.[id]);
  const pubFromStore = useSelector((state) => (state.publications?.byId?.[id]?.data ?? state.publications?.current ?? null));
  const isPubFresh = useSelector((state) => selectPublicationIsFresh(state, id));
  const publicationStatus = publicationEntry?.status || 'idle';
  const publicationError = publicationEntry?.error || null;
  const productsState = useSelector((s) => s.products);
  const inventoryState = useSelector((s) => s.inventory);
  const favoritesState = useSelector((s) => s.favorites);
  const authorsState = useSelector((s) => s.authors);

  useEffect(() => {
    if (pubFromStore) {
      setPub(pubFromStore);
    }
  }, [pubFromStore]);

  const { hasDiscount, finalPrice, percentDiscount, safePrice } = useMemo(() => {
    const p = typeof pub?.price === 'number' && !Number.isNaN(pub?.price) ? pub.price : Number(pub?.price) || 0;
    const percent = typeof pub?.discount === 'number' && !Number.isNaN(pub?.discount) ? pub.discount : Number(pub?.discount) || 0;
    const has = percent >= 1 && p > 0;
    const discountAmount = has ? (p * percent / 100) : 0;
    const final = has ? Math.max(0, p - discountAmount) : p;
    return { hasDiscount: has, finalPrice: final, percentDiscount: Math.round(percent), safePrice: p };
  }, [pub?.price, pub?.discount]);

  const currency = useMemo(() => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }), []);

  useEffect(() => {
    setUserId(user?.userId || null);
    setUserName(user?.email || '');
    setUserRole(user?.role || '');
    setIsLoggedIn(!!user?.access_token);
  }, [user]);

  useEffect(() => {
    if (!id) return;
    const loadPublication = async () => {
      if (!isPubFresh) {
        try {
          await dispatch(fetchPublicationById(id)).unwrap();
        } catch (e) {
        }
      }
    };
    loadPublication();
  }, [id, isPubFresh, dispatch]);

  useEffect(() => {
    if (!pub) return;
    
    const pubId = pub.publicationId || pub.id;
    const productId = pub.productId || pub.product_id;
    const productName = pub.productName;
        
    if (productLoadedRef.current[pubId]) {
      return;
    }
    
    const loadProduct = async () => {
      try {
        const embeddedProduct = pub.product || null;
        if (embeddedProduct) {
          setProduct(embeddedProduct);
          productLoadedRef.current[pubId] = true;
        } else if (productName) {
          const cachedProduct = selectProductByName({ products: productsState }, productName);
          const isCacheFresh = selectProductByNameIsFresh({ products: productsState }, productName);
          
          if (cachedProduct && isCacheFresh) {
            setProduct(cachedProduct);
            productLoadedRef.current[pubId] = true;
            return;
          }
          
          const prodAction = await dispatch(searchProducts({ filterType: 'name', filterValue: productName, page: 0, pageSize: 6 })).unwrap();
          const productDataArr = prodAction?.products || prodAction?.items || [];
          if (Array.isArray(productDataArr) && productDataArr.length > 0) {
            setProduct(productDataArr[0]);
          }
          productLoadedRef.current[pubId] = true;
        } else if (productId) {
          const prodAction = await dispatch(searchProducts({ filterType: 'id', filterValue: productId, page: 0, pageSize: 1 })).unwrap();
          const productDataArr = prodAction?.products || prodAction?.items || [];
          if (Array.isArray(productDataArr) && productDataArr.length > 0) {
            setProduct(productDataArr[0]);
          }
          productLoadedRef.current[pubId] = true;
        }
      } catch (err) { 
        setProduct(null); 
      }
    };
    loadProduct();
  }, [pub, dispatch, productsState]);

  useEffect(() => {
    if (!pub) return;
    const loadAuthors = async () => {
      const authorsLastFetch = authorsState.lastFetch || 0;
      const isFresh = Date.now() - authorsLastFetch < 5 * 60 * 1000;
      if (isFresh && authorsState.items?.length > 0) return;
      
      try {
        await dispatch(fetchAuthors()).unwrap();
      } catch (err) {
      }
    };
    loadAuthors();
  }, [pub?.publicationId, dispatch]);

  useEffect(() => {
    if (!pub) {
      setAuthor(null);
      return;
    }

    const aId = pub.authorId || product?.authorId;
    if (aId) {
      const entry = authorsState.byId?.[aId];
      if (entry?.data) {
        setAuthor(entry.data);
        return;
      }
    }
    
    const authorNameFromPub = pub.authorName || product?.authorName;
    if (authorNameFromPub && authorsState.items?.length > 0) {
      const normalize = (str) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
      const searchName = normalize(authorNameFromPub);
      
      const foundAuthor = authorsState.items.find(author => {
        const fullName = normalize(`${author.name || ''} ${author.surname || ''}`);
        const name = normalize(author.name || '');
        const surname = normalize(author.surname || '');
        return fullName.includes(searchName) || searchName.includes(name) || searchName.includes(surname);
      });
      
      if (foundAuthor) {
        setAuthor(foundAuthor);
        return;
      }
    }
    
    setAuthor(null);
  }, [pub?.authorId, pub?.authorName, product?.authorId, product?.authorName, authorsState.items, authorsState.byId]);

  useEffect(() => {
    if (!product || !userId) return;
    if (userRole === 'CRITIC') { 
      setInventory(null);
      return; 
    }
    const loadInventory = async () => {
      const pid = product.productId || product.id;
      
      if (!pid) {
        return;
      }
      
      const invLastFetch = inventoryState.byUser?.[userId]?.lastFetch || 0;
      const isFresh = Date.now() - invLastFetch < 5 * 60 * 1000;
      
      let invItems = [];
      if (isFresh && inventoryState.byUser?.[userId]?.items) {
        invItems = inventoryState.byUser[userId].items;
      } else {
        try {
          const invAction = await dispatch(fetchInventoryByUserId(userId)).unwrap();
          invItems = invAction?.items || invAction || [];
        } catch (err) { 
          setInventory(null);
          return;
        }
      }
      
      const foundInv = (Array.isArray(invItems) ? invItems : []).find(it => {
        const itemPid = it.productId ?? it.product_id;
        return itemPid === pid;
      });
      setInventory(foundInv || null);
    };
    loadInventory();
  }, [product, userId, dispatch, inventoryState.byUser]);

  useEffect(() => {
    if (!pub?.publicationId) return;
    
    const pubId = pub.publicationId;
    
    if (commentsLoadedRef.current[pubId]) {
      return;
    }
    
    const commentsLastFetch = commentsState.byPublication?.[pubId]?.lastFetch || 0;
    const isFresh = Date.now() - commentsLastFetch < 5 * 60 * 1000;
    
    if (isFresh) {
      commentsLoadedRef.current[pubId] = true;
      return;
    }
    
    dispatch(fetchCommentsByPublication(pubId));
    commentsLoadedRef.current[pubId] = true;
  }, [pub?.publicationId, dispatch, commentsState.byPublication]);

  useEffect(() => {
    if (!isLoggedIn || userRole === 'CRITIC' || !pub?.publicationId) return;
    
    const favLastFetch = favoritesState.lastFetch || 0;
    const isFresh = Date.now() - favLastFetch < 5 * 60 * 1000;
    if (isFresh && favoritesState.items?.length >= 0) return;
    
    const loadFavorites = async () => {
      await dispatch(fetchFavorites());
    };
    loadFavorites();
  }, [isLoggedIn, userRole, pub?.publicationId, dispatch]);

  useEffect(() => {
    if (!pub?.publicationId || !isLoggedIn || userRole === 'CRITIC') {
      setFavorito(null);
      return;
    }
    const favObj = (favoritesState.items || []).find(f => String(f.publicationId) === String(pub.publicationId));
    setFavorito(favObj || null);
  }, [favoritesState.items, pub?.publicationId, isLoggedIn, userRole]);

  const addComment = async () => {
    if (!nuevo.trim()) return;
    const uid = user?.userId;
    if (!uid) return;
    const currentDate = new Date().toLocaleDateString("en-CA");

    const commentData = {
      publicationId: pub.publicationId,
      userId: uid,
      description: nuevo,
      commentDate: currentDate,
    };

    try {
      await dispatch(createCommentThunk(commentData)).unwrap();
      setNuevo("");
    } catch (error) {
    }
  };

  const quantityAlreadyInCart = useSelector(state => {
    if (!product || !pub) return 0;
    const pid = product.productId || product.id;
    if (!pid) return 0;
    return selectQuantityInCart(state, pid, pub.publicationId);
  });

  const effectiveStock = useMemo(() => {
    if (!product || !pub) return 0;
    const invStock = Number(inventory?.stock ?? 0);
    const remaining = Math.max(0, invStock - Number(quantityAlreadyInCart));
    return remaining;
  }, [inventory?.stock, quantityAlreadyInCart, product, pub]);

  if (!pub || !product)
    return (
      <Box display="flex" justifyContent="center" mt={10}>
        <CircularProgress />
      </Box>
    );

  const handleDeleteComment = async (id) => {
    try {
      await dispatch(removeCommentThunk(id)).unwrap();
    } catch (error) {
    }
  };
  
  const handleFav = async () => {
    const uid = user?.userId;
    if (!uid) return;
    try {
      if (favorito) {
        setFavorito(null);
        await dispatch(removeFavorite(favorito.favouriteId ?? favorito.id)).unwrap();
      } else {
        const tempFavorito = { 
          publicationId: pub.publicationId, 
          userId: uid,
          favouriteId: 'temp-' + Date.now()
        };
        setFavorito(tempFavorito);
        const result = await dispatch(addFavorite({ publicationId: pub.publicationId, userId: uid })).unwrap();
        setFavorito(result);
      }
    } catch (e) {
      const favObj = (favoritesState.items || []).find(f => String(f.publicationId) === String(pub.publicationId));
      setFavorito(favObj || null);
    }
  };

  const displayComments = (commentsForThisPub || [])
    .map((c) => ({
      id: c.id ?? c.commentId,
      userId: c.userId ?? c.user_id,
      usuario: c.userName ?? c.user_name ?? c.usuario ?? 'Anónimo',
      texto: c.description ?? c.text ?? '',
      fecha: c.commentDate ?? c.comment_date ?? c.fecha,
      esCritico: c.userRole === 'CRITIC' || c.role === 'CRITIC' || c.esCritico,
      avatar: c.userImage ?? c.userPhoto ?? c.avatar ?? null,
    }));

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
    if (!product || !pub) return;
    const stockDisponible = Number(effectiveStock);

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

    const pid = product.productId || product.id;
    dispatch(addToCart({
      productId: pid,
      publicationId: pub.publicationId,
      name: pub.productName,
      price: Number(pub.price) || 0,
      discount: Number(pub.discount) || 0,
      image: product.imageUrls?.[0] || pub.productPicture || null,
      authorName: product.authorName || author?.name || '',
      quantity: purchaseQuantity,
      stockAvailable: Number(inventory?.stock ?? 0),
      inventoryId: inventory?.inventoryId || inventory?.id || null,
    }));

    handlePurchaseModalClose();
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  };

  const isFavorite = Boolean(favorito);

  if (publicationStatus === 'pending' && !pub) {
    return (
      <ThemeProvider theme={theme}>
        <Box display="flex" alignItems="center" justifyContent="center" minHeight="50vh">
          <CircularProgress />
        </Box>
      </ThemeProvider>
    );
  }

  if (publicationError && !pub) {
    return (
      <ThemeProvider theme={theme}>
        <Box display="flex" alignItems="center" justifyContent="center" minHeight="50vh" flexDirection="column" gap={2}>
          <Typography color="error">Error al cargar publicación: {publicationError}</Typography>
          <Button variant="contained" onClick={() => dispatch(fetchPublicationById(id))}>Reintentar</Button>
        </Box>
      </ThemeProvider>
    );
  }

  if (!pub) {
    return (
      <ThemeProvider theme={theme}>
        <Box display="flex" alignItems="center" justifyContent="center" minHeight="50vh">
          <Typography>No se encontró la publicación.</Typography>
        </Box>
      </ThemeProvider>
    );
  }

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
                  src={product?.imageUrls?.[imageIndex] || pub.productPicture || 'https://via.placeholder.com/600x400?text=Sin+Imagen'}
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

              {product?.imageUrls?.length > 1 && (
                <>
                  <IconButton
                    onClick={() =>
                      setImageIndex((i) =>
                        i === 0 ? product.imageUrls.length - 1 : i - 1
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
                      setImageIndex((i) =>
                        i === product.imageUrls.length - 1 ? 0 : i + 1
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

            <Box
              sx={{
                flex: 1,
                bgcolor: "background.paper",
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
                    color={isFavorite ? "error" : "default"}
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

              {userRole !== 'CRITIC' && (
                <>
                  <Typography variant="subtitle1" mt={2}>Stock</Typography>
                  <Typography color="text.secondary">
                    {inventory && inventory.stock != null ? Number(effectiveStock) : 'No disponible'}
                  </Typography>
                </>
              )}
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
                {product?.description || 'Sin descripción'}
              </Typography>
              <Typography variant="subtitle1" mt={2}>
                Fecha de Creación
              </Typography>
              <Typography color="text.secondary">
                {product?.creationDate || 'No disponible'}
              </Typography>
              <Typography variant="subtitle1" mt={2}>
                Técnica
              </Typography>
              <Typography color="text.secondary">{product?.technic || 'No especificada'}</Typography>
            </Box>
          </Box>

          <Box mt={5}>
            <Typography variant="h6" fontWeight="bold" mb={2}>
              Comentarios
            </Typography>

            {displayComments.map((c) => (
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
                const val = Number(e.target.value) || 0;
                setPurchaseQuantity(val);
                setPurchaseError("");
              }}
              error={!!purchaseError}
              helperText={purchaseError || `Disponible: ${effectiveStock}`}
              InputProps={{
                inputProps: {
                  min: 1,
                  max: effectiveStock,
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
            disabled={effectiveStock <= 0}
          >
            Agregar al Carrito
          </Button>
        </DialogActions>
      </Dialog>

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
