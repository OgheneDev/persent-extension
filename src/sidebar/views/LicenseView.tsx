import { useState } from "react";
import { KeyRound, Loader2, CheckCircle, ArrowLeft } from "lucide-react";
import { T } from "../../constants/sidebar";
import { licenseApi } from "../../services/api";
import { styles } from "../../constants/license-key";

interface Props {
  onBack: () => void;
  getAccessToken: () => string | null;
  onActivated: (plan: string) => void;
}

export default function LicenseView({
  onBack,
  getAccessToken,
  onActivated,
}: Props) {
  const [key, setKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleActivate() {
    const trimmed = key.trim().toUpperCase();
    if (!trimmed) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = getAccessToken();
      if (!token) throw new Error("Not authenticated");
      const result = (await licenseApi.activate(trimmed, token)) as {
        plan: string;
      };
      setSuccess(`${formatPlan(result.plan)} activated successfully!`);
      setTimeout(() => onActivated(result.plan), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Activation failed");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleActivate();
  }

  return (
    <div style={styles.container}>
      <button style={styles.backBtn} onClick={onBack}>
        <ArrowLeft size={15} />
        <span>Back</span>
      </button>

      <div style={styles.iconWrap}>
        <KeyRound size={28} color={T.accent} />
      </div>

      <h2 style={styles.heading}>Activate License</h2>
      <p style={styles.sub}>
        Enter the license key from your Polar purchase email.
      </p>

      <div style={styles.inputWrap}>
        <input
          style={{
            ...styles.input,
            borderColor: error
              ? "rgba(248,113,113,0.5)"
              : "rgba(255,255,255,0.08)",
          }}
          type="text"
          placeholder="PST-XXXX-XXXX-XXXX"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoComplete="off"
        />
      </div>

      {error && <p style={styles.error}>{error}</p>}

      {success && (
        <div style={styles.successBox}>
          <CheckCircle size={14} />
          <span>{success}</span>
        </div>
      )}

      <button
        style={{
          ...styles.btn,
          opacity: loading || !key.trim() ? 0.6 : 1,
          cursor: loading || !key.trim() ? "not-allowed" : "pointer",
        }}
        onClick={handleActivate}
        disabled={loading || !key.trim()}
      >
        {loading ? (
          <>
            <Loader2 size={16} className="spin" />
            <span>Activating...</span>
          </>
        ) : (
          <span>Activate Key</span>
        )}
      </button>
    </div>
  );
}

function formatPlan(plan: string): string {
  const map: Record<string, string> = {
    pro: "Pro",
    growth: "Growth",
    founder: "Founder",
    free: "Free",
  };
  return map[plan] ?? plan;
}
