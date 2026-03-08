// src/components/Home.jsx

export default function Home({ onCreateRoom, onJoinClick }) {
  return (
    <div dir="rtl" style={styles.container}>
      <h1>ברוכים הבאים לחידון! 🎮</h1>
      <button onClick={onCreateRoom} style={styles.btnHost}>
        צור משחק (מנחה)
      </button>
      <button onClick={onJoinClick} style={styles.btnPlayer}>
        הצטרף למשחק (שחקן)
      </button>
    </div>
  );
}

// העברנו את העיצוב הרלוונטי לפה
const styles = {
  container: { textAlign: 'center', marginTop: '50px', fontFamily: 'Arial, sans-serif' },
  btnHost: { padding: '15px 30px', fontSize: '18px', margin: '10px', cursor: 'pointer', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '8px' },
  btnPlayer: { padding: '15px 30px', fontSize: '18px', margin: '10px', cursor: 'pointer', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '8px' }
};