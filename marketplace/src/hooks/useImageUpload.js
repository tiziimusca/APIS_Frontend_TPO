import { createImage } from '../services/imageService';

const useImageUpload = () => {
  const uploadImage = async (file, productId) => {
    try {
      const response = await createImage(file, productId);
      return response; // { imageId, imageUrl, productName }
    } catch (err) {
      console.error('Error al subir imagen:', err);
      throw err;
    }
  };

  return uploadImage;
};

export default useImageUpload;

