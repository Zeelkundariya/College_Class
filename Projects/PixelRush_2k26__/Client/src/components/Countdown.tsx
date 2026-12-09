import React, { useState, useEffect, createContext, useContext } from 'react';
import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import { api, getSocketUrl } from '../services/api';

// Target fallback: 5 October 2026, 10:00:00 IST (UTC+05:30)
const DEFAULT_TARGET_DATE = '2026-10-05T10:00:00+05:30';

const getEffectiveTarget = (targetStr?: string): string => {
  if (!targetStr) return DEFAULT_TARGET_DATE;
  const targetTime = new Date(targetStr).getTime();
  if (isNaN(targetTime)) return DEFAULT_TARGET_DATE;
  // If target from server has already elapsed, but default event date is still in the future,
  // fallback to the default event date so the countdown doesn't prematurely show "Live".
  const defaultTime = new Date(DEFAULT_TARGET_DATE).getTime();
  if (targetTime <= Date.now() && defaultTime > Date.now()) {
    return DEFAULT_TARGET_DATE;
  }
  return targetStr;
};

interface TimeLeft {
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
  displayDays: number;
  displayHours: number;
  displayMinutes: number;
  displaySeconds: number;
  isLive: boolean;
}

const calculateTimeLeft = (targetStr: string = DEFAULT_TARGET_DATE): TimeLeft => {
  const effective = getEffectiveTarget(targetStr);
  const targetDate = new Date(effective);
  const validTarget = isNaN(targetDate.getTime()) ? new Date(DEFAULT_TARGET_DATE) : targetDate;
  const difference = validTarget.getTime() - new Date().getTime();

  if (difference <= 0) {
    return {
      totalDays: 0,
      totalHours: 0,
      totalMinutes: 0,
      totalSeconds: 0,
      displayDays: 0,
      displayHours: 0,
      displayMinutes: 0,
      displaySeconds: 0,
      isLive: true,
    };
  }

  const totalSeconds = Math.floor(difference / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const totalDays = Math.floor(totalHours / 24);

  const displayDays = totalDays;
  const displayHours = totalHours % 24;
  const displayMinutes = totalMinutes % 60;
  const displaySeconds = totalSeconds % 60;

  return {
    totalDays,
    totalHours,
    totalMinutes,
    totalSeconds,
    displayDays,
    displayHours,
    displayMinutes,
    displaySeconds,
    isLive: false,
  };
};

// Context so Navbar and all components read live backend-operated state
interface CountdownContextType {
  isLive: boolean;
  registrationsOpen: boolean;
  countdownTarget: string;
}

const CountdownContext = createContext<CountdownContextType>({
  isLive: false,
  registrationsOpen: false,
  countdownTarget: DEFAULT_TARGET_DATE,
});

export const useCountdownStatus = () => useContext(CountdownContext);

export const CountdownProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [registrationsOpen, setRegistrationsOpen] = useState<boolean>(false);
  const [countdownTarget, setCountdownTarget] = useState<string>(DEFAULT_TARGET_DATE);
  const [isLive, setIsLive] = useState<boolean>(false);

  // Sync with backend API and Socket.io in real-time
  useEffect(() => {
    let mounted = true;

    const fetchPhases = async () => {
      try {
        const data = await api.getPublicPhases();
        if (!mounted || !data) return;
        if (data.registrationsOpen !== undefined) {
          setRegistrationsOpen(Boolean(data.registrationsOpen));
        }
        if (data.countdownTarget) {
          setCountdownTarget(getEffectiveTarget(data.countdownTarget));
        }
      } catch (err) {
        // graceful fallback
      }
    };

    fetchPhases();
    const pollInterval = setInterval(fetchPhases, 8000); // 8s polling backup

    let socket: Socket | null = null;
    try {
      socket = io(getSocketUrl(), { transports: ['polling', 'websocket'], upgrade: true });
      socket.on('phases:updated', (phases: any) => {
        if (!mounted || !phases) return;
        if (phases.registrationsOpen !== undefined) {
          setRegistrationsOpen(Boolean(phases.registrationsOpen));
        }
        if (phases.countdownTarget) {
          setCountdownTarget(getEffectiveTarget(phases.countdownTarget));
        }
      });
    } catch {
      // socket fallback
    }

    return () => {
      mounted = false;
      clearInterval(pollInterval);
      socket?.disconnect();
    };
  }, []);

  // Update isLive ONLY when countdown target has actually elapsed (not registrationsOpen)
  useEffect(() => {
    const checkLive = () => {
      const effective = getEffectiveTarget(countdownTarget);
      const targetTime = new Date(effective).getTime();
      const hasElapsed = !isNaN(targetTime) && targetTime <= Date.now();
      setIsLive(Boolean(hasElapsed));
    };

    checkLive();
    const timer = setInterval(checkLive, 1000);
    return () => clearInterval(timer);
  }, [countdownTarget]);

  return (
    <CountdownContext.Provider value={{ isLive, registrationsOpen, countdownTarget }}>
      {children}
    </CountdownContext.Provider>
  );
};

