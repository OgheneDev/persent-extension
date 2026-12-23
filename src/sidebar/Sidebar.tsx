import { useState } from "react";
import {
  LogOut,
  X,
  LayoutGrid,
  Users,
  Loader2,
  KeyRound,
  Zap,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import AuthView from "./views/AuthView";
import CampaignListView from "./views/CampaignListView";
import CampaignDetailView from "./views/CampaignDetailView";
import NewCampaignView from "./views/NewCampaignView";
import AccountsView from "./views/AccountsView";
import LicenseView from "./views/LicenseView";
import { T, styles } from "../constants/sidebar";
import { SidebarView, SidebarProps } from "../types/sidebar";
import { formatPlan } from "../utils/sidebar-helpers";

// Your Polar checkout page URL
const POLAR_CHECKOUT_URL = "https://buy.polar.sh/your-org/persent";

const FREE_PLAN = "free";

export default function Sidebar({ onClose }: SidebarProps) {
  const {
    auth,
    loading,
    login,
    register,
    logout,
    getAccessToken,
    refreshUser,
  } = useAuth();
  const [view, setView] = useState<SidebarView>({ name: "campaigns" });

  if (loading) {
    return (
      <div style={styles.centered}>
        <Loader2 size={24} color={T.accent} className="spin" />
      </div>
    );
  }

  if (!auth.user) {
    return <AuthView onLogin={login} onRegister={register} />;
  }

  const isFreePlan = !auth.user.plan || auth.user.plan === FREE_PLAN;

  function handleActivated(_plan: string) {
    // Refresh user so plan updates everywhere immediately
    refreshUser();
    setView({ name: "campaigns" });
  }

  return (
    <div style={styles.root}>
      {/* ── Global Sora Font Injection ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700&display=swap');
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .upgrade-btn:hover { opacity: 0.85 !important; }
        .license-btn:hover { background: rgba(255,255,255,0.06) !important; }
      `}</style>

      {/* ── Header ── */}
      <header style={styles.header}>
        <div style={styles.logoGroup}>
          <img
            src={chrome.runtime.getURL("icons/icon48.png")}
            width="45"
            height="45"
            style={{ borderRadius: 6 }}
          />
          <span style={styles.title}>Persent</span>
        </div>
        <button style={styles.closeBtn} onClick={onClose}>
          <X size={18} />
        </button>
      </header>

      {/* ── Navigation Tabs ── */}
      <nav style={styles.nav}>
        <button
          style={{
            ...styles.navItem,
            ...(view.name === "campaigns" ||
            view.name === "new-campaign" ||
            view.name === "campaign-detail"
              ? styles.navActive
              : {}),
          }}
          onClick={() => setView({ name: "campaigns" })}
        >
          <LayoutGrid size={16} />
          <span>Campaigns</span>
        </button>
        <button
          style={{
            ...styles.navItem,
            ...(view.name === "accounts" ? styles.navActive : {}),
          }}
          onClick={() => setView({ name: "accounts" })}
        >
          <Users size={16} />
          <span>Accounts</span>
        </button>
      </nav>

      {/* ── Content Body ── */}
      <main style={styles.body}>
        {view.name === "campaigns" && (
          <CampaignListView
            onSelect={(id) =>
              setView({ name: "campaign-detail", campaignId: id })
            }
            onNew={() => setView({ name: "new-campaign" })}
            getAccessToken={getAccessToken}
          />
        )}
        {view.name === "accounts" && (
          <AccountsView
            onBack={() => setView({ name: "campaigns" })}
            getAccessToken={getAccessToken}
          />
        )}
        {view.name === "new-campaign" && (
          <NewCampaignView
            onBack={() => setView({ name: "campaigns" })}
            onCreated={(id) =>
              setView({ name: "campaign-detail", campaignId: id })
            }
            getAccessToken={getAccessToken}
          />
        )}
        {view.name === "campaign-detail" && (
          <CampaignDetailView
            campaignId={view.campaignId}
            onBack={() => setView({ name: "campaigns" })}
            getAccessToken={getAccessToken}
          />
        )}
        {view.name === "license" && (
          <LicenseView
            onBack={() => setView({ name: "campaigns" })}
            getAccessToken={getAccessToken}
            onActivated={handleActivated}
          />
        )}
      </main>

      {/* ── Upgrade Banner (free plan only) ── */}
      {isFreePlan && (
        <div style={footerStyles.upgradeBanner}>
          <div style={footerStyles.upgradeText}>
            <span style={footerStyles.upgradeTitle}>You're on Free</span>
            <span style={footerStyles.upgradeSub}>100 leads · 1 campaign</span>
          </div>
          <div style={footerStyles.upgradeActions}>
            <button
              className="upgrade-btn"
              style={footerStyles.upgradeBtn}
              onClick={() => window.open(POLAR_CHECKOUT_URL, "_blank")}
            >
              <Zap size={13} />
              Upgrade
            </button>
            <button
              className="license-btn"
              style={footerStyles.licenseBtn}
              onClick={() => setView({ name: "license" })}
              title="Activate license key"
            >
              <KeyRound size={13} />
            </button>
          </div>
        </div>
      )}

      {/* ── Footer / Profile ── */}
      <footer style={styles.footer}>
        <div style={styles.userInfo}>
          <div style={styles.avatar}>
            {auth.user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div style={styles.userText}>
            <span style={styles.userName}>{auth.user?.name || "User"}</span>
            <span style={styles.userRole}>
              {formatPlan[auth.user?.plan ?? ""] ??
                auth.user?.plan ??
                "Free Plan"}
            </span>
          </div>
        </div>
        <div style={footerStyles.footerActions}>
          {/* Paid users can still access license view to see their key */}
          {!isFreePlan && (
            <button
              style={footerStyles.iconBtn}
              onClick={() => setView({ name: "license" })}
              title="License key"
            >
              <KeyRound size={15} />
            </button>
          )}
          <button style={styles.logoutBtn} onClick={logout}>
            <LogOut size={16} />
          </button>
        </div>
      </footer>
    </div>
  );
}

const footerStyles: Record<string, React.CSSProperties> = {
  upgradeBanner: {
    margin: "0 16px 0",
    padding: "12px 14px",
    background: "rgba(16, 185, 129, 0.06)",
    border: "1px solid rgba(16, 185, 129, 0.15)",
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  upgradeText: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  upgradeTitle: {
    fontSize: 12,
    fontWeight: 700,
    color: "#ffffff",
  },
  upgradeSub: {
    fontSize: 10,
    color: "#94a3b8",
    fontWeight: 500,
  },
  upgradeActions: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
  },
  upgradeBtn: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    padding: "7px 12px",
    background: T.accent,
    color: "#090e1a",
    border: "none",
    borderRadius: 8,
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "'Sora', sans-serif",
    transition: "opacity 0.2s",
  },
  licenseBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 30,
    height: 30,
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 8,
    color: "#94a3b8",
    cursor: "pointer",
    transition: "background 0.2s",
  },
  footerActions: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  iconBtn: {
    background: "none",
    border: "none",
    color: "#94a3b8",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    padding: 4,
  },
};
