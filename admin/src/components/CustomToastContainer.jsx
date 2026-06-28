import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const CustomToastContainer = () => (
  <ToastContainer
    position="top-right"
    autoClose={3000}
    hideProgressBar={false}
    newestOnTop={true}
    closeOnClick
    rtl={false}
    pauseOnFocusLoss
    draggable
    pauseOnHover
    theme="light"
    toastClassName={() =>
      'backdrop-blur-sm bg-white/30 text-black shadow-md rounded-xl px-4 py-3 font-medium text-sm border border-white/20'
    }
    bodyClassName="flex items-center gap-3"
    progressClassName="!bg-black/70"
  />
);

export default CustomToastContainer;