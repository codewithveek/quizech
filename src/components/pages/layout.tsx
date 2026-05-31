import type { Child } from "hono/jsx";
import type { AuthenticatedUser } from "../../types";

const shellStyles = `
	:root {
		color-scheme: light;
		--ink: #0f172a;
		--muted: #425466;
		--sand: #f5efe3;
		--surface: rgba(255, 252, 246, 0.9);
		--surface-strong: rgba(255, 249, 240, 0.96);
		--accent: #ff6b35;
		--accent-soft: #ffd7c9;
		--accent-deep: #8f2d12;
		--line: rgba(15, 23, 42, 0.12);
		--success: #1f7a4d;
		--shadow: 0 30px 80px rgba(76, 47, 18, 0.15);
	}

	* { box-sizing: border-box; }
	html { scroll-behavior: smooth; }
	body {
		margin: 0;
		font-family: "Space Grotesk", "Segoe UI", sans-serif;
		color: var(--ink);
		background:
			radial-gradient(circle at top left, rgba(255, 188, 117, 0.45), transparent 35%),
			radial-gradient(circle at top right, rgba(255, 107, 53, 0.26), transparent 30%),
			linear-gradient(180deg, #fff8ed 0%, #f0e4d1 100%);
	}

	a { color: inherit; text-decoration: none; }
	main { width: min(1180px, calc(100% - 32px)); margin: 0 auto 72px; }
	.shell { min-height: 100vh; padding-bottom: 48px; }
	.topbar {
		position: sticky;
		top: 0;
		z-index: 10;
		backdrop-filter: blur(24px);
		background: rgba(255, 249, 240, 0.76);
		border-bottom: 1px solid var(--line);
	}
	.topbar-inner {
		width: min(1180px, calc(100% - 32px));
		margin: 0 auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
		padding: 16px 0;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 12px;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.brand-mark {
		width: 40px;
		height: 40px;
		border-radius: 14px;
		display: grid;
		place-items: center;
		background: linear-gradient(135deg, #ff6b35, #ffb267);
		color: white;
		box-shadow: 0 14px 30px rgba(255, 107, 53, 0.28);
	}
	.brand-copy strong {
		display: block;
		font-size: 1rem;
	}
	.brand-copy span {
		display: block;
		font-size: 0.78rem;
		color: var(--muted);
	}
	nav {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
		justify-content: flex-end;
	}
	nav a {
		padding: 10px 14px;
		border-radius: 999px;
		color: var(--muted);
		font-size: 0.94rem;
	}
	nav a[data-active="true"] {
		background: var(--surface-strong);
		color: var(--ink);
		box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.08);
	}
	.user-pill {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		padding: 8px 12px;
		background: var(--surface-strong);
		border: 1px solid rgba(15, 23, 42, 0.08);
		border-radius: 999px;
	}
	.user-avatar {
		width: 30px;
		height: 30px;
		border-radius: 999px;
		display: grid;
		place-items: center;
		background: var(--accent-soft);
		color: var(--accent-deep);
		font-weight: 700;
		overflow: hidden;
	}
	.user-avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.section-card,
	.hero-panel,
	.status-card,
	.table-card,
	.copy-card {
		background: var(--surface);
		border: 1px solid rgba(15, 23, 42, 0.08);
		box-shadow: var(--shadow);
		border-radius: 28px;
	}
	.eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		padding: 7px 12px;
		border-radius: 999px;
		background: rgba(255, 214, 192, 0.55);
		color: var(--accent-deep);
		font-size: 0.82rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}
	.page-header {
		padding: 56px 0 24px;
	}
	.page-header h1,
	.hero-title {
		font-family: "Fraunces", Georgia, serif;
		letter-spacing: -0.04em;
		margin: 18px 0 14px;
		line-height: 0.95;
	}
	.page-header h1 { font-size: clamp(2.7rem, 7vw, 5rem); }
	.hero-title { font-size: clamp(3rem, 8vw, 6rem); }
	.lede,
	.hero-copy,
	.section-copy,
	.muted {
		color: var(--muted);
		line-height: 1.7;
		font-size: 1rem;
	}
	.hero-grid {
		display: grid;
		grid-template-columns: 1.3fr 0.9fr;
		gap: 24px;
		align-items: stretch;
		padding: 24px 0 18px;
	}
	.hero-panel {
		padding: 34px;
		position: relative;
		overflow: hidden;
	}
	.hero-panel::after {
		content: "";
		position: absolute;
		inset: auto -10% -28% 40%;
		height: 260px;
		background: radial-gradient(circle, rgba(255, 184, 117, 0.5), transparent 65%);
		pointer-events: none;
	}
	.cta-row,
	.pill-row,
	.stats-grid,
	.feature-grid,
	.two-column {
		display: grid;
		gap: 16px;
	}
	.cta-row {
		grid-template-columns: repeat(2, minmax(0, max-content));
		margin-top: 24px;
	}
	.cta {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		min-height: 48px;
		padding: 0 18px;
		border-radius: 999px;
		border: 1px solid transparent;
		font-weight: 700;
	}
	.cta-primary {
		background: linear-gradient(135deg, #ff6b35, #ff9f5a);
		color: white;
		box-shadow: 0 18px 36px rgba(255, 107, 53, 0.24);
	}
	.cta-secondary {
		background: rgba(255, 255, 255, 0.65);
		border-color: rgba(15, 23, 42, 0.1);
	}
	.stats-grid,
	.feature-grid,
	.two-column {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.pill-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	.status-card,
	.copy-card,
	.section-card,
	.table-card {
		padding: 24px;
	}
	.status-card strong,
	.feature-card strong,
	.table-heading strong {
		display: block;
		font-size: 1rem;
		margin-bottom: 8px;
	}
	.feature-card {
		background: rgba(255, 255, 255, 0.48);
		border: 1px solid rgba(15, 23, 42, 0.08);
		border-radius: 24px;
		padding: 22px;
	}
	.feature-kicker,
	.metric-label {
		text-transform: uppercase;
		letter-spacing: 0.08em;
		font-size: 0.76rem;
		font-weight: 700;
		color: var(--accent-deep);
	}
	.metric-value {
		font-size: 2rem;
		font-weight: 700;
		margin: 10px 0 4px;
	}
	.metric-subtle {
		color: var(--muted);
		font-size: 0.92rem;
	}
	.stack {
		display: grid;
		gap: 18px;
	}
	.table {
		width: 100%;
		border-collapse: collapse;
		margin-top: 12px;
	}
	.table th,
	.table td {
		padding: 14px 0;
		text-align: left;
		border-bottom: 1px solid rgba(15, 23, 42, 0.08);
		font-size: 0.95rem;
	}
	.table th {
		color: var(--muted);
		font-weight: 600;
	}
	.table tr:last-child td { border-bottom: none; }
	.rank-badge {
		width: 36px;
		height: 36px;
		border-radius: 14px;
		display: grid;
		place-items: center;
		font-weight: 700;
		background: rgba(255, 214, 192, 0.7);
		color: var(--accent-deep);
	}
	.empty-state {
		padding: 18px 0 4px;
		color: var(--muted);
	}
	.playground-shell {
		display: grid;
		gap: 18px;
		grid-template-columns: 0.95fr 1.05fr;
		margin-top: 28px;
	}
	.playground-form {
		display: grid;
		gap: 16px;
	}
	.playground-field {
		display: grid;
		gap: 8px;
	}
	.playground-field label {
		font-size: 0.85rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--accent-deep);
	}
	.playground-field input,
	.playground-field select {
		width: 100%;
		min-height: 48px;
		padding: 0 14px;
		border-radius: 16px;
		border: 1px solid rgba(15, 23, 42, 0.12);
		background: rgba(255, 255, 255, 0.8);
		font: inherit;
		color: var(--ink);
	}
	.playground-field input:focus,
	.playground-field select:focus {
		outline: 2px solid rgba(255, 107, 53, 0.22);
		outline-offset: 2px;
	}
	.playground-inline {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
	}
	.playground-output {
		min-height: 100%;
	}
	.playground-list {
		display: grid;
		gap: 12px;
		margin-top: 16px;
	}
	.playground-option,
	.playground-action {
		width: 100%;
		text-align: left;
		padding: 14px 16px;
		border-radius: 18px;
		border: 1px solid rgba(15, 23, 42, 0.1);
		background: rgba(255, 255, 255, 0.74);
		font: inherit;
		color: var(--ink);
		cursor: pointer;
	}
	.playground-action {
		text-align: center;
		font-weight: 700;
	}
	.playground-option[disabled],
	.playground-action[disabled] {
		opacity: 0.58;
		cursor: wait;
	}
	.playground-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-bottom: 14px;
	}
	.playground-chip {
		padding: 8px 12px;
		border-radius: 999px;
		background: rgba(255, 214, 192, 0.5);
		color: var(--accent-deep);
		font-size: 0.84rem;
		font-weight: 700;
	}
	.playground-feedback {
		margin-top: 14px;
		padding: 14px 16px;
		border-radius: 18px;
		background: rgba(255, 255, 255, 0.66);
		border: 1px solid rgba(15, 23, 42, 0.08);
	}
	.playground-feedback strong {
		display: block;
		margin-bottom: 6px;
	}
	.playground-actions {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
		margin-top: 16px;
	}
	.playground-note {
		margin-top: 14px;
		font-size: 0.92rem;
		color: var(--muted);
	}
	.playground-status {
		padding: 18px;
		border-radius: 22px;
		background: rgba(255, 255, 255, 0.6);
		border: 1px solid rgba(15, 23, 42, 0.08);
	}
	.footer-note {
		width: min(1180px, calc(100% - 32px));
		margin: 0 auto;
		color: var(--muted);
		font-size: 0.9rem;
	}
	.status-dot {
		width: 10px;
		height: 10px;
		border-radius: 999px;
		background: #d97706;
		box-shadow: 0 0 0 8px rgba(217, 119, 6, 0.12);
	}
	.status-dot[data-state="true"] {
		background: var(--success);
		box-shadow: 0 0 0 8px rgba(31, 122, 77, 0.12);
	}
	@media (max-width: 900px) {
		.hero-grid,
		.stats-grid,
		.feature-grid,
		.two-column,
		.playground-shell,
		.pill-row { grid-template-columns: 1fr; }
		.playground-inline,
		.playground-actions { grid-template-columns: 1fr; }
		.topbar-inner { align-items: flex-start; flex-direction: column; }
		nav { justify-content: flex-start; }
		.cta-row { grid-template-columns: 1fr; }
	}
`;

