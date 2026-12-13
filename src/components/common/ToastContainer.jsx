import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useTraceChain } from '../../context/TraceChainContext';

export default function ToastContainer() {
  const { notifications, dismissNotification } = useTraceChain();

  return (
    <div
      style={{
        position: 'fixed',
        top: 86,
        right: 24,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        maxWidth: 380,
        width: 'calc(100vw - 32px)',
        pointerEvents: 'none',
      }}
    >
      <AnimatePresence>
        {notifications.map((item) => {
          const isError = item.type === 'error';
          const isInfo = item.type === 'info';
          const border = isError
            ? 'rgba(255, 77, 109, 0.45)'
            : isInfo
            ? 'rgba(0, 209, 255, 0.45)'
            : 'rgba(0, 255, 163, 0.45)';
          const accent = isError ? '#FF4D6D' : isInfo ? '#00D1FF' : '#00FFA3';

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              transition={{ duration: 0.22 }}
              style={{
                pointerEvents: 'auto',
                background: 'rgba(10, 15, 24, 0.94)',
                backdropFilter: 'blur(18px)',
                border: `1px solid ${border}`,
                borderRadius: 14,
                padding: '14px 16px',
                boxShadow: `0 16px 40px rgba(0,0,0,0.6), 0 0 24px ${border.replace('0.45', '0.16')}`,
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
              }}
            >
              <div style={{ color: accent, marginTop: 2, flexShrink: 0 }}>
                {isError ? (
                  <AlertTriangle size={18} />
                ) : isInfo ? (
                  <Info size={18} />
                ) : (
                  <CheckCircle2 size={18} />
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#F8FAFC' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#94A3B8', marginTop: 3 }}>
                  {item.message}
                </div>
              </div>
              <button
                onClick={() => dismissNotification(item.id)}
                aria-label="Close notification"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: 2,
                }}
              >
                <X size={16} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
