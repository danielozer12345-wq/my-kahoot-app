import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Home from './components/Home.jsx';
import HostScreen from './components/HostScreen.jsx';
import PlayerLogin from './components/PlayerLogin.jsx';
import PlayerWait from './components/PlayerWait.jsx';
import QuizBuilder from './components/QuizBuilder.jsx'; // הייבוא החדש!
import './App.css';

const socket = io('http://localhost:3001');

function App() {
  const [view, setView] = useState('home');
  const [pin, setPin] = useState('');
  const [nickname, setNickname] = useState('');
  const [players, setPlayers] = useState([]);
  const [scores, setScores] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [isGameOver, setIsGameOver] = useState(false);
  
  const [customQuestions, setCustomQuestions] = useState([]); // שומר את השאלות שהמנחה יצר

  useEffect(() => {
    socket.on('room_created', (data) => { setPin(data.pin); setView('host'); });
    socket.on('player_joined', (data) => {
      setPlayers((prev) => prev.includes(data.nickname) ? prev : [...prev, data.nickname]);
      if (data.scores) setScores(data.scores);
    });
    socket.on('receive_question', (data) => { setCurrentQuestion(data.question); setIsGameOver(false); });
    socket.on('update_scores', (data) => { setScores(data.scores); });
    socket.on('game_over', () => { setIsGameOver(true); });

    return () => {
      socket.off('room_created'); socket.off('player_joined');
      socket.off('receive_question'); socket.off('update_scores'); socket.off('game_over');
    };
  }, []);

  const createRoom = () => socket.emit('create_room');
  const joinRoom = () => { if (pin && nickname) { socket.emit('join_room', { pin, nickname }); setView('player_wait'); } };
  const sendQuestionToRoom = (questionData) => socket.emit('send_question', { pin, question: questionData });
  const handleSubmitAnswer = (isCorrect) => socket.emit('submit_answer', { pin, nickname, isCorrect });
  const endGame = () => socket.emit('end_game', { pin });

  // --- הניתוב (Router) המעודכן ---
  
  // לחיצה על כפתור מנחה מעבירה קודם למסך הבנייה
  if (view === 'home') return <Home onCreateRoom={() => setView('quiz_builder')} onJoinClick={() => setView('player_login')} />;
  
  // המסך החדש! כשמסיימים לבנות, שומרים את השאלות ורק אז יוצרים חדר בשרת
  if (view === 'quiz_builder') {
    return (
      <QuizBuilder 
        onComplete={(questions) => {
          setCustomQuestions(questions);
          createRoom();
        }} 
      />
    );
  }

  if (view === 'player_login') return <PlayerLogin pin={pin} setPin={setPin} nickname={nickname} setNickname={setNickname} onJoin={joinRoom} />;
  if (view === 'player_wait') return <PlayerWait nickname={nickname} pin={pin} currentQuestion={currentQuestion} onSubmitAnswer={handleSubmitAnswer} isGameOver={isGameOver} />;
  
  if (view === 'host') {
    return (
      <HostScreen 
        pin={pin} 
        players={players} 
        scores={scores} 
        questions={customQuestions} // מעבירים את השאלות שיצרנו למסך המנחה
        onSendQuestion={sendQuestionToRoom} 
        onEndGame={endGame} 
      />
    );
  }

  return null;
}

export default App;