interface LayoutProps {
  title: string;
  description: string;
  currentPath: string;
  user: AuthenticatedUser | null;
  children: Child;
}

function renderUserPill(user: AuthenticatedUser | null) {
  if (!user) {
    return (
      <a class="user-pill" href="/sign-in">
        Guest Mode
      </a>
    );
  }

  const fallback =
    user.name?.slice(0, 1).toUpperCase() ??
    user.email?.slice(0, 1).toUpperCase() ??
    "Q";

  return (
    <a class="user-pill" href="/profile/settings">
      <span class="user-avatar">
        {user.image ? (
          <img src={user.image} alt={user.name ?? "Profile"} />
        ) : (
          fallback
        )}
      </span>
      <span>{user.name ?? user.email ?? "Signed in"}</span>
    </a>
  );
}

export function PageLayout(props: LayoutProps) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{props.title}</title>
        <meta name="description" content={props.description} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700&family=Space+Grotesk:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <style>{shellStyles}</style>
      </head>
      <body>
        <div class="shell">
          <header class="topbar">
            <div class="topbar-inner">
              <a class="brand" href="/">
                <span class="brand-mark">Q</span>
                <span class="brand-copy">
                  <strong>QuizSpin</strong>
                  <span>Street-quiz energy. AI session engine.</span>
                </span>
              </a>
              <nav>
                <a href="/" data-active={String(props.currentPath === "/")}>
                  Home
                </a>
                <a
                  href="/leaderboard"
                  data-active={String(props.currentPath === "/leaderboard")}
                >
                  Leaderboard
                </a>
                <a
                  href="/sign-in"
                  data-active={String(props.currentPath === "/sign-in")}
                >
                  Sign In
                </a>
                <a
                  href="/profile/settings"
                  data-active={String(props.currentPath.startsWith("/profile"))}
                >
                  Profile
                </a>
                {renderUserPill(props.user)}
              </nav>
            </div>
          </header>
          <main>{props.children}</main>
          <div class="footer-note">
            Hono-powered API at <strong>/api</strong>. Better Auth mounts at{" "}
            <strong>/api/auth</strong> when configured.
          </div>
        </div>
      </body>
    </html>
  );
}
