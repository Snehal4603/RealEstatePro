import {Routes,Route,Link} from 'react-router-dom';
import {Layout,RequireAuth} from './components/Common';
import {Home,Properties,Details} from './pages/Explore';
import {Login,Dashboard} from './pages/Account';
import {Admin} from './pages/Admin';
export default function App(){return <Routes><Route element={<Layout/>}><Route index element={<Home/>}/><Route path="properties" element={<Properties/>}/><Route path="properties/:id" element={<Details/>}/><Route path="login" element={<Login key="login"/>}/><Route path="register" element={<Login key="register" register/>}/><Route element={<RequireAuth/>}><Route path="dashboard" element={<Dashboard/>}/></Route><Route element={<RequireAuth admin/>}><Route path="admin" element={<Admin/>}/></Route><Route path="*" element={<div className="shell py-16"><h1 className="text-4xl">Page not found</h1><Link className="btn mt-5" to="/">Go home</Link></div>}/></Route></Routes>}
