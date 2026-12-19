import {useEffect,useState} from 'react';
import {Link,NavLink,Navigate,Outlet,useLocation,useNavigate} from 'react-router-dom';
import {Building2,Menu,X,MapPin,BedDouble,Bath,Maximize,ArrowUpRight,Heart} from 'lucide-react';
import {useAuth} from '../auth';
import {api,currency} from '../api';
export function useLoad(url){
 const [data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),[revision,setRevision]=useState(0);
 useEffect(()=>{let active=true;setLoading(true);setError('');setData(null);
 api(url).then(d=>{if(active)setData(d)}).catch(e=>{if(active)setError(e.message)}).finally(()=>{if(active)setLoading(false)});
 return()=>{active=false};},[url,revision]);
 return {data,error,loading,reload:()=>setRevision(v=>v+1)};
}
export function Status({loading,error,children,empty=false}){
 if(loading)return <p className="panel text-gray-600" role="status">Loading…</p>;
 if(error)return <p className="error" role="alert">{error}</p>;
 if(empty)return <p className="panel text-gray-600">No results found.</p>;
 return children;
}
export function Layout(){
 const {user,signOut,sessionError}=useAuth();const [open,setOpen]=useState(false),[error,setError]=useState('');const navigate=useNavigate(),location=useLocation();
 useEffect(()=>setOpen(false),[location.pathname,location.search]);
 const logout=async()=>{try{await signOut();navigate('/')}catch(e){setError(e.message)}};
 const links=<><NavLink to="/" end>Home</NavLink><NavLink to="/properties">Explore</NavLink><NavLink to="/properties?purpose=Sale">Buy</NavLink><NavLink to="/properties?purpose=Rent">Rent</NavLink>{user&&<NavLink to="/dashboard">My dashboard</NavLink>}{user?.role==='admin'&&<NavLink to="/admin">Admin</NavLink>}</>;
 return <div className="min-h-screen flex flex-col"><header className="bg-white border-b border-black/5 sticky top-0 z-30"><div className="shell flex items-center justify-between gap-4 h-[76px]"><Link to="/" className="flex gap-2 items-center text-pine font-bold text-xl"><span className="rounded-xl bg-pine p-2 text-white"><Building2 size={23}/></span>RealEstate<span className="text-teal-700 -ml-2">Pro</span></Link><nav className="hidden lg:flex gap-6 text-sm text-gray-700 items-center">{links}</nav><div className="hidden lg:block">{user?<button className="btn-light" onClick={logout}>Sign out</button>:<Link className="btn" to="/login">Sign in <ArrowUpRight size={16}/></Link>}</div><button aria-label="Toggle menu" className="lg:hidden btn-light" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>{open&&<nav className="shell lg:hidden flex flex-col gap-4 py-5 border-t">{links}{user?<button onClick={logout} className="btn-light">Sign out</button>:<Link className="btn" to="/login">Sign in</Link>}</nav>}</header>{(error||sessionError)&&<p className="error shell">{error||sessionError}</p>}<main className="flex-1"><Outlet/></main><footer className="mt-12 bg-pine text-white"><div className="shell py-9 flex flex-wrap gap-5 justify-between items-center"><div><p className="font-bold text-lg">RealEstatePro</p><p className="text-sm text-white/70">Discover your next address. Portfolio demo.</p></div><div className="flex gap-5 text-sm"><Link to="/properties">Explore properties</Link><Link to="/dashboard">My account</Link></div></div></footer></div>
}
export function RequireAuth({admin=false}){
 const {user,loading}=useAuth(),location=useLocation();
 if(loading)return <div className="shell py-12"><Status loading/></div>;
 if(!user)return <Navigate to="/login" replace state={{from:location.pathname+location.search}}/>;
 if(admin&&user.role!=='admin')return <Navigate to="/dashboard" replace/>;
 return <Outlet/>;
}
export function Photo({src,alt,className=''}){
 const [failed,setFailed]=useState(false);
 useEffect(()=>setFailed(false),[src]);
 return failed||!src?<div role="img" aria-label={alt} className={className+' bg-gradient-to-br from-mint to-teal-800/30 flex justify-center items-center text-pine'}><Building2 size={48}/></div>:<img src={src} alt={alt} loading="lazy" className={className+' object-cover'} onError={()=>setFailed(true)}/>;
}
export function PropertyCard({item,onRemove}){
 return <article className="bg-white rounded-2xl overflow-hidden border border-black/10 shadow-sm hover:shadow-md transition"><Link to={'/properties/'+item._id} className="relative block"><Photo src={item.images?.[0]} alt={item.title} className="w-full h-52"/><span className="absolute top-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-semibold">{item.purpose==='Sale'?'For sale':'For rent'}</span>{item.featured&&<span className="absolute top-3 right-3 bg-pine text-white rounded-full px-3 py-1 text-xs">Featured</span>}</Link><div className="p-5"><div className="flex justify-between items-start gap-2"><p className="text-xl font-bold text-pine">{currency(item.price)}{item.purpose==='Rent'&&<span className="text-xs font-normal"> / mo</span>}</p>{onRemove&&<button aria-label="Remove favorite" onClick={()=>onRemove(item._id)}><Heart size={21} fill="#a43c3c" color="#a43c3c"/></button>}</div><Link to={'/properties/'+item._id} className="text-lg font-semibold block mt-2 hover:underline">{item.title}</Link><p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><MapPin size={15}/>{item.city} · {item.type}</p><div className="border-t mt-4 pt-4 flex gap-4 text-xs text-gray-600 flex-wrap"><span className="flex gap-1 items-center"><BedDouble size={16}/>{item.bedrooms} beds</span><span className="flex gap-1 items-center"><Bath size={16}/>{item.bathrooms} baths</span><span className="flex gap-1 items-center"><Maximize size={15}/>{item.area} sq ft</span></div></div></article>
}
export function Pagination({page,pages,onChange}){
 return pages>1&&<div className="flex justify-center items-center gap-4 mt-7"><button className="btn-light" disabled={page<=1} onClick={()=>onChange(page-1)}>Previous</button><span className="text-sm">Page {page} of {pages}</span><button className="btn-light" disabled={page>=pages} onClick={()=>onChange(page+1)}>Next</button></div>;
}
