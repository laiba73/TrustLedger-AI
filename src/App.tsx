import { useMemo, useState, useEffect } from 'react';
import { Home as HomeIcon, Users, BarChart3, Sparkles, RefreshCcw } from 'lucide-react';
import Home from '@/components/Home';
import CustomerList from '@/components/CustomerList';
import CustomerDetail from '@/components/CustomerDetail';
import Reports from '@/components/Reports';
import VoiceModal from '@/components/VoiceModal';
import CustomerForm from '@/components/CustomerForm';
import EntryForm from '@/components/EntryForm';
import ReminderModal from '@/components/ReminderModal';
import UpgradeModal from '@/components/UpgradeModal';
import ConfirmModal from '@/components/ConfirmModal';
import { useCustomers, useEntries, usePlan, useShopName, useLang, makeSampleData } from '@/lib/useStore';
import { computeAll } from '@/lib/risk';
import { makeT, isRTL } from '@/lib/i18n';
import { downloadCsv, downloadJsonBackup, exportPdf } from '@/lib/exports';
import type { Customer, Entry, VoiceDraft, EntryType, Plan } from '@/lib/types';

type Tab = 'home' | 'customers' | 'reports';
type UpgradeReason = 'general' | 'export';

export default function App() {
  const { customers, addCustomer, updateCustomer, deleteCustomer, persistError } = useCustomers();
  const { entries, addEntry, updateEntry, deleteEntry, addMany, removeForCustomer } = useEntries();
  const { plan, isPro, isBusiness, upgradeDemo } = usePlan();
  const { shopName, setShopName } = useShopName();
  const { lang, toggle } = useLang();

  const [tab, setTab] = useState<Tab>('home');
  const [openCustomerId, setOpenCustomerId] = useState<string | null>(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [customerFormOpen, setCustomerFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [entryFormOpen, setEntryFormOpen] = useState(false);
  const [entryTargetCustomer, setEntryTargetCustomer] = useState<string | null>(null);
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
  const [reminderCustomerId, setReminderCustomerId] = useState<string | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<UpgradeReason>('general');
  const [upgradePlan, setUpgradePlan] = useState<Plan>('pro');
  const [confirmCustomerDelete, setConfirmCustomerDelete] = useState<string | null>(null);
  const [confirmEntryDelete, setConfirmEntryDelete] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const openUpgrade = (reason: UpgradeReason, lockedPlan: Plan = 'pro') => {
    setUpgradeReason(reason);
    setUpgradePlan(lockedPlan);
    setUpgradeOpen(true);
  };

  // Shop name is a Business-plan feature; ignore any stored value on lower plans.
  const activeShopName = isBusiness ? shopName : '';

  const t = useMemo(() => makeT(lang), [lang]);
  const rtl = isRTL(lang);

  const all = useMemo(() => computeAll(customers, entries), [customers, entries]);
  const openCustomer = openCustomerId ? all.find((c) => c.customer.id === openCustomerId) ?? null : null;

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(id);
  }, [toast]);

  const saveVoiceDraft = (draft: VoiceDraft) => {
    let customerId = draft.matchedCustomerId;
    if (!customerId) {
      const existing = customers.find((c) => c.name.toLowerCase() === draft.customerName.toLowerCase());
      customerId = existing?.id ?? addCustomer(draft.customerName, '', 0).id;
    }
    addEntry(customerId, draft.type, draft.amount, draft.date, draft.note);
    setVoiceOpen(false);
    setToast(t('save'));
  };

  const handleExportCsv = async () => {
    if (!isPro) {
      openUpgrade('export', 'pro');
      return;
    }
    try {
      await downloadCsv(all);
      setToast(t('csvReady'));
    } catch {
      setToast(t('exportFailed'));
    }
  };

  const handleExportPdf = async () => {
    if (!isPro) {
      openUpgrade('export', 'pro');
      return;
    }
    try {
      await exportPdf(all, activeShopName);
    } catch {
      setToast(t('exportFailed'));
    }
  };

  const handleBackupJson = async () => {
    if (!isBusiness) {
      openUpgrade('export', 'business');
      return;
    }
    try {
      await downloadJsonBackup(customers, entries, activeShopName);
      setToast(t('backupReady'));
    } catch {
      setToast(t('exportFailed'));
    }
  };

  const handleLoadSample = () => {
    if (!window.confirm(t('sampleConfirm'))) return;
    const { customers: cs, entries: es } = makeSampleData();
    cs.forEach((c) => addCustomer(c.name, c.phone, c.creditLimit));
    addMany(es);
    setTab('customers');
  };

  const handleDeleteCustomer = (id: string) => {
    deleteCustomer(id);
    removeForCustomer(id);
  };

  const handleSaveEntry = (type: EntryType, amount: number, date: string, note: string) => {
    if (!entryTargetCustomer) return;
    if (editingEntry) updateEntry(editingEntry.id, type, amount, date, note);
    else addEntry(entryTargetCustomer, type, amount, date, note);
  };

  const headerTitle = openCustomer
    ? openCustomer.customer.name
    : tab === 'home'
    ? t('appName')
    : tab === 'customers'
    ? t('customers')
    : t('reports');

  const bottomNavItems: { key: Tab; label: string; icon: typeof HomeIcon }[] = [
    { key: 'home', label: t('home'), icon: HomeIcon },
    { key: 'customers', label: t('customers'), icon: Users },
    { key: 'reports', label: t('reports'), icon: BarChart3 },
  ];

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="min-h-screen bg-emerald-50/50 text-emerald-950" style={{ fontFamily: rtl ? "'Noto Nastaliq Urdu', system-ui" : undefined }}>
      <header className="sticky top-0 z-40 bg-emerald-800 text-white shadow-md" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2 px-4 h-14">
          <div className="flex items-center gap-2 min-w-0">
            {openCustomer && (
              <button
                onClick={() => setOpenCustomerId(null)}
                className="w-12 h-12 flex items-center justify-center -ml-2 text-white/80"
                aria-label="Back"
              >
                <RefreshCcw className="w-5 h-5 rotate-90" style={{ display: 'none' }} />
                <span aria-hidden className="text-2xl leading-none">‹</span>
              </button>
            )}
            <div className="min-w-0">
              <h1 className="font-bold truncate">{headerTitle}</h1>
              {!openCustomer && <p className="text-[11px] text-emerald-100/80 truncate">{t('tagline')}</p>}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={toggle}
              className="min-h-[48px] px-3 rounded-xl text-sm font-bold border border-emerald-600/40 hover:bg-emerald-700"
            >
              {t('langToggle')}
            </button>
            {isPro ? (
              <span className="px-3 py-1 rounded-full bg-amber-400 text-emerald-950 text-xs font-extrabold tracking-wide">
                {isBusiness ? t('businessActive') : t('proActive')}
              </span>
            ) : (
              <button
                onClick={() => openUpgrade('general')}
                className="min-h-[48px] px-3 rounded-xl text-xs font-bold bg-amber-400 text-emerald-950 flex items-center gap-1"
              >
                <Sparkles className="w-4 h-4" />
                <span className="hidden sm:inline">{t('upgrade')}</span>
                <span className="sm:hidden">PRO</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {persistError && (
        <p className="bg-red-100 text-red-800 text-sm px-4 py-2 text-center">{t('dataWarning')}</p>
      )}

      <main className="max-w-2xl mx-auto px-4 py-4 pb-28">
        {openCustomer ? (
          <CustomerDetail
            t={t}
            data={openCustomer}
            onAddEntry={() => {
              setEditingEntry(null);
              setEntryTargetCustomer(openCustomer.customer.id);
              setEntryFormOpen(true);
            }}
            onEditEntry={(eid) => {
              const e = openCustomer.entries.find((x) => x.id === eid);
              if (!e) return;
              setEditingEntry(e);
              setEntryTargetCustomer(openCustomer.customer.id);
              setEntryFormOpen(true);
            }}
            onDeleteEntry={(eid) => setConfirmEntryDelete(eid)}
            onRemind={() => setReminderCustomerId(openCustomer.customer.id)}
          />
        ) : tab === 'home' ? (
          <Home
            t={t}
            all={all}
            isPro={isPro}
            onOpenCustomer={setOpenCustomerId}
            onVoice={() => setVoiceOpen(true)}
            onExport={handleExportPdf}
          />
        ) : tab === 'customers' ? (
          <CustomerList
            t={t}
            all={all}
            onOpen={setOpenCustomerId}
            onAdd={() => {
              setEditingCustomer(null);
              setCustomerFormOpen(true);
            }}
            onEdit={(id) => {
              const c = customers.find((x) => x.id === id);
              if (!c) return;
              setEditingCustomer(c);
              setCustomerFormOpen(true);
            }}
            onDelete={setConfirmCustomerDelete}
            onAddEntry={(id) => {
              setEditingEntry(null);
              setEntryTargetCustomer(id);
              setEntryFormOpen(true);
            }}
            onLoadSample={handleLoadSample}
          />
        ) : (
          <Reports
            t={t}
            all={all}
            isPro={isPro}
            isBusiness={isBusiness}
            shopName={shopName}
            setShopName={setShopName}
            onExportCsv={handleExportCsv}
            onExportPdf={handleExportPdf}
            onBackupJson={handleBackupJson}
            onOpenUpgrade={(open, lockedPlan) => {
              if (open) openUpgrade('export', lockedPlan);
            }}
          />
        )}
      </main>

      {!openCustomer && (
        <nav
          className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-emerald-100"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="max-w-2xl mx-auto grid grid-cols-3">
            {bottomNavItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setTab(item.key)}
                  className={`flex flex-col items-center justify-center py-2 min-h-[56px] text-xs font-semibold transition-colors ${
                    active ? 'text-emerald-700' : 'text-emerald-900/40'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-900 text-white text-sm px-4 py-2.5 rounded-full shadow-lg">
          {toast}
        </div>
      )}

      <VoiceModal
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        t={t}
        lang={lang}
        customerNames={customers.map((c) => ({ id: c.id, name: c.name }))}
        onSave={saveVoiceDraft}
      />
      {customerFormOpen && (
        <CustomerForm
          open
          onClose={() => setCustomerFormOpen(false)}
          t={t}
          editing={editingCustomer}
          onSave={(name, phone, limit) => {
            if (editingCustomer) updateCustomer(editingCustomer.id, name, phone, limit);
            else addCustomer(name, phone, limit);
          }}
        />
      )}
      {entryFormOpen && (
        <EntryForm
          open
          onClose={() => setEntryFormOpen(false)}
          t={t}
          customerId={entryTargetCustomer ?? ''}
          editing={editingEntry}
          onSave={handleSaveEntry}
        />
      )}
      {reminderCustomerId && (() => {
        const c = all.find((x) => x.customer.id === reminderCustomerId);
        if (!c) return null;
        return (
          <ReminderModal
            open
            onClose={() => setReminderCustomerId(null)}
            t={t}
            name={c.customer.name}
            phone={c.customer.phone}
            balance={c.risk.balance}
            days={c.risk.days}
            risk={c.risk.level}
            shopName={activeShopName}
          />
        );
      })()}
      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        t={t}
        plan={plan}
        lockedPlan={upgradePlan}
        onSimulate={upgradeDemo}
        reason={upgradeReason}
      />
      <ConfirmModal
        open={confirmCustomerDelete !== null}
        onClose={() => setConfirmCustomerDelete(null)}
        onConfirm={() => confirmCustomerDelete && handleDeleteCustomer(confirmCustomerDelete)}
        t={t}
        message={t('deleteConfirm')}
      />
      <ConfirmModal
        open={confirmEntryDelete !== null}
        onClose={() => setConfirmEntryDelete(null)}
        onConfirm={() => confirmEntryDelete && deleteEntry(confirmEntryDelete)}
        t={t}
        message={t('deleteEntryConfirm')}
      />
    </div>
  );
}
