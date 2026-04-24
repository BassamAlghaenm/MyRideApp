import React, { useState } from 'react';
import { auth, db } from '../firebaseConfig';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useNavigate, useSearchParams } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedRole = searchParams.get('role'); 

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      if (isRegistering) {
        if (!selectedRole) return alert("Error: No role selected. Go back to Home.");
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, "users", userCredential.user.uid), {
          email: userCredential.user.email,
          role: selectedRole, 
          status: "pending",   
          createdAt: new Date()
        });
        alert("Account created. Waiting for approval.");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        navigate('/'); 
      }
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="center-view fade-in">
      <div className="card" style={{ maxWidth: '400px', margin: '0 auto' }}>
        <button 
          onClick={() => navigate('/')} 
          style={{ background: 'transparent', width: 'auto', padding: '0', marginBottom: '20px', color: '#94A3B8', fontSize: '0.9rem' }}
        >
          ← Back
        </button>
        
        <h2 style={{ color: 'white', textAlign: 'center', marginBottom: '10px' }}>
          {isRegistering ? `Register as ${selectedRole ? selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1) : 'User'}` : 'Login'}
        </h2>

        {isRegistering && (
          <p style={{ color: '#F59E0B', textAlign: 'center', fontSize: '0.9rem', marginBottom: '20px' }}>
            Note: New accounts require Admin approval.
          </p>
        )}

        <form onSubmit={handleAuth}>
          <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          
          {/* NEW: Forgot Password Link (Visual Only) */}
          {!isRegistering && (
            <div style={{ textAlign: 'right', marginBottom: '15px', marginTop: '-10px' }}>
              <span 
                style={{ color: '#94A3B8', fontSize: '0.85rem', cursor: 'pointer', textDecoration: 'underline' }}
                onClick={() => alert("This feature is coming soon!")} // Placeholder action
              >
                Forgot Password?
              </span>
            </div>
          )}

          <button type="submit" style={{ marginTop: '10px' }}>
            {isRegistering ? 'Sign Up' : 'Log In'}
          </button>
        </form>

        <p 
          onClick={() => setIsRegistering(!isRegistering)} 
          style={{ cursor: 'pointer', color: '#38BDF8', marginTop: '20px', textAlign: 'center', fontWeight: 'bold' }}
        >
          {isRegistering ? 'Already have an account? Login' : `No account? Create a ${selectedRole || 'User'} account`}
        </p>
      </div>
    </div>
  );
};

export default Login;