import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export const HIJACK_SECRET_CODE = 'iampixelrushhacker';
export const HIJACK_STORAGE_KEY = 'pixelrush_hijack_unlocked';

interface HijackUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const isHijackUnlocked = (): boolean => {
  try {
    return sessionStorage.getItem(HIJACK_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

export const setHijackUnlocked = (unlocked: boolean): void => {
  try {
    if (unlocked) {
      sessionStorage.setItem(HIJACK_STORAGE_KEY, 'true');
    } else {
      sessionStorage.removeItem(HIJACK_STORAGE_KEY);
    }
  } catch {
    // Ignore storage issues
  }
};

export const HijackUnlockModal: React.FC<HijackUnlockModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [code, setCode] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isShaking, setIsShaking] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setCode('');
      setError('');
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim();

    if (cleanCode === HIJACK_SECRET_CODE) {
      setHijackUnlocked(true);
      setError('');
      onClose();
      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/pixelmasters/hijacking');
      }
    } else {
      setError('ACCESS DENIED: Invalid Security Clearance Code');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10, 10, 15, 0.75)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'fadeIn 0.2s ease-out',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#0F172A',
          border: '1px solid #1E293B',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '460px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 30px rgba(234, 88, 12, 0.15)',
          overflow: 'hidden',
          color: '#F8FAFC',
          animation: isShaking ? 'shake 0.4s ease-in-out' : 'scaleIn 0.2s ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Banner */}
        <div
          style={{
            background: 'linear-gradient(90deg, #1E1B4B 0%, #0F172A 100%)',
            borderBottom: '1px solid #334155',
            padding: '18px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(234, 88, 12, 0.15)',
                border: '1px solid rgba(234, 88, 12, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#EA580C',
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <div>
              <div
                style={{
                  fontFamily: 'var(--font-mono, monospace)',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#F97316',
                  letterSpacing: '0.06em',
                }}
              >
                SECURITY PROTOCOL // RESTRICTED
              </div>
              <div style={{ fontSize: '11px', color: '#94A3B8' }}>
                Level 5 Infiltration Authorization
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#64748B',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#F8FAFC')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#64748B')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Modal Form Content */}
        <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
          <div style={{ marginBottom: '20px' }}>
            <p
              style={{
                fontSize: '13px',
                color: '#CBD5E1',
                lineHeight: 1.5,
                margin: '0 0 16px 0',
              }}
            >
              Access to the <strong>Hijacking Command Nexus</strong> requires a valid authorization passkey. Enter the bypass code below to proceed:
            </p>

            <div style={{ position: 'relative' }}>
              <input
                ref={inputRef}
                type={showPassword ? 'text' : 'password'}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter bypass passcode..."
                autoComplete="off"
                spellCheck="false"
                style={{
                  width: '100%',
                  padding: '12px 42px 12px 14px',
                  background: '#020617',
                  border: error ? '1px solid #EF4444' : '1px solid #334155',
                  borderRadius: '10px',
                  color: '#38BDF8',
                  fontFamily: 'var(--font-mono, monospace)',
                  fontSize: '14px',
                  letterSpacing: showPassword ? 'normal' : '0.1em',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                }}
                onFocus={(e) => {
                  if (!error) e.target.style.borderColor = '#38BDF8';
                  e.target.style.boxShadow = '0 0 0 2px rgba(56, 189, 248, 0.2)';
                }}
                onBlur={(e) => {
                  if (!error) e.target.style.borderColor = '#334155';
                  e.target.style.boxShadow = 'none';
                }}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            {error && (
              <div
                style={{
                  marginTop: '10px',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono, monospace)',
                  color: '#EF4444',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 16px',
                background: '#1E293B',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#94A3B8',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#334155';
                e.currentTarget.style.color = '#F8FAFC';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#1E293B';
                e.currentTarget.style.color = '#94A3B8';
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              style={{
                padding: '10px 20px',
                background: '#EA580C',
                border: '1px solid #F97316',
                borderRadius: '8px',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 700,
                fontFamily: 'var(--font-mono, monospace)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.15s ease',
                boxShadow: '0 0 15px rgba(234, 88, 12, 0.4)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#C2410C';
                e.currentTarget.style.boxShadow = '0 0 20px rgba(234, 88, 12, 0.6)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#EA580C';
                e.currentTarget.style.boxShadow = '0 0 15px rgba(234, 88, 12, 0.4)';
              }}
            >
              <span>ACCESS HIJACKING</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-8px); }
          40%, 80% { transform: translateX(8px); }
        }
      `}</style>
    </div>
  );
};
