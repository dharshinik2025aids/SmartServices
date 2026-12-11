import React, { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import api from './api';

function Navbar({ user, onLogout }) {
  return <nav className="nav"><Link className="brand" to="/">ServiceSmart</Link><div className="navlinks">
    <Link to="/">Services</Link>{user && <Link to="/bookings">My bookings</Link>}{user?.role === 'admin' && <Link to="/admin">Admin</Link>}
    {user ? <button className="small secondary" onClick={onLogout}>Logout</button> : <><Link to="/login">Login</Link><Link to="/register">Register</Link></>}
  </div></nav>;
}
function AuthPage({ mode, onAuth }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' }); const [error, setError] = useState('');
  const nav = useNavigate();
  async function submit(e) {
    e.preventDefault(); setError('');
    try { const { data } = await api.post(`/auth/${mode}`, form); localStorage.setItem('token', data.token); onAuth(data.user); nav('/'); }
    catch (err) { setError(err.response?.data?.message || 'Could not connect to server.'); }
  }
  return <section className="panel narrow"><h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1><form onSubmit={submit}>
    {mode === 'register' && <label>Name<input required maxLength="80" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>}
    <label>Email<input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
    <label>Password<input type="password" minLength="8" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label>
    {error && <p className="error">{error}</p>}<button>{mode === 'login' ? 'Login' : 'Register'}</button></form></section>;
}
function Services({ user }) {
  const [services,setServices] = useState([]); const [error,setError] = useState('');
  useEffect(()=>{ api.get('/services').then(r=>setServices(r.data)).catch(()=>setError('Could not load services. Check backend connection.')); },[]);
  return <main><section className="hero"><div><p className="eyebrow">BOOK TRUSTED HELP</p><h1>Services made<br/>simple.</h1><p>Find the right professional service and book a convenient appointment.</p><Link className="button" to={user?'/book':'/login'}>Book a service</Link></div><div className="hero-art">🛠️<span>✓</span></div></section>
    <h2>Available services</h2>{error && <p className="error">{error}</p>}<div className="cards">{services.map(s=><article className="card" key={s._id}><div className="service-icon">{s.category==='Plumbing'?'🚰':s.category==='AC Repair'?'❄️':s.category==='Electrical Repair'?'💡':s.category==='Home Cleaning'?'🧹':'🔧'}</div><h3>{s.name}</h3><p>{s.description}</p><div className="cardfoot"><strong>₹{s.price}</strong><Link to={user?`/book?service=${s._id}`:'/login'}>Book →</Link></div></article>)}</div>
    {!services.length && !error && <p className="muted">No services added yet. Admin can add services from the API.</p>}
  </main>;
}
function Book({ user }) {
  const [services,setServices]=useState([]); const [form,setForm]=useState({serviceId:new URLSearchParams(location.search).get('service')||'',description:'',bookingDate:'',bookingTime:'10:00'});
  const [ai,setAi]=useState(null); const [message,setMessage]=useState(''); const [busy,setBusy]=useState(false); const nav=useNavigate();
  useEffect(()=>{api.get('/services').then(r=>setServices(r.data)).catch(()=>setMessage('Could not load services'));},[]);
  async function recommend(){setBusy(true);setMessage('');try{const {data}=await api.post('/ai/classify',{description:form.description});setAi(data);const matched=services.find(s=>s.category===data.category);if(matched)setForm(f=>({...f,serviceId:matched._id}));}catch(e){setMessage(e.response?.data?.message||'AI unavailable. Please select service manually.');}finally{setBusy(false);}}
  async function submit(e){e.preventDefault();setMessage('');try{await api.post('/bookings',{...form,aiCategory:ai?.category||'',aiIssue:ai?.issue||''});setMessage('Booking created successfully!');setTimeout(()=>nav('/bookings'),700);}catch(e){setMessage(e.response?.data?.message||'Booking failed');}}
  return <section className="panel"><h1>Book a service</h1><form onSubmit={submit}><label>Service<select required value={form.serviceId} onChange={e=>setForm({...form,serviceId:e.target.value})}><option value="">Choose service</option>{services.map(s=><option key={s._id} value={s._id}>{s.name} — ₹{s.price}</option>)}</select></label>
    <label>Describe your issue<textarea required minLength="5" maxLength="1000" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Example: AC is not cooling properly"/></label>
    <button type="button" className="secondary" disabled={busy||form.description.length<5} onClick={recommend}>{busy?'Analyzing…':'✨ Get AI recommendation'}</button>
    {ai && <div className="recommend"><b>AI suggests: {ai.suggestedService}</b><p>Category: {ai.category} · Issue: {ai.issue} · Priority: {ai.priority}</p></div>}
    <div className="split"><label>Date<input type="date" required min={new Date().toISOString().slice(0,10)} value={form.bookingDate} onChange={e=>setForm({...form,bookingDate:e.target.value})}/></label><label>Time<input type="time" required value={form.bookingTime} onChange={e=>setForm({...form,bookingTime:e.target.value})}/></label></div>
    <button disabled={!user}>Confirm booking</button>{message&&<p className={message.includes('successfully')?'success':'error'}>{message}</p>}</form></section>;
}
function Bookings({ admin=false }) {
  const [items,setItems]=useState([]);const [message,setMessage]=useState('');
  async function load(){try{const {data}=await api.get(admin?'/bookings':'/bookings/my');setItems(data);}catch(e){setMessage(e.response?.data?.message||'Unable to load bookings');}}
  useEffect(()=>{load();},[admin]);
  async function update(id,status){try{await api.put(`/bookings/${id}/status`,{status});load();}catch(e){setMessage(e.response?.data?.message||'Update failed');}}
  async function cancel(id){try{await api.delete(`/bookings/${id}`);load();}catch(e){setMessage(e.response?.data?.message||'Cancel failed');}}
  return <main><h1>{admin?'Admin booking dashboard':'My bookings'}</h1>{message&&<p className="error">{message}</p>}<div className="booking-list">{items.map(b=><article className="booking" key={b._id}><div><h3>{b.serviceId?.name||'Service'}</h3><p>{b.description}</p><small>{new Date(b.bookingDate).toLocaleDateString()} · {b.bookingTime} · {admin?(b.userId?.name||'Customer'):''}</small></div><div><span className={`status ${b.status.replaceAll(' ','-').toLowerCase()}`}>{b.status}</span>{admin?<select value={b.status} onChange={e=>update(b._id,e.target.value)}>{['Pending','Confirmed','In Progress','Completed','Cancelled'].map(s=><option key={s}>{s}</option>)}</select>:b.status!=='Completed'&&b.status!=='Cancelled'&&<button className="small secondary" onClick={()=>cancel(b._id)}>Cancel</button>}</div></article>)}</div>{!items.length&&<p className="muted">No bookings found yet.</p>}</main>;
}
function AdminServices() {
  const [form,setForm]=useState({name:'',description:'',category:'AC Repair',price:500,availability:true});const [message,setMessage]=useState('');
  async function submit(e){e.preventDefault();try{await api.post('/services',form);setMessage('Service created.');setForm({...form,name:'',description:''});}catch(e){setMessage(e.response?.data?.message||'Admin access required.');}}
  return <section className="panel"><h2>Add a service (admin)</h2><form onSubmit={submit}><label>Name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Description<input required value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['AC Repair','Plumbing','Electrical Repair','Home Cleaning','Other'].map(c=><option key={c}>{c}</option>)}</select></label><label>Price<input type="number" min="0" required value={form.price} onChange={e=>setForm({...form,price:Number(e.target.value)})}/></label><button>Add service</button>{message&&<p>{message}</p>}</form></section>;
}
export default function App(){
  const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem('user')||'null')}catch{return null}});
  function auth(u){localStorage.setItem('user',JSON.stringify(u));setUser(u);}
  function logout(){localStorage.removeItem('token');localStorage.removeItem('user');setUser(null);}
  const guard=(element)=>user?element:<Navigate to="/login" replace/>;
  return <><Navbar user={user} onLogout={logout}/><Routes><Route path="/" element={<Services user={user}/>}/><Route path="/login" element={<AuthPage mode="login" onAuth={auth}/>}/><Route path="/register" element={<AuthPage mode="register" onAuth={auth}/>}/><Route path="/book" element={guard(<Book user={user}/>)} /><Route path="/bookings" element={guard(<Bookings/>)} /><Route path="/admin" element={guard(user?.role==='admin'?<><Bookings admin/><AdminServices/></>:<p className="panel error">Admin access required.</p>)} /></Routes><footer>ServiceSmart · Smart Service Booking</footer></>;
}
