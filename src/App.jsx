import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { gsap } from "gsap";
import {
  ArrowLeft, ArrowRight, AudioLines, Flower2, Gift, Heart,
  Music2, Volume2, VolumeX, Stars, Sparkles, Orbit, Star
} from "lucide-react";

const messages = [
  "نتمنالك نهار زين، فيه راحة وفرحة وضحكة من القلب.",
  "ما تنسايش بلي راكي إنسانة مميزة وتستاهلي كل خير.",
  "حتى أبسط الحوايج يقدرو يجيبو فرحة كبيرة. ابتسمي!",
  "ربي يفتحلك بيبان الخير والنجاح وين ما تكوني.",
  "خلي قلبك ديما خفيف، وأيامك عامرة بالحوايج الملاح."
];

const letter = "أمل، حبيت نحضّرلك هاذ المفاجأة الصغيرة باش نرسم ابتسامة على وجهك. حتى لو كل واحد في بلاد، نتمنى هاذ الهدية توصلك وتفرحك. راكي إنسانة تستاهل التقدير وكل حاجة مليحة. نتمنالك أيام هانية، نجاح، وراحة البال. خليك ديما مميزة كيما راكي. 💗";

// One calm melody plays continuously throughout the whole experience.
const calmMelody = {
  notes: [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23],
  tempo: 760
};

function AmbientDecor() {
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <div className="sun-glow glow-a" />
      <div className="sun-glow glow-b" />
      <div className="floating-petals" aria-hidden="true">
        {Array.from({ length: 17 }, (_, i) => (
          <span key={i} style={{
            left: `${(i * 29 + 7) % 100}%`,
            animationDelay: `${(i % 7) * -2.1}s`,
            animationDuration: `${13 + (i % 6) * 2}s`,
            "--tilt": `${(i % 2 ? 1 : -1) * (18 + i * 3)}deg`
          }}>✿</span>
        ))}
      </div>
    </>
  );
}

function GiftFlower({ blooming }) {
  return (
    <div className={`flower-scene ${blooming ? "blooming" : ""}`}>
      <div className="gift-shadow" />
      <div className="flower-stem" />
      <div className="leaf leaf-left" />
      <div className="leaf leaf-right" />
      <div className="flower-head">
        {Array.from({ length: 8 }, (_, i) => <i key={i} style={{ "--petal": i }} />)}
        <b />
      </div>
      <div className="gift-lid"><span /></div>
      <div className="gift-box-body"><span className="gift-ribbon" /></div>
      <div className="gift-bow bow-one" />
      <div className="gift-bow bow-two" />
      {blooming && <div className="flower-sparkles"><span>✦</span><span>✧</span><span>✦</span><span>·</span></div>}
    </div>
  );
}

