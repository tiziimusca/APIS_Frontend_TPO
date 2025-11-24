import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../redux/authSlice';

const useLogout = () => {
  const navigate = useNavigate();

  const dispatch = useDispatch();
  return () => {
    dispatch(logout());
    navigate('/login');
  };
};

export default useLogout;
