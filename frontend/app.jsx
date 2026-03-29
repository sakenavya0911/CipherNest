const { useState, useEffect, useRef } = React;
const MotionObj = window.Motion || window.framerMotion || {};
const motion = MotionObj.motion || { div: props => <div {...props} /> };
const AnimatePresence = MotionObj.AnimatePresence || (({ children }) => <React.Fragment>{children}</React.Fragment>);

// --- DATA & CONFIG ---
const ALGORITHMS = {
    'MD5': { type: 'hash', emoji: '🔐', desc: 'Fast hash. Cryptographically broken.', danger: true },
    'SHA-1': { type: 'hash', emoji: '🔐', desc: 'Legacy hash. Avoid for security.', danger: true },
    'SHA-256': { type: 'hash', emoji: '🔐', desc: 'Secure hash standard used in SSL & Bitcoin.', danger: false },
    'SHA-512': { type: 'hash', emoji: '🔐', desc: 'Highest standard SHA-2 variant.', danger: false },
    'Base64': { type: 'encode', emoji: '📦', desc: 'Text encoding format. NOT encryption.', danger: true },
    'AES': { type: 'encrypt', emoji: '🕵️', desc: 'Symmetric encryption standard. Highly secure.', danger: false, needsKey: true },
    'RSA': { type: 'encrypt', emoji: '🕵️', desc: 'Asymmetric encryption demo.', danger: false, needsKey: true },
    'Caesar': { type: 'cipher', emoji: '🕵️', desc: 'Basic shift cipher.', danger: true, needsShift: true },
    'Vigenère': { type: 'cipher', emoji: '🕵️', desc: 'Polyalphabetic substitution.', danger: true, needsKey: true }
};

