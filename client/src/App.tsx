import Navbar from './components/Navbar';
import FloatingNav from './components/FloatingNav';
import Home from './pages/Home';
import SoftBackdrop from './components/SoftBackdrop';
import Footer from './components/Footer';
import LenisScroll from './components/lenis';
import { Route, Routes, useLocation } from 'react-router-dom';
import Genetator from './pages/Genetator';
import Result from './pages/Result';
import MyGenerations from './pages/MyGenerations';
import Community from './pages/Community';
import Plans from './pages/Plans';
import Loading from './pages/Loading';
import Admin from './pages/Admin';
import AdminProfile from './pages/AdminProfile';
import AdminSettings from './pages/AdminSettings';
import { Toaster } from 'react-hot-toast';

function App() {
	const { pathname } = useLocation();
	const showFooter = pathname !== '/' && !pathname.startsWith('/admin');

	return (
		<>
			<Toaster toastOptions={{ style: { background: '#181424', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' } }} />
			<SoftBackdrop />
			<LenisScroll />
			<Navbar />

			<Routes>
				<Route path='/' element={<Home />} />
				<Route path='/generate' element={<Genetator />} />
				<Route path='/result/:projectId' element={<Result />} />
				<Route path='/my-generations' element={<MyGenerations />} />
				<Route path='/community' element={<Community />} />
				<Route path='/plans' element={<Plans />} />
				<Route path='/loading' element={<Loading />} />
				<Route path='/admin/*' element={<Admin />} />
				<Route path='/admin/profile' element={<AdminProfile />} />
				<Route path='/admin/settings' element={<AdminSettings />} />
			</Routes>

			{showFooter && (
				<div className="pb-20">
					<Footer />
				</div>
			)}

			<FloatingNav />
		</>
	);
}
export default App;
