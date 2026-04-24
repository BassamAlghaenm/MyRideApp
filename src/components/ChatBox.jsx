import React, { useState, useEffect, useRef } from 'react';
import { db } from '../firebaseConfig';
import { collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';

const ChatBox = ({ rideId, currentUser }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const scrollRef = useRef();

  useEffect(() => {
    if (!rideId) return;
    const q = query(
      collection(db, "messages"),
      where("rideId", "==", rideId),
      orderBy("createdAt", "asc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      // Auto-scroll to bottom
      setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    });
    return () => unsubscribe();
  }, [rideId]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    await addDoc(collection(db, "messages"), {
      rideId,
      text: newMessage,
      senderId: currentUser.uid,
      senderEmail: currentUser.email,
      createdAt: serverTimestamp()
    });
    setNewMessage('');
  };

  return (
    <div style={styles.container}>
      {/* Messages Area */}
      <div style={styles.messageList}>
        {messages.length === 0 && <p style={{textAlign:'center', color:'#666', fontSize:'0.8rem'}}>No messages yet.</p>}
        {messages.map(msg => {
          const isMe = msg.senderId === currentUser.uid;
          return (
            <div key={msg.id} style={{
              alignSelf: isMe ? 'flex-end' : 'flex-start',
              background: isMe ? '#0EA5E9' : '#334155', // Blue for Me, Dark Gray for Them
              color: 'white',
              padding: '8px 12px',
              borderRadius: '12px',
              marginBottom: '8px',
              maxWidth: '80%',
              fontSize: '0.9rem'
            }}>
              <div style={{fontSize:'0.7rem', opacity:0.7, marginBottom:'2px'}}>
                {isMe ? 'Me' : msg.senderEmail.split('@')[0]}
              </div>
              {msg.text}
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input Area (Darkened) */}
      <form onSubmit={sendMessage} style={{display: 'flex', gap: '10px'}}>
        <input 
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          style={styles.darkInput}
        />
        <button type="submit" style={styles.sendBtn}>➤</button>
      </form>
    </div>
  );
};

const styles = {
  container: {
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    padding: '15px',
    background: 'rgba(0,0,0,0.2)', // Dark Container
    marginTop: '15px'
  },
  messageList: {
    height: '200px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '10px',
    paddingRight: '5px'
  },
  darkInput: {
    flex: 1,
    background: 'rgba(0,0,0,0.4)', // Dark Input Background
    border: '1px solid rgba(255,255,255,0.2)',
    color: 'white',
    borderRadius: '8px',
    padding: '10px',
    margin: 0
  },
  sendBtn: {
    width: '50px',
    background: '#10B981',
    border: 'none',
    borderRadius: '8px',
    color: 'white',
    cursor: 'pointer',
    margin: 0
  }
};

export default ChatBox;