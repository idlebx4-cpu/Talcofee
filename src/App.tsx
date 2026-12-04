/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useState } from 'react';
import { BloomRoomSite } from './components/BloomRoomSite';
import { LoadingStage } from './components/LoadingStage';
import { PortalGateway } from './components/PortalGateway';
import { TalCafeSite } from './components/TalCafeSite';
import { INITIAL_STORE } from './data/talData';
import { AppView, CustomerAccount, CustomerOrder, TalStore } from './types/tal';

const STORAGE_KEY = 'talcafe_v3';
const CUSTOMER_KEY = 'talcafe_customer_v1';
const ORDERS_KEY = 'talcafe_orders_v1';
const SPLASH_SEEN_KEY = 'talcafe_splash_seen_v1';
const ACTIVE_VIEW_KEY = 'talcafe_active_view_v1';

function sanitizeClientStore(parsed: unknown): TalStore {
  if (!parsed || typeof parsed !== 'object') return INITIAL_STORE;
  const p = parsed as Partial<TalStore> & { set?: Record<string, unknown> };
  const cleanSet = { ...INITIAL_STORE.set, ...(p.set || {}) } as Record<string, unknown>;
  delete cleanSet.pass;
  return {
    ...INITIAL_STORE,
    ...p,
    set: cleanSet as unknown as TalStore['set'],
    prods: Array.isArray(p.prods) && p.prods.length ? p.prods : INITIAL_STORE.prods,
    cats: Array.isArray(p.cats) && p.cats.length ? p.cats : INITIAL_STORE.cats,
    ads: Array.isArray(p.ads) && p.ads.length ? p.ads : INITIAL_STORE.ads,
    zones: Array.isArray(p.zones) && p.zones.length ? p.zones : INITIAL_STORE.zones,
  };
}

function loadInitialStore(): TalStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return sanitizeClientStore(JSON.parse(raw));
    }
  } catch {
    // Fallback to defaults
  }
  return INITIAL_STORE;
}

function loadCustomer(): CustomerAccount | null {
  try {
    const raw = localStorage.getItem(CUSTOMER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CustomerAccount & { password?: string };
    return {
      name: parsed.name || 'ضيف تل كافيه',
      phone: parsed.phone || '',
      loyaltyDrinks: typeof parsed.loyaltyDrinks === 'number' ? parsed.loyaltyDrinks : 0,
    };
  } catch {
    return null;
  }
}

function loadOrders(): CustomerOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadSplashDone(): boolean {
  try {
    return sessionStorage.getItem(SPLASH_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function loadInitialView(): AppView {
  try {
    const h = window.location.hash.replace('#', '');
    if (h === 'cafe' || h === 'workshop' || h === 'portal') return h;
    const saved = sessionStorage.getItem(ACTIVE_VIEW_KEY);
    if (saved === 'cafe' || saved === 'workshop' || saved === 'portal') return saved;
  } catch {
    // Fallback
  }
  return 'portal';
}

export default function App() {
  const [store, setStore] = useState<TalStore>(loadInitialStore);
  const [customer, setCustomer] = useState<CustomerAccount | null>(loadCustomer);
  const [orders, setOrders] = useState<CustomerOrder[]>(loadOrders);
  const [loadingDone, setLoadingDone] = useState<boolean>(loadSplashDone);
  const [view, setView] = useState<AppView>(loadInitialView);

  // In-memory-only admin session (never persisted in localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState<string>('');
  const [adminOpen, setAdminOpen] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    fetch('/api/store')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.store) return;
        const clean = sanitizeClientStore(data.store);
        setStore(clean);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
        } catch {
          // Ignore quota error
        }
      })
      .catch(() => {
        // Offline / fallback cleanly
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCompleteLoading = () => {
    setLoadingDone(true);
    try {
      sessionStorage.setItem(SPLASH_SEEN_KEY, '1');
    } catch {
      // Ignore storage error
    }
  };

  const handleReplayLoader = () => {
    try {
      sessionStorage.removeItem(SPLASH_SEEN_KEY);
    } catch {
      // Ignore
    }
    setLoadingDone(false);
  };

  const handleUpdateStore = (next: TalStore) => {
    const clean = sanitizeClientStore(next);
    setStore(clean);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
      // Ignore storage quota warning
    }
    if (adminToken) {
      fetch('/api/store', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ store: clean }),
      }).catch(() => {
        // Preserve local optimistic state
      });
    }
  };

  const handleAdminAuthenticated = (token: string, username: string) => {
    setAdminToken(token);
    setAdminUsername(username);
    setAdminOpen(true);
  };

  const handleAdminLogout = () => {
    setAdminToken(null);
    setAdminUsername('');
    setAdminOpen(false);
  };

  const handleUpdateCustomer = (next: CustomerAccount | null) => {
    const clean = next
      ? {
          name: next.name,
          phone: next.phone,
          loyaltyDrinks: next.loyaltyDrinks,
        }
      : null;
    setCustomer(clean);
    try {
      if (clean) localStorage.setItem(CUSTOMER_KEY, JSON.stringify(clean));
      else localStorage.removeItem(CUSTOMER_KEY);
    } catch {
      // Ignore storage quota warning
    }
  };

  const handleUpdateOrders = (next: CustomerOrder[]) => {
    setOrders(next);
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota warning
    }
  };

  const handleSelectView = (nextView: AppView) => {
    setView(nextView);
    try {
      sessionStorage.setItem(ACTIVE_VIEW_KEY, nextView);
      if (window.location.hash !== `#${nextView}`) {
        window.history.replaceState(null, '', `#${nextView}`);
      }
    } catch {
      // Ignore history/storage warning
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  useEffect(() => {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
  }, []);

  return (
    <>
      {!loadingDone && <LoadingStage onComplete={handleCompleteLoading} />}

      {loadingDone && view === 'portal' && (
        <PortalGateway
          onSelect={handleSelectView}
          onReplayLoader={handleReplayLoader}
        />
      )}

      {loadingDone && view === 'cafe' && (
        <TalCafeSite
          store={store}
          onUpdateStore={handleUpdateStore}
          customer={customer}
          onUpdateCustomer={handleUpdateCustomer}
          orders={orders}
          onUpdateOrders={handleUpdateOrders}
          onSwitchView={handleSelectView}
          adminToken={adminToken}
          adminUsername={adminUsername}
          adminOpen={adminOpen}
          onOpenAdmin={() => {
            if (adminToken) setAdminOpen(true);
          }}
          onCloseAdmin={() => setAdminOpen(false)}
          onAdminAuthenticated={handleAdminAuthenticated}
          onAdminLogout={handleAdminLogout}
        />
      )}

      {loadingDone && view === 'workshop' && (
        <BloomRoomSite
          onSwitchView={handleSelectView}
          cafeIg={store.set.ig}
          cafePhone={store.set.phone}
        />
      )}
    </>
  );
}
