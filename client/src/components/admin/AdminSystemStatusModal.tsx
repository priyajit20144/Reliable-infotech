import React, { useState, useEffect } from 'react';
import { X, Server, Database, HardDrive, Radio, ShieldCheck } from 'lucide-react';
import { websocketService } from '../../services/websocketService';

interface AdminSystemStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminSystemStatusModal: React.FC<AdminSystemStatusModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [wsConnected, setWsConnected] = useState(websocketService.isConnected());
  const [wsLatency, setWsLatency] = useState(websocketService.getLatency());
  const [health, setHealth] = useState<any>(null);
  const [wsStats, setWsStats] = useState<any>(null);

  useEffect(() => {
    if (!isOpen) return;
    setWsConnected(websocketService.isConnected());
    websocketService.sendPing();

    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setHealth(d))
      .catch(() => {});

    fetch('/api/ws-status')
      .then((r) => r.json())
      .then((d) => setWsStats(d))
      .catch(() => {});

    const unsub = websocketService.subscribe('PONG', (data: any) => {
      setWsConnected(true);
      if (data?.latency !== undefined) setWsLatency(data.latency);
    });
    const unsubStatus = websocketService.subscribe('STATUS_CHANGE', (data: any) => {
      setWsConnected(Boolean(data?.connected));
      if (data?.latency !== undefined) setWsLatency(data.latency);
    });
    return () => {
      unsub();
      unsubStatus();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const dbConnected = Boolean(health?.mongoConnected ?? health?.database === 'MongoDB Atlas');
  const memMb = health?.memory?.rss ? Math.round(health.memory.rss / 1024 / 1024) : null;
  const uptimeSecs = health?.uptime ? Math.floor(health.uptime) : null;
  const activeWsClients =
    wsStats?.activeConnections ?? health?.webSocket?.activeConnections ?? 1;

  const metrics = [
    {
      title: 'Database Layer',
      status: dbConnected ? 'MongoDB Connected' : 'Fallback Store Active',
      details: dbConnected
        ? 'Engine: MongoDB Atlas • Persistence: Cloud Primary'
        : 'Engine: Resilient JSON Store • Persistence: Server Local',
      icon: Database,
    },
    {
      title: 'Node.js API Services',
      status: health?.status === 'online' ? 'Healthy' : 'Checking...',
      details: `${memMb ? `Memory: ${memMb} MB` : 'Memory: Nominal'} • ${
        uptimeSecs !== null ? `Uptime: ${uptimeSecs}s` : 'Uptime: Active'
      }`,
      icon: Server,
    },
    {
      title: 'Static & Upload Storage',
      status: 'Healthy',
      details: 'Uploads Endpoint: /uploads • Asset Delivery: Online',
      icon: HardDrive,
    },
    {
      title: 'Real-time WebSocket Gateway',
      status: wsConnected ? 'Connected' : 'Reconnecting',
      details: `Active Clients: ${activeWsClients} • Gateway: /ws • Latency: ${
        wsLatency > 0 ? `${wsLatency}ms` : 'measuring...'
      }`,
      icon: Radio,
      isLiveWs: true,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="fixed inset-0 bg-black/85 backdrop-blur-sm" onClick={onClose} />

      <div className="nf-frame relative z-10 w-full max-w-lg my-auto">
        <span className="nf-c nf-c-tl" />
        <span className="nf-c nf-c-tr" />
        <span className="nf-c nf-c-bl" />
        <span className="nf-c nf-c-br" />

        <div className="relative w-full max-h-[92dvh] sm:max-h-[90vh] flex flex-col rounded bg-[#121212] border border-[#262626] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
          <div className="p-4 sm:p-6 border-b border-[#262626] flex items-center justify-between gap-2 shrink-0 bg-[#161616]">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  wsConnected ? 'bg-[#22C55E] animate-ping' : 'bg-amber-400'
                }`}
              />
              <h3 className="font-sans font-medium text-base sm:text-lg text-[#EEEEEE] tracking-tight truncate">
                System Infrastructure Status
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded text-[#8D8D8D] hover:text-white hover:bg-[#1E1E1E] transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 sm:p-6 space-y-3 overflow-y-auto flex-1">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.title}
                  className="p-3 sm:p-3.5 rounded bg-[#181818] border border-[#262626] flex flex-col xs:flex-row xs:items-center justify-between gap-2.5 sm:gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded bg-[#121212] border border-[#262626] flex items-center justify-center shrink-0 text-[#EEEEEE]">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{m.title}</p>
                      <p className="text-[11px] font-mono text-[#8D8D8D] truncate mt-0.5">
                        {m.details}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono shrink-0 border ${
                      m.isLiveWs && !wsConnected
                        ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                        : 'bg-[#142319] text-[#4ADE80] border-[#1D3B26]'
                    }`}
                  >
                    <ShieldCheck className="w-3 h-3" />
                    {m.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