export const Countdown: React.FC = () => {
  const { countdownTarget } = useCountdownStatus();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft(countdownTarget));

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(countdownTarget));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdownTarget]);

  const pad = (n: number) => String(n).padStart(2, '0');

  const digitBlockStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
  };

  const digitValueStyle: React.CSSProperties = {
    fontFamily: 'var(--mc-font)',
    fontSize: 'clamp(36px, 6vw, 68px)',
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: '0.02em',
    color: 'var(--text-primary)',
    background: 'transparent',
    border: 'none',
    padding: '0 4px',
    textAlign: 'center' as const,
    position: 'relative' as const,
    textShadow: '3px 3px 0px #000000',
  };

  const digitLabelStyle: React.CSSProperties = {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    fontWeight: 700,
    color: 'var(--text-muted)',
    letterSpacing: '0.14em',
    textTransform: 'uppercase' as const,
    marginTop: '10px',
  };

  const separatorStyle: React.CSSProperties = {
    fontFamily: 'var(--mc-font)',
    fontSize: 'clamp(28px, 4.5vw, 52px)',
    fontWeight: 700,
    color: 'var(--mc-gold, #FFAA00)',
    lineHeight: 1,
    alignSelf: 'center',
    padding: '0 4px',
    textShadow: '2px 2px 0px #000000',
  };

  return (
    <section
      id="countdown"
      style={{
        padding: '130px 0 140px',
        borderBottom: '1px solid var(--border)',
        background: 'transparent',
        position: 'relative',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
          }}
        >
          {/* Section meta tag */}
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--accent-amber)',
              letterSpacing: '0.1em',
              fontWeight: 700,
              marginBottom: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                background: timeLeft.isLive ? '#10B981' : 'var(--accent-amber)',
                display: 'inline-block',
                borderRadius: '1px',
                boxShadow: timeLeft.isLive ? '0 0 8px #10B981' : '0 0 8px var(--accent-amber)',
              }}
            />
            {timeLeft.isLive ? '02 // EVENT STATUS (ACTIVE)' : '02 // EVENT COUNTDOWN (05 OCT 2026)'}
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(24px, 3.8vw, 38px)',
              fontWeight: 800,
              color: 'var(--text-primary)',
              marginBottom: '36px',
              letterSpacing: '-0.02em',
              lineHeight: 1.25,
            }}
          >
            {timeLeft.isLive ? 'Status' : 'PixelRush will be live in ...'}
          </h2>

          {timeLeft.isLive ? (
            <div
              style={{
                fontFamily: 'var(--mc-font)',
                fontSize: 'clamp(32px, 5.5vw, 64px)',
                fontWeight: 700,
                color: 'var(--mc-gold, #FFAA00)',
                letterSpacing: '0.02em',
                lineHeight: 1.2,
                textShadow: '3px 3px 0px #000000',
              }}
            >
              PixelRush is live.
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 'clamp(12px, 2.5vw, 24px)',
              }}
            >
              {/* DAYS */}
              <div style={digitBlockStyle}>
                <div style={{
                  ...digitValueStyle,
                  color: 'var(--mc-gold, #FFAA00)',
                }}>
                  {pad(timeLeft.displayDays)}
                </div>
                <span style={digitLabelStyle}>Days</span>
              </div>

              <span style={separatorStyle}>:</span>

              {/* HOURS */}
              <div style={digitBlockStyle}>
                <div style={digitValueStyle}>
                  {pad(timeLeft.displayHours)}
                </div>
                <span style={digitLabelStyle}>Hours</span>
              </div>

              <span style={separatorStyle}>:</span>

              {/* MINUTES */}
              <div style={digitBlockStyle}>
                <div style={digitValueStyle}>
                  {pad(timeLeft.displayMinutes)}
                </div>
                <span style={digitLabelStyle}>Minutes</span>
              </div>

              <span style={separatorStyle}>:</span>

              {/* SECONDS */}
              <div style={digitBlockStyle}>
                <div style={{
                  ...digitValueStyle,
                  color: 'var(--mc-aqua, #55FFFF)',
                }}>
                  {pad(timeLeft.displaySeconds)}
                </div>
                <span style={digitLabelStyle}>Seconds</span>
              </div>
            </div>
          )}

          {/* Total hours readout */}
          {!timeLeft.isLive && (
            <div
              style={{
                marginTop: '32px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '20px',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                color: 'var(--text-muted)',
              }}
            >
              <span>
                TOTAL: <strong style={{ color: 'var(--accent-amber)' }}>{timeLeft.totalHours.toLocaleString()}</strong> HRS
              </span>
              <span style={{ color: 'var(--border-strong)' }}>|</span>
              <span>
                <strong style={{ color: 'var(--accent-amber)' }}>{timeLeft.totalMinutes.toLocaleString()}</strong> MIN
              </span>
              <span style={{ color: 'var(--border-strong)' }}>|</span>
              <span>
                <strong style={{ color: 'var(--accent-cyan)' }}>{timeLeft.totalSeconds.toLocaleString()}</strong> SEC
              </span>
            </div>
          )}

          {/* Technical drafting metadata line */}
          <div
            style={{
              marginTop: '32px',
              paddingTop: '16px',
              borderTop: '1px dashed var(--border)',
              width: '100%',
              maxWidth: '700px',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              color: 'var(--text-muted)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '24px',
              letterSpacing: '0.06em',
            }}
          >
            <span>SCHEDULE: 05 OCT 2026, 10:00 AM IST</span>
            <span>VENUE: CODINGGITA CAMPUS</span>
          </div>
        </div>
      </div>

      {/* Pulse animation for seconds indicator */}
      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </section>
  );
};
