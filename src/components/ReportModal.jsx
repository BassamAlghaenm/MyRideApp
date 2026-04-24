import React, { useState } from 'react';
import { db } from '../firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const ReportModal = ({ rideId, reportedUserId, onClose, title = "Rate Your Trip" }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);
    setTimeout(() => onClose(), 5000); // Safety close

    try {
      await addDoc(collection(db, "reviews"), {
        rideId: rideId || "unknown",
        targetUserId: reportedUserId || "unknown",
        rating: parseInt(rating),
        comment,
        createdAt: serverTimestamp()
      });
      alert("Rating submitted!");
      onClose(); 
    } catch (error) {
      console.error(error);
      onClose();
    }
  };

  return (
    <div style={styles.overlay}>
      <div className="card" style={styles.modal}> {/* Uses global .card class for dark theme */}
        <h3 style={{color:'white'}}>{title}</h3>
        
        <div style={{ margin: '20px 0' }}>
          {[1, 2, 3, 4, 5].map(star => (
            <span key={star} onClick={() => setRating(star)}
              style={{ 
                cursor: 'pointer', 
                fontSize: '35px', 
                color: star <= rating ? '#FBBF24' : '#475569', // Gold vs Dark Gray
                transition: '0.2s',
                margin: '0 5px'
              }}>
              ★
            </span>
          ))}
        </div>

        <textarea 
          placeholder="Optional comments..." 
          value={comment} onChange={e => setComment(e.target.value)}
          style={styles.textarea}
        />

        <div style={{display:'flex', gap:'10px'}}>
            <button onClick={handleSubmit} disabled={submitting} style={{background:'#10B981'}}>
            {submitting ? "Sending..." : "Submit"}
            </button>
            <button onClick={onClose} style={{background:'transparent', border:'1px solid #475569'}}>
            Skip
            </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: { 
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
    background: 'rgba(0,0,0,0.85)', // Very dark overlay
    display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 
  },
  modal: { 
    width: '320px', textAlign: 'center', padding: '30px',
    // We let the .card class handle the background color now
  },
  textarea: { 
    width: '100%', height: '80px', marginTop: '10px', marginBottom: '20px',
    background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)',
    color: 'white', borderRadius: '10px', padding: '10px', fontSize:'1rem'
  }
};

export default ReportModal;