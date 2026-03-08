import { useState, useEffect } from 'react';

export default function HostScreen({ pin, players, scores, questions, onSendQuestion, onEndGame }) {
  const [currentQIndex, setCurrentQIndex] = useState(-1);
  const [isGameOverLocal, setIsGameOverLocal] = useState(false);
  const [showReveal, setShowReveal] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15); // הסטייט החדש של הטיימר!

  const colors = ['#E21B3C', '#1368CE', '#D89E00', '#26890C'];

  // האפקט של הטיימר - יורד בשנייה כל פעם
  useEffect(() => {
    // מריצים את הטיימר רק אם יש שאלה, עוד לא חשפנו את התשובה, ויש זמן
    if (currentQIndex >= 0 && !showReveal && timeLeft > 0) {
      const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timerId); // מנקים כדי למנוע כפילויות
    } else if (timeLeft === 0 && !showReveal) {
      // ברגע שהזמן נגמר - חושפים את התשובה אוטומטית!
      setShowReveal(true);
    }
  }, [timeLeft, currentQIndex, showReveal]);

  const handleAction = () => {
    if (currentQIndex === -1) {
      setCurrentQIndex(0);
      setShowReveal(false);
      setTimeLeft(15); // מאפסים את הזמן ל-15
      onSendQuestion(questions[0]);
    } else if (!showReveal) {
      setShowReveal(true);
    } else {
      const nextIndex = currentQIndex + 1;
      if (nextIndex < questions.length) {
        setCurrentQIndex(nextIndex);
        setShowReveal(false);
        setTimeLeft(15); // מאפסים את הזמן לשאלה הבאה
        onSendQuestion(questions[nextIndex]);
      } else {
        setIsGameOverLocal(true);
        onEndGame();
      }
    }
  };

  const sortedPlayers = [...players].sort((a, b) => (scores[b] || 0) - (scores[a] || 0));

  if (isGameOverLocal) {
    return (
      <div dir="rtl" style={styles.container}>
        <h1 style={{ fontSize: '48px', color: '#4CAF50' }}>המשחק הסתיים! 🏆</h1>
        <div style={styles.leaderboard}>
          {sortedPlayers.map((player, index) => (
            <div key={index} style={styles.winnerCard}>
              <span style={styles.rankBadge}>מקום {index + 1}</span>
              <span style={{ fontSize: '24px', fontWeight: 'bold' }}>{player}</span>
              <span style={{ fontSize: '24px', color: '#4CAF50', fontWeight: 'bold' }}>{scores[player] || 0} נק'</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" style={styles.container}>
      <div style={styles.topBar}>
        <h1>מסך מנחה 👑</h1>
        <div style={styles.pinBox}>
          <span>PIN: </span><span style={{ fontSize: '32px', letterSpacing: '3px', fontWeight: 'bold' }}>{pin}</span>
        </div>
      </div>

      {currentQIndex === -1 ? (
        <div style={{ marginTop: '50px' }}>
          <h3>שחקנים שממתינים בלובי ({players.length}):</h3>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '40px' }}>
            {players.map((player, index) => (
              <div key={index} style={styles.playerBadge}>{player}</div>
            ))}
          </div>
          <button onClick={handleAction} style={styles.btnStart} disabled={players.length === 0}>
            {players.length === 0 ? "ממתין לשחקנים..." : "התחל משחק! 🚀"}
          </button>
        </div>
      ) : (
        <div style={{ marginTop: '30px', position: 'relative' }}>
          
          {/* תצוגת השעון למנחה */}
          {!showReveal && (
            <div style={styles.timerCircle}>
              {timeLeft}
            </div>
          )}

          <h2>שאלה {currentQIndex + 1} מתוך {questions.length}</h2>
          <h1 style={{ color: '#333', fontSize: '40px' }}>{questions[currentQIndex].text}</h1>

          <div style={styles.answersGrid}>
            {questions[currentQIndex].answers.map((ans, idx) => {
              const isCorrect = idx === questions[currentQIndex].correctIndex;
              const bgColor = showReveal ? (isCorrect ? '#4CAF50' : '#e0e0e0') : colors[idx];
              const textColor = showReveal && !isCorrect ? '#888' : 'white';
              
              return (
                <div key={idx} style={{ ...styles.answerCard, backgroundColor: bgColor, color: textColor }}>
                  {ans}
                  {showReveal && isCorrect && <span style={{ marginLeft: '10px' }}>✅</span>}
                </div>
              );
            })}
          </div>

          {showReveal && (
            <div style={styles.revealLeaderboard}>
              <h3>מובילים כרגע:</h3>
              <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
                {sortedPlayers.slice(0, 3).map((p, i) => (
                  <div key={i} style={styles.miniPlayerCard}>
                    {p} <br/> <span style={{ color: '#4CAF50', fontWeight: 'bold' }}>{scores[p] || 0}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: '40px', borderTop: '2px solid #ccc', paddingTop: '20px' }}>
            <button onClick={handleAction} style={!showReveal ? styles.btnReveal : styles.btnNext}>
              {!showReveal ? "עצור טיימר והצג תשובה 👁️" : (currentQIndex === questions.length - 1 ? "סיים משחק 🏆" : "לשאלה הבאה ➡️")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { textAlign: 'center', fontFamily: 'Arial, sans-serif', padding: '20px', maxWidth: '1000px', margin: '0 auto' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eee', paddingBottom: '10px' },
  btnStart: { padding: '20px 50px', fontSize: '24px', cursor: 'pointer', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold' },
  btnReveal: { padding: '15px 40px', fontSize: '22px', cursor: 'pointer', backgroundColor: '#FF9800', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold' },
  btnNext: { padding: '15px 40px', fontSize: '22px', cursor: 'pointer', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold' },
  pinBox: { backgroundColor: '#f1f1f1', padding: '10px 20px', borderRadius: '10px', border: '3px dashed #333' },
  playerBadge: { backgroundColor: '#FFC107', padding: '10px 20px', borderRadius: '20px', fontWeight: 'bold', fontSize: '18px' },
  answersGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '30px' },
  answerCard: { padding: '30px', fontSize: '24px', borderRadius: '8px', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', transition: 'background-color 0.5s' },
  revealLeaderboard: { marginTop: '30px', padding: '20px', backgroundColor: '#f9f9f9', borderRadius: '10px' },
  miniPlayerCard: { backgroundColor: '#fff', padding: '10px 20px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '18px' },
  leaderboard: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px', marginTop: '30px' },
  winnerCard: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', padding: '20px 40px', borderRadius: '10px', width: '400px', border: '2px solid #FFC107' },
  rankBadge: { backgroundColor: 'black', color: 'white', padding: '5px 10px', borderRadius: '5px', fontSize: '18px' },
  timerCircle: { position: 'absolute', top: '0', left: '0', width: '60px', height: '60px', backgroundColor: '#E91E63', color: 'white', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '28px', fontWeight: 'bold', boxShadow: '0 4px 8px rgba(0,0,0,0.2)' }
};