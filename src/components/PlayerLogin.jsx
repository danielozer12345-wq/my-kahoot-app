// src/components/PlayerLogin.jsx

export default function PlayerLogin({ pin, setPin, nickname, setNickname, onJoin }) {
  return (
    <div dir="rtl" style={styles.container}>
      <h2>הצטרפות למשחק</h2>
      <input 
        placeholder="הכנס PIN (6 ספרות)" 
        value={pin} 
        onChange={(e) => setPin(e.target.value)} 
        style={styles.input} 
      />
      <input 
        placeholder="בחר כינוי" 
        value={nickname} 
        onChange={(e) => setNickname(e.target.value)} 
        style={styles.input} 
      />
      <button onClick={onJoin} style={styles.btnPlayer}>היכנס לחדר!</button>
    </div>
  );
}

const styles = {
  container: { textAlign: 'center', marginTop: '50px', fontFamily: 'Arial, sans-serif' },
  btnPlayer: { padding: '15px 30px', fontSize: '18px', margin: '10px', cursor: 'pointer', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '8px' },
  input: { padding: '12px', fontSize: '16px', margin: '10px', borderRadius: '5px', border: '1px solid #ccc', display: 'block', marginLeft: 'auto', marginRight: 'auto', width: '250px' }
};