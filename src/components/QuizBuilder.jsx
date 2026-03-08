import { useState, useEffect } from 'react';

export default function QuizBuilder({ onComplete }) {
  // 1. קריאה מהזיכרון בטעינה הראשונית של המסך
  const [questions, setQuestions] = useState(() => {
    const saved = localStorage.getItem('mySavedQuiz');
    if (saved) {
      return JSON.parse(saved); // מתרגמים את הטקסט חזרה למערך של שאלות
    }
    return []; // אם אין כלום בזיכרון, נתחיל עם מערך ריק
  });

  const [qText, setQText] = useState('');
  const [answers, setAnswers] = useState(['', '', '', '']);
  const [correctIndex, setCorrectIndex] = useState(0);

  // 2. שמירה אוטומטית לזיכרון בכל פעם שרשימת השאלות משתנה!
  useEffect(() => {
    localStorage.setItem('mySavedQuiz', JSON.stringify(questions));
  }, [questions]);

  const handleAnswerChange = (index, value) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleAddQuestion = () => {
    if (!qText.trim() || answers.some(a => !a.trim())) {
      alert("יש למלא את השאלה ואת כל 4 התשובות!");
      return;
    }
    
    const newQuestion = {
      text: qText,
      answers: [...answers],
      correctIndex: correctIndex
    };

    setQuestions([...questions, newQuestion]);
    
    // איפוס הטופס לשאלה הבאה
    setQText('');
    setAnswers(['', '', '', '']);
    setCorrectIndex(0);
  };

  // 3. כפתור חדש למחיקת החידון מהזיכרון
  const handleClearQuiz = () => {
    if (window.confirm("האם אתה בטוח שברצונך למחוק את כל השאלות שהכנת?")) {
      setQuestions([]); // ה-useEffect למעלה כבר ידאג לעדכן את הזיכרון ולנקות אותו
    }
  };

  const handleFinish = () => {
    if (questions.length === 0) {
      alert("יש להוסיף לפחות שאלה אחת כדי להתחיל משחק!");
      return;
    }
    onComplete(questions);
  };

  return (
    <div dir="rtl" style={styles.container}>
      <h1>יצירת חידון חדש ✍️</h1>
      
      {/* טופס הוספת שאלה */}
      <div style={styles.formBox}>
        <input 
          placeholder="הקלד את השאלה כאן..." 
          value={qText} 
          onChange={(e) => setQText(e.target.value)} 
          style={{ ...styles.input, width: '90%', fontSize: '20px', fontWeight: 'bold' }} 
        />
        
        <h3 style={{ marginTop: '20px' }}>הזן 4 תשובות וסמן את הנכונה:</h3>
        <div style={styles.answersGrid}>
          {answers.map((ans, index) => (
            <div key={index} style={styles.answerRow}>
              <input 
                type="radio" 
                name="correctAnswer" 
                checked={correctIndex === index} 
                onChange={() => setCorrectIndex(index)} 
                style={{ transform: 'scale(1.5)', cursor: 'pointer' }}
              />
              <input 
                placeholder={`תשובה ${index + 1}`} 
                value={ans} 
                onChange={(e) => handleAnswerChange(index, e.target.value)} 
                style={{ ...styles.input, width: '80%', borderColor: correctIndex === index ? '#4CAF50' : '#ccc', borderWidth: correctIndex === index ? '3px' : '1px' }} 
              />
            </div>
          ))}
        </div>

        <button onClick={handleAddQuestion} style={styles.btnAdd}>+ הוסף שאלה לחידון</button>
      </div>

      {/* תצוגת השאלות שהוספנו */}
      <div style={styles.sidebar}>
        <h2>שאלות בחידון ({questions.length})</h2>
        <ul style={{ textAlign: 'right', maxHeight: '200px', overflowY: 'auto' }}>
          {questions.map((q, i) => (
            <li key={i} style={{ marginBottom: '10px' }}>{q.text}</li>
          ))}
        </ul>
        
        <button onClick={handleFinish} style={styles.btnFinish} disabled={questions.length === 0}>
          סיימתי, בוא נשחק! 🚀
        </button>
        
        {/* כפתור הניקוי החדש מופיע רק אם יש שאלות */}
        {questions.length > 0 && (
          <button onClick={handleClearQuiz} style={styles.btnClear}>
            🗑️ נקה הכל והתחל מחדש
          </button>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', gap: '20px', padding: '20px', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto', marginTop: '30px' },
  formBox: { flex: 2, padding: '30px', backgroundColor: '#f9f9f9', borderRadius: '10px', border: '1px solid #ddd' },
  sidebar: { flex: 1, padding: '20px', backgroundColor: '#fff3e0', borderRadius: '10px', border: '1px solid #ffcc80' },
  input: { padding: '12px', fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc', margin: '5px' },
  answersGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' },
  answerRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  btnAdd: { marginTop: '30px', padding: '15px', width: '100%', fontSize: '18px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  btnFinish: { marginTop: '20px', padding: '15px', width: '100%', fontSize: '18px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  btnClear: { marginTop: '15px', padding: '10px', width: '100%', fontSize: '16px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }
};