import { useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import BrandLogo from './components/BrandLogo.jsx';
import WelcomeLoader from './components/WelcomeLoader.jsx';
import ScoreboardHero from './components/ScoreboardHero.jsx';
import CommentaryFeed from './components/CommentaryFeed.jsx';
import ScorecardView from './components/ScorecardView.jsx';
import PredictPanel from './components/PredictPanel.jsx';
import ChatPanel from './components/ChatPanel.jsx';
import AskAIPanel from './components/AskAIPanel.jsx';
import Sidebar from './components/Sidebar.jsx';
import AuthModal from './components/AuthModal.jsx';
import {
  IconBolt,
  IconChat,
  IconList,
  IconRadio,
  IconSparkles,
  IconTrophy,
} from './components/Icons.jsx';

const API = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:4000';
const MATCH_ID = 'demo';

const TABS = [
  { id: 'feed', label: 'Commentary', Icon: IconRadio },
  { id: 'scorecard', label: 'Scorecard', Icon: IconList },
  { id: 'predict', label: 'Predict & Ranks', Icon: IconTrophy },
  { id: 'chat', label: 'Fan Chat', Icon: IconChat },
  { id: 'ask', label: 'Ask AI', Icon: IconSparkles },
];

export default function App() {
  const [tab, setTab] = useState('feed');
  const [matchMeta, setMatchMeta] = useState({
    id: MATCH_ID,
    team_a: 'India XI',
    team_b: 'Australia XI',
    batting_team: 'India XI',
    current_innings: 1,
    sim_running: true,
  });
  const [stats, setStats] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kb_stats') || 'null');
    } catch {
      return null;
    }
  });
  const [balls, setBalls] = useState([]);
  const [lastSeq, setLastSeq] = useState(0);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState('');
  const [inningsSummary, setInningsSummary] = useState(null);

  // Auth
  const [authMode, setAuthMode] = useState('login');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [token, setToken] = useState(localStorage.getItem('kb_token') || '');
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kb_user') || 'null');
    } catch {
      return null;
    }
  });
  const [name, setName] = useState('');
  const [email, setEmail] = useState('fan@krikbuzz.live');
  const [password, setPassword] = useState('Fan@1234');
  const [authError, setAuthError] = useState('');

  // Predictions & Leaderboard
  const [bucket, setBucket] = useState('6-10');
  const [predStatus, setPredStatus] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);

  // Chat
  const [chatText, setChatText] = useState('');
  const [messages, setMessages] = useState([]);
  const [chatError, setChatError] = useState('');

  // Ask AI + Voice
  const [question, setQuestion] = useState('Who is the top scorer so far?');
  const [answer, setAnswer] = useState('');
  const [asking, setAsking] = useState(false);
  const [listening, setListening] = useState(false);

  const seqRef = useRef(0);
  const chatEndRef = useRef(null);

  useEffect(() => {
    let ws;
    let reconnectTimer;
    let cancelled = false;

    async function loadInitial() {
      setLoading(true);
      try {
        const [mRes, bRes, cRes, lRes] = await Promise.all([
          fetch(`${API}/api/matches`),
          fetch(`${API}/api/matches/${MATCH_ID}/balls?since=0`),
          fetch(`${API}/api/matches/${MATCH_ID}/chat`),
          fetch(`${API}/api/matches/${MATCH_ID}/leaderboard`),
        ]);

        if (mRes.ok) {
          const mData = await mRes.json();
          const demo = mData.matches?.find((m) => m.id === MATCH_ID);
          if (demo) {
            setMatchMeta(demo);
            if (demo.stats) {
              setStats(demo.stats);
              localStorage.setItem('kb_stats', JSON.stringify(demo.stats));
            }
          }
        }
        if (bRes.ok) {
          const bData = await bRes.json();
          const list = bData.balls || [];
          setBalls(list.slice(-50).reverse());
          const maxSeq = list.length ? list[list.length - 1].seq : 0;
          seqRef.current = maxSeq;
          setLastSeq(maxSeq);
        }
        if (cRes.ok) {
          const cData = await cRes.json();
          setMessages(cData.messages || []);
        }
        if (lRes.ok) {
          const lData = await lRes.json();
          setLeaderboard(lData.leaderboard || []);
        }
        setBanner('');
      } catch {
        setBanner('Offline mode: showing cached scorecard');
      } finally {
        setLoading(false);
      }
    }

    function connectWs() {
      if (cancelled) return;
      ws = new WebSocket(`${WS_URL}/ws?matchId=${MATCH_ID}&since=${seqRef.current}`);
      ws.onopen = () => {
        setConnected(true);
        setBanner('');
      };
      ws.onclose = () => {
        setConnected(false);
        reconnectTimer = setTimeout(connectWs, 1500);
      };
      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'ball') {
          seqRef.current = Math.max(seqRef.current, msg.seq);
          setLastSeq(seqRef.current);
          if (msg.stats) {
            setStats(msg.stats);
            localStorage.setItem('kb_stats', JSON.stringify(msg.stats));
          }
          setBalls((prev) => {
            if (prev.some((b) => b.seq === msg.ball.seq)) return prev;
            return [msg.ball, ...prev].slice(0, 50);
          });
        } else if (msg.type === 'commentary_update') {
          setBalls((prev) =>
            prev.map((b) => (b.seq === msg.seq ? { ...b, commentary: msg.commentary } : b))
          );
        } else if (msg.type === 'chat') {
          setMessages((prev) => {
            if (prev.some((m) => m.id === msg.message.id)) return prev;
            return [...prev.slice(-79), msg.message];
          });
        } else if (msg.type === 'innings_summary') {
          setInningsSummary({ innings: msg.innings, summary: msg.summary });
        }
      };
    }

    loadInitial().then(connectWs);
    return () => {
      cancelled = true;
      clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, tab]);

  async function handleAuth(e) {
    e.preventDefault();
    setAuthError('');
    const endpoint = authMode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
    const payload = authMode === 'signup' ? { name, email, password } : { email, password };
    const res = await fetch(`${API}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return setAuthError(data.error || 'Authentication failed');
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('kb_token', data.token);
    localStorage.setItem('kb_user', JSON.stringify(data.user));
    setShowAuthModal(false);
  }

  function logout() {
    setToken('');
    setUser(null);
    localStorage.removeItem('kb_token');
    localStorage.removeItem('kb_user');
  }

  async function adminSimulate(action) {
    const res = await fetch(`${API}/api/matches/${MATCH_ID}/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    setBanner(res.ok ? `Admin simulator: ${data.status}` : data.error || 'Admin action failed');
  }

  async function submitPrediction() {
    setPredStatus('');
    const activeInnings = matchMeta.current_innings || 1;
    const nextOver = Math.floor((stats?.legalBalls || 0) / 6) + 1;
    const res = await fetch(`${API}/api/matches/${MATCH_ID}/predictions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ innings: activeInnings, over: nextOver, bucket }),
    });
    const data = await res.json();
    setPredStatus(
      res.ok ? `Locked for Inn ${activeInnings} · Over ${nextOver} (${bucket})` : data.error
    );
    const lRes = await fetch(`${API}/api/matches/${MATCH_ID}/leaderboard`);
    if (lRes.ok) {
      const lData = await lRes.json();
      setLeaderboard(lData.leaderboard || []);
    }
  }

  async function sendChat(e) {
    e.preventDefault();
    setChatError('');
    if (!chatText.trim()) return;
    const res = await fetch(`${API}/api/matches/${MATCH_ID}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ text: chatText }),
    });
    const data = await res.json();
    if (!res.ok) {
      return setChatError(
        data.reason ? `${res.status}: ${data.reason}` : `${res.status}: ${data.error}`
      );
    }
    setChatText('');
  }

  async function askMatch(q = question) {
    setAsking(true);
    setAnswer('');
    try {
      const res = await fetch(`${API}/api/matches/${MATCH_ID}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      setAnswer(data.answer || 'No answer returned.');
    } finally {
      setAsking(false);
    }
  }

  function startVoiceAsk() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return setBanner('Voice input is not supported in this browser.');
    const rec = new SR();
    rec.lang = 'en-IN';
    setListening(true);
    rec.onresult = (event) => {
      const spoken = event.results[0][0].transcript;
      setQuestion(spoken);
      askMatch(spoken);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  }

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <WelcomeLoader />
      <Navbar
        matchMeta={matchMeta}
        stats={stats}
        connected={connected}
        lastSeq={lastSeq}
        user={user}
        onOpenAuth={() => setShowAuthModal(true)}
        onLogout={logout}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        {/* Status / Offline Banner */}
        {banner && (
          <div
            role="status"
            className="animate-kb-in rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800 flex items-center justify-between gap-3"
          >
            <span>{banner}</span>
            <button
              onClick={() => setBanner('')}
              className="text-amber-700 hover:text-amber-900 text-[11px] font-bold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* AI Innings Summary Highlight Card */}
        {inningsSummary && (
          <div className="animate-kb-in rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 p-5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-emerald-700">
                <IconSparkles className="w-3.5 h-3.5" />
                Innings {inningsSummary.innings} AI Highlights
              </div>
              <button
                onClick={() => setInningsSummary(null)}
                className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
            <p className="whitespace-pre-line text-xs sm:text-sm text-slate-700 leading-relaxed">
              {inningsSummary.summary}
            </p>
          </div>
        )}

        {/* Admin Simulator Control Bar */}
        {user?.role === 'admin' && (
          <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-sky-800">
              <IconBolt className="w-4 h-4 text-sky-600" />
              <span>Admin Simulator Controls</span>
            </div>
            <div className="flex items-center gap-2">
              {['start', 'stop', 'step'].map((act) => (
                <button
                  key={act}
                  onClick={() => adminSimulate(act)}
                  className="rounded-xl bg-white border border-sky-300 px-3.5 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-100 capitalize transition cursor-pointer"
                >
                  {act}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Hero Broadcast Scoreboard */}
        <ScoreboardHero
          matchMeta={matchMeta}
          stats={stats}
          balls={balls}
          connected={connected}
        />

        {/* Segmented Tab Bar */}
        <div
          role="tablist"
          aria-label="Match centre sections"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold border transition cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/25'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
                {id === 'chat' && messages.length > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold tabular-nums ${
                      active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {messages.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Main Content + Desktop Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 min-w-0">
            {tab === 'feed' && <CommentaryFeed balls={balls} loading={loading} />}
            {tab === 'scorecard' && (
              <ScorecardView matchMeta={matchMeta} stats={stats} />
            )}
            {tab === 'predict' && (
              <PredictPanel
                stats={stats}
                bucket={bucket}
                setBucket={setBucket}
                token={token}
                predStatus={predStatus}
                leaderboard={leaderboard}
                onSubmitPrediction={submitPrediction}
                onOpenAuth={() => setShowAuthModal(true)}
              />
            )}
            {tab === 'chat' && (
              <ChatPanel
                messages={messages}
                chatText={chatText}
                setChatText={setChatText}
                chatError={chatError}
                token={token}
                user={user}
                onSendChat={sendChat}
                onOpenAuth={() => setShowAuthModal(true)}
                chatEndRef={chatEndRef}
              />
            )}
            {tab === 'ask' && (
              <AskAIPanel
                question={question}
                setQuestion={setQuestion}
                answer={answer}
                asking={asking}
                listening={listening}
                onAsk={askMatch}
                onVoiceAsk={startVoiceAsk}
              />
            )}
          </div>

          <div className="lg:col-span-4 min-w-0">
            <Sidebar
              stats={stats}
              balls={balls}
              question={question}
              setQuestion={setQuestion}
              answer={answer}
              asking={asking}
              listening={listening}
              onAsk={askMatch}
              onVoiceAsk={startVoiceAsk}
            />
          </div>
        </div>
      </main>

      {/* Sticky Bottom Footer with Live WebSocket Sync */}
      <footer className="sticky bottom-0 z-30 mt-6 border-t border-slate-200/90 bg-white/92 backdrop-blur-xl shadow-[0_-6px_24px_-12px_rgba(15,23,42,0.1)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <BrandLogo size="xs" />
            <span className="font-display font-bold text-slate-800">
              Krikbuzz <span className="text-emerald-600">Live</span>
            </span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">Real-time Cricket Match Centre</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-end">
            <span className="hidden md:inline text-slate-400">
              Sequence-synced WebSocket · Grounded AI Commentary
            </span>
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold shadow-xs ${
                connected
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              <span className="relative flex h-2 w-2">
                {connected && (
                  <span className="animate-kb-ring absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-70" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    connected ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
              </span>
              <span>
                {connected ? 'WebSocket Connected' : 'Offline Cache'}
              </span>
              <span className="text-slate-400">·</span>
              <span className="font-mono text-[10px] tabular-nums">
                SEQ #{lastSeq}
              </span>
            </span>
          </div>
        </div>
      </footer>

      <AuthModal
        open={showAuthModal}
        authMode={authMode}
        setAuthMode={setAuthMode}
        name={name}
        setName={setName}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        authError={authError}
        onSubmit={handleAuth}
        onClose={() => setShowAuthModal(false)}
      />
    </div>
  );
}
