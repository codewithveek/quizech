/** @jsxImportSource hono/jsx */

import type { Child } from "hono/jsx";
import type { AuthenticatedUser } from "../../types";

const shellStyles = `
	:root {
		color-scheme: light;
		--bg: oklch(0.28 0.03 233);
		--bg-deep: oklch(0.24 0.025 236);
		--paper: oklch(0.985 0.007 95 / 0.96);
		--paper-strong: oklch(0.992 0.004 95 / 0.98);
		--paper-soft: oklch(0.966 0.011 92 / 0.94);
		--paper-tint: oklch(0.949 0.016 88 / 0.96);
		--ink: oklch(0.24 0.025 250);
		--muted: oklch(0.55 0.015 245);
		--line: oklch(0.84 0.012 90 / 0.72);
		--line-strong: oklch(0.74 0.018 88 / 0.48);
		--accent: oklch(0.77 0.18 126);
		--accent-deep: oklch(0.62 0.16 126);
		--accent-soft: oklch(0.93 0.05 126 / 0.9);
		--orange: oklch(0.73 0.17 58);
		--orange-soft: oklch(0.93 0.05 58 / 0.86);
		--danger: oklch(0.72 0.16 28);
		--danger-soft: oklch(0.95 0.03 30 / 0.92);
		--shadow-xl: 0 30px 80px oklch(0.12 0.015 250 / 0.28);
		--shadow-lg: 0 24px 54px oklch(0.13 0.015 250 / 0.18);
		--shadow-sm: 0 12px 24px oklch(0.16 0.014 250 / 0.1);
	}

	* { box-sizing: border-box; }
	html { scroll-behavior: smooth; }
	body {
		margin: 0;
		min-height: 100vh;
		font-family: "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif;
		color: var(--ink);
		background:
			radial-gradient(circle at top left, oklch(0.38 0.06 190 / 0.24), transparent 30%),
			radial-gradient(circle at top right, oklch(0.52 0.06 96 / 0.12), transparent 24%),
			radial-gradient(circle at bottom right, oklch(0.41 0.05 62 / 0.16), transparent 28%),
			linear-gradient(180deg, var(--bg) 0%, var(--bg-deep) 100%);
	}
	body::before {
		content: "";
		position: fixed;
		inset: 0;
		pointer-events: none;
		opacity: 0.22;
		background:
			repeating-linear-gradient(90deg, transparent 0 96px, rgba(255, 255, 255, 0.035) 96px 97px),
			repeating-linear-gradient(180deg, transparent 0 96px, rgba(255, 255, 255, 0.03) 96px 97px),
			radial-gradient(circle at 18% 24%, rgba(255, 255, 255, 0.08) 0 1px, transparent 1px 100%),
			radial-gradient(circle at 74% 64%, rgba(255, 255, 255, 0.08) 0 1px, transparent 1px 100%);
	}

	a { color: inherit; text-decoration: none; }
	main {
		width: min(1180px, calc(100% - 32px));
		margin: 0 auto 72px;
	}
	.shell {
		min-height: 100vh;
		padding: 18px 0 48px;
		position: relative;
	}
	.topbar {
		position: sticky;
		top: 16px;
		z-index: 20;
		padding: 0 16px;
	}
	.topbar-inner {
		width: min(1180px, calc(100% - 32px));
		margin: 0 auto;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 18px;
		padding: 14px 16px;
		border-radius: 30px;
		background: oklch(0.985 0.006 95 / 0.9);
		border: 1px solid oklch(0.86 0.012 90 / 0.78);
		box-shadow: 0 16px 44px oklch(0.12 0.015 250 / 0.18);
		backdrop-filter: blur(18px);
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 12px;
		font-weight: 700;
		letter-spacing: -0.02em;
	}
	.brand-mark {
		width: 44px;
		height: 44px;
		border-radius: 16px;
		display: grid;
		place-items: center;
		background: linear-gradient(145deg, var(--orange) 0%, oklch(0.8 0.15 78) 100%);
		color: oklch(0.99 0.004 95);
		font-size: 1.1rem;
		box-shadow: 0 16px 32px oklch(0.47 0.08 60 / 0.22);
	}
	.brand-copy strong {
		display: block;
		font-size: 1rem;
	}
	.brand-copy span {
		display: block;
		font-size: 0.77rem;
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
		font-weight: 600;
		transition: transform 180ms ease, background-color 180ms ease, color 180ms ease, border-color 180ms ease;
		border: 1px solid transparent;
	}
	nav a:hover {
		transform: translateY(-1px);
		color: var(--ink);
	}
	nav a[data-active="true"] {
		background: oklch(0.93 0.04 126 / 0.44);
		color: var(--ink);
		border-color: oklch(0.86 0.04 126 / 0.5);
	}
	.user-pill {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		padding: 8px 12px;
		background: oklch(0.975 0.008 95 / 0.98);
		border: 1px solid var(--line);
		border-radius: 999px;
		color: var(--ink);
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
	.copy-card,
	.feature-card {
		background: linear-gradient(180deg, var(--paper) 0%, var(--paper-tint) 100%);
		border: 1px solid var(--line);
		box-shadow: var(--shadow-lg);
		border-radius: 30px;
	}
	.hero-panel,
	.copy-card,
	.section-card,
	.table-card,
	.status-card,
	.feature-card {
		padding: 24px;
	}
	.eyebrow,
	.pill-badge,
	.launchpad-badge,
	.playground-chip,
	.spotlight-tag {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		padding: 7px 12px;
		border-radius: 999px;
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.eyebrow,
	.pill-badge,
	.playground-chip {
		background: var(--accent-soft);
		color: var(--accent-deep);
	}
	.launchpad-badge {
		background: var(--orange-soft);
		color: oklch(0.48 0.12 58);
	}
	.spotlight-tag {
		background: oklch(0.94 0.025 214 / 0.8);
		color: oklch(0.42 0.07 214);
		letter-spacing: 0.02em;
		text-transform: none;
	}
	.page-header {
		padding: 24px 0 14px;
	}
	.page-header h1,
	.hero-title,
	.section-title {
		margin: 0;
		letter-spacing: -0.05em;
		line-height: 0.95;
		font-weight: 800;
	}
	.page-header h1 { font-size: 3.35rem; margin-top: 16px; max-width: 12ch; }
	.hero-title { font-size: 4.35rem; max-width: 11ch; }
	.section-title { font-size: 2rem; margin-top: 10px; }
	.lede,
	.hero-copy,
	.section-copy,
	.muted,
	.playground-note {
		color: var(--muted);
		line-height: 1.68;
		font-size: 0.98rem;
		max-width: 70ch;
	}
	strong { color: var(--ink); }
	.feature-kicker,
	.signal-label,
	.metric-label,
	.mini-stat-label {
		text-transform: uppercase;
		letter-spacing: 0.08em;
		font-size: 0.75rem;
		font-weight: 800;
		color: oklch(0.48 0.08 74);
	}
	.hero-grid,
	.playground-shell,
	.story-layout,
	.stats-grid,
	.feature-grid,
	.two-column,
	.mode-grid,
	.hero-signal-grid,
	.playground-mini-grid {
		display: grid;
		gap: 18px;
	}
	.hero-grid {
		grid-template-columns: minmax(0, 1.15fr) minmax(340px, 0.85fr);
		align-items: start;
		padding: 18px 0 10px;
	}
	.hero-panel {
		padding: 34px;
		position: relative;
		overflow: hidden;
	}
	.hero-panel::before {
		content: "";
		position: absolute;
		inset: 0;
		background:
			radial-gradient(circle at 100% 0%, oklch(0.93 0.04 58 / 0.7), transparent 28%),
			radial-gradient(circle at 0% 100%, oklch(0.93 0.05 126 / 0.48), transparent 24%);
		pointer-events: none;
	}
	.hero-stage,
	.hero-stack,
	.hero-side,
	.launchpad-card,
	.stack,
	.story-stack,
	.mode-rail,
	.rule-list,
	.playground-form,
	.playground-list,
	.board-list,
	.benefit-list,
	.profile-grid {
		display: grid;
		gap: 16px;
	}
	.hero-stage > *,
	.quiz-preview-sheet > *,
	.playground-status > * {
		position: relative;
		z-index: 1;
	}
	.hero-signal-grid {
		grid-template-columns: repeat(3, minmax(0, 1fr));
		margin-top: 10px;
	}
	.signal-tile,
	.mini-stat {
		padding: 16px 18px;
		border-radius: 22px;
		background: oklch(0.988 0.005 95 / 0.78);
		border: 1px solid oklch(0.87 0.013 90 / 0.8);
		box-shadow: var(--shadow-sm);
	}
	.signal-tile strong,
	.mini-stat strong,
	.feature-card strong,
	.table-heading strong,
	.board-row strong {
		display: block;
		font-size: 1rem;
		margin: 6px 0;
	}
	.cta-row {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, max-content));
		gap: 12px;
		margin-top: 6px;
	}
	.cta {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		min-height: 50px;
		padding: 0 20px;
		border-radius: 18px;
		border: 1px solid transparent;
		font: inherit;
		font-weight: 800;
		cursor: pointer;
		transition: transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease, border-color 180ms ease;
	}
	.cta:hover { transform: translateY(-1px); }
	.cta-primary {
		background: linear-gradient(180deg, oklch(0.82 0.16 126) 0%, var(--accent) 100%);
		color: oklch(0.24 0.02 120);
		box-shadow: 0 18px 38px oklch(0.53 0.09 126 / 0.28);
	}
	.cta-secondary {
		background: var(--paper-strong);
		border-color: var(--line);
		color: var(--ink);
	}
	.quiz-preview-card {
		padding: 18px;
		background: linear-gradient(180deg, oklch(0.965 0.018 88 / 0.96) 0%, oklch(0.946 0.02 82 / 0.96) 100%);
	}
	.quiz-preview-banner,
	.launchpad-head,
	.board-row,
	.player-summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 14px;
	}
	.quiz-preview-banner {
		padding: 10px 12px;
		border-radius: 22px;
		background: var(--paper-strong);
		border: 1px solid var(--line);
	}
	.quiz-preview-sheet,
	.playground-output {
		position: relative;
		padding: 18px;
		border-radius: 28px;
		background: linear-gradient(180deg, var(--paper-strong) 0%, var(--paper-soft) 100%);
		border: 1px solid var(--line-strong);
		box-shadow: inset 0 -18px 40px oklch(0.86 0.012 90 / 0.24);
		overflow: hidden;
	}
	.quiz-preview-sheet::before,
	.playground-output::before {
		content: "";
		position: absolute;
		inset: 0;
		border-radius: inherit;
		pointer-events: none;
		opacity: 0.38;
		background:
			repeating-linear-gradient(90deg, transparent 0 46px, oklch(0.7 0.015 240 / 0.28) 46px 47px),
			repeating-linear-gradient(180deg, transparent 0 36px, oklch(0.7 0.015 240 / 0.26) 36px 37px);
	}
	.sheet-dots {
		display: grid;
		grid-template-columns: repeat(11, minmax(0, 1fr));
		gap: 8px;
		margin-bottom: 18px;
	}
	.sheet-dot {
		width: 11px;
		height: 11px;
		margin: 0 auto;
		border-radius: 999px;
		background: oklch(0.19 0.01 250);
	}
	.sheet-question {
		display: block;
		font-size: 1.55rem;
		line-height: 1.25;
		max-width: 16ch;
		margin-top: 12px;
	}
	.sheet-options,
	.spotlight-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}
	.sheet-options {
		flex-direction: column;
		margin-top: 18px;
	}
	.sheet-option,
	.playground-option,
	.playground-action {
		width: 100%;
		padding: 14px 16px;
		border-radius: 18px;
		border: 1px solid oklch(0.83 0.012 90 / 0.95);
		background: oklch(0.99 0.003 95 / 0.9);
		font: inherit;
		color: var(--ink);
		box-shadow: var(--shadow-sm);
	}
	.sheet-option-correct {
		background: oklch(0.95 0.03 160 / 0.96);
		border-color: oklch(0.73 0.09 160 / 0.72);
	}
	.sheet-option-wrong {
		background: var(--danger-soft);
		border-color: oklch(0.79 0.07 28 / 0.66);
	}
	.compact-list {
		gap: 0;
	}
	.rule-item {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 14px;
		padding: 14px 0;
		align-items: start;
		border-top: 1px solid var(--line);
	}
	.rule-item:first-child {
		padding-top: 0;
		border-top: none;
	}
	.rule-index,
	.board-rank {
		width: 36px;
		height: 36px;
		border-radius: 14px;
		display: grid;
		place-items: center;
		background: var(--orange-soft);
		color: oklch(0.48 0.12 58);
		font-size: 0.82rem;
		font-weight: 800;
		box-shadow: var(--shadow-sm);
		flex-shrink: 0;
	}
	.section-head {
		display: flex;
		align-items: end;
		justify-content: space-between;
		gap: 20px;
		margin: 36px 0 18px;
	}
	.compact-section-head {
		margin: 0 0 18px;
	}
	.section-head .section-copy {
		max-width: 58ch;
	}
	.playground-shell {
		grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr);
		margin-top: 24px;
	}
	.launchpad-card {
		padding: 26px;
	}
	.playground-form {
		gap: 16px;
	}
	.playground-field {
		display: grid;
		gap: 8px;
	}
	.playground-field label {
		font-size: 0.8rem;
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: oklch(0.48 0.08 74);
	}
	.playground-field input,
	.playground-field select {
		width: 100%;
		min-height: 50px;
		padding: 0 14px;
		border-radius: 16px;
		border: 1px solid oklch(0.82 0.014 90 / 0.9);
		background: oklch(0.99 0.003 95 / 0.98);
		font: inherit;
		color: var(--ink);
	}
	.playground-field input:focus,
	.playground-field select:focus {
		outline: 2px solid oklch(0.83 0.06 58 / 0.6);
		outline-offset: 2px;
	}
	.playground-inline,
	.playground-actions,
	.two-column,
	.feature-grid,
	.mode-grid,
	.playground-mini-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.playground-output {
		min-height: 100%;
	}
	.playground-status {
		padding: 18px;
		border-radius: 24px;
		background: oklch(0.99 0.004 95 / 0.78);
		border: 1px solid oklch(0.83 0.012 90 / 0.82);
	}
	.playground-status-idle {
		min-height: 100%;
		display: grid;
		align-content: start;
		gap: 14px;
	}
	.playground-list {
		margin-top: 16px;
	}
	.playground-option,
	.playground-action {
		text-align: left;
		cursor: pointer;
		transition: transform 180ms ease, border-color 180ms ease, background-color 180ms ease;
	}
	.playground-action {
		text-align: center;
		font-weight: 800;
		background: var(--paper-soft);
	}
	.playground-option:hover:not([disabled]),
	.playground-action:hover:not([disabled]) {
		transform: translateY(-1px);
		border-color: oklch(0.74 0.03 126 / 0.72);
		background: oklch(0.97 0.014 126 / 0.16);
	}
	.playground-option[disabled],
	.playground-action[disabled] {
		opacity: 0.6;
		cursor: wait;
	}
	.playground-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-bottom: 14px;
	}
	.playground-feedback {
		margin-top: 14px;
		padding: 14px 16px;
		border-radius: 20px;
		background: oklch(0.99 0.004 95 / 0.82);
		border: 1px solid var(--line);
	}
	.playground-feedback strong {
		display: block;
		margin-bottom: 6px;
	}
	.story-layout {
		grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.12fr);
		margin-top: 30px;
		align-items: start;
	}
	.editorial-panel {
		padding: 30px;
	}
	.mode-grid,
	.feature-grid {
		gap: 16px;
	}
	.mode-card {
		padding: 22px;
		border-radius: 24px;
		background: linear-gradient(180deg, oklch(0.985 0.007 95 / 0.96) 0%, oklch(0.956 0.012 90 / 0.94) 100%);
		border: 1px solid var(--line);
		box-shadow: var(--shadow-sm);
	}
	.mode-card[data-mode="category"] {
		background: linear-gradient(180deg, oklch(0.98 0.01 95 / 0.96) 0%, oklch(0.95 0.02 84 / 0.94) 100%);
	}
	.mode-card[data-mode="speed"] {
		background: linear-gradient(180deg, oklch(0.97 0.02 120 / 0.94) 0%, oklch(0.95 0.03 134 / 0.92) 100%);
	}
	.mode-card[data-mode="alphabet"] {
		background: linear-gradient(180deg, oklch(0.98 0.02 220 / 0.95) 0%, oklch(0.95 0.02 236 / 0.92) 100%);
	}
	.mode-card[data-mode="random"] {
		background: linear-gradient(180deg, oklch(0.98 0.012 72 / 0.96) 0%, oklch(0.94 0.03 58 / 0.92) 100%);
	}
	.mode-card-topline {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 10px;
	}
	.home-bottom-panel {
		margin-top: 30px;
		padding: 28px;
	}
	.home-feature-card {
		background: oklch(0.99 0.004 95 / 0.72);
	}
	.page-hero-grid {
		grid-template-columns: minmax(0, 1.05fr) minmax(320px, 0.95fr);
	}
	.board-hero .hero-title,
	.auth-title {
		max-width: 12ch;
	}
	.board-spotlight,
	.auth-side-card,
	.profile-side-card {
		display: grid;
		gap: 14px;
	}
	.board-row {
		padding: 14px 16px;
		border-radius: 22px;
		background: oklch(0.99 0.004 95 / 0.78);
		border: 1px solid var(--line);
	}
	.board-copy {
		flex: 1;
		min-width: 0;
	}
	.board-copy span,
	.metric-subtle {
		display: block;
		color: var(--muted);
		font-size: 0.92rem;
	}
	.board-points {
		font-weight: 800;
		white-space: nowrap;
	}
	.table {
		width: 100%;
		border-collapse: collapse;
		margin-top: 14px;
	}
	.table th,
	.table td {
		padding: 14px 0;
		text-align: left;
		border-bottom: 1px solid oklch(0.86 0.012 90 / 0.72);
		font-size: 0.95rem;
	}
	.table th {
		color: var(--muted);
		font-weight: 700;
	}
	.table tr:last-child td {
		border-bottom: none;
	}
	.rank-badge {
		width: 38px;
		height: 38px;
		border-radius: 15px;
		display: grid;
		place-items: center;
		font-weight: 800;
		background: var(--orange-soft);
		color: oklch(0.48 0.12 58);
	}
	.empty-state {
		padding: 18px 0 4px;
		color: var(--muted);
	}
	.player-summary {
		padding: 16px 18px;
		border-radius: 22px;
		background: oklch(0.99 0.004 95 / 0.78);
		border: 1px solid var(--line);
		align-items: flex-start;
	}
	.player-locker {
		display: grid;
		gap: 14px;
	}
	.table-card,
	.footer-note {
		position: relative;
	}
	.footer-note {
		width: min(1180px, calc(100% - 32px));
		margin: 0 auto;
		padding: 0 4px;
		color: oklch(0.84 0.01 92 / 0.84);
		font-size: 0.9rem;
	}
	@media (max-width: 980px) {
		.hero-grid,
		.playground-shell,
		.story-layout,
		.feature-grid,
		.two-column,
		.mode-grid,
		.page-hero-grid,
		.hero-signal-grid {
			grid-template-columns: 1fr;
		}
		.playground-inline,
		.playground-actions,
		.playground-mini-grid {
			grid-template-columns: 1fr;
		}
		.topbar-inner {
			align-items: flex-start;
			flex-direction: column;
		}
		nav {
			justify-content: flex-start;
		}
		.cta-row {
			grid-template-columns: 1fr;
		}
		.page-header h1 { font-size: 2.8rem; }
		.hero-title { font-size: 3.2rem; }
		.section-title { font-size: 1.72rem; }
		.section-head {
			flex-direction: column;
			align-items: flex-start;
		}
	}
	@media (max-width: 640px) {
		main,
		.topbar-inner,
		.footer-note {
			width: min(1180px, calc(100% - 24px));
		}
		.topbar {
			padding: 0 12px;
		}
		.hero-panel,
		.copy-card,
		.section-card,
		.table-card,
		.status-card,
		.feature-card,
		.launchpad-card {
			padding: 20px;
		}
		.sheet-question {
			font-size: 1.3rem;
		}
		.quiz-preview-banner,
		.launchpad-head,
		.board-row,
		.player-summary {
			align-items: flex-start;
			flex-direction: column;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		html { scroll-behavior: auto; }
		*, *::before, *::after {
			transition-duration: 0ms !important;
			animation-duration: 0ms !important;
		}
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
        Guest Play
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
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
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
                  <span>Fast rounds, bright pressure, replay energy.</span>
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
            Built for quick rematches, visible stakes, and cleaner
            public-pressure trivia.
          </div>
        </div>
      </body>
    </html>
  );
}
