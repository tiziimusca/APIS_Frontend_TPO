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

/* PARA USARLO

import useImageUpload from '../hooks/useImageUpload';

const MyComponent = () => {
  const uploadImage = useImageUpload();

  const handleSubmit = async (e) => {
    const file = e.target.files[0];
    const res = await uploadImage(file, productId); // res.imageUrl disponible
  };

  return <input type="file" onChange={handleSubmit} />;
};

*/