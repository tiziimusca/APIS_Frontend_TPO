import { createImage } from '../api/image';

const useImageUpload = () => {
  const uploadImage = async (file, productId) => {
    try {
      const response = await createImage(file, productId);
      return response;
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

  const handleSubmit = (e) => {
    const file = e.target.files[0];
    uploadImage(file, productId);
  };

  return <input type="file" onChange={handleSubmit} />;
};

*/