function useSoftMusic() {
  const audioRef = useRef({ ctx: null, master: null, timer: null, index: 0 });
  const [playing, setPlaying] = useState(false);

  const playNextNote = () => {
    const audio = audioRef.current;
    const ctx = audio.ctx;
    if (!ctx || ctx.state !== "running" || !audio.master) return;

    const now = ctx.currentTime;
    const frequency = calmMelody.notes[audio.index % calmMelody.notes.length];
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const shimmer = ctx.createOscillator();
    const shimmerGain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, now);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.105, now + 0.16);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
    osc.connect(env);
    env.connect(audio.master);
    osc.start(now);
    osc.stop(now + 1.4);

    shimmer.type = "sine";
    shimmer.frequency.setValueAtTime(frequency * 2, now);
    shimmerGain.gain.setValueAtTime(0.0001, now);
    shimmerGain.gain.exponentialRampToValueAtTime(0.012, now + 0.12);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(audio.master);
    shimmer.start(now);
    shimmer.stop(now + 0.95);

    audio.index += 1;
  };

  const start = async () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;

    const audio = audioRef.current;
    if (!audio.ctx || audio.ctx.state === "closed") {
      audio.ctx = new AudioContextClass();
      const lowpass = audio.ctx.createBiquadFilter();
      lowpass.type = "lowpass";
      lowpass.frequency.value = 1700;
      audio.master = audio.ctx.createGain();
      audio.master.gain.value = 0.0001;
      lowpass.connect(audio.master);
      audio.master.connect(audio.ctx.destination);
    }

    await audio.ctx.resume();
    if (audio.ctx.state !== "running") return false;
    audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
    audio.master.gain.setTargetAtTime(0.72, audio.ctx.currentTime, 0.7);

    if (!audio.timer) {
      playNextNote();
      audio.timer = window.setInterval(playNextNote, calmMelody.tempo);
    }
    setPlaying(true);
    return true;
  };

  const pause = () => {
    const audio = audioRef.current;
    if (audio.timer) window.clearInterval(audio.timer);
    audio.timer = null;
    if (audio.master && audio.ctx) {
      audio.master.gain.setTargetAtTime(0.0001, audio.ctx.currentTime, 0.12);
    }
    setPlaying(false);
  };

  const toggle = async () => {
    if (playing) {
      pause();
      return;
    }
    try {
      await start();
    } catch (error) {
      console.info("Audio autoplay/playback was blocked by the browser.", error);
      setPlaying(false);
    }
  };

  // Try autoplay on entry. Browsers may require the visitor's first tap/click.
  useEffect(() => {
    let mounted = true;
    start().then((ok) => {
      if (mounted && !ok) setPlaying(false);
    }).catch(() => {
      if (mounted) setPlaying(false);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => () => {
    const audio = audioRef.current;
    if (audio.timer) window.clearInterval(audio.timer);
    if (audio.ctx && audio.ctx.state !== "closed") audio.ctx.close();
  }, []);

  return { playing, toggle };
}

function WishOrbit() {
  const [wish, setWish] = useState(false);
  const [star, setStar] = useState(0);
  const wishes = [
    "أمنياتك الزينة تلقى طريقها ليك، وحدة بوحدة. ✨",
    "ربي يكتبلك فرحة كبيرة تفوت كل توقعاتك. 🌙",
    "كل طريق تمشيه يقرّبك لحاجة تتمنايها. 💫"
  ];

  return (
    <div className="orbit-experience">
      <div className="orbit-art">
        <svg viewBox="0 0 560 245" role="img" aria-label="مسار نجمة بين صديقين">
          <defs>
            <linearGradient id="orbitLine" x1="0" x2="1">
              <stop offset="0%" stopColor="#f18cab" />
              <stop offset="100%" stopColor="#f4c978" />
            </linearGradient>
            <filter id="softGlow"><feGaussianBlur stdDeviation="5" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          <path d="M65 165 Q280 -25 495 165" fill="none" stroke="url(#orbitLine)" strokeWidth="2.5" strokeDasharray="7 10" opacity=".8" />
          <circle cx="65" cy="165" r="11" fill="#ef83a5" filter="url(#softGlow)" />
          <circle cx="495" cy="165" r="11" fill="#f2c878" filter="url(#softGlow)" />
          <circle cx="280" cy="49" r="9" fill="#fff0b7" filter="url(#softGlow)" className="orbit-star" />
          <text x="65" y="205" textAnchor="middle">أنا</text>
          <text x="495" y="205" textAnchor="middle">نتي</text>
          <text x="280" y="229" textAnchor="middle" className="orbit-caption">حتى لو بعاد، الدعوات الزينة توصل</text>
        </svg>
        <div className="orbit-dust dust-one">✦</div>
        <div className="orbit-dust dust-two">✧</div>
        <div className="orbit-dust dust-three">·</div>
      </div>
      <p className="orbit-hint">اختاري نجمة وتمنّي أمنية في قلبك</p>
      <button className={`wish-button ${wish ? "wished" : ""}`} onClick={() => { setWish(true); setStar((s) => (s + 1) % wishes.length); }}>
        <Star size={17} fill="currentColor" /> {wish ? "أمنيتك راهي في الطريق" : "تمنّي أمنية لنجمتك"}
      </button>
      <AnimatePresence mode="wait">
        {wish && <motion.p className="wish-result" key={star}
          initial={{ opacity: 0, y: 12, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: .45 }}>{wishes[star]}</motion.p>}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  const [step, setStep] = useState(0);
  const [bloomed, setBloomed] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const sceneRef = useRef(null);
  const { playing, toggle } = useSoftMusic();

  useEffect(() => {
    if (sceneRef.current) {
      gsap.fromTo(sceneRef.current, { opacity: 0, y: 18, scale: .985 }, {
        opacity: 1, y: 0, scale: 1, duration: .8, ease: "power3.out"
      });
    }
  }, [step]);

  const next = () => {
    setBloomed(false);
    setStep((s) => Math.min(s + 1, 5));
  };
  const back = () => {
    setBloomed(false);
    setStep((s) => Math.max(s - 1, 0));
  };

  return (
    <main className="app">
      <AmbientDecor />
      <header className="topbar">
        <div className="brand"><span className="brand-icon"><Flower2 size={17} /></span><span>little <b>surprise</b></span></div>
        <button className={`music-toggle ${playing ? "is-playing" : ""}`} onClick={toggle}>
          {playing ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span>{playing ? "حبسي الموسيقى" : "شغّلي الموسيقى"}</span>
          {playing && <AudioLines size={15} className="audio-wave" />}
        </button>
      </header>

      <section className="content" ref={sceneRef}>
        <div className="overline"><span /> هدية صغيرة معمولة بمحبة <span /></div>
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div className="scene-card welcome" key="welcome"
              initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }} transition={{ duration: .45 }}>
              <div className="sun-icon"><Stars size={34} strokeWidth={1.3} /></div>
              <p className="kicker">يا أمل، هاذي حاجة صغيرة ليك</p>
              <h1>مرحبا <span>أمل</span></h1>
              <p className="intro">حضّرتلك مفاجأة صغيرة، نتمنى تدخل الفرحة لقلبك وتخلّي نهارك أحلى.</p>
              <div className="heart-divider"><span /><Heart size={14} fill="currentColor" /><span /></div>
              <button className="main-button" onClick={next}>اكتشفي المفاجأة <ArrowLeft size={17} /></button>
              <p className="under-note">A little moment, made just for you.</p>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div className="scene-card gift-scene" key="gift"
              initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -18 }} transition={{ duration: .5 }}>
              <div className="mini-icon"><Gift size={22} /></div>
              <p className="kicker">مفاجأة من القلب</p>
              <h2>واش مخبّي هاذ الصندوق؟</h2>
              <p className="subtext">اضغطي على الهدية وخلي المفاجأة تتفتح.</p>
              <button className="gift-button" onClick={() => setBloomed(true)} aria-label="افتحي الهدية">
                <GiftFlower blooming={bloomed} />
              </button>
              <AnimatePresence>
                {bloomed && (
                  <motion.div className="bloom-message"
                    initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ delay: .65, duration: .8 }}>
                    <span className="message-flower">🌷</span>
                    <p>هاذ الوردة ليك يا أمل، ونتمنى ديما تلقاي أسباب باش تبتسمي. 💗</p>
                    <small>هدية صغيرة، بصح معمولة بكل محبة.</small>
                  </motion.div>
                )}
              </AnimatePresence>
              <button className="text-link" onClick={next}>كمّلي الرحلة <ArrowLeft size={15} /></button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div className="scene-card letter-scene" key="letter"
              initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }} transition={{ duration: .45 }}>
              <div className="mini-icon"><Heart size={22} /></div>
              <p className="kicker">كلمات صغيرة ليك</p>
              <h2>رسالة من بعيد</h2>
              <article className="letter-paper">
                <div className="paper-heading"><Sparkles size={16} /> إلى أمل <Sparkles size={16} /></div>
                <p>{letter}</p>
                <div className="paper-sign">بكل التقدير <Heart size={14} fill="currentColor" /></div>
              </article>
              <button className="text-link" onClick={next}>عندي حاجة أخرى ليك <ArrowLeft size={15} /></button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div className="scene-card message-scene" key="messages"
              initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -18 }} transition={{ duration: .45 }}>
              <div className="mini-icon"><Sparkles size={22} /></div>
              <p className="kicker">شوية فرحة لنهارك</p>
              <h2>رسالة حلوة ليك</h2>
              <motion.div className="message-card" key={messageIndex}
                initial={{ opacity: 0, scale: .95, rotate: -1 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}>
                <span className="quote-open">“</span>
                <p>{messages[messageIndex]}</p>
                <span className="quote-close">✿</span>
              </motion.div>
              <button className="main-button" onClick={() => setMessageIndex((i) => (i + 1) % messages.length)}>
                رسالة أخرى <Sparkles size={16} />
              </button>
              <button className="text-link" onClick={next}>آخر مفاجأة <ArrowLeft size={15} /></button>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div className="scene-card final-scene" key="final"
              initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }} transition={{ duration: .5 }}>
              <div className="final-flower">🌼</div>
              <p className="kicker">وقبل ما تروحي...</p>
              <h2>نتمنالك أيام<br /><span>زاهية كيما الورد</span></h2>
              <p className="intro">ربي يفرح قلبك، يسهّل طريقك، ويعطيك من الخير أكثر مما تتمني. خليك ديما منوّرة يا أمل. 💗</p>
              <div className="heart-divider"><span /><Heart size={14} fill="currentColor" /><span /></div>
              <p className="signature">صديقك، من بعيد وبكل تقدير.</p>
              <button className="main-button" onClick={next}>اكتشفي آخر لمسة <Sparkles size={16} /></button>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div className="scene-card orbit-scene" key="orbit"
              initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }} transition={{ duration: .55 }}>
              <div className="mini-icon"><Orbit size={22} /></div>
              <p className="kicker">آخر مفاجأة في هاذ الرحلة</p>
              <h2>نجمة تجمع بيناتنا</h2>
              <p className="subtext">المسافة غير في الخريطة، أما الدعوة الزينة توصل.</p>
              <WishOrbit />
              <button className="text-link" onClick={() => { setStep(0); setBloomed(false); }}>عاودي الرحلة من الأول <ArrowRight size={15} /></button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="journey">
          <div className="journey-track"><span style={{ width: `${step * 20}%` }} /></div>
          <div className="journey-meta"><span>رحلتك الصغيرة</span><span>{step + 1} / 6</span></div>
          {step > 0 && <button className="back-link" onClick={back}>رجوع</button>}
        </div>
      </section>

      <footer className="footer"><span>صُنعت بابتسامة</span><Heart size={12} fill="currentColor" /><span>خصيصاً لأمل</span></footer>
    </main>
  );
}