import { configureStore } from '@reduxjs/toolkit';
import favoritesReducer from './favoritesSlice.js';

export const store = configureStore({
  reducer: {
    // Agrega tus reducers aquí
    favorites: favoritesReducer,
  },
});

/*Para usar
const dispatch = useDispatch();
const data = useSelector((state) => state.data.items);

useEffect(() => {
    dispatch(fetchData());
}, [dispatch]);
*/