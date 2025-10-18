import api from './api';

// ✅ POST /publications → requiere JWT (rol USER o ADMIN)
export const createPublication = (publicationData) => {
  return api.post('/publications', publicationData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al crear publicación:', err);
      throw err;
    });
};

// ✅ GET /publications/{id} → no requiere JWT
export const getPublicationById = (id) => {
  return api.get(`/publications/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener publicación por ID:', err);
      throw err;
    });
};

// ✅ GET /publications → no requiere JWT
export const getAllPublications = (page, size, filters) => {
  // Si hay filtro de precio, usar el endpoint price-range
  if ((filters.minPrice !== undefined && filters.minPrice > 0) || 
      (filters.maxPrice && filters.maxPrice < 10000)) {
    const minPrice = filters.minPrice || 0;
    const maxPrice = filters.maxPrice || 10000;
    return getPublicationsByPriceRange(minPrice, maxPrice)
      .then(res => {
        // Aplicar filtros adicionales en el cliente si es necesario
        let filteredData = res;
        if (filters.publicationType && filters.publicationType.length > 0) {
          filteredData = filteredData.filter(pub => 
            filters.publicationType.includes(pub.publicationType)
          );
        }
        if (filters.hasDiscount) {
          filteredData = filteredData.filter(pub => pub.discount > 0);
        }
        // Simular paginación
        const startIndex = page * size;
        const endIndex = startIndex + size;
        const paginatedData = filteredData.slice(startIndex, endIndex);
        return {
          content: paginatedData,
          totalPages: Math.ceil(filteredData.length / size),
          totalElements: filteredData.length,
          number: page,
          size: size,
        };
      });
  }

  // Si no hay filtro de precio, usar el endpoint de filtros normal
  const params = new URLSearchParams({
    page: page,
    size: size,
  });

  if (filters.publicationType && filters.publicationType.length > 0) {
    filters.publicationType.forEach(type => params.append('publicationType', type));
  }
  if (filters.hasDiscount) {
    params.append('hasDiscount', filters.hasDiscount);
  }

  return api.get(`/publications/filters?${params.toString()}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener publicaciones filtradas:', err);
      throw err;
    });
};

// ✅ PUT /publications/{id} → requiere JWT
export const updatePublication = (id, publicationData) => {
  return api.put(`/publications/${id}`, publicationData)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al actualizar publicación:', err);
      throw err;
    });
};

// ✅ DELETE /publications/{id} → requiere JWT
export const deletePublication = (id) => {
  return api.delete(`/publications/${id}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al eliminar publicación:', err);
      throw err;
    });
};

// ✅ GET /publications/active
export const getActivePublications = () => {
  return api.get('/publications/active')
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener publicaciones activas:', err);
      throw err;
    });
};

// ✅ GET /publications/type/{publicationType}
export const getPublicationsByType = (publicationType) => {
  return api.get(`/publications/type/${publicationType}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener publicaciones por tipo:', err);
      throw err;
    });
};

// ✅ GET /publications/price-range?minPrice=X&maxPrice=Y
export const getPublicationsByPriceRange = (minPrice, maxPrice) => {
  return api.get(`/publications/price-range?minPrice=${minPrice}&maxPrice=${maxPrice}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener publicaciones por rango de precio:', err);
      throw err;
    });
};

// ✅ GET /publications/search-discount?discount=X
export const getPublicationsByDiscount = (discount) => {
  return api.get(`/publications/search-discount?discount=${discount}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener publicaciones por descuento:', err);
      throw err;
    });
};

// ✅ GET /publications/product/{productId}
export const getPublicationsByProductId = (productId) => {
  return api.get(`/publications/product/${productId}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener publicaciones por producto:', err);
      throw err;
    });
};

// ✅ GET /publications/owner/{ownerId}
export const getPublicationsByOwnerId = (ownerId) => {
  return api.get(`/publications/owner/${ownerId}`)
    .then(res => res.data)
    .catch(err => {
      console.error('Error al obtener publicaciones por dueño:', err);
      throw err;
    });
};
