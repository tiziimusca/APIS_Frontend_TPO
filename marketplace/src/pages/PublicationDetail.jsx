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
import { jwtDecode } from "jwt-decode";
import { getInventoryByUserAndProduct } from "../services/inventoryService";
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, selectQuantityInCart } from '../redux/cartSlice.js';

export default function PublicationDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [pub, setPub] = useState(null);
  const [nuevo, setNuevo] = useState("");
  const [favorito, setFavorito] = useState(null); // objeto favorito actual
  const [product, setProduct] = useState(null);   // producto asociado (objeto, no array)
  const [author, setAuthor] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [userId, setUserId] = useState(null);
  const [userRole,setUserRole] = useState("");
  
  // Referencias para evitar cargas duplicadas por publicación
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

  // Sincronizar pub con pubFromStore siempre que cambie
  useEffect(() => {
    if (pubFromStore) {
      setPub(pubFromStore);
    }
  }, [pubFromStore]);

  const { hasDiscount, finalPrice, percentDiscount, safePrice } = useMemo(() => {
    const p = typeof pub?.price === 'number' && !Number.isNaN(pub?.price) ? pub.price : Number(pub?.price) || 0;
    const d = typeof pub?.discount === 'number' && !Number.isNaN(pub?.discount) ? pub.discount : Number(pub?.discount) || 0;
    const has = d > 0 && p > 0 && d < p;
    const final = has ? Math.max(0, p - d) : p;
    const percent = has ? Math.round((d / p) * 100) : 0;
    return { hasDiscount: has, finalPrice: final, percentDiscount: percent, safePrice: p };
  }, [pub?.price, pub?.discount]);

  const currency = useMemo(() => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }), []);

  // Decodificar token una vez
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setIsLoggedIn(false); return; }
    try {
      const decoded = jwtDecode(token);
      setUserId(decoded.userId);
      setUserName(decoded.sub);
      setUserRole(decoded.role);
      setIsLoggedIn(true);
    } catch {
      setIsLoggedIn(false);
    }
  }, []);

  // Cargar publicación (usa cache freshness)
  useEffect(() => {
    if (!id) return;
    const loadPublication = async () => {
      if (!isPubFresh) {
        try {
          await dispatch(fetchPublicationById(id)).unwrap();
        } catch (e) {
          // error manejado por estado publicationError
        }
      }
    };
    loadPublication();
  }, [id, isPubFresh, dispatch]);

  // Cargar producto cuando pub disponible
  useEffect(() => {
    if (!pub) return;
    
    const pubId = pub.publicationId || pub.id;
    const productId = pub.productId || pub.product_id;
    const productName = pub.productName;
    
    console.log('🔍 Datos de publicación:', { pub, productId, productName });
    
    // Si ya cargamos producto para esta publicación, no recargar
    if (productLoadedRef.current[pubId]) {
      return;
    }
    
    const loadProduct = async () => {
      try {
        // Si el producto está embebido directamente en la publicación, úsalo
        const embeddedProduct = pub.product || null;
        if (embeddedProduct) {
          console.log('✅ Producto embebido encontrado:', embeddedProduct);
          setProduct(embeddedProduct);
          productLoadedRef.current[pubId] = true;
        } else if (productName) {
          // Verificar cache por nombre primero
          const cachedProduct = selectProductByName({ products: productsState }, productName);
          const isCacheFresh = selectProductByNameIsFresh({ products: productsState }, productName);
          
          if (cachedProduct && isCacheFresh) {
            console.log('✅ Producto desde cache:', cachedProduct);
            setProduct(cachedProduct);
            productLoadedRef.current[pubId] = true;
            return;
          }
          
          // Buscar por nombre en API
          console.log('🔍 Buscando producto por nombre:', productName);
          const prodAction = await dispatch(searchProducts({ filterType: 'name', filterValue: productName, page: 0, pageSize: 6 })).unwrap();
          const productDataArr = prodAction?.products || prodAction?.items || [];
          if (Array.isArray(productDataArr) && productDataArr.length > 0) {
            console.log('✅ Producto encontrado por nombre:', productDataArr[0]);
            setProduct(productDataArr[0]);
          }
          productLoadedRef.current[pubId] = true;
        } else if (productId) {
          // Intentar buscar por ID como último recurso
          console.log('🔍 Buscando producto por ID:', productId);
          const prodAction = await dispatch(searchProducts({ filterType: 'id', filterValue: productId, page: 0, pageSize: 1 })).unwrap();
          const productDataArr = prodAction?.products || prodAction?.items || [];
          if (Array.isArray(productDataArr) && productDataArr.length > 0) {
            console.log('✅ Producto encontrado por ID:', productDataArr[0]);
            setProduct(productDataArr[0]);
          }
          productLoadedRef.current[pubId] = true;
        }
      } catch (err) { 
        console.error('❌ Error cargando producto:', err);
        setProduct(null); 
      }
    };
    loadProduct();
  }, [pub, dispatch, productsState]);

  // Cargar autores cuando pub disponible (con cache de 5 min)
  useEffect(() => {
    if (!pub) return;
    const loadAuthors = async () => {
      // Verificar si ya hay autores cargados recientemente
      const authorsLastFetch = authorsState.lastFetch || 0;
      const isFresh = Date.now() - authorsLastFetch < 5 * 60 * 1000;
      if (isFresh && authorsState.items?.length > 0) return;
      
      try {
        await dispatch(fetchAuthors()).unwrap();
      } catch (err) {
        console.log('Error cargando autores:', err);
      }
    };
    loadAuthors();
  }, [pub?.publicationId, dispatch]);

  // Buscar autor coincidente cuando autores disponibles
  useEffect(() => {
    if (!pub) {
      setAuthor(null);
      return;
    }

    // 1. Intentar con authorId si existe
    const aId = pub.authorId || product?.authorId;
    if (aId) {
      const entry = authorsState.byId?.[aId];
      if (entry?.data) {
        setAuthor(entry.data);
        return;
      }
    }
    
    // 2. Buscar por nombre en la lista de autores ya cargada
    const authorNameFromPub = pub.authorName || product?.authorName;
    if (authorNameFromPub && authorsState.items?.length > 0) {
      // Normalizar para comparación (sin acentos, minúsculas)
      const normalize = (str) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
      const searchName = normalize(authorNameFromPub);
      
      // Buscar coincidencia parcial en nombre y apellido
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
    
    // Si nada funciona, dejar como null
    setAuthor(null);
  }, [pub?.authorId, pub?.authorName, product?.authorId, product?.authorName, authorsState.items, authorsState.byId]);

  // Cargar inventario cuando producto disponible (con cache de 5 min)
  useEffect(() => {
    if (!product || !userId) return;
    const loadInventory = async () => {
      const pid = product.productId || product.id;
      
      console.log('📦 Cargando inventario del usuario logueado:', { 
        pid, 
        userId,
        product
      });
      
      if (!pid) {
        console.warn('⚠️ Falta productId para cargar inventario');
        return;
      }
      
      // Verificar cache de inventario
      const invLastFetch = inventoryState.byUser?.[userId]?.lastFetch || 0;
      const isFresh = Date.now() - invLastFetch < 5 * 60 * 1000;
      
      console.log('📦 Estado cache inventario:', { 
        userId, 
        isFresh, 
        invLastFetch, 
        hasCache: !!inventoryState.byUser?.[userId],
        cacheData: inventoryState.byUser?.[userId]
      });
      
      let invItems = [];
      if (isFresh && inventoryState.byUser?.[userId]?.items) {
        invItems = inventoryState.byUser[userId].items;
        console.log('✅ Inventario desde cache:', invItems);
      } else {
        try {
          console.log('🔍 Llamando API para inventario de usuario:', userId);
          const invAction = await dispatch(fetchInventoryByUserId(userId)).unwrap();
          invItems = invAction?.items || invAction || [];
          console.log('✅ Inventario desde API:', invItems);
        } catch (err) { 
          console.error('❌ Error cargando inventario:', err);
          setInventory(null);
          return;
        }
      }
      
      console.log('🔍 Buscando en inventario productId:', pid, 'entre items:', invItems);
      const foundInv = (Array.isArray(invItems) ? invItems : []).find(it => {
        const itemPid = it.productId ?? it.product_id;
        console.log('  Comparando:', itemPid, '===', pid, '?', itemPid === pid);
        return itemPid === pid;
      });
      console.log('📦 Inventario encontrado:', foundInv);
      setInventory(foundInv || null);
    };
    loadInventory();
  }, [product, userId, dispatch, inventoryState.byUser]);

  // Cargar comentarios cuando pub disponible (con cache de 5 min)
  useEffect(() => {
    if (!pub?.publicationId) return;
    
    const pubId = pub.publicationId;
    
    console.log('🗨️ Verificando comentarios para publicación:', pubId);
    
    // Verificar si ya cargamos estos comentarios en esta sesión
    if (commentsLoadedRef.current[pubId]) {
      console.log('✅ Comentarios ya cargados en esta sesión');
      return;
    }
    
    // Verificar cache de comentarios
    const commentsLastFetch = commentsState.byPublication?.[pubId]?.lastFetch || 0;
    const isFresh = Date.now() - commentsLastFetch < 5 * 60 * 1000;
    
    console.log('📦 Estado cache comentarios:', {
      pubId,
      isFresh,
      commentsLastFetch,
      hasCache: !!commentsState.byPublication?.[pubId],
      cachedComments: commentsState.byPublication?.[pubId]?.items?.length || 0
    });
    
    if (isFresh) {
      console.log('✅ Usando comentarios desde cache');
      commentsLoadedRef.current[pubId] = true;
      return;
    }
    
    console.log('🔍 Cargando comentarios desde API');
    dispatch(fetchCommentsByPublication(pubId));
    commentsLoadedRef.current[pubId] = true;
  }, [pub?.publicationId, dispatch, commentsState.byPublication]);

  // Cargar favoritos cuando logged in (con cache de 5 min)
  useEffect(() => {
    if (!isLoggedIn || userRole === 'CRITIC' || !pub?.publicationId) return;
    
    // Verificar cache de favoritos
    const favLastFetch = favoritesState.lastFetch || 0;
    const isFresh = Date.now() - favLastFetch < 5 * 60 * 1000;
    if (isFresh && favoritesState.items?.length >= 0) return;
    
    const loadFavorites = async () => {
      await dispatch(fetchFavorites());
    };
    loadFavorites();
  }, [isLoggedIn, userRole, pub?.publicationId, dispatch]);

  // Derivar favorito actual de favoritesState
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
    const token = localStorage.getItem("token");
    if (!token) return;

    const decoded = jwtDecode(token);
    const uid = decoded.userId ?? decoded.sub ?? decoded.id;
    const currentDate = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD

    const commentData = {
      publicationId: pub.publicationId,
      userId: uid,
      description: nuevo,
      commentDate: currentDate,
    };

    try {
      await dispatch(createCommentThunk(commentData)).unwrap();
      // No hacer fetch - Redux ya actualiza el estado automáticamente
      setNuevo("");
    } catch (error) {
      console.error("Error al enviar comentario:", error);
    }
  };

  const quantityAlreadyInCart = useSelector(state => {
    if (!product || !Array.isArray(product) || product.length === 0 || !pub) return 0;
    return selectQuantityInCart(state, product[0].productId, pub.publicationId);
  });
  const effectiveStock = useMemo(() => {
    if (!product || !pub) return 0;
    const invStock = Number(inventory?.stock ?? 0);
    const remaining = Math.max(0, invStock - Number(quantityAlreadyInCart));
    return remaining;
  }, [inventory?.stock, quantityAlreadyInCart, product, pub]);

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
      await dispatch(removeCommentThunk(id)).unwrap();
      // No hacer fetch - Redux ya actualiza el estado automáticamente
    } catch (error) {
      console.error("Error al eliminar comentario:", error);
    }
  };
  
  // Favoritos: usar thunks
  const handleFav = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const { userId: uid } = jwtDecode(token);
    try {
      if (favorito) {
        // Optimistic update: eliminar inmediatamente del estado local
        setFavorito(null);
        await dispatch(removeFavorite(favorito.favouriteId ?? favorito.id)).unwrap();
        // Redux ya actualiza el estado automáticamente
      } else {
        // Optimistic update: agregar inmediatamente al estado local
        const tempFavorito = { 
          publicationId: pub.publicationId, 
          userId: uid,
          favouriteId: 'temp-' + Date.now()
        };
        setFavorito(tempFavorito);
        const result = await dispatch(addFavorite({ publicationId: pub.publicationId, userId: uid })).unwrap();
        // Redux ya actualiza el estado automáticamente
        // Actualizar con el favorito real del servidor
        setFavorito(result);
      }
    } catch (e) {
      console.error('Error gestionando favorito', e);
      // Revertir optimistic update en caso de error
      const favObj = (favoritesState.items || []).find(f => String(f.publicationId) === String(pub.publicationId));
      setFavorito(favObj || null);
    }
  };

  // mapear comentarios para la UI - ya filtrados por publicación desde byPublication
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
    if (!product || product.length === 0 || !pub) return; // seguridad adicional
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

    // Dispatch al carrito
    dispatch(addToCart({
      productId: product[0].productId,
      publicationId: pub.publicationId,
      name: pub.productName,
      price: Number(pub.price) || 0,
      discount: Number(pub.discount) || 0,
      image: product[0].imageUrls?.[0] || null,
      authorName: product[0].authorName || author?.name || '',
      quantity: purchaseQuantity,
      stockAvailable: Number(inventory?.stock ?? 0),
    }));

    // IMPORTANTE: no modificamos inventory.stock localmente para no descontar dos veces.
    // El stock restante mostrado = inventory.stock original - cantidad ya en el carrito.

    handlePurchaseModalClose();
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  };

  const isFavorite = Boolean(favorito);

  // Loading / error UI para la publicación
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

            {/* Datos de la publicación */}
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

              <Typography variant="subtitle1" mt={2}>Stock</Typography>
              <Typography color="text.secondary">
                {inventory && inventory.stock != null ? Number(effectiveStock) : 'No disponible'}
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

          {/* Comentarios */}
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
