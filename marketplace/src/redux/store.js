import { configureStore } from '@reduxjs/toolkit';
import favoritesReducer from './favoritesSlice.js';
import authorsReducer from './authorsSlice.js';

export const store = configureStore({
  reducer: {
    // Agrega tus reducers aquí
    favorites: favoritesReducer,
    authors: authorsReducer,
  },
});

/*Para usar
const dispatch = useDispatch();
const data = useSelector((state) => state.data.items);

useEffect(() => {
    dispatch(fetchData());
}, [dispatch]);
*/