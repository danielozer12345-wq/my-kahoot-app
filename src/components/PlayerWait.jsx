import { useState, useEffect } from 'react';

export default function PlayerWait({ nickname, pin, currentQuestion, onSubmitAnswer, isGameOver }) {
  const [hasAnswered, setHasAnswered] = useState(false);
  const [timeIsUp, setTimeIsUp] = useState(false); // סטייט חדש שבודק אם נגמר הזמן
  const [timeLeft, setTimeLeft] = useState(15);
  const colors = ['#E21B3C', '#1368CE', '#D89E00', '#26890C'];

  // כשיש שאלה חדשה, מאפסים את הכל
  useEffect(() => {
    if (currentQuestion) {
      setHasAnswered(false);
      setTimeIsUp(false);
      setTimeLeft(15);
    }
  }, [currentQuestion]);

  // טיימר של השחקן
  useEffect(() => {
    if (currentQuestion && timeLeft > 0 && !hasAnswered && !timeIsUp) {
      const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timerId);
    } else if (timeLeft === 0 && !hasAnswered) {
      // אם הזמן נגמר והשחקן לא ענה
      setTimeIsUp(true);
      setHasAnswered(true); // נועל את הכפתורים
      onSubmitAnswer(false); // שולח אוטומטית לשרת שהוא טעה (0 נקודות)
    }
  }, [timeLeft, currentQuestion, hasAnswered, timeIsUp, onSubmitAnswer]);

  const handleAnswerClick = (index) => {
    if (hasAnswered || timeIsUp) return; // הגנה נוספת ליתר ביטחון
    
    const isCorrect = (index === currentQuestion.correctIndex);
    setHasAnswered(true);
    onSubmitAnswer(isCorrect);
  };

  if (isGameOver) {
    return (
      <div dir="rtl" style={styles.container}>
        <div style={{ ...styles.feedbackBox, backgroundColor: '#9C27B0' }}>
          <h1 style={{ fontSize: '48px', margin: '0' }}>המשחק הסתיים! 🏁</h1>
          <h2>הסתכלו על המסך הראשי כדי לראות מי ניצח!</h2>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" style={styles.container}>
      <div style={styles.header}>
        <span>שחקן: {nickname}</span>
        <span>חדר: {pin}</span>
      </div>
      
      {!currentQuestion ? (
        <div style={styles.waitingBox}>
          <h2>אתה בפנים! 🎉</h2>
          <h3>המתן שהמנחה יתחיל את המשחק... ⏳</h3>
        </div>
      ) : hasAnswered ? (
        // אם נגמר הזמן או שהוא ענה
        <div style={{ ...styles.feedbackBox, backgroundColor: timeIsUp ? '#F44336' : '#2196F3' }}>
          <h1 style={{ fontSize: '48px', margin: '0' }}>
            {timeIsUp ? 'נגמר הזמן! ⏳' : 'התשובה נקלטה! ✅'}
          </h1>
          <h2>הסתכלו על המסך הראשי כדי לגלות מה התשובה הנכונה!</h2>
        </div>
      ) : (
        <div style={styles.gameBox}>
          
          <div style={styles.timerBar}>
            זמן נותר: <span style={{ fontWeight: 'bold', color: timeLeft <= 5 ? 'red' : 'black' }}>{timeLeft} שניות</span>
          </div>

          <h2 style={styles.questionText}>{currentQuestion.text}</h2>
          <div style={styles.answersGrid}>
            {currentQuestion.answers.map((answer, index) => (
              <button 
                key={index} 
                style={{ ...styles.answerBtn, backgroundColor: colors[index] }}
                onClick={() => handleAnswerClick(index)}
              >
                {answer}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { textAlign: 'center', fontFamily: 'Arial, sans-serif', padding: '20px' },
  header: { display: 'flex', justifyContent: 'space-between', backgroundColor: '#333', color: 'white', padding: '10px 20px', borderRadius: '8px', marginBottom: '20px', fontWeight: 'bold' },
  waitingBox: { marginTop: '50px', padding: '30px', backgroundColor: '#e3f2fd', display: 'inline-block', borderRadius: '10px' },
  gameBox: { marginTop: '10px', position: 'relative' },
  timerBar: { backgroundColor: '#eee', padding: '10px', borderRadius: '8px', marginBottom: '20px', fontSize: '18px' },
  questionText: { fontSize: '28px', marginBottom: '30px', color: '#333' },
  answersGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', maxWidth: '600px', margin: '0 auto' },
  answerBtn: { padding: '40px 20px', fontSize: '24px', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 4px 0 rgba(0,0,0,0.2)' },
  feedbackBox: { marginTop: '50px', padding: '50px', borderRadius: '15px', color: 'white' }
};