const textToBinary = (str) => str.split('').map(char => char.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');

// --- DASHBOARD COMPONENT ---
function Dashboard({ setView }) {
    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex flex-col items-center justify-center p-10 h-full animate-fade-in">
            <div className="mb-6 flex justify-center">
                <img src="/logo.png" alt="CipherNest Logo" className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl shadow-md border-4 border-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-slate-800 text-center tracking-tight">CipherNest</h1>
            <p className="text-slate-500 mb-12 text-center max-w-2xl text-lg leading-relaxed">
                Advanced cryptography visualization and security education suite. Choose a module to begin analyzing security vectors.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl">
                {[
                    { id: 'playground', icon: '💻', title: 'Playground', desc: 'Analyze text through step-by-step algorithms', color: 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-900 border' },
                    { id: 'challenge', icon: '🧠', title: 'Quizzes', desc: 'Crack hashes and climb the leaderboard', color: 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200 text-emerald-900 border' },
                    { id: 'history', icon: '📜', title: 'History Log', desc: 'Review your encryption payloads', color: 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-900 border' }
                ].map(item => (
                    <div key={item.id} onClick={() => setView(item.id)} className={`p-8 rounded-xl shadow-sm cursor-pointer hover:-translate-y-1 transition-all duration-300 ${item.color}`}>
                        <div className="text-4xl mb-4">{item.icon}</div>
                        <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                        <p className="text-sm opacity-80">{item.desc}</p>
                    </div>
                ))}
            </div>
        </motion.div>
    );
}

// --- ENCRYPTION PLAYGROUND COMPONENT ---
function Playground() {
    const [text, setText] = useState('');
    const [algoChain, setAlgoChain] = useState(['SHA-256']);
    const [action, setAction] = useState('encrypt');
    const [keyInput, setKeyInput] = useState('SECRET');
    const [shiftInput, setShiftInput] = useState(3);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const calcStrength = () => {
        if (!text) return 0;
        let score = 30 + (text.length * 2);
        const lastAlgo = algoChain[algoChain.length - 1];
        if (ALGORITHMS[lastAlgo]?.danger) score -= 20;
        if (['SHA-256', 'SHA-512', 'AES'].includes(lastAlgo)) score += 40;
        return Math.min(100, Math.max(10, score));
    };

    const handleProcess = async () => {
        if (!text) return setError('Input text required');
        setError('');
        setLoading(true);
        setResult(null);

        try {
            const res = await fetch('/api/crypto', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, algorithms: algoChain, action, key: keyInput, shift: shiftInput })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setResult(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const addAlgo = (algo) => setAlgoChain([...algoChain, algo]);
    const removeAlgo = (idx) => setAlgoChain(algoChain.filter((_, i) => i !== idx));

    const strength = calcStrength();
    const needsKey = algoChain.some(a => ALGORITHMS[a]?.needsKey);
    const needsShift = algoChain.some(a => ALGORITHMS[a]?.needsShift);

    return (
        <React.Fragment>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col lg:flex-row gap-6 h-full">

                <div className="w-full lg:w-1/3 flex flex-col gap-6">
                    {/* Input Panel */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                        <h2 className="text-sm font-bold mb-4 text-slate-700 uppercase tracking-widest flex items-center gap-2">📝 Payload Entry</h2>
                        <textarea
                            className="clean-input w-full p-3 rounded-lg h-32 text-sm text-slate-700"
                            placeholder="Type secret message or data here..."
                            value={text} onChange={(e) => setText(e.target.value)}
                        />

                        {needsKey && (
                            <div className="mt-4">
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Passphrase/Key</label>
                                <input type="text" className="clean-input w-full p-3 rounded-lg text-sm" value={keyInput} onChange={e => setKeyInput(e.target.value)} />
                            </div>
                        )}
                        {needsShift && (
                            <div className="mt-4">
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Shift Value</label>
                                <input type="number" className="clean-input w-full p-3 rounded-lg text-sm" value={shiftInput} onChange={e => setShiftInput(parseInt(e.target.value))} />
                            </div>
                        )}
                    </div>

                    {/* Chain Builder Panel */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col">
                        <h2 className="text-sm font-bold mb-4 text-slate-700 uppercase tracking-widest">⛓️ Chain Builder</h2>
                        <div className="flex flex-wrap gap-2 mb-6">
                            {Object.keys(ALGORITHMS).map(a => (
                                <button key={a} onClick={() => addAlgo(a)} className="text-xs px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-medium transition-colors shadow-sm active:scale-95">+{a}</button>
                            ))}
                        </div>

                        <div className="flex flex-col gap-2 flex-1">
                            {algoChain.map((algo, i) => (
                                <div key={i} className="flex justify-between items-center p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm shadow-sm">
                                    <span className={`font-semibold flex items-center gap-2 ${ALGORITHMS[algo].danger ? 'text-rose-600' : 'text-emerald-600'}`}>
                                        <span className="text-slate-400 font-mono text-xs">{i + 1}.</span>
                                        {ALGORITHMS[algo].emoji} {algo}
                                    </span>
                                    {algoChain.length > 1 && <button onClick={() => removeAlgo(i)} className="text-rose-400 hover:text-rose-600 text-lg font-bold w-6 h-6 flex justify-center items-center rounded-md hover:bg-rose-50 transition-colors">×</button>}
                                </div>
                            ))}
                        </div>

                        <button className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white font-bold py-3 pt-3.5 px-6 rounded-lg shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-200 w-full mt-6 flex items-center justify-center gap-2" onClick={handleProcess} disabled={loading}>
                            {loading ? 'PROCESSING...' : 'EXECUTE PROTOCOL ✅'}
                        </button>
                        {error && <p className="text-rose-500 text-xs mt-3 font-semibold text-center">{error}</p>}
                    </div>
                </div>

                <div className="w-full lg:w-2/3 flex flex-col gap-6">

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex gap-4 items-center justify-between">
                        <div className="flex-1 max-w-sm">
                            <h3 className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Entropy Strength</h3>
                            <div className="flex items-center gap-3 mt-1">
                                <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                                    <div className="h-full transition-all duration-500 rounded-full" style={{ width: `${strength}%`, backgroundColor: strength < 30 ? '#f43f5e' : strength < 70 ? '#f59e0b' : '#10b981' }}></div>
                                </div>
                                <span className="text-xs font-bold text-slate-700">{strength}%</span>
                            </div>
                        </div>
                        {ALGORITHMS[algoChain[algoChain.length - 1]]?.danger && (
                            <div className="text-xs text-rose-600 border border-rose-200 bg-rose-50 px-4 py-2 rounded-lg font-medium shadow-sm flex items-center gap-2">
                                ⚠️ Weak algorithm selected
                            </div>
                        )}
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex-1 relative overflow-auto">
                        <h2 className="text-sm font-bold mb-6 text-slate-700 uppercase tracking-widest border-b border-slate-100 pb-3 flex items-center gap-2">⚙️ Execution Log</h2>

                        {!result && !loading && (
                            <div className="flex flex-col items-center justify-center h-48 opacity-50 text-slate-400">
                                <div className="text-4xl mb-3">📡</div>
                                <span className="text-sm font-medium">Awaiting payload execution...</span>
                            </div>
                        )}

                        <AnimatePresence>
                            {loading && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-slate-500 text-sm mb-4 space-y-2 font-mono bg-slate-50 p-6 rounded-lg border border-slate-200">
                                    <p className="flex items-center gap-2"><span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span> Analyzing input bytes...</p>
                                    <p className="flex items-center gap-2"><span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span> Extracting binary representation...</p>
                                    <p className="text-xs break-all opacity-60 pl-4 py-2">{textToBinary(text.slice(0, 50))}...</p>
                                    <p className="flex items-center gap-2"><span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></span> Applying transformations...</p>
                                </motion.div>
                            )}

                            {result && !loading && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm">
                                    <div className="mb-6 text-xs text-slate-500 flex justify-between border-b border-slate-100 pb-3 font-semibold">
                                        <span className="text-emerald-600 flex items-center gap-1">✅ Status: SUCCESS</span>
                                        <span>Time: <span className="text-slate-800">{result.time_ms}ms</span></span>
                                    </div>

                                    {result.chain.map((step, idx) => (
                                        <div key={idx} className="mb-6">
                                            <p className="text-slate-600 font-semibold mb-2 flex items-center gap-2 text-xs uppercase tracking-wider">
                                                <span className="bg-slate-200 text-slate-600 w-5 h-5 rounded-full flex items-center justify-center">{idx + 1}</span>
                                                {step.algorithm} Output
                                            </p>
                                            <div className="bg-slate-50 p-4 rounded-lg font-mono text-sm break-all border border-slate-200 text-slate-700 shadow-inner">
                                                {step.output}
                                            </div>
                                        </div>
                                    ))}

                                    <div className="mt-8 bg-emerald-50 p-5 rounded-xl border border-emerald-100 shadow-sm relative">
                                        <p className="text-emerald-800 mb-2 font-bold uppercase tracking-wider text-xs">🏁 Final Output</p>
                                        <textarea readOnly className="clean-input w-full p-4 rounded-lg h-32 break-all font-mono text-sm bg-white border-emerald-200 text-slate-800" value={result.result} />
                                        <button onClick={() => navigator.clipboard.writeText(result.result)} className="absolute top-4 right-4 text-xs mt-0 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg shadow-sm transition-colors flex items-center gap-1">📋 COPY</button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                </div>
            </motion.div>
        </React.Fragment>
    );
}

// --- CHALLENGE COMPONENT ---
function ChallengeCard({ challenge, user }) {
    const [guess, setGuess] = useState('');
    const [msg, setMsg] = useState(null);

    const submitGuess = async () => {
        if (!guess) return;
        const res = await fetch('/api/challenge/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ challenge_id: challenge.id, guess, username: user })
        });
        const data = await res.json();
        setMsg(data);
    };

    return (
        <div className="bg-white p-6 border border-slate-200 shadow-sm rounded-xl hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                    {ALGORITHMS[challenge.algorithm] ? ALGORITHMS[challenge.algorithm].emoji : '🎯'} {challenge.name}
                </h3>
                <span className="text-xs bg-amber-50 text-amber-700 font-bold px-3 py-1 rounded-full border border-amber-200 shadow-sm flex items-center gap-1">
                    ⭐ {challenge.points} PTS
                </span>
            </div>
            <p className="text-sm text-slate-600 mb-5 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">{challenge.description}</p>

            <div className="p-4 bg-slate-100 rounded-lg border border-slate-200 break-all text-sm mb-6 font-mono text-slate-700 shadow-inner select-all">
                {challenge.target_hash}
            </div>

            <div className="flex gap-2 relative">
                <input type="text" className={`clean-input flex-1 p-3 rounded-lg text-sm font-medium ${msg?.success ? 'border-emerald-400 bg-emerald-50' : msg?.success === false ? 'border-rose-400 bg-rose-50' : ''}`} placeholder="Enter your decoded answer..." value={guess} onChange={e => { setGuess(e.target.value); setMsg(null); }} />
                <button className="bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-500 hover:to-teal-600 text-white px-5 py-3 rounded-lg font-bold text-sm shadow-sm transition-all hover:scale-[1.02] flex items-center gap-2" onClick={submitGuess}>
                    SUBMIT ✅
                </button>
            </div>

            <AnimatePresence>
                {msg && (
                    <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className={`mt-3 text-sm font-bold flex items-center gap-2 ${msg.success ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {msg.success ? `✅ ${msg.message}` : `❌ ${msg.message}`}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    );
}

function Leaderboard() {
    const [leaderboard, setLeaderboard] = useState([]);
    useEffect(() => {
        fetch('/api/leaderboard')
            .then(r => r.json())
            .then(data => setLeaderboard(Array.isArray(data) ? data : []))
            .catch(() => setLeaderboard([]));
    }, []);
    return (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm col-span-1 lg:col-span-3 mt-8">
            <h3 className="text-sm font-bold mb-6 text-slate-700 uppercase tracking-widest flex items-center gap-2 border-b border-slate-100 pb-3">🏆 Global Rankings</h3>
            <div className="flex flex-col gap-3">
                {leaderboard.length === 0 && <p className="text-sm text-slate-500 p-4text-center">No agents ranked yet.</p>}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {leaderboard.map((u, i) => (
                        <div key={i} className={`flex justify-between items-center p-4 rounded-lg border shadow-sm ${i === 0 ? 'bg-amber-50 border-amber-200' : i === 1 ? 'bg-slate-50 border-slate-200' : i === 2 ? 'bg-orange-50 border-orange-200' : 'bg-white border-slate-100'}`}>
                            <span className="font-bold text-slate-700 flex items-center gap-2">
                                <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs text-white ${i === 0 ? 'bg-amber-400' : i === 1 ? 'bg-slate-400' : i === 2 ? 'bg-orange-400' : 'bg-slate-300'}`}>{i + 1}</span>
                                {u.username}
                            </span>
                            <span className="font-bold text-emerald-600 flex items-center gap-1">⭐ {u.score}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function ChallengeMode({ user, setUser }) {
    const [challenges, setChallenges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [nameInput, setNameInput] = useState('');
    const [selectedQuiz, setSelectedQuiz] = useState(null);

    useEffect(() => {
        fetch('/api/challenges')
            .then(r => r.json())
            .then(data => {
                setChallenges(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(() => {
                setChallenges([]);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="text-indigo-600 font-bold p-12 flex justify-center items-center h-full animate-pulse text-lg">Loading Training Modules... 📡</div>;

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center p-12 mt-12 bg-white max-w-lg mx-auto rounded-2xl shadow-sm border border-slate-200 animate-fade-in">
                <div className="text-6xl mb-6">🕵️</div>
                <h2 className="text-2xl text-slate-800 mb-3 font-bold tracking-tight text-center">Agent Registration</h2>
                <p className="text-slate-500 mb-8 text-center leading-relaxed">To access the Training Quizzes and compete on the Leaderboard, you must register your operational alias!</p>
                <div className="w-full relative">
                    <input type="text" className="clean-input p-4 w-full text-center rounded-xl font-bold text-lg mb-4 text-slate-800 shadow-inner" placeholder="Enter your Alias..." value={nameInput} onChange={e => setNameInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && nameInput.trim()) setUser(nameInput.trim()) }} />
                </div>
                <button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white w-full py-4 rounded-xl font-bold transition-all shadow-md hover:shadow-lg hover:-translate-y-1 tracking-widest flex justify-center items-center gap-2" onClick={() => { if (nameInput.trim()) setUser(nameInput.trim()); }}>START TRAINING 🚀</button>
            </div>
        );
    }

    const quizzes = challenges.reduce((acc, curr) => {
        if (!acc[curr.quiz_name]) acc[curr.quiz_name] = [];
        acc[curr.quiz_name].push(curr);
        return acc;
    }, {});

    if (!selectedQuiz) {
        return (
            <div className="p-4 md:p-8 max-w-6xl mx-auto animate-fade-in">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 border-b border-slate-200 pb-4 gap-4">
                    <div>
                        <h2 className="text-3xl text-slate-800 font-bold tracking-tight mb-2 flex items-center gap-3">🧠 Training Quizzes</h2>
                        <p className="text-slate-500 text-sm">Select a quiz below to begin your training. Validate hashes and climb the global ranks!</p>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-lg font-bold text-sm shadow-sm flex items-center gap-2">
                        <span>Active Agent:</span> <span className="underline decoration-2 underline-offset-2">{user}</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Object.keys(quizzes).map(quizName => (
                        <div key={quizName} className="bg-white border border-slate-200 p-8 rounded-xl shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer group relative overflow-hidden" onClick={() => setSelectedQuiz(quizName)}>
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity text-5xl">
                                🧠
                            </div>
                            <h3 className="text-lg text-slate-800 font-bold mb-3 group-hover:text-indigo-600 relative z-10 pr-12">{quizName}</h3>
                            <div className="flex items-center gap-2 text-slate-500 text-sm mb-6 relative z-10 font-medium">
                                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                                {quizzes[quizName].length} Questions Available
                            </div>
                            <button className="bg-indigo-50 text-indigo-700 font-bold px-4 py-2 rounded-lg text-sm group-hover:bg-indigo-600 group-hover:text-white transition-colors flex items-center gap-2">ENTER MODULE 🚀</button>
                        </div>
                    ))}
                </div>

                <Leaderboard />
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-200 pb-6 mb-8 sticky top-0 bg-white/95 backdrop-blur z-10 pt-4">
                <h2 className="text-2xl text-slate-800 font-bold tracking-tight flex items-center gap-3">🧠 {selectedQuiz}</h2>
                <button className="text-sm text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-lg transition-colors font-medium border border-slate-200 flex items-center gap-2 shadow-sm" onClick={() => setSelectedQuiz(null)}>⬅️ BACK TO MODULES</button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {quizzes[selectedQuiz].map(c => (
                    <ChallengeCard key={c.id} challenge={c} user={user} />
                ))}
            </div>
        </div>
    );
}

// --- HISTORY COMPONENT ---
function HistoryDashboard() {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        fetch('/api/history')
            .then(r => r.json())
            .then(data => setHistory(Array.isArray(data) ? data : []))
            .catch(() => setHistory([]));
    }, []);

    const clearHistory = async () => {
        if (!window.confirm("Are you sure you want to clear all operational logs?")) return;
        try {
            await fetch('/api/history/clear', { method: 'DELETE' });
            setHistory([]);
        } catch (e) { console.error(e); }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white border border-slate-200 p-8 rounded-xl shadow-sm h-full flex flex-col font-sans max-w-6xl mx-auto w-full">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 border-b border-slate-100 pb-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">📜 Operational History</h2>
                    <p className="text-slate-500 text-sm mt-1">Review your recent encryptions and payload hashes.</p>
                </div>
                <button onClick={clearHistory} className="bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white border border-rose-200 px-5 py-2.5 rounded-lg transition-colors font-bold text-sm shadow-sm flex items-center gap-2 whitespace-nowrap">🗑️ Clear History</button>
            </div>

            <div className="overflow-auto flex-1 bg-slate-50 rounded-xl border border-slate-200 shadow-inner">
                <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-slate-100 text-slate-600 sticky top-0 border-b border-slate-200 shadow-sm z-10">
                        <tr>
                            <th className="p-4 font-bold tracking-wide">TIME</th>
                            <th className="p-4 w-1/4 font-bold tracking-wide">ALGORITHM</th>
                            <th className="p-4 font-bold tracking-wide">INPUT PAYLOAD</th>
                            <th className="p-4 w-1/3 font-bold tracking-wide">FINAL OUTPUT</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white">
                        {history.map(row => (
                            <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                <td className="p-4 text-slate-500 font-mono text-xs font-medium">{row.timestamp.split(' ')[1]}</td>
                                <td className="p-4">
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold leading-5 bg-indigo-50 text-indigo-700 border border-indigo-100">
                                        {ALGORITHMS[row.algorithm] ? ALGORITHMS[row.algorithm].emoji : '⚙️'} {row.algorithm}
                                    </span>
                                </td>
                                <td className="p-4 text-slate-700 font-medium truncate max-w-[200px]" title={row.input_text}>{row.input_text}</td>
                                <td className="p-4">
                                    <div className="bg-slate-100 p-2 rounded border border-slate-200 font-mono text-xs text-slate-600 truncate max-w-[250px]" title={row.output_text}>
                                        {row.output_text}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {history.length === 0 && <tr><td colSpan="4" className="text-center p-12 text-slate-500 font-medium bg-white">No historical logs found in the database.</td></tr>}
                    </tbody>
                </table>
            </div>
        </motion.div>
    );
}

// --- MAIN WRAPPER ---
const NavItem = ({ icon, text, view, currentView, setView }) => (
    <button onClick={() => setView(view)} className={`flex flex-col sm:flex-row items-center gap-1 sm:gap-2 px-4 py-3 sm:py-2.5 rounded-lg transition-all font-semibold text-sm ${currentView === view ? 'bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50 border border-transparent'}`}>
        <span className="text-lg sm:text-base">{icon}</span> <span className="hidden sm:inline">{text}</span>
    </button>
);

function Navbar({ view, setView, user }) {
    return (
        <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
                <div className="flex items-center gap-3 font-bold text-xl cursor-pointer text-slate-800 tracking-tight hover:opacity-80 transition-opacity" onClick={() => setView('dashboard')}>
                    <img src="/logo.png" alt="Logo" className="h-8 w-8 rounded drop-shadow-sm" />
                    <span className="bg-gradient-to-br from-indigo-500 to-purple-600 text-transparent bg-clip-text hidden sm:inline">CipherNest</span>
                </div>

                <div className="flex gap-1 md:gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                    <NavItem icon="🏠" text="Home" view="dashboard" currentView={view} setView={setView} />
                    <NavItem icon="💻" text="Playground" view="playground" currentView={view} setView={setView} />
                    <NavItem icon="🧠" text="Quizzes" view="challenge" currentView={view} setView={setView} />
                    <NavItem icon="📜" text="History" view="history" currentView={view} setView={setView} />
                </div>

                <div className="hidden lg:flex items-center gap-2 text-xs font-bold text-slate-500 bg-slate-50 border border-slate-200 px-4 py-2 rounded-full shadow-inner">
                    <span className={`w-2.5 h-2.5 rounded-full ${user ? 'bg-emerald-400' : 'bg-slate-300'}`}></span>
                    {user ? `Agent ${user}` : `Not Registered`}
                </div>
            </div>
        </nav>
    );
}

function App() {
    const [view, setView] = useState('dashboard');
    const [user, setUser] = useState('');

    return (
        <div className="min-h-screen flex flex-col font-sans bg-slate-50 text-slate-800">
            <Navbar view={view} setView={setView} user={user} />
            <main className="flex-1 p-4 md:p-8 relative max-w-[1400px] mx-auto w-full">
                <AnimatePresence mode="wait">
                    {view === 'dashboard' && <Dashboard key="dashboard" setView={setView} />}
                    {view === 'playground' && <Playground key="playground" />}
                    {view === 'challenge' && <ChallengeMode key="challenge" user={user} setUser={setUser} />}
                    {view === 'history' && <HistoryDashboard key="history" />}
                </AnimatePresence>
            </main>
        </div>
    );
}

// Render app to DOM
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
