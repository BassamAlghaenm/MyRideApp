import React, { useState, useEffect } from 'react';
import { db } from '../firebaseConfig';
import { collection, onSnapshot, doc, updateDoc, query, orderBy } from 'firebase/firestore';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [rides, setRides] = useState([]);
  const [reports, setReports] = useState([]);

  useEffect(() => {
    const unsubUsers = onSnapshot(collection(db, "users"), (snap) => setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubReviews = onSnapshot(collection(db, "reviews"), (snap) => setReviews(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubRides = onSnapshot(query(collection(db, "rides"), orderBy("createdAt", "desc")), (snap) => setRides(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    const unsubReports = onSnapshot(query(collection(db, "reports"), orderBy("createdAt", "desc")), (snap) => setReports(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
    return () => { unsubUsers(); unsubReviews(); unsubRides(); unsubReports(); };
  }, []);

  const approveUser = async (uid) => { if(confirm("Approve?")) await updateDoc(doc(db, "users", uid), { status: "approved" }); };
  const banUser = async (uid) => { if(confirm("Ban User?")) await updateDoc(doc(db, "users", uid), { status: "banned" }); };
  const resolveReport = async (rid) => { await updateDoc(doc(db, "reports", rid), { status: "resolved" }); };
  const getEmail = (uid) => users.find(u => u.id === uid)?.email || 'Unknown';

  // FIXED RATING LOGIC
  const getAverageRating = (userId) => {
    const myReviews = reviews.filter(r => r.targetUserId === userId);
    if (myReviews.length === 0) return "New (No ratings)";
    
    const sum = myReviews.reduce((acc, curr) => acc + (curr.rating || 0), 0);
    const avg = (sum / myReviews.length).toFixed(1);
    return `⭐ ${avg} / 5.0 (${myReviews.length} reviews)`;
  };

  const drivers = users.filter(u => u.role === 'driver' && u.status === 'approved');
  const pendingUsers = users.filter(u => u.status === 'pending');

  return (
    <div className="fade-in" style={{ paddingBottom: '50px' }}>
      <h2 style={{color: 'white', marginBottom: '30px'}}>👮‍♂️ Admin Control Center</h2>

      <div className="dashboard-grid">
        
        {/* LEFT COLUMN */}
        <div>
           {/* PENDING APPROVALS */}
           <div className="card" style={{ marginBottom: '20px' }}>
            <h3 style={{color:'white'}}>⏳ Pending Approvals ({pendingUsers.length})</h3>
            {pendingUsers.length === 0 && <p style={{color:'#94A3B8'}}>No new signups.</p>}
            {pendingUsers.map(user => (
              <div key={user.id} style={styles.listItem}>
                <span><strong style={{color:'white'}}>{user.email}</strong> <span style={{color:'#94A3B8'}}>({user.role})</span></span>
                <button onClick={() => approveUser(user.id)} style={{...styles.smallBtn, background:'#10B981'}}>Approve</button>
              </div>
            ))}
          </div>

          {/* REPORTS & SOS (UPDATED) */}
          {reports.length > 0 && (
             <div className="card" style={{ borderLeft: '5px solid #EF4444', marginBottom: '20px' }}>
               <h3 style={{color: '#EF4444'}}>🚨 Active Reports</h3>
               {reports.filter(r => r.status !== 'resolved').map(report => (
                 <div key={report.id} style={styles.listItem}>
                   <div style={{ width: '100%' }}>
                     {/* CHECK IF SOS */}
                     {report.type === 'SOS' ? (
                       <div style={{color: '#EF4444', fontWeight:'bold', fontSize:'1.1rem', marginBottom:'5px', animation: 'pulse 1s infinite'}}>
                         🚨 SOS SIGNAL FROM: {getEmail(report.userId)}
                       </div>
                     ) : (
                       <strong style={{color: '#EF4444'}}>{report.reason}</strong>
                     )}
                     
                     <div style={{fontSize:'0.8rem', color:'#CBD5E1', marginTop:'5px'}}>
                       ID: {report.id} • {new Date(report.createdAt?.seconds * 1000).toLocaleTimeString()}
                     </div>
                   </div>
                   <button onClick={() => resolveReport(report.id)} style={{...styles.smallBtn, background:'#333', border:'1px solid #555'}}>Resolve</button>
                 </div>
               ))}
             </div>
          )}

          {/* DRIVER RATINGS */}
          <div className="card">
            <h3 style={{color:'white'}}>🚖 Driver Ratings</h3>
            {drivers.map(driver => (
              <div key={driver.id} style={styles.listItem}>
                <div>
                  <strong style={{color:'white'}}>{driver.email}</strong>
                  <div style={{color: '#FBBF24', fontWeight:'bold', marginTop:'5px'}}>
                    {getAverageRating(driver.id)}
                  </div>
                </div>
                <button onClick={() => banUser(driver.id)} style={{...styles.smallBtn, background:'#EF4444'}}>Ban</button>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div>
           <div className="card">
            <h3 style={{color:'white'}}>📜 Recent Rides</h3>
            <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
              {rides.map(ride => (
                <div key={ride.id} style={styles.historyItem}>
                  <div style={{display:'flex', justifyContent:'space-between'}}>
                    <span className={`status-badge status-${ride.status === 'in_progress' ? 'active' : ride.status}`}>
                      {ride.status}
                    </span>
                    <strong style={{color:'#10B981'}}>{ride.priceTotal || 0} SAR</strong>
                  </div>
                  <div style={{fontSize:'0.9rem', margin:'8px 0', color:'white'}}>{ride.pickupAddress} ➝ {ride.dropoffAddress}</div>
                  <div style={{fontSize:'0.8rem', color:'#94A3B8', borderTop:'1px solid rgba(255,255,255,0.1)', paddingTop:'5px'}}>
                    👤 {getEmail(ride.riderId)} <br/>
                    🚖 {ride.driverId ? getEmail(ride.driverId) : 'Searching...'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

const styles = {
  listItem: { padding: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: 'row' },
  historyItem: { padding: '15px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', marginBottom: '10px' },
  smallBtn: { padding: '5px 10px', fontSize: '0.8rem', borderRadius:'6px', border:'none', cursor:'pointer', color:'white', marginLeft: '10px' }
};

export default AdminDashboard;