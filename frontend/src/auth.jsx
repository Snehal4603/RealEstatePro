import {createContext,useContext,useEffect,useState} from 'react';
import {api,json} from './api';
const Context=createContext();
export function AuthProvider({children}){
 const [user,setUser]=useState(null),[loading,setLoading]=useState(true),[sessionError,setSessionError]=useState('');
 useEffect(()=>{let live=true;api('/auth/me').then(d=>{if(live)setUser(d.user)}).catch(e=>{if(live&&e.status!==401)setSessionError(e.message)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false};},[]);
 const signIn=async(data,register=false)=>{const result=await api('/auth/'+(register?'register':'login'),json('POST',data));setUser(result.user);setSessionError('');return result.user;};
 const signOut=async()=>{await api('/auth/logout',{method:'POST'});setUser(null);};
 return <Context.Provider value={{user,loading,sessionError,signIn,signOut}}>{children}</Context.Provider>;
}
export const useAuth=()=>useContext(Context);
