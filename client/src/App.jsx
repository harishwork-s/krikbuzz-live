import { useEffect, useRef, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import BrandLogo from './components/BrandLogo.jsx';
import WelcomeLoader from './components/WelcomeLoader.jsx';
import HomePage from './components/HomePage.jsx';
import ScheduleView from './components/ScheduleView.jsx';
import AboutView from './components/AboutView.jsx';
import ProfileModal from './components/ProfileModal.jsx';
import ScoreboardHero from './components/ScoreboardHero.jsx';
import { loadUserProfile, saveUserProfile } from './utils/profiles.js';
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

const VALID_TABS = new Set(TABS.map((t) => t.id));

function getInitialRoute() {
  const hash = (window.location.hash || '').replace(/^#\/?/, '').toLowerCase();
  if (hash === 'schedule') return { view: 'schedule', tab: 'feed' };
  if (hash === 'about') return { view: 'about', tab: 'feed' };
  if (hash === 'live' || hash === 'match') return { view: 'match', tab: 'feed' };
  if (VALID_TABS.has(hash)) return { view: 'match', tab: hash };
  if (hash.startsWith('match/demo/')) {
    const t = hash.split('/')[2];
    return { view: 'match', tab: VALID_TABS.has(t) ? t : 'feed' };
  }
  if (hash === 'match/demo') return { view: 'match', tab: 'feed' };
  return { view: 'home', tab: 'feed' };
}

export default function App() {
  const initialRoute = getInitialRoute();
  const [view, setView] = useState(initialRoute.view);
  const [tab, setTab] = useState(initialRoute.tab);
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

  // Auth & Profile
  const [authMode, setAuthMode] = useState('login');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [token, setToken] = useState(localStorage.getItem('kb_token') || '');
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('kb_user') || 'null');
    } catch {
      return null;
    }
  });
  const [profileData, setProfileData] = useState(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem('kb_user') || 'null');
      return loadUserProfile(storedUser);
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
  const [userPredictions, setUserPredictions] = useState([]);
  const [isSubmittingPrediction, setIsSubmittingPrediction] = useState(false);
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
  const predSubmittingRef = useRef(false);
  const chatEndRef = useRef(null);

  const activeInnings = stats?.innings ?? matchMeta.current_innings ?? 1;
  const targetOver = Math.floor((stats?.legalBalls || 0) / 6) + 1;
  const lockedPrediction =
    userPredictions.find(
      (p) =>
        Number(p.innings) === Number(activeInnings) &&
        Number(p.over_num) === Number(targetOver)
    ) || null;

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
            const incomingInnings = msg.stats.innings ?? msg.ball?.innings ?? 1;
            setStats(msg.stats);
            localStorage.setItem('kb_stats', JSON.stringify(msg.stats));
            setMatchMeta((prev) => {
              const nextBattingTeam =
                msg.stats.battingTeam || (incomingInnings === 1 ? prev.team_a : prev.team_b);
              if (
                prev.current_innings === incomingInnings &&
                prev.batting_team === nextBattingTeam
              ) {
                return prev;
              }
              return {
                ...prev,
                current_innings: incomingInnings,
                batting_team: nextBattingTeam,
              };
            });
            setInningsSummary((prev) => {
              if (!prev) return null;
              // New match cycle restarted at Innings 1 (0.0 / <= 1 legal ball)
              if (
                incomingInnings === 1 &&
                (msg.stats.overs === '0.0' || (msg.stats.legalBalls ?? 0) <= 1)
              ) {
                return null;
              }
              // During Innings 2, only an Innings 1 summary may remain visible
              if (incomingInnings === 2 && prev.innings !== 1) {
                return null;
              }
              return prev;
            });
          }
          setBalls((prev) => {
            if (prev.some((b) => b.seq === msg.ball.seq)) return prev;
            // Clear prior match/innings balls if innings 1 resets at 0.0 / 1st ball
            const nextInnings = msg.ball.innings ?? 1;
            if (
              prev.length > 0 &&
              prev[0].innings === 2 &&
              nextInnings === 1
            ) {
              return [msg.ball];
            }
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
    function onHashChange() {
      const next = getInitialRoute();
      setView(next.view);
      setTab(next.tab);
    }
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  function navigate(target) {
    if (target === 'home' || target === 'schedule' || target === 'about') {
      setView(target);
      window.history.replaceState(null, '', `#${target}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const nextTab = VALID_TABS.has(target) ? target : 'feed';
    setView('match');
    setTab(nextTab);
    const hash = nextTab === 'feed' ? '#live' : `#${nextTab}`;
    window.history.replaceState(null, '', hash);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleTabChange(nextTab) {
    setTab(nextTab);
    const hash = nextTab === 'feed' ? '#live' : `#${nextTab}`;
    window.history.replaceState(null, '', hash);
  }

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
    const loadedProfile = loadUserProfile(data.user);
    const nextUser =
      loadedProfile?.name && loadedProfile.name !== data.user.name
        ? { ...data.user, name: loadedProfile.name }
        : data.user;
    setUser(nextUser);
    setProfileData(loadedProfile);
    localStorage.setItem('kb_token', data.token);
    localStorage.setItem('kb_user', JSON.stringify(nextUser));
    setShowAuthModal(false);
  }

  useEffect(() => {
    let cancelled = false;
    async function loadUserPredictions() {
      if (!token) {
        setUserPredictions([]);
        return;
      }
      try {
        const res = await fetch(`${API}/api/matches/${MATCH_ID}/predictions`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data.predictions)) {
          setUserPredictions(data.predictions);
        }
      } catch {
        // Ignore transient offline prediction lookup errors
      }
    }
    loadUserPredictions();
    return () => {
      cancelled = true;
    };
  }, [token, user?.id, activeInnings, targetOver]);

  function logout() {
    setToken('');
    setUser(null);
    setProfileData(null);
    setUserPredictions([]);
    setPredStatus('');
    setShowProfileModal(false);
    localStorage.removeItem('kb_token');
    localStorage.removeItem('kb_user');
  }

  function handleSaveProfile(nextProfile) {
    if (!user) return;
    const saved = saveUserProfile(user, nextProfile);
    if (saved) {
      setProfileData(saved);
      if (saved.name && saved.name !== user.name) {
        const updatedUser = { ...user, name: saved.name };
        setUser(updatedUser);
        localStorage.setItem('kb_user', JSON.stringify(updatedUser));
      }
    }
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

  async function refreshPredictionsAndLeaderboard() {
    try {
      const requests = [fetch(`${API}/api/matches/${MATCH_ID}/leaderboard`)];
      if (token) {
        requests.push(
          fetch(`${API}/api/matches/${MATCH_ID}/predictions`, {
            headers: { Authorization: `Bearer ${token}` },
          })
        );
      }
      const [lRes, pRes] = await Promise.all(requests);
      if (lRes?.ok) {
        const lData = await lRes.json();
        setLeaderboard(lData.leaderboard || []);
      }
      if (pRes?.ok) {
        const pData = await pRes.json();
        if (Array.isArray(pData.predictions)) {
          setUserPredictions(pData.predictions);
        }
      }
    } catch {
      // Ignore transient refresh failures
    }
  }

  async function submitPrediction() {
    if (!token || predSubmittingRef.current) return;

    const reqInnings = stats?.innings ?? matchMeta.current_innings ?? 1;
    const reqOver = Math.floor((stats?.legalBalls || 0) / 6) + 1;
    const existingLocal = userPredictions.find(
      (p) =>
        Number(p.innings) === Number(reqInnings) &&
        Number(p.over_num) === Number(reqOver)
    );
    if (existingLocal) {
      setPredStatus(
        `Already locked for Inn ${reqInnings} · Over ${reqOver} (${existingLocal.bucket})`
      );
      return;
    }

    predSubmittingRef.current = true;
    setIsSubmittingPrediction(true);
    setPredStatus('');

    try {
      const res = await fetch(`${API}/api/matches/${MATCH_ID}/predictions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ innings: reqInnings, over: reqOver, bucket }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.prediction) {
        setUserPredictions((prev) => {
          const filtered = prev.filter(
            (p) =>
              !(
                Number(p.innings) === Number(data.prediction.innings) &&
                Number(p.over_num) === Number(data.prediction.over_num)
              )
          );
          return [...filtered, data.prediction];
        });
        setPredStatus(
          `Locked for Inn ${reqInnings} · Over ${reqOver} (${data.prediction.bucket})`
        );
      } else if (res.status === 409) {
        if (data.existingPrediction) {
          setUserPredictions((prev) => {
            const filtered = prev.filter(
              (p) =>
                !(
                  Number(p.innings) === Number(data.existingPrediction.innings) &&
                  Number(p.over_num) === Number(data.existingPrediction.over_num)
                )
            );
            return [...filtered, data.existingPrediction];
          });
          setPredStatus(
            `Already locked for Inn ${reqInnings} · Over ${reqOver} (${data.existingPrediction.bucket})`
          );
        } else {
          setPredStatus(data.error || 'Already locked for this over');
        }
      } else {
        setPredStatus(data.error || 'Could not lock prediction. Please try again.');
      }

      await refreshPredictionsAndLeaderboard();
    } catch {
      setPredStatus('Network issue — please check your connection and try again.');
    } finally {
      predSubmittingRef.current = false;
      setIsSubmittingPrediction(false);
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
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col text-slate-900">
      <WelcomeLoader />
      <Navbar
        view={view}
        matchMeta={matchMeta}
        stats={stats}
        connected={connected}
        lastSeq={lastSeq}
        user={user}
        profile={profileData}
        onNavigate={navigate}
        onOpenAuth={() => setShowAuthModal(true)}
        onOpenProfile={() => setShowProfileModal(true)}
        onLogout={logout}
      />

      <main className="flex-1 w-full min-w-0 max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5">
        {/* Status / Offline Banner (hidden on About & Schedule) */}
        {(view === 'home' || view === 'match') && banner && (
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

        {/* AI Innings Summary Highlight Card (hidden on About & Schedule) */}
        {(view === 'home' || view === 'match') && inningsSummary && (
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

        {/* Admin Simulator Control Bar (hidden on About & Schedule) */}
        {(view === 'home' || view === 'match') && user?.role === 'admin' && (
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

        {view === 'home' ? (
          <HomePage
            matchMeta={matchMeta}
            stats={stats}
            balls={balls}
            connected={connected}
            onOpenMatch={navigate}
          />
        ) : view === 'schedule' ? (
          <ScheduleView
            matchMeta={matchMeta}
            stats={stats}
            onOpenMatch={navigate}
          />
        ) : view === 'about' ? (
          <AboutView onOpenMatch={navigate} />
        ) : (
          <>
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
              className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-3.5 px-3.5 sm:mx-0 sm:px-0"
            >
              {TABS.map(({ id, label, Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleTabChange(id)}
                    className={`shrink-0 whitespace-nowrap min-h-[42px] inline-flex items-center gap-2 rounded-2xl px-3.5 sm:px-4 py-2 text-xs font-bold border transition cursor-pointer ${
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
            <div
              className={`grid grid-cols-1 lg:grid-cols-12 gap-5 ${
                tab === 'ask' ? 'items-stretch' : 'items-start'
              }`}
            >
              <div className="lg:col-span-8 min-w-0">
                {tab === 'feed' && <CommentaryFeed balls={balls} loading={loading} />}
                {tab === 'scorecard' && (
                  <ScorecardView matchMeta={matchMeta} stats={stats} />
                )}
                {tab === 'predict' && (
                  <PredictPanel
                    stats={stats}
                    balls={balls}
                    bucket={bucket}
                    setBucket={setBucket}
                    token={token}
                    predStatus={predStatus}
                    lockedPrediction={lockedPrediction}
                    isSubmitting={isSubmittingPrediction}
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
                  isAskTab={tab === 'ask'}
                  onAsk={askMatch}
                  onVoiceAsk={startVoiceAsk}
                />
              </div>
            </div>
          </>
        )}
      </main>

      {/* Sticky Bottom Footer with Live WebSocket Sync */}
      <footer className="sticky bottom-0 z-30 mt-6 border-t border-slate-200/90 bg-white/95 backdrop-blur-xl shadow-[0_-6px_24px_-12px_rgba(15,23,42,0.1)]">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-[11px] text-slate-500">
          <div className="flex items-center gap-2 min-w-0">
            <BrandLogo size="xs" />
            <span className="font-display font-bold text-slate-800 whitespace-nowrap">
              Krikbuzz <span className="text-emerald-600">Live</span>
            </span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">Real-time Cricket Match Centre</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
            <span className="hidden md:inline text-slate-400">
              Sequence-synced WebSocket · Grounded AI Commentary
            </span>
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold shadow-xs whitespace-nowrap ${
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

      {showProfileModal && user && (
        <ProfileModal
          open={showProfileModal}
          user={user}
          profile={profileData || loadUserProfile(user)}
          onSave={handleSaveProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </div>
  );
}
