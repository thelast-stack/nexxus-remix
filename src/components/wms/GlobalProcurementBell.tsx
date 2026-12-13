import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  Info,
  PackageCheck,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../../services/firebase';
import {
  wmsApiClient,
  type WmsNotificationDto,
} from '../../services/wms/wmsApiClient';
import { formatShortDate } from '../workbench/wms/PurchaseRequestTracker';

export interface GlobalProcurementBellProps {
  onNavigateModule: (moduleId: string, subTab?: string) => void;
}

export const GlobalProcurementBell: React.FC<GlobalProcurementBellProps> = ({
  onNavigateModule,
}) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [notifications, setNotifications] = useState<WmsNotificationDto[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  const fetchNotifications = async () => {
    if (!auth.currentUser) return;
    try {
      const data = await wmsApiClient.getNotifications();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      // Silencioso antes da autenticação
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchNotifications();
    const timer = window.setInterval(fetchNotifications, 30000);
    const onUpdated = () => fetchNotifications();
    window.addEventListener('nexxus:procurement-updated', onUpdated);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('nexxus:procurement-updated', onUpdated);
    };
  }, [user]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  if (!user) return null;

  const hasUnreadArrival = notifications.some(
    (n) => !n.isRead && n.severity === 'SUCCESS'
  );
  const hasUnreadUrgent = notifications.some(
    (n) => !n.isRead && n.severity === 'URGENT'
  );

  const handleNotificationClick = async (n: WmsNotificationDto) => {
    if (!n.isRead) {
      try {
        await wmsApiClient.markNotificationRead(n.id);
      } catch {}
    }
    setOpen(false);

    if (n.severity === 'SUCCESS') {
      onNavigateModule('armazem', 'operacoes_etapa3');
    } else if (n.targetDepartments.includes('ARMAZEM') && !n.targetDepartments.includes('COMERCIAL')) {
      onNavigateModule('armazem', 'operacoes_etapa3');
    } else if (n.targetDepartments.includes('COMERCIAL')) {
      onNavigateModule('comercial');
    } else if (n.targetDepartments.includes('OFICINA')) {
      onNavigateModule('manutencao');
    } else if (n.targetDepartments.includes('FROTA')) {
      onNavigateModule('frota');
    } else if (n.targetDepartments.includes('RH')) {
      onNavigateModule('rh');
    } else {
      onNavigateModule('comercial');
    }
  };

  const handleReadAll = async () => {
    try {
      await wmsApiClient.markAllNotificationsRead();
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          fetchNotifications();
        }}
        title="Avisos de Compras, Pagamentos e Chegadas ao Armazém"
        className={`relative flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition cursor-pointer shadow-sm ${
          hasUnreadArrival
            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
            : hasUnreadUrgent
            ? 'border-rose-500/50 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
            : 'border-[#222731] bg-[#14171E] text-slate-300 hover:bg-[#1B202A] hover:text-white'
        }`}
      >
        <Bell className="h-4 w-4" />
        <span className="hidden lg:inline font-bold">Avisos</span>
        {unreadCount > 0 && (
          <span
            className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[10px] font-black ${
              hasUnreadArrival
                ? 'bg-emerald-400 text-slate-950'
                : hasUnreadUrgent
                ? 'bg-rose-500 text-white'
                : 'bg-cyan-400 text-slate-950'
            }`}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[390px] max-w-[92vw] overflow-hidden rounded-2xl border border-[#263445] bg-[#101720] shadow-2xl z-50">
          <div className="flex items-center justify-between border-b border-[#1E2A38] bg-[#141D29] px-4 py-3">
            <div>
              <h4 className="text-xs font-bold text-white">
                Avisos de Compras &amp; Chegadas ao Armazém
              </h4>
              <p className="text-[11px] text-slate-400">
                {unreadCount} não lida(s) · Fluxo interdepartamental em tempo real
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleReadAll}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-cyan-400 hover:bg-[#1D2B3D] cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Marcar lidas
              </button>
            )}
          </div>

          <div className="max-h-[420px] divide-y divide-[#1A2431] overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                Sem notificações de compras ou chegadas no momento.
              </div>
            ) : (
              notifications.map((n) => {
                const icon =
                  n.severity === 'SUCCESS' ? (
                    <PackageCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                  ) : n.severity === 'URGENT' ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                  ) : n.severity === 'WARNING' ? (
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                  ) : (
                    <Info className="h-4 w-4 shrink-0 text-cyan-400" />
                  );

                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleNotificationClick(n)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#16202D] cursor-pointer ${
                      !n.isRead
                        ? n.severity === 'SUCCESS'
                          ? 'bg-emerald-500/10'
                          : n.severity === 'URGENT'
                          ? 'bg-rose-500/10'
                          : 'bg-cyan-500/5'
                        : 'bg-[#101720]'
                    }`}
                  >
                    <div className="mt-0.5">{icon}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-white">
                          {n.title}
                        </p>
                        {!n.isRead && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">
                        {n.message}
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-slate-500">
                        {n.targetDepartments.join(' · ')} · {formatShortDate(n.createdAt)}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
