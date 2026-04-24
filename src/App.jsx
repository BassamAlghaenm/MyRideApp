import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { auth, db } from './firebaseConfig';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const Login = lazy(() => import('./pages/Login'));
const RiderHome = lazy(() => import('./pages/RiderHome'));
const DriverHome = lazy(() => import('./pages/DriverHome'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

const LoadingSpinner = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'white' }}>
    <div className="spinner"></div>
    <span style={{marginLeft: '10px', color: 'white'}}>Loading CampusRide...</span>
  </div>
);

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [userStatus, setUserStatus] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) { setUser(null); setLoading(false); return; }
      try {
        const docSnap = await getDoc(doc(db, "users", currentUser.uid));
        if (docSnap.exists()) {
          const data = docSnap.data();
          setUserStatus(data.status);
          setUserRole(data.role?.toLowerCase());
        }
        setUser(currentUser);
      } catch (err) { console.error(err); } 
      finally { setLoading(false); }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = () => { signOut(auth); setUser(null); };

  if (loading) return <LoadingSpinner />;

  // --- BANNED SCREEN ---
  if (user && userStatus === 'banned') {
    return (
      <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '400px', border: '2px solid #EF4444' }}>
          <div style={{ fontSize: '4rem', marginBottom: '10px' }}>🚫</div>
          <h2 style={{ color: '#EF4444' }}>Account Suspended</h2>
          <p style={{ color: '#E2E8F0' }}>Access revoked by administrator.</p>
          <button onClick={handleLogout} style={{ background: '#333', marginTop: '20px' }}>Sign Out</button>
        </div>
      </div>
    );
  }

  // --- PENDING SCREEN (FIXED COLORS) ---
  if (user && userStatus === 'pending') {
    return (
      <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <div className="card" style={{ maxWidth: '400px' }}>
          <div style={{ fontSize: '4rem', marginBottom: '10px' }}>⏳</div>
          <h2 style={{ color: 'white' }}>Account Pending</h2>
          <p style={{ color: '#CBD5E1' }}>Your account is waiting for Admin approval.</p>
          <p style={{ color: '#94A3B8', fontSize: '0.9rem' }}>Please check back later.</p>
          <button onClick={handleLogout} style={{ background: 'transparent', border: '1px solid #475569', marginTop: '20px' }}>Sign Out</button>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="app-container">
        <nav>
          <span>CampusRide 🎓</span>
          {user && <button onClick={handleLogout} style={{width:'auto', padding:'8px 15px', background:'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)'}}>Logout</button>}
        </nav>

        <div className="content">
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              <Route path="/" element={
                user ? (
                  userRole === 'admin' ? <Navigate to="/admin" /> : 
                  userRole === 'driver' ? <Navigate to="/driver" /> : 
                  userRole === 'rider' ? <Navigate to="/rider" /> :
                  <div style={{color:'white', textAlign:'center', marginTop:'50px'}}>Role Error</div>
                ) : <RoleSelection />
              } />
              <Route path="/login" element={<Login />} />
              <Route path="/rider" element={user && userRole === 'rider' ? <RiderHome user={user} /> : <Navigate to="/" />} />
              <Route path="/driver" element={user && userRole === 'driver' ? <DriverHome user={user} /> : <Navigate to="/" />} />
              <Route path="/admin" element={user && userRole === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} />
            </Routes>
          </Suspense>
        </div>
      </div>
    </Router>
  );
}

// --- ROLE SELECTION (FIXED COLORS) ---
function RoleSelection() {
  const navigate = useNavigate();
  return (
    <div className="center-view">
      <h1 style={{ textAlign: 'center', color: 'white', marginBottom: '30px', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
        Welcome Back
      </h1>
      
      <div className="card role-card" onClick={() => navigate('/login?role=rider')} style={{ cursor: 'pointer', textAlign: 'center', border: '1px solid rgba(255,255,255,0.2)' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🙋‍♂️</div>
        <h3 style={{ color: 'white' }}>I am a Rider</h3>
        <p style={{ color: '#94A3B8' }}>Book rides to class or dorms</p>
      </div>

      <div className="card role-card" onClick={() => navigate('/login?role=driver')} style={{ cursor: 'pointer', textAlign: 'center', border: '1px solid rgba(255,255,255,0.2)' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🚘</div>
        <h3 style={{ color: 'white' }}>I am a Driver</h3>
        <p style={{ color: '#94A3B8' }}>Earn money driving on campus</p>
      </div>
    </div>
  );
}

export default App;