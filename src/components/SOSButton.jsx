import React, { useState } from 'react';
import { db } from '../firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

const SOSButton = ({ userId, rideId }) => {
  const [step, setStep] = useState(0); // 0 = Normal, 1 = Confirm, 2 = Sent

  const handleSOS = async () => {
    if (step === 0) {
      setStep(1);
      // Reset if they don't confirm within 3 seconds
      setTimeout(() => setStep(0), 3000);
    } else if (step === 1) {
      setStep(2);
      try {
        await addDoc(collection(db, "reports"), {
          type: "SOS",
          userId: userId,
          rideId: rideId || "No Active Ride",
          reason: "EMERGENCY BUTTON PRESSED",
          severity: "CRITICAL",
          createdAt: serverTimestamp(),
          status: "urgent"
        });
        alert("🚨 SOS SIGNAL SENT TO ADMIN & SAFETY TEAM 🚨");
      } catch (error) {
        alert("Error sending SOS: " + error.message);
      }
      setTimeout(() => setStep(0), 5000);
    }
  };

  return (
    <button 
      className={`sos-btn ${step === 1 ? 'sos-active' : ''}`} 
      onClick={handleSOS}
      style={{ background: step === 2 ? '#10B981' : '#EF4444' }}
    >
      {step === 0 && "SOS"}
      {step === 1 && "CONFIRM?"}
      {step === 2 && "SENT"}
    </button>
  );
};

export default SOSButton;