// ==UserScript==
// @name            Undiscord (All DMs)
// @description     Delete your messages in ALL your Discord DMs automatically, one after another. Based on Undiscord by victornpb.
// @version         5.2.6.3
// @author          victornpb (original Undiscord), mubashirX (All DMs mod)
// @homepageURL     https://github.com/mubashirX/undiscord-all-dms
// @supportURL      https://github.com/mubashirX/undiscord-all-dms/issues
// @match           https://*.discord.com/app
// @match           https://*.discord.com/channels/*
// @match           https://*.discord.com/login
// @license         MIT
// @namespace       https://github.com/mubashirX/undiscord-all-dms
// @icon            https://victornpb.github.io/undiscord/images/icon128.png
// @contributionURL https://www.buymeacoffee.com/vitim
// @downloadURL     https://raw.githubusercontent.com/mubashirX/undiscord-all-dms/main/undiscord-all-dms.user.js
// @updateURL       https://raw.githubusercontent.com/mubashirX/undiscord-all-dms/main/undiscord-all-dms.user.js
// @grant           none
// @attribution     Original project (https://github.com/victornpb/undiscord)
// ==/UserScript==
/*
 * Undiscord (All DMs) is a modified version of Undiscord.
 * Original project: https://github.com/victornpb/undiscord (MIT, (c) 2019-2025 Victornpb and contributors).
 * Changes in this fork: "Load ALL my DMs" button, single confirmation for batch runs,
 * failed DMs are skipped instead of aborting the batch, rate-limit handling that waits what Discord asks for,
 * 2s pause between chats, redesigned UI with live stats.
 */
(function () {
	'use strict';

	/* rollup-plugin-baked-env */
	const VERSION = "5.2.6";

	var themeCss = (`
/* ===== Undiscord (All DMs) UI ===== */
#undiscord {
  --u-bg: #313338; --u-deep: #1e1f22; --u-side: #2b2d31; --u-input: #1e1f22; --u-log: #111214;
  --u-border: rgba(255,255,255,.07); --u-text: #dbdee1; --u-head: #f2f3f5; --u-muted: #949ba4;
  --u-brand: #5865f2; --u-brand-h: #4752c4; --u-pink: #eb459e; --u-danger: #da373c; --u-danger-h: #a12d2f;
  --u-green: #57f287; --u-red: #ff8a8d;
  position: fixed; z-index: 100; top: 58px; right: 10px; display: flex; flex-direction: column;
  width: 880px; height: 80vh; min-width: 640px; max-width: 100vw; min-height: 480px; max-height: 100vh;
  color: var(--u-text); background: var(--u-bg); border: 1px solid var(--u-border); border-radius: 14px; overflow: hidden;
  box-shadow: 0 24px 64px rgba(0,0,0,.55), 0 0 0 1px rgba(0,0,0,.35);
  font-family: "gg sans", "Noto Sans", "Segoe UI", -apple-system, "Helvetica Neue", Arial, sans-serif; font-size: 14px;
  will-change: top, left, width, height;
}
#undiscord, #undiscord * { box-sizing: border-box; }
#undiscord a { color: #00a8fc; text-decoration: none; }
#undiscord a:hover { text-decoration: underline; }
#undiscord sup { vertical-align: top; }
#undiscord .spacer { flex-grow: 1; }
#undiscord .row { display: flex; flex-direction: row; align-items: center; }
#undiscord .col { display: flex; flex-direction: column; }
#undiscord .mb1 { margin-bottom: 8px; }

/* header */
#undiscord .header { position: relative; display: flex; align-items: center; gap: 12px; height: 60px; min-height: 60px; padding: 0 12px 0 14px; cursor: grab;
  background: linear-gradient(90deg, rgba(88,101,242,.22), rgba(235,69,158,.08) 55%, transparent), var(--u-deep); }
#undiscord .header::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: linear-gradient(90deg, var(--u-brand), var(--u-pink)); opacity: .85; }
#undiscord .logo { width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; flex-shrink: 0; color: #fff;
  background: linear-gradient(135deg, var(--u-brand), var(--u-pink)); box-shadow: 0 4px 14px rgba(88,101,242,.45); }
#undiscord .titles { display: flex; flex-direction: column; line-height: 1.25; min-width: 0; }
#undiscord .titles h3 { margin: 0; font-size: 16px; font-weight: 800; color: var(--u-head); white-space: nowrap; }
#undiscord .tag { display: inline-block; margin-left: 6px; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: .03em; vertical-align: 2px;
  color: #dfe1ff; background: linear-gradient(90deg, rgba(88,101,242,.55), rgba(235,69,158,.45)); }
#undiscord .subtitle { font-size: 12px; color: var(--u-muted); white-space: nowrap; }
#undiscord .pill { display: flex; align-items: center; gap: 7px; padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 700; color: var(--u-muted); background: rgba(255,255,255,.06); white-space: nowrap; }
#undiscord .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
#undiscord .pill.running { color: var(--u-red); background: rgba(218,55,60,.16); }
#undiscord .pill.running::before { animation: u-pulse 1.1s ease-in-out infinite; }
#undiscord .pill.done { color: var(--u-green); background: rgba(35,165,90,.16); }
@keyframes u-pulse { 50% { opacity: .25; transform: scale(.65); } }
#undiscord #hide { width: 32px; height: 32px; border-radius: 8px; display: grid; place-items: center; color: var(--u-muted); cursor: pointer; flex-shrink: 0; }
#undiscord #hide:hover { background: rgba(255,255,255,.08); color: var(--u-head); }

/* layout */
#undiscord .window-body { display: flex; flex-direction: row; height: calc(100% - 60px); }
#undiscord .sidebar { width: 300px; min-width: 270px; height: 100%; overflow-y: auto; padding: 14px 12px; background: var(--u-side); border-right: 1px solid var(--u-border); }
#undiscord .main { display: flex; flex-direction: column; flex-grow: 1; min-width: 0; background: var(--u-bg); }
#undiscord.hide-sidebar .sidebar { display: none; }

/* hero card */
#undiscord .hero { padding: 14px; margin-bottom: 12px; border-radius: 12px; border: 1px solid rgba(88,101,242,.5);
  background: linear-gradient(160deg, rgba(88,101,242,.30), rgba(235,69,158,.12)); }
#undiscord .hero-title { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; font-size: 14px; font-weight: 800; color: var(--u-head); }
#undiscord .hero-desc { margin-bottom: 12px; font-size: 12.5px; line-height: 1.45; color: #c4c9ce; }
#undiscord .chip { margin-top: 10px; padding: 7px 10px; border-radius: 8px; font-size: 12px; font-weight: 700; color: var(--u-green); background: rgba(35,165,90,.16); }

/* collapsible sections */
#undiscord details { margin-bottom: 8px; border-radius: 10px; border: 1px solid var(--u-border); background: rgba(0,0,0,.14); overflow: hidden; }
#undiscord summary { list-style: none; display: flex; align-items: center; gap: 8px; padding: 11px 12px; cursor: pointer; user-select: none; font-size: 13px; font-weight: 700; color: var(--u-head); }
#undiscord summary::-webkit-details-marker { display: none; }
#undiscord summary::after { content: ""; margin-left: auto; width: 7px; height: 7px; border-right: 2px solid var(--u-muted); border-bottom: 2px solid var(--u-muted); transform: rotate(-45deg); transition: transform .15s; }
#undiscord details[open] > summary::after { transform: rotate(45deg); }
#undiscord summary:hover { background: rgba(255,255,255,.04); }
#undiscord details > fieldset { padding: 0 12px; }
#undiscord details > fieldset:last-of-type { padding-bottom: 12px; }
#undiscord fieldset { border: none; margin: 0 0 6px; padding: 0; min-width: 0; }
#undiscord legend, #undiscord .lbl { display: flex; width: 100%; align-items: center; justify-content: space-between; float: none; padding: 0; margin: 8px 0 6px;
  font-size: 11px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--u-muted); }
#undiscord legend a, #undiscord .lbl a { font-size: 11px; font-weight: 500; letter-spacing: 0; text-transform: none; }
#undiscord details hr { border: none; border-top: 1px solid var(--u-border); margin: 10px 0; }
#undiscord .sectionDescription { margin: 6px 0 4px; font-size: 12px; line-height: 1.45; color: var(--u-muted); }

/* inputs */
#undiscord input[type="text"], #undiscord input[type="search"], #undiscord input[type="password"], #undiscord input[type="number"], #undiscord input[type="datetime-local"] {
  width: 100%; height: 38px; padding: 0 12px; font-family: inherit; font-size: 14px; color: var(--u-text);
  background: var(--u-input); border: 1px solid rgba(0,0,0,.4); border-radius: 8px; outline: none; transition: border-color .15s, box-shadow .15s; color-scheme: dark; }
#undiscord input[type="text"]:focus, #undiscord input[type="datetime-local"]:focus { border-color: var(--u-brand); box-shadow: 0 0 0 3px rgba(88,101,242,.28); }
#undiscord input::placeholder { color: #6d6f78; }
#undiscord input[type="file"] { width: 100%; font-size: 12px; color: var(--u-muted); }
#undiscord input[type="file"]::file-selector-button { margin-right: 10px; padding: 7px 12px; border: none; border-radius: 8px; color: #fff; background: #4e5058; font: inherit; font-weight: 600; cursor: pointer; }
#undiscord input[type="range"] { flex-grow: 1; height: auto; padding: 0; margin: 0; border: none; background: transparent; accent-color: var(--u-brand); }
#undiscord input[type="checkbox"] { width: 16px; height: 16px; margin: 0; accent-color: var(--u-brand); cursor: pointer; flex-shrink: 0; }
#undiscord .input-wrapper { display: flex; align-items: center; gap: 8px; width: 100%; }
#undiscord .input-wrapper .info { font-size: 16px; color: var(--u-muted); }
#undiscord #searchDelayValue, #undiscord #deleteDelayValue { min-width: 70px; padding: 5px 8px; border-radius: 6px; text-align: right; font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--u-head); background: var(--u-input); }
#undiscord .multiInput { display: flex; align-items: center; gap: 6px; width: 100%; }
#undiscord .multiInput .input-wrapper { flex-grow: 1; min-width: 0; }
#undiscord .check { display: flex; align-items: center; gap: 8px; padding: 4px 0; font-size: 13px; font-weight: 500; color: var(--u-text); cursor: pointer; user-select: none; }

/* buttons */
#undiscord button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 34px; padding: 0 14px; flex-shrink: 0;
  font-family: inherit; font-size: 13px; font-weight: 600; white-space: nowrap; color: #fff; background: #4e5058; border: none; border-radius: 8px; cursor: pointer;
  transition: background .15s, box-shadow .15s, transform .05s; }
#undiscord button:hover { background: #6d6f78; }
#undiscord button:active { transform: translateY(1px); }
#undiscord .multiInput button { height: 38px; padding: 0 12px; background: rgba(255,255,255,.08); }
#undiscord .multiInput button:hover { background: rgba(255,255,255,.16); }
#undiscord button.primary { background: var(--u-brand); }
#undiscord button.primary:hover { background: var(--u-brand-h); }
#undiscord button.danger { background: var(--u-danger); box-shadow: 0 4px 14px rgba(218,55,60,.3); }
#undiscord button.danger:hover { background: var(--u-danger-h); }
#undiscord button.ghost { color: var(--u-muted); background: transparent; }
#undiscord button.ghost:hover { color: var(--u-head); background: rgba(255,255,255,.07); }
#undiscord button.block { width: 100%; height: 40px; font-size: 14px; }
#undiscord button.lg { height: 38px; padding: 0 18px; font-size: 14px; }
#undiscord button.icon-btn { width: 38px; height: 38px; padding: 0; }
#undiscord :disabled { display: none !important; }

/* toolbar, stats, progress */
#undiscord .tbar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 12px 14px; border-bottom: 1px solid var(--u-border); }
#undiscord .stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; padding: 12px 14px 0; }
#undiscord .stat { min-width: 0; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--u-border); background: var(--u-side); }
#undiscord .stat .k { font-size: 11px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase; color: var(--u-muted); }
#undiscord .stat .v { margin-top: 2px; font-size: 21px; font-weight: 800; color: var(--u-head); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#undiscord .stat .s { min-height: 15px; margin-top: 1px; font-size: 11.5px; color: var(--u-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#undiscord .stat.green .v { color: var(--u-green); }
#undiscord .stat.red .v { color: var(--u-red); }
#undiscord .progress-wrap { display: flex; align-items: center; gap: 10px; padding: 12px 14px 0; }
#undiscord #progressBar { flex-grow: 1; height: 8px; margin: 0; border: none; border-radius: 999px; overflow: hidden; -webkit-appearance: none; appearance: none; background: rgba(255,255,255,.07); }
#undiscord #progressBar::-webkit-progress-bar { background: rgba(255,255,255,.07); border-radius: 999px; }
#undiscord #progressBar::-webkit-progress-value { background: linear-gradient(90deg, var(--u-brand), var(--u-pink)); border-radius: 999px; transition: width .3s; }
#undiscord #progressBar::-moz-progress-bar { background: linear-gradient(90deg, var(--u-brand), var(--u-pink)); border-radius: 999px; }
#undiscord #progressBar:indeterminate { background: linear-gradient(90deg, transparent, rgba(88,101,242,.85), transparent) 0 0 / 35% 100% no-repeat, rgba(255,255,255,.07); animation: u-indet 1.2s linear infinite; }
#undiscord #progressBar:indeterminate::-webkit-progress-bar { background: transparent; }
@keyframes u-indet { from { background-position: -50% 0, 0 0; } to { background-position: 150% 0, 0 0; } }
#undiscord #progressPercent { font-size: 12px; color: var(--u-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }

/* log */
#undiscord #logArea { flex-grow: 1; margin: 12px 14px; padding: 12px 14px; overflow: auto; cursor: auto; user-select: text;
  white-space: pre-wrap; word-break: break-word; font-family: "JetBrains Mono", Consolas, "Liberation Mono", Menlo, monospace; font-size: 12px; line-height: 1.55;
  color: var(--u-text); background: var(--u-log); border: 1px solid var(--u-border); border-radius: 10px; }
#undiscord .log { margin-bottom: .2em; }
#undiscord .log-debug { color: inherit; }
#undiscord .log-info { color: #00a8fc; }
#undiscord .log-verb { color: #80848e; }
#undiscord .log-warn { color: #f0b232; }
#undiscord .log-error { color: #f23f42; }
#undiscord .log-success { color: #23a55a; }
#undiscord .welcome { white-space: normal; font-family: "gg sans", "Noto Sans", "Segoe UI", -apple-system, Arial, sans-serif; }
#undiscord .welcome h4 { margin: 2px 0 12px; font-size: 15px; color: var(--u-head); }
#undiscord .steps { display: grid; gap: 8px; margin-bottom: 14px; }
#undiscord .step { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; font-size: 13px; line-height: 1.45; border-radius: 10px; border: 1px solid var(--u-border); background: var(--u-side); }
#undiscord .step .n { width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; flex-shrink: 0; font-size: 12px; font-weight: 800; color: #fff; background: linear-gradient(135deg, var(--u-brand), var(--u-pink)); }
#undiscord .welcome .foot { font-size: 12px; color: var(--u-muted); }

/* footer */
#undiscord .footer { position: relative; display: flex; align-items: center; gap: 10px; padding: 0 14px 10px; }
#undiscord .credits { margin-top: 14px; padding: 0 4px; font-size: 11.5px; line-height: 1.6; text-align: center; color: var(--u-muted); }
.resize-handle { position: absolute; bottom: -15px; right: -15px; width: 30px; height: 30px; transform: rotate(-45deg); background: repeating-linear-gradient(0, rgba(255,255,255,.18), rgba(255,255,255,.18) 1px, transparent 2px, transparent 4px); cursor: nwse-resize; }

/* scrollbars */
#undiscord .scroll::-webkit-scrollbar { width: 8px; height: 8px; }
#undiscord .scroll::-webkit-scrollbar-corner { background: transparent; }
#undiscord .scroll::-webkit-scrollbar-thumb { background-clip: padding-box; border: 2px solid transparent; border-radius: 4px; background-color: rgba(255,255,255,.14); min-height: 40px; }
#undiscord .scroll::-webkit-scrollbar-track { background: transparent; }

/* streamer mode (redact) */
#undiscord.redact .priv { display: none !important; }
#undiscord.redact x:not(:active) { color: transparent !important; background-color: #4e5058 !important; border-radius: 3px; cursor: default; user-select: none; }
#undiscord.redact x:hover { position: relative; }
#undiscord.redact x:hover::after { content: "Redacted information (Streamer mode: ON)"; position: absolute; display: inline-block; top: -32px; left: -20px; padding: 4px; width: 150px; font-size: 8pt; text-align: center; white-space: pre-wrap; background-color: #111214; box-shadow: 0 8px 16px rgba(0,0,0,.4); color: var(--u-text); border-radius: 5px; pointer-events: none; }
#undiscord.redact [priv] { -webkit-text-security: disc !important; }

/* toolbar trash button inside Discord */
#undicord-btn { position: relative; width: auto; height: 24px; margin: 0 8px; cursor: pointer; color: var(--interactive-normal, #b5bac1); flex: 0 0 auto; }
#undicord-btn:hover { color: var(--interactive-hover, #dbdee1); }
#undicord-btn progress { position: absolute; top: 25px; left: -4px; width: 32px; height: 4px; display: none; -webkit-appearance: none; appearance: none; border: none; border-radius: 4px; overflow: hidden; background: rgba(255,255,255,.12); }
#undicord-btn progress::-webkit-progress-bar { background: rgba(255,255,255,.12); }
#undicord-btn progress::-webkit-progress-value { background: #eb459e; }
#undicord-btn.running { color: #f23f42 !important; }
#undicord-btn.running progress { display: block; }
`);

	var mainCss = (``);

	var dragCss = (`
[name^="grab-"] { position: absolute; --size: 6px; --corner-size: 16px; --offset: -1px; z-index: 9; }
[name^="grab-"]:hover{ background: rgba(128,128,128,0.1); }
[name="grab-t"] { top: 0px; left: var(--corner-size); right: var(--corner-size); height: var(--size); margin-top: var(--offset); cursor: ns-resize; }
[name="grab-r"] { top: var(--corner-size); bottom: var(--corner-size); right: 0px; width: var(--size); margin-right: var(--offset); 
  cursor: ew-resize; }
[name="grab-b"] { bottom: 0px; left: var(--corner-size); right: var(--corner-size); height: var(--size); margin-bottom: var(--offset); cursor: ns-resize; }
[name="grab-l"] { top: var(--corner-size); bottom: var(--corner-size); left: 0px; width: var(--size); margin-left: var(--offset); cursor: ew-resize; }
[name="grab-tl"] { top: 0px; left: 0px; width: var(--corner-size); height: var(--corner-size); margin-top: var(--offset); margin-left: var(--offset); cursor: nwse-resize; }
[name="grab-tr"] { top: 0px; right: 0px; width: var(--corner-size); height: var(--corner-size); margin-top: var(--offset); margin-right: var(--offset); cursor: nesw-resize; }
[name="grab-br"] { bottom: 0px; right: 0px; width: var(--corner-size); height: var(--corner-size); margin-bottom: var(--offset); margin-right: var(--offset); cursor: nwse-resize; }
[name="grab-bl"] { bottom: 0px; left: 0px; width: var(--corner-size); height: var(--corner-size); margin-bottom: var(--offset); margin-left: var(--offset); cursor: nesw-resize; }
`);

	var buttonHtml = (`
<div id="undicord-btn" tabindex="0" role="button" aria-label="Delete Messages" title="Delete Messages with Undiscord">
    <svg aria-hidden="false" width="24" height="24" viewBox="0 0 24 24">
        <path fill="currentColor" d="M15 3.999V2H9V3.999H3V5.999H21V3.999H15Z"></path>
        <path fill="currentColor" d="M5 6.99902V18.999C5 20.101 5.897 20.999 7 20.999H17C18.103 20.999 19 20.101 19 18.999V6.99902H5ZM11 17H9V11H11V17ZM15 17H13V11H15V17Z"></path>
    </svg>
    <progress></progress>
</div>
`);

	var undiscordTemplate = (`
<div id="undiscord" class="browser container redact" style="display:none;">
    <div class="header">
        <div class="logo">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
                <path fill="currentColor" d="M15 3.999V2H9V3.999H3V5.999H21V3.999H15Z"></path>
                <path fill="currentColor" d="M5 6.99902V18.999C5 20.101 5.897 20.999 7 20.999H17C18.103 20.999 19 20.101 19 18.999V6.99902H5ZM11 17H9V11H11V17ZM15 17H13V11H15V17Z"></path>
            </svg>
        </div>
        <div class="titles">
            <h3>Undiscord<span class="tag">ALL DMs</span></h3>
            <span class="subtitle">Bulk delete your messages</span>
        </div>
        <div class="spacer"></div>
        <span id="statusPill" class="pill">Idle</span>
        <div id="hide" aria-label="Close" role="button" tabindex="0">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24">
                <path fill="currentColor" d="M18.4 4L12 10.4L5.6 4L4 5.6L10.4 12L4 18.4L5.6 20L12 13.6L18.4 20L20 18.4L13.6 12L20 5.6L18.4 4Z"></path>
            </svg>
        </div>
    </div>
    <div class="window-body">
        <div class="sidebar scroll">
            <div class="hero">
                <div class="hero-title">⚡ All DMs mode</div>
                <div class="hero-desc">Queue every open DM, then press <b>Delete</b> once. It goes through all of them by itself.</div>
                <button id="getAllDms" class="primary block">Load ALL my DMs</button>
                <label class="check" style="margin-top:8px"><input id="includeGroupDms" type="checkbox" checked>Include group DMs</label>
                <div id="dmCount" class="chip" style="display:none"></div>
            </div>

            <details open>
                <summary>👤 General</summary>
                <fieldset>
                    <legend>Author ID <a href="{{WIKI}}/authorId" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="multiInput">
                        <div class="input-wrapper"><input class="input" id="authorId" type="text" placeholder="Your user ID" priv></div>
                        <button id="getAuthor">me</button>
                    </div>
                </fieldset>
                <fieldset>
                    <legend>Server ID <a href="{{WIKI}}/guildId" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="multiInput">
                        <div class="input-wrapper"><input class="input" id="guildId" type="text" placeholder="@me for DMs" priv></div>
                        <button id="getGuild">current</button>
                    </div>
                </fieldset>
                <fieldset>
                    <legend>Channel ID <a href="{{WIKI}}/channelId" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="multiInput">
                        <div class="input-wrapper"><input class="input" id="channelId" type="text" placeholder="One ID, or many separated by commas" priv></div>
                        <button id="getChannel">current</button>
                    </div>
                    <label class="check"><input id="includeNsfw" type="checkbox">This is a NSFW channel</label>
                </fieldset>
            </details>

            <details>
                <summary>📦 Wipe Archive</summary>
                <fieldset>
                    <legend>Import index.json <a href="{{WIKI}}/importJson" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="input-wrapper"><input type="file" id="importJsonInput" accept="application/json,.json"></div>
                    <div class="sectionDescription">Includes DMs you already closed. Request your data from Discord, then pick <b>messages/index.json</b> from the package.</div>
                </fieldset>
            </details>

            <details>
                <summary>🔍 Filter</summary>
                <fieldset>
                    <legend>Search <a href="{{WIKI}}/filters" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="input-wrapper"><input id="search" type="text" placeholder="Only messages containing…" priv></div>
                    <label class="check"><input id="hasLink" type="checkbox">has: link</label>
                    <label class="check"><input id="hasFile" type="checkbox">has: file</label>
                    <label class="check"><input id="includePinned" type="checkbox">Include pinned</label>
                </fieldset>
                <fieldset>
                    <legend>Pattern <a href="{{WIKI}}/pattern" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="input-wrapper">
                        <span class="info">/</span><input id="pattern" type="text" placeholder="regular expression" priv><span class="info">/</span>
                    </div>
                    <div class="sectionDescription">Only delete messages that match the regular expression.</div>
                </fieldset>
            </details>

            <details>
                <summary>🧭 Messages interval</summary>
                <fieldset>
                    <legend>Interval of messages <a href="{{WIKI}}/messageId" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="multiInput mb1">
                        <div class="input-wrapper"><input id="minId" type="text" placeholder="After a message" priv></div>
                        <button id="pickMessageAfter">Pick</button>
                    </div>
                    <div class="multiInput">
                        <div class="input-wrapper"><input id="maxId" type="text" placeholder="Before a message" priv></div>
                        <button id="pickMessageBefore">Pick</button>
                    </div>
                    <div class="sectionDescription">Only delete messages between two messages.</div>
                </fieldset>
            </details>

            <details>
                <summary>📅 Date interval</summary>
                <fieldset>
                    <legend>After date <a href="{{WIKI}}/dateRange" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="input-wrapper"><input id="minDate" type="datetime-local" title="Messages posted AFTER this date"></div>
                    <div class="lbl">Before date</div>
                    <div class="input-wrapper"><input id="maxDate" type="datetime-local" title="Messages posted BEFORE this date"></div>
                    <div class="sectionDescription">Doesn't work together with "Messages interval".</div>
                </fieldset>
            </details>

            <details>
                <summary>⚙️ Advanced settings</summary>
                <fieldset>
                    <legend>Search delay <a href="{{WIKI}}/delay" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="input-wrapper">
                        <input id="searchDelay" type="range" value="30000" step="100" min="100" max="60000">
                        <div id="searchDelayValue"></div>
                    </div>
                </fieldset>
                <fieldset>
                    <legend>Delete delay <a href="{{WIKI}}/delay" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="input-wrapper">
                        <input id="deleteDelay" type="range" value="1000" step="50" min="50" max="10000">
                        <div id="deleteDelayValue"></div>
                    </div>
                    <div class="sectionDescription">Lower is faster but gets rate-limited more. Defaults are safest.</div>
                </fieldset>
                <fieldset>
                    <legend>Authorization Token <a href="{{WIKI}}/authToken" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="multiInput">
                        <div class="input-wrapper"><input class="input" id="token" type="text" autocomplete="dont" placeholder="Auto-detected" priv></div>
                        <button id="getToken">fill</button>
                    </div>
                </fieldset>
            </details>

            <div class="credits">
                Based on <a href="{{HOME}}" target="_blank" rel="noopener noreferrer">Undiscord</a> {{VERSION}} by victornpb<br>
                <a href="{{MODHOME}}" target="_blank" rel="noopener noreferrer">All DMs mod</a>
            </div>
        </div>

        <div class="main col">
            <div class="tbar">
                <button id="toggleSidebar" class="icon-btn" title="Toggle sidebar">☰</button>
                <button id="start" class="danger lg" title="Start the deletion process">▶ Delete</button>
                <button id="stop" class="lg" title="Stop the deletion process" disabled>■ Stop</button>
                <button id="clear" class="ghost">Clear log</button>
                <span class="spacer"></span>
                <label class="check" title="Hide sensitive information on your screen for taking screenshots">
                    <input id="redact" type="checkbox" checked>Streamer mode
                </label>
            </div>
            <div class="stats">
                <div class="stat green"><div class="k">Deleted</div><div class="v" id="statDeleted">0</div><div class="s" id="statDeletedSub">&nbsp;</div></div>
                <div class="stat red"><div class="k">Failed</div><div class="v" id="statFailed">0</div><div class="s">&nbsp;</div></div>
                <div class="stat"><div class="k">Chat</div><div class="v" id="statJob">–</div><div class="s" id="statJobSub">&nbsp;</div></div>
                <div class="stat"><div class="k">Elapsed</div><div class="v" id="statTime">0h 0m 0s</div><div class="s" id="statTimeSub">&nbsp;</div></div>
            </div>
            <div class="progress-wrap">
                <progress id="progressBar" style="display:none;"></progress>
                <div id="progressPercent" style="display:none;"></div>
            </div>
            <pre id="logArea" class="logarea scroll"><div class="welcome"><h4>Quick start</h4><div class="steps"><div class="step"><span class="n">1</span><div>Click <b>Load ALL my DMs</b> in the sidebar. Your user ID and every open DM get filled in.</div></div><div class="step"><span class="n">2</span><div>Optional: add filters (text, links, files, dates) in the sidebar. They apply to every DM.</div></div><div class="step"><span class="n">3</span><div>Press <b>▶ Delete</b> and confirm once. Leave this tab open. Large histories can take hours because of Discord's rate limits.</div></div></div><div class="foot">Only <b>your</b> messages can be deleted, and deleted messages can't be recovered. Like it? ⭐ <a href="{{HOME}}" target="_blank" rel="noopener noreferrer">Star the original Undiscord</a> · <a href="{{MODHOME}}/issues" target="_blank" rel="noopener noreferrer">Report an issue</a></div></div></pre>
            <div class="footer">
                <span class="spacer"></span>
                <label class="check"><input id="autoScroll" type="checkbox" checked>Auto scroll</label>
                <div class="resize-handle"></div>
            </div>
        </div>
    </div>
</div>
`);

	const log = {
	  debug() { return logFn ? logFn('debug', arguments) : console.debug.apply(console, arguments); },
	  info() { return logFn ? logFn('info', arguments) : console.info.apply(console, arguments); },
	  verb() { return logFn ? logFn('verb', arguments) : console.log.apply(console, arguments); },
	  warn() { return logFn ? logFn('warn', arguments) : console.warn.apply(console, arguments); },
	  error() { return logFn ? logFn('error', arguments) : console.error.apply(console, arguments); },
	  success() { return logFn ? logFn('success', arguments) : console.info.apply(console, arguments); },
	};

	var logFn; // custom console.log function
	const setLogFn = (fn) => logFn = fn;

	// Helpers
	const wait = async ms => new Promise(done => setTimeout(done, ms));
	const msToHMS = s => `${s / 3.6e6 | 0}h ${(s % 3.6e6) / 6e4 | 0}m ${(s % 6e4) / 1000 | 0}s`;
	const escapeHTML = html => String(html).replace(/[&<"']/g, m => ({ '&': '&amp;', '<': '&lt;', '"': '&quot;', '\'': '&#039;' })[m]);
	const redact = str => `<x>${escapeHTML(str)}</x>`;
	const queryString = params => params.filter(p => p[1] !== undefined).map(p => p[0] + '=' + encodeURIComponent(p[1])).join('&');
	const ask = async msg => new Promise(resolve => setTimeout(() => resolve(window.confirm(msg)), 10));
	const toSnowflake = (date) => /:/.test(date) ? ((new Date(date).getTime() - 1420070400000) * Math.pow(2, 22)) : date;
	const replaceInterpolations = (str, obj, removeMissing = false) => str.replace(/\{\{([\w_]+)\}\}/g, (m, key) => obj[key] || (removeMissing ? '' : m));

	const PREFIX$1 = '[UNDISCORD]';
	const BATCH_JOB_DELAY = 2000; // ms to wait between chats in a batch

	/**
	 * Delete all messages in a Discord channel or DM
	 * @author Victornpb <https://www.github.com/victornpb>
	 * @see https://github.com/victornpb/undiscord
	 */
	class UndiscordCore {

	  options = {
	    authToken: null, // Your authorization token
	    authorId: null, // Author of the messages you want to delete
	    guildId: null, // Server were the messages are located
	    channelId: null, // Channel were the messages are located
	    minId: null, // Only delete messages after this, leave blank do delete all
	    maxId: null, // Only delete messages before this, leave blank do delete all
	    content: null, // Filter messages that contains this text content
	    hasLink: null, // Filter messages that contains link
	    hasFile: null, // Filter messages that contains file
	    includeNsfw: null, // Search in NSFW channels
	    includePinned: null, // Delete messages that are pinned
	    pattern: null, // Only delete messages that match the regex (insensitive)
	    searchDelay: null, // Delay each time we fetch for more messages
	    deleteDelay: null, // Delay between each delete operation
	    maxAttempt: 2, // Attempts to delete a single message if it fails
	    askForConfirmation: true,
	  };

	  state = {
	    running: false,
	    delCount: 0,
	    failCount: 0,
	    grandTotal: 0,
	    offset: 0,
	    iterations: 0,

	    _seachResponse: null,
	    _messagesToDelete: [],
	    _skippedMessages: [],
	  };

	  stats = {
	    startTime: new Date(), // start time
	    throttledCount: 0, // how many times you have been throttled
	    throttledTotalTime: 0, // the total amount of time you spent being throttled
	    lastPing: null, // the most recent ping
	    avgPing: null, // average ping used to calculate the estimated remaining time
	    etr: 0,
	  };

	  // events
	  onStart = undefined;
	  onProgress = undefined;
	  onStop = undefined;

	  resetState() {
	    this.state = {
	      running: false,
	      delCount: 0,
	      failCount: 0,
	      grandTotal: 0,
	      offset: 0,
	      iterations: 0,

	      _seachResponse: null,
	      _messagesToDelete: [],
	      _skippedMessages: [],
	    };

	    this.options.askForConfirmation = true;
	  }

	  /** Automate the deletion process of multiple channels */
	  async runBatch(queue) {
	    if (this.state.running) return log.error('Already running!');

	    log.info(`Runnning batch with queue of ${queue.length} jobs`);
	    if (this.options.askForConfirmation) {
	      const ok = await ask(`Delete your messages in ${queue.length} channels/DMs?\nIt will go through all of them without asking again.`);
	      if (!ok) { log.error('Aborted by you!'); return; }
	      this.options.askForConfirmation = false;
	    }
	    this._userStopped = false;
	    this.state.running = true;
	    this.batch = { index: 0, total: queue.length, label: '', prevDeleted: 0, prevFailed: 0 };
	    if (this.onStart) this.onStart(this.state, this.stats);
	    for (let i = 0; i < queue.length; i++) {
	      const job = queue[i];
	      this.batch.index = i + 1;
	      this.batch.label = job.label || job.channelId || '';
	      if (this.onProgress) this.onProgress(this.state, this.stats);
	      log.info('Starting job...', `(${i + 1}/${queue.length})`, job.label ? `<b>${redact(job.label)}</b>` : '');

	      // set options
	      this.options = {
	        ...this.options, // keep current options
	        ...job, // override with options for that job
	      };

	      try {
	        await this.run(true);
	      } catch (err) {
	        log.error(`Job ${i + 1} failed, skipping to the next one.`, err instanceof Response ? `HTTP ${err.status}` : err);
	      }
	      if (this._userStopped) break;

	      log.info('Job ended.', `(${i + 1}/${queue.length})`);
	      this.batch.prevDeleted += this.state.delCount;
	      this.batch.prevFailed += this.state.failCount;
	      this.resetState();
	      this.options.askForConfirmation = false;
	      this.state.running = true; // continue running

	      // short pause between chats so back-to-back searches don't trigger Discord's rate limit
	      if (i < queue.length - 1) {
	        await wait(BATCH_JOB_DELAY);
	        if (this._userStopped) break;
	      }
	    }

	    this.batch.prevDeleted += this.state.delCount;
	    this.batch.prevFailed += this.state.failCount;
	    this.resetState();
	    log.info('Batch finished.');
	    this.state.running = false;
	    if (this.onStop) this.onStop(this.state, this.stats);
	  }

	  /** Start the deletion process */
	  async run(isJob = false) {
	    if (this.state.running && !isJob) return log.error('Already running!');

	    this.state.running = true;
	    this.stats.startTime = new Date();

	    log.success(`\nStarted at ${this.stats.startTime.toLocaleString()}`);
	    log.debug(
	      `authorId = "${redact(this.options.authorId)}"`,
	      `guildId = "${redact(this.options.guildId)}"`,
	      `channelId = "${redact(this.options.channelId)}"`,
	      `minId = "${redact(this.options.minId)}"`,
	      `maxId = "${redact(this.options.maxId)}"`,
	      `hasLink = ${!!this.options.hasLink}`,
	      `hasFile = ${!!this.options.hasFile}`,
	    );

	    if (this.onStart) this.onStart(this.state, this.stats);

	    do {
	      this.state.iterations++;

	      log.verb('Fetching messages...');
	      // Search messages
	      await this.search();

	      // Process results and find which messages should be deleted
	      await this.filterResponse();

	      log.verb(
	        `Grand total: ${this.state.grandTotal}`,
	        `(Messages in current page: ${this.state._seachResponse.messages.length}`,
	        `To be deleted: ${this.state._messagesToDelete.length}`,
	        `Skipped: ${this.state._skippedMessages.length})`,
	        `offset: ${this.state.offset}`
	      );
	      this.printStats();

	      // Calculate estimated time
	      this.calcEtr();
	      log.verb(`Estimated time remaining: ${msToHMS(this.stats.etr)}`);

	      // if there are messages to delete, delete them
	      if (this.state._messagesToDelete.length > 0) {

	        if (await this.confirm() === false) {
	          this.state.running = false; // break out of a job
	          break; // immmediately stop this iteration
	        }

	        await this.deleteMessagesFromList();
	      }
	      else if (this.state._skippedMessages.length > 0) {
	        // There are stuff, but nothing to delete (example a page full of system messages)
	        // check next page until we see a page with nothing in it (end of results).
	        const oldOffset = this.state.offset;
	        this.state.offset += this.state._skippedMessages.length;
	        log.verb('There\'s nothing we can delete on this page, checking next page...');
	        log.verb(`Skipped ${this.state._skippedMessages.length} out of ${this.state._seachResponse.messages.length} in this page.`, `(Offset was ${oldOffset}, ajusted to ${this.state.offset})`);
	      }
	      else {
	        log.verb('Ended because API returned an empty page.');
	        log.verb('[End state]', this.state);
	        if (isJob) break; // break without stopping if this is part of a job
	        this.state.running = false;
	      }

	      // wait before next page (fix search page not updating fast enough)
	      log.verb(`Waiting ${(this.options.searchDelay / 1000).toFixed(2)}s before next page...`);
	      await wait(this.options.searchDelay);

	    } while (this.state.running);

	    this.stats.endTime = new Date();
	    log.success(`Ended at ${this.stats.endTime.toLocaleString()}! Total time: ${msToHMS(this.stats.endTime.getTime() - this.stats.startTime.getTime())}`);
	    this.printStats();
	    log.debug(`Deleted ${this.state.delCount} messages, ${this.state.failCount} failed.\n`);

	    if (this.onStop) this.onStop(this.state, this.stats);
	  }

	  stop() {
	    this._userStopped = true;
	    this.state.running = false;
	    if (this.onStop) this.onStop(this.state, this.stats);
	  }

	  /** Calculate the estimated time remaining based on the current stats */
	  calcEtr() {
	    this.stats.etr = (this.options.searchDelay * Math.round(this.state.grandTotal / 25)) + ((this.options.deleteDelay + this.stats.avgPing) * this.state.grandTotal);
	  }

	  /** As for confirmation in the beggining process */
	  async confirm() {
	    if (!this.options.askForConfirmation) return true;

	    log.verb('Waiting for your confirmation...');
	    const preview = this.state._messagesToDelete.map(m => `${m.author.username}#${m.author.discriminator}: ${m.attachments.length ? '[ATTACHMENTS]' : m.content}`).join('\n');

	    const answer = await ask(
	      `Do you want to delete ~${this.state.grandTotal} messages? (Estimated time: ${msToHMS(this.stats.etr)})` +
	      '(The actual number of messages may be less, depending if you\'re using filters to skip some messages)' +
	      '\n\n---- Preview ----\n' +
	      preview
	    );

	    if (!answer) {
	      log.error('Aborted by you!');
	      return false;
	    }
	    else {
	      log.verb('OK');
	      this.options.askForConfirmation = false; // do not ask for confirmation again on the next request
	      return true;
	    }
	  }

	  async search() {
	    let API_SEARCH_URL;
	    if (this.options.guildId === '@me') API_SEARCH_URL = `https://discord.com/api/v9/channels/${this.options.channelId}/messages/`; // DMs
	    else API_SEARCH_URL = `https://discord.com/api/v9/guilds/${this.options.guildId}/messages/`; // Server

	    let resp;
	    try {
	      this.beforeRequest();
	      resp = await fetch(API_SEARCH_URL + 'search?' + queryString([
	        ['author_id', this.options.authorId || undefined],
	        ['channel_id', (this.options.guildId !== '@me' ? this.options.channelId : undefined) || undefined],
	        ['min_id', this.options.minId ? toSnowflake(this.options.minId) : undefined],
	        ['max_id', this.options.maxId ? toSnowflake(this.options.maxId) : undefined],
	        ['sort_by', 'timestamp'],
	        ['sort_order', 'desc'],
	        ['offset', this.state.offset],
	        ['has', this.options.hasLink ? 'link' : undefined],
	        ['has', this.options.hasFile ? 'file' : undefined],
	        ['content', this.options.content || undefined],
	        ['include_nsfw', this.options.includeNsfw ? true : undefined],
	      ]), {
	        headers: {
	          'Authorization': this.options.authToken,
	        }
	      });
	      this.afterRequest();
	    } catch (err) {
	      this.state.running = false;
	      log.error('Search request threw an error:', err);
	      throw err;
	    }

	    // not indexed yet
	    if (resp.status === 202) {
	      let w = (await resp.json()).retry_after * 1000;
	      w = w || this.options.searchDelay; // Fix retry_after 0
	      this.stats.throttledCount++;
	      this.stats.throttledTotalTime += w;
	      log.warn(`This channel isn't indexed yet. Waiting ${w}ms for discord to index it...`);
	      await wait(w);
	      return await this.search();
	    }

	    if (!resp.ok) {
	      // searching messages too fast
	      if (resp.status === 429) {
	        // wait exactly what Discord asks for (retry_after, in seconds) plus a 1s safety buffer
	        let w = (await resp.json()).retry_after * 1000;
	        w = (w || 1000) + 1000;

	        this.stats.throttledCount++;
	        this.stats.throttledTotalTime += w;
	        log.warn(`Rate limited by Discord while searching. Waiting ${(w / 1000).toFixed(1)}s before retrying...`);
	        this.printStats();

	        await wait(w);
	        return await this.search();
	      }
	      else {
	        this.state.running = false;
	        log.error(`Error searching messages, API responded with status ${resp.status}!\n`, await resp.json());
	        throw resp;
	      }
	    }
	    const data = await resp.json();
	    this.state._seachResponse = data;
	    console.log(PREFIX$1, 'search', data);
	    return data;
	  }

	  async filterResponse() {
	    const data = this.state._seachResponse;

	    // the search total will decrease as we delete stuff
	    const total = data.total_results;
	    if (total > this.state.grandTotal) this.state.grandTotal = total;

	    // search returns messages near the the actual message, only get the messages we searched for.
	    const discoveredMessages = data.messages.map(convo => convo.find(message => message.hit === true));

	    // we can only delete some types of messages, system messages are not deletable.
	    let messagesToDelete = discoveredMessages;
	    messagesToDelete = messagesToDelete.filter(msg => msg.type === 0 || (msg.type >= 6 && msg.type <= 21));
	    messagesToDelete = messagesToDelete.filter(msg => msg.pinned ? this.options.includePinned : true);

	    // custom filter of messages
	    try {
	      const regex = new RegExp(this.options.pattern, 'i');
	      messagesToDelete = messagesToDelete.filter(msg => regex.test(msg.content));
	    } catch (e) {
	      log.warn('Ignoring RegExp because pattern is malformed!', e);
	    }

	    // create an array containing everything we skipped. (used to calculate offset for next searches)
	    const skippedMessages = discoveredMessages.filter(msg => !messagesToDelete.find(m => m.id === msg.id));

	    this.state._messagesToDelete = messagesToDelete;
	    this.state._skippedMessages = skippedMessages;

	    console.log(PREFIX$1, 'filterResponse', this.state);
	  }

	  async deleteMessagesFromList() {
	    for (let i = 0; i < this.state._messagesToDelete.length; i++) {
	      const message = this.state._messagesToDelete[i];
	      if (!this.state.running) return log.error('Stopped by you!');

	      log.debug(
	        // `${((this.state.delCount + 1) / this.state.grandTotal * 100).toFixed(2)}%`,
	        `[${this.state.delCount + 1}/${this.state.grandTotal}] ` +
	        `<sup>${new Date(message.timestamp).toLocaleString()}</sup> ` +
	        `<b>${redact(message.author.username + '#' + message.author.discriminator)}</b>` +
	        `: <i>${redact(message.content).replace(/\n/g, '↵')}</i>` +
	        (message.attachments.length ? redact(JSON.stringify(message.attachments)) : ''),
	        `<sup>{ID:${redact(message.id)}}</sup>`
	      );

	      // Delete a single message (with retry)
	      let attempt = 0;
	      while (attempt < this.options.maxAttempt) {
	        const result = await this.deleteMessage(message);

	        if (result === 'RETRY') {
	          attempt++;
	          log.verb(`Retrying in ${this.options.deleteDelay}ms... (${attempt}/${this.options.maxAttempt})`);
	          await wait(this.options.deleteDelay);
	        }
	        else break;
	      }

	      this.calcEtr();
	      if (this.onProgress) this.onProgress(this.state, this.stats);

	      await wait(this.options.deleteDelay);
	    }
	  }

	  async deleteMessage(message) {
	    const API_DELETE_URL = `https://discord.com/api/v9/channels/${message.channel_id}/messages/${message.id}`;
	    let resp;
	    try {
	      this.beforeRequest();
	      resp = await fetch(API_DELETE_URL, {
	        method: 'DELETE',
	        headers: {
	          'Authorization': this.options.authToken,
	        },
	      });
	      this.afterRequest();
	    } catch (err) {
	      // no response error (e.g. network error)
	      log.error('Delete request throwed an error:', err);
	      log.verb('Related object:', redact(JSON.stringify(message)));
	      this.state.failCount++;
	      return 'FAILED';
	    }

	    if (!resp.ok) {
	      if (resp.status === 429) {
	        // deleting messages too fast
	        const w = (await resp.json()).retry_after * 1000;
	        this.stats.throttledCount++;
	        this.stats.throttledTotalTime += w;
	        this.options.deleteDelay = w; // increase delay
	        log.warn(`Being rate limited by the API for ${w}ms! Adjusted delete delay to ${this.options.deleteDelay}ms.`);
	        this.printStats();
	        log.verb(`Cooling down for ${w * 2}ms before retrying...`);
	        await wait(w * 2);
	        return 'RETRY';
	      } else {
	        const body = await resp.text();

	        try {
	          const r = JSON.parse(body);

	          if (resp.status === 400 && r.code === 50083) {
	            // 400 can happen if the thread is archived (code=50083)
	            // in this case we need to "skip" this message from the next search
	            // otherwise it will come up again in the next page (and fail to delete again)
	            log.warn('Error deleting message (Thread is archived). Will increment offset so we don\'t search this in the next page...');
	            this.state.offset++;
	            this.state.failCount++;
	            return 'FAIL_SKIP'; // Failed but we will skip it next time
	          }

	          log.error(`Error deleting message, API responded with status ${resp.status}!`, r);
	          log.verb('Related object:', redact(JSON.stringify(message)));
	          this.state.failCount++;
	          return 'FAILED';
	        } catch (e) {
	          log.error(`Fail to parse JSON. API responded with status ${resp.status}!`, body);
	        }
	      }
	    }

	    this.state.delCount++;
	    return 'OK';
	  }

	  #beforeTs = 0; // used to calculate latency
	  beforeRequest() {
	    this.#beforeTs = Date.now();
	  }
	  afterRequest() {
	    this.stats.lastPing = (Date.now() - this.#beforeTs);
	    this.stats.avgPing = this.stats.avgPing > 0 ? (this.stats.avgPing * 0.9) + (this.stats.lastPing * 0.1) : this.stats.lastPing;
	  }

	  printStats() {
	    log.verb(
	      `Delete delay: ${this.options.deleteDelay}ms, Search delay: ${this.options.searchDelay}ms`,
	      `Last Ping: ${this.stats.lastPing}ms, Average Ping: ${this.stats.avgPing | 0}ms`,
	    );
	    log.verb(
	      `Rate Limited: ${this.stats.throttledCount} times.`,
	      `Total time throttled: ${msToHMS(this.stats.throttledTotalTime)}.`
	    );
	  }
	}

	const MOVE = 0;
	const RESIZE_T = 1;
	const RESIZE_B = 2;
	const RESIZE_L = 4;
	const RESIZE_R = 8;
	const RESIZE_TL = RESIZE_T + RESIZE_L;
	const RESIZE_TR = RESIZE_T + RESIZE_R;
	const RESIZE_BL = RESIZE_B + RESIZE_L;
	const RESIZE_BR = RESIZE_B + RESIZE_R;

	/**
	 * Make an element draggable/resizable
	 * @author Victor N. wwww.vitim.us
	 */
	class DragResize {
	  constructor({ elm, moveHandle, options }) {
	    this.options = defaultArgs({
	      enabledDrag: true,
	      enabledResize: true,
	      minWidth: 200,
	      maxWidth: Infinity,
	      minHeight: 100,
	      maxHeight: Infinity,
	      dragAllowX: true,
	      dragAllowY: true,
	      resizeAllowX: true,
	      resizeAllowY: true,
	      draggingClass: 'drag',
	      useMouseEvents: true,
	      useTouchEvents: true,
	      createHandlers: true,
	    }, options);
	    Object.assign(this, options);
	    options = undefined;

	    elm.style.position = 'fixed';

	    this.drag_m = new Draggable(elm, moveHandle, MOVE, this.options);

	    if (this.options.createHandlers) {
	      this.el_t = createElement('div', { name: 'grab-t' }, elm);
	      this.drag_t = new Draggable(elm, this.el_t, RESIZE_T, this.options);
	      this.el_r = createElement('div', { name: 'grab-r' }, elm);
	      this.drag_r = new Draggable(elm, this.el_r, RESIZE_R, this.options);
	      this.el_b = createElement('div', { name: 'grab-b' }, elm);
	      this.drag_b = new Draggable(elm, this.el_b, RESIZE_B, this.options);
	      this.el_l = createElement('div', { name: 'grab-l' }, elm);
	      this.drag_l = new Draggable(elm, this.el_l, RESIZE_L, this.options);
	      this.el_tl = createElement('div', { name: 'grab-tl' }, elm);
	      this.drag_tl = new Draggable(elm, this.el_tl, RESIZE_TL, this.options);
	      this.el_tr = createElement('div', { name: 'grab-tr' }, elm);
	      this.drag_tr = new Draggable(elm, this.el_tr, RESIZE_TR, this.options);
	      this.el_br = createElement('div', { name: 'grab-br' }, elm);
	      this.drag_br = new Draggable(elm, this.el_br, RESIZE_BR, this.options);
	      this.el_bl = createElement('div', { name: 'grab-bl' }, elm);
	      this.drag_bl = new Draggable(elm, this.el_bl, RESIZE_BL, this.options);
	    }
	  }
	}

	class Draggable {
	  constructor(targetElm, handleElm, op, options) {
	    Object.assign(this, options);
	    options = undefined;

	    this._targetElm = targetElm;
	    this._handleElm = handleElm;

	    let vw = window.innerWidth;
	    let vh = window.innerHeight;
	    let initialX, initialY, initialT, initialL, initialW, initialH;

	    const clamp = (value, min, max) => value < min ? min : value > max ? max : value;

	    const moveOp = (x, y) => {
	      const deltaX = (x - initialX);
	      const deltaY = (y - initialY);
	      const t = clamp(initialT + deltaY, 0, vh - initialH);
	      const l = clamp(initialL + deltaX, 0, vw - initialW);
	      this._targetElm.style.top = t + 'px';
	      this._targetElm.style.left = l + 'px';
	    };

	    const resizeOp = (x, y) => {
	      x = clamp(x, 0, vw);
	      y = clamp(y, 0, vh);
	      const deltaX = (x - initialX);
	      const deltaY = (y - initialY);
	      const resizeDirX = (op & RESIZE_L) ? -1 : 1;
	      const resizeDirY = (op & RESIZE_T) ? -1 : 1;
	      const deltaXMax = (this.maxWidth - initialW);
	      const deltaXMin = (this.minWidth - initialW);
	      const deltaYMax = (this.maxHeight - initialH);
	      const deltaYMin = (this.minHeight - initialH);
	      const t = initialT + clamp(deltaY * resizeDirY, deltaYMin, deltaYMax) * resizeDirY;
	      const l = initialL + clamp(deltaX * resizeDirX, deltaXMin, deltaXMax) * resizeDirX;
	      const w = initialW + clamp(deltaX * resizeDirX, deltaXMin, deltaXMax);
	      const h = initialH + clamp(deltaY * resizeDirY, deltaYMin, deltaYMax);
	      if (op & RESIZE_T) { // resize ↑
	        this._targetElm.style.top = t + 'px';
	        this._targetElm.style.height = h + 'px';
	      }
	      if (op & RESIZE_B) { // resize ↓
	        this._targetElm.style.height = h + 'px';
	      }
	      if (op & RESIZE_L) { // resize ←
	        this._targetElm.style.left = l + 'px';
	        this._targetElm.style.width = w + 'px';
	      }
	      if (op & RESIZE_R) { // resize →
	        this._targetElm.style.width = w + 'px';
	      }
	    };

	    let operation = op === MOVE ? moveOp : resizeOp;

	    function dragStartHandler(e) {
	      const touch = e.type === 'touchstart';
	      if ((e.buttons === 1 || e.which === 1) || touch) {
	        e.preventDefault();
	        const x = touch ? e.touches[0].clientX : e.clientX;
	        const y = touch ? e.touches[0].clientY : e.clientY;
	        initialX = x;
	        initialY = y;
	        vw = window.innerWidth;
	        vh = window.innerHeight;
	        initialT = this._targetElm.offsetTop;
	        initialL = this._targetElm.offsetLeft;
	        initialW = this._targetElm.clientWidth;
	        initialH = this._targetElm.clientHeight;
	        if (this.useMouseEvents) {
	          document.addEventListener('mousemove', this._dragMoveHandler);
	          document.addEventListener('mouseup', this._dragEndHandler);
	        }
	        if (this.useTouchEvents) {
	          document.addEventListener('touchmove', this._dragMoveHandler, { passive: false });
	          document.addEventListener('touchend', this._dragEndHandler);
	        }
	        this._targetElm.classList.add(this.draggingClass);
	      }
	    }

	    function dragMoveHandler(e) {
	      e.preventDefault();
	      let x, y;
	      const touch = e.type === 'touchmove';
	      if (touch) {
	        const t = e.touches[0];
	        x = t.clientX;
	        y = t.clientY;
	      } else { //mouse
	        // If the button is not down, dispatch a "fake" mouse up event, to stop listening to mousemove
	        // This happens when the mouseup is not captured (outside the browser)
	        if ((e.buttons || e.which) !== 1) {
	          this._dragEndHandler();
	          return;
	        }
	        x = e.clientX;
	        y = e.clientY;
	      }
	      // perform drag / resize operation
	      operation(x, y);
	    }

	    function dragEndHandler(e) {
	      if (this.useMouseEvents) {
	        document.removeEventListener('mousemove', this._dragMoveHandler);
	        document.removeEventListener('mouseup', this._dragEndHandler);
	      }
	      if (this.useTouchEvents) {
	        document.removeEventListener('touchmove', this._dragMoveHandler);
	        document.removeEventListener('touchend', this._dragEndHandler);
	      }
	      this._targetElm.classList.remove(this.draggingClass);
	    }

	    // We need to bind the handlers to this instance
	    this._dragStartHandler = dragStartHandler.bind(this);
	    this._dragMoveHandler = dragMoveHandler.bind(this);
	    this._dragEndHandler = dragEndHandler.bind(this);

	    this.enable();
	  }

	  /** Turn on the drag and drop of the instance */
	  enable() {
	    this.destroy(); // prevent events from getting binded twice
	    if (this.useMouseEvents) this._handleElm.addEventListener('mousedown', this._dragStartHandler);
	    if (this.useTouchEvents) this._handleElm.addEventListener('touchstart', this._dragStartHandler, { passive: false });
	  }

	  /** Teardown all events bound to the document and elements. You can resurrect this instance by calling enable() */
	  destroy() {
	    this._targetElm.classList.remove(this.draggingClass);
	    if (this.useMouseEvents) {
	      this._handleElm.removeEventListener('mousedown', this._dragStartHandler);
	      document.removeEventListener('mousemove', this._dragMoveHandler);
	      document.removeEventListener('mouseup', this._dragEndHandler);
	    }
	    if (this.useTouchEvents) {
	      this._handleElm.removeEventListener('touchstart', this._dragStartHandler);
	      document.removeEventListener('touchmove', this._dragMoveHandler);
	      document.removeEventListener('touchend', this._dragEndHandler);
	    }
	  }
	}

	function createElement(tag='div', attrs, parent) {
	  const elm = document.createElement(tag);
	  if (attrs) Object.entries(attrs).forEach(([k, v]) => elm.setAttribute(k, v));
	  if (parent) parent.appendChild(elm);
	  return elm;
	}

	function defaultArgs(defaults, options) {
	  function isObj(x) { return x !== null && typeof x === 'object'; }
	  function hasOwn(obj, prop) { return Object.prototype.hasOwnProperty.call(obj, prop); }
	  if (isObj(options)) for (let prop in defaults) {
	    if (hasOwn(defaults, prop) && hasOwn(options, prop) && options[prop] !== undefined) {
	      if (isObj(defaults[prop])) defaultArgs(defaults[prop], options[prop]);
	      else defaults[prop] = options[prop];
	    }
	  }
	  return defaults;
	}

	function createElm(html) {
	  const temp = document.createElement('div');
	  temp.innerHTML = html;
	  return temp.removeChild(temp.firstElementChild);
	}

	function insertCss(css) {
	  const style = document.createElement('style');
	  style.appendChild(document.createTextNode(css));
	  document.head.appendChild(style);
	  return style;
	}

	const messagePickerCss = `
body.undiscord-pick-message [data-list-id="chat-messages"] {
  background-color: var(--background-secondary-alt);
  box-shadow: inset 0 0 0px 2px var(--button-outline-brand-border);
}

body.undiscord-pick-message [id^="message-content-"]:hover {
  cursor: pointer;
  cursor: cell;
  background: var(--background-message-automod-hover);
}
body.undiscord-pick-message [id^="message-content-"]:hover::after {
  position: absolute;
  top: calc(50% - 11px);
  left: 4px;
  z-index: 1;
  width: 65px;
  height: 22px;
  line-height: 22px;
  font-family: var(--font-display);
  background-color: var(--button-secondary-background);
  color: var(--header-secondary);
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  text-align: center;
  border-radius: 3px;
  content: 'This 👉';
}
body.undiscord-pick-message.before [id^="message-content-"]:hover::after {
  content: 'Before 👆';
}
body.undiscord-pick-message.after [id^="message-content-"]:hover::after {
  content: 'After 👇';
}
`;

	const messagePicker = {
	  init() {
	    insertCss(messagePickerCss);
	  },
	  grab(auxiliary) {
	    return new Promise((resolve, reject) => {
	      document.body.classList.add('undiscord-pick-message');
	      if (auxiliary) document.body.classList.add(auxiliary);
	      function clickHandler(e) {
	        const message = e.target.closest('[id^="message-content-"]');
	        if (message) {
	          e.preventDefault();
	          e.stopPropagation();
	          e.stopImmediatePropagation();
	          if (auxiliary) document.body.classList.remove(auxiliary);
	          document.body.classList.remove('undiscord-pick-message');
	          document.removeEventListener('click', clickHandler);
	          try {
	            resolve(message.id.match(/message-content-(\d+)/)[1]);
	          } catch (e) {
	            resolve(null);
	          }
	        }
	      }
	      document.addEventListener('click', clickHandler);
	    });
	  }
	};
	window.messagePicker = messagePicker;

	// Discord hides window.localStorage, so read it through a temporary iframe (removed right after)
	function readLocalStorage(key) {
	  const frame = document.body.appendChild(document.createElement('iframe'));
	  frame.style.display = 'none';
	  try {
	    return frame.contentWindow.localStorage[key];
	  } finally {
	    frame.remove();
	  }
	}

	function getToken() {
	  window.dispatchEvent(new Event('beforeunload'));
	  try {
	    return JSON.parse(readLocalStorage('token'));
	  } catch {
	    log.info('Could not automatically detect Authorization Token in local storage!');
	    log.info('Attempting to grab token using webpack');
	    return (window.webpackChunkdiscord_app.push([[''], {}, e => { window.m = []; for (let c in e.c) window.m.push(e.c[c]); }]), window.m).find(m => m?.exports?.default?.getToken !== void 0).exports.default.getToken();
	  }
	}

	function getAuthorId() {
	  return JSON.parse(readLocalStorage('user_id_cache'));
	}

	function getGuildId() {
	  const m = location.href.match(/channels\/([\w@]+)\/(\d+)/);
	  if (m) return m[1];
	  else alert('Could not find the Guild ID!\nPlease make sure you are on a Server or DM.');
	}

	function getChannelId() {
	  const m = location.href.match(/channels\/([\w@]+)\/(\d+)/);
	  if (m) return m[2];
	  else alert('Could not find the Channel ID!\nPlease make sure you are on a Channel or DM.');
	}

	function fillToken() {
	  try {
	    return getToken();
	  } catch (err) {
	    log.verb(err);
	    log.error('Could not automatically detect Authorization Token!');
	    log.info('Please make sure Undiscord is up to date');
	    log.debug('Alternatively, you can try entering a Token manually in the "Advanced Settings" section.');
	  }
	  return '';
	}

	const PREFIX = '[UNDISCORD]';

	// -------------------------- User interface ------------------------------- //

	// links
	const HOME = 'https://github.com/victornpb/undiscord';
	const WIKI = 'https://github.com/victornpb/undiscord/wiki';
	const MODHOME = 'https://github.com/mubashirX/undiscord-all-dms';

	const undiscordCore = new UndiscordCore();
	messagePicker.init();

	const ui = {
	  undiscordWindow: null,
	  undiscordBtn: null,
	  logArea: null,
	  autoScroll: null,

	  // progress handler
	  progressMain: null,
	  progressIcon: null,
	  percent: null,
	};
	const $ = s => ui.undiscordWindow.querySelector(s);

	function initUI() {

	  insertCss(themeCss);
	  insertCss(mainCss);
	  insertCss(dragCss);

	  // create undiscord window
	  const undiscordUI = replaceInterpolations(undiscordTemplate, {
	    VERSION,
	    HOME,
	    WIKI,
	    MODHOME,
	  });
	  ui.undiscordWindow = createElm(undiscordUI);
	  document.body.appendChild(ui.undiscordWindow);

	  // enable drag and resize on undiscord window
	  new DragResize({ elm: ui.undiscordWindow, moveHandle: $('.header') });

	  // create undiscord Trash icon
	  ui.undiscordBtn = createElm(buttonHtml);
	  ui.undiscordBtn.onclick = toggleWindow;
	  function mountBtn() {
	    const toolbar = document.querySelector('#app-mount [class*="toolbar_"]');
	    if (toolbar) toolbar.appendChild(ui.undiscordBtn);
	  }
	  mountBtn();
	  // watch for changes and re-mount button if necessary
	  const discordElm = document.querySelector('#app-mount');
	  let observerThrottle = null;
	  const observer = new MutationObserver((_mutationsList, _observer) => {
	    if (observerThrottle) return;
	    observerThrottle = setTimeout(() => {
	      observerThrottle = null;
	      if (!discordElm.contains(ui.undiscordBtn)) mountBtn(); // re-mount the button to the toolbar
	    }, 3000);
	  });
	  observer.observe(discordElm, { attributes: false, childList: true, subtree: true });

	  function toggleWindow() {
	    if (ui.undiscordWindow.style.display !== 'none') {
	      ui.undiscordWindow.style.display = 'none';
	      ui.undiscordBtn.style.color = 'var(--interactive-normal)';
	    }
	    else {
	      ui.undiscordWindow.style.display = '';
	      ui.undiscordBtn.style.color = 'var(--interactive-active)';
	    }
	  }

	  // cached elements
	  ui.logArea = $('#logArea');
	  ui.autoScroll = $('#autoScroll');
	  ui.progressMain = $('#progressBar');
	  ui.progressIcon = ui.undiscordBtn.querySelector('progress');
	  ui.percent = $('#progressPercent');
	  ui.statusPill = $('#statusPill');
	  ui.stat = {
	    deleted: $('#statDeleted'), deletedSub: $('#statDeletedSub'), failed: $('#statFailed'),
	    job: $('#statJob'), jobSub: $('#statJobSub'), time: $('#statTime'), timeSub: $('#statTimeSub'),
	  };
	  setInterval(() => {
	    if (ui.runStart && undiscordCore.state.running) ui.stat.time.textContent = msToHMS(Date.now() - ui.runStart);
	  }, 1000);

	  // register event listeners
	  $('#hide').onclick = toggleWindow;
	  $('#toggleSidebar').onclick = ()=> ui.undiscordWindow.classList.toggle('hide-sidebar');
	  $('button#start').onclick = startAction;
	  $('button#stop').onclick = stopAction;
	  $('button#clear').onclick = () => ui.logArea.innerHTML = '';
	  $('button#getAuthor').onclick = () => $('input#authorId').value = getAuthorId();
	  $('button#getGuild').onclick = () => {
	    const guildId = $('input#guildId').value = getGuildId();
	    if (guildId === '@me') $('input#channelId').value = getChannelId();
	  };
	  $('button#getChannel').onclick = () => {
	    $('input#channelId').value = getChannelId();
	    $('input#guildId').value = getGuildId();
	  };
	  $('#redact').onchange = () => {
	    const b = ui.undiscordWindow.classList.toggle('redact');
	    if (b) alert('This mode will attempt to hide personal information, so you can screen share / take screenshots.\nAlways double check you are not sharing sensitive information!');
	  };
	  $('#pickMessageAfter').onclick = async () => {
	    alert('Select a message on the chat.\nThe message below it will be deleted.');
	    toggleWindow();
	    const id = await messagePicker.grab('after');
	    if (id) $('input#minId').value = id;
	    toggleWindow();
	  };
	  $('#pickMessageBefore').onclick = async () => {
	    alert('Select a message on the chat.\nThe message above it will be deleted.');
	    toggleWindow();
	    const id = await messagePicker.grab('before');
	    if (id) $('input#maxId').value = id;
	    toggleWindow();
	  };
	  $('button#getToken').onclick = () => $('input#token').value = fillToken();
	  $('button#getAllDms').onclick = loadAllDms;

	  // sync delays
	  $('input#searchDelay').onchange = (e) => {
	    const v = parseInt(e.target.value);
	    if (v) undiscordCore.options.searchDelay = v;
	  };
	  $('input#deleteDelay').onchange = (e) => {
	    const v = parseInt(e.target.value);
	    if (v) undiscordCore.options.deleteDelay = v;
	  };

	  $('input#searchDelay').addEventListener('input', (event) => {
	    $('div#searchDelayValue').textContent = event.target.value + 'ms';
	  });
	  $('input#deleteDelay').addEventListener('input', (event) => {
	    $('div#deleteDelayValue').textContent = event.target.value + 'ms';
	  });

	  // import json
	  const fileSelection = $('input#importJsonInput');
	  fileSelection.onchange = async () => {
	    const files = fileSelection.files;

	    // No files added
	    if (files.length === 0) return log.warn('No file selected.');

	    // Get channel id field to set it later
	    const channelIdField = $('input#channelId');

	    // Force the guild id to be ourself (@me)
	    const guildIdField = $('input#guildId');
	    guildIdField.value = '@me';

	    // Set author id in case its not set already
	    $('input#authorId').value = getAuthorId();
	    try {
	      const file = files[0];
	      const text = await file.text();
	      const json = JSON.parse(text);
	      const channelIds = Object.keys(json);
	      channelIdField.value = channelIds.join(',');
	      log.info(`Loaded ${channelIds.length} channels.`);
	    } catch(err) {
	      log.error('Error parsing file!', err);
	    }
	  };

	  // redirect console logs to inside the window after setting up the UI
	  setLogFn(printLog);

	  setupUndiscordCore();
	}

	function printLog(type = '', args) {
	  ui.logArea.insertAdjacentHTML('beforeend', `<div class="log log-${type}">${Array.from(args).map(o => typeof o === 'object' ? JSON.stringify(o, o instanceof Error && Object.getOwnPropertyNames(o)) : o).join('\t')}</div>`);
	  if (ui.autoScroll.checked) ui.logArea.querySelector('div:last-child').scrollIntoView(false);
	  if (type==='error') console.error(PREFIX, ...Array.from(args));
	}

	function setupUndiscordCore() {

	  undiscordCore.onStart = (state, stats) => {
	    console.log(PREFIX, 'onStart', state, stats);
	    $('#start').disabled = true;
	    $('#stop').disabled = false;
	    ui.statusPill.className = 'pill running';
	    ui.statusPill.textContent = 'Running';

	    ui.undiscordBtn.classList.add('running');
	    ui.progressMain.style.display = 'block';
	    ui.percent.style.display = 'block';
	  };

	  undiscordCore.onProgress = (state, stats) => {
	    // console.log(PREFIX, 'onProgress', state, stats);
	    let max = state.grandTotal;
	    const value = state.delCount + state.failCount;
	    max = Math.max(max, value, 0); // clamp max

	    // status bar
	    const percent = value >= 0 && max ? Math.round(value / max * 100) + '%' : '';
	    const elapsed = msToHMS(Date.now() - stats.startTime.getTime());
	    const remaining = msToHMS(stats.etr);
	    ui.percent.innerHTML = `${percent} (${value}/${max}) Elapsed: ${elapsed} Remaining: ${remaining}`;

	    ui.progressIcon.value = value;
	    ui.progressMain.value = value;

	    // stat tiles
	    const b = undiscordCore.batch;
	    ui.stat.deleted.textContent = (b ? b.prevDeleted : 0) + state.delCount;
	    ui.stat.failed.textContent = (b ? b.prevFailed : 0) + state.failCount;
	    ui.stat.deletedSub.textContent = state.grandTotal ? `~${state.grandTotal} found in this chat` : 'searching…';
	    ui.stat.job.textContent = b ? `${b.index} / ${b.total}` : '1 / 1';
	    ui.stat.jobSub.innerHTML = b && b.label ? redact(b.label) : '&nbsp;';
	    ui.stat.timeSub.textContent = stats.etr ? `~${msToHMS(stats.etr)} left in this chat` : '';

	    // indeterminate progress bar
	    if (max) {
	      ui.progressIcon.setAttribute('max', max);
	      ui.progressMain.setAttribute('max', max);
	    } else {
	      ui.progressIcon.removeAttribute('value');
	      ui.progressMain.removeAttribute('value');
	      ui.percent.innerHTML = '...';
	    }

	    // update delays
	    const searchDelayInput = $('input#searchDelay');
	    searchDelayInput.value = undiscordCore.options.searchDelay;
	    $('div#searchDelayValue').textContent = undiscordCore.options.searchDelay+'ms';

	    const deleteDelayInput = $('input#deleteDelay');
	    deleteDelayInput.value = undiscordCore.options.deleteDelay;
	    $('div#deleteDelayValue').textContent = undiscordCore.options.deleteDelay+'ms';
	  };

	  undiscordCore.onStop = (state, stats) => {
	    console.log(PREFIX, 'onStop', state, stats);
	    if (state.running) return; // a batch job finished, the batch keeps going
	    ui.statusPill.className = 'pill done';
	    ui.statusPill.textContent = undiscordCore._userStopped ? 'Stopped' : 'Finished';
	    ui.stat.deletedSub.textContent = 'total';
	    ui.stat.timeSub.textContent = undiscordCore._userStopped ? 'stopped by you' : 'all done';
	    $('#start').disabled = false;
	    $('#stop').disabled = true;
	    ui.undiscordBtn.classList.remove('running');
	    ui.progressMain.style.display = 'none';
	    ui.percent.style.display = 'none';
	  };
	}

	// channelId -> readable name, filled by loadAllDms (used for log lines)
	const dmLabels = {};

	async function loadAllDms() {
	  const authToken = $('input#token').value.trim() || fillToken();
	  if (!authToken) return;
	  try {
	    const resp = await fetch('https://discord.com/api/v9/users/@me/channels', { headers: { 'Authorization': authToken } });
	    if (!resp.ok) return log.error(`Could not load DMs, API responded with status ${resp.status}`);
	    const channels = await resp.json();
	    const withGroups = $('input#includeGroupDms').checked;
	    // type 1 = DM, type 3 = group DM
	    const dms = channels.filter(c => c.type === 1 || (withGroups && c.type === 3));
	    for (const c of dms) {
	      dmLabels[c.id] = c.name || (c.recipients || []).map(u => u.global_name || u.username).join(', ') || c.id;
	    }
	    $('input#guildId').value = '@me';
	    $('input#channelId').value = dms.map(c => c.id).join(',');
	    if (!$('input#authorId').value.trim()) $('input#authorId').value = getAuthorId();
	    log.info(`Loaded ${dms.length} DMs. Press Delete to remove your messages in all of them.`);
	    const chip = $('#dmCount');
	    chip.style.display = '';
	    chip.textContent = `✓ ${dms.length} DMs queued`;
	  } catch (err) {
	    log.error('Error loading DMs', err);
	  }
	}

	async function startAction() {
	  console.log(PREFIX, 'startAction');
	  // general
	  const authorId = $('input#authorId').value.trim();
	  const guildId = $('input#guildId').value.trim();
	  const channelIds = $('input#channelId').value.trim().split(/\s*,\s*/);
	  const includeNsfw = $('input#includeNsfw').checked;
	  // filter
	  const content = $('input#search').value.trim();
	  const hasLink = $('input#hasLink').checked;
	  const hasFile = $('input#hasFile').checked;
	  const includePinned = $('input#includePinned').checked;
	  const pattern = $('input#pattern').value;
	  // message interval
	  const minId = $('input#minId').value.trim();
	  const maxId = $('input#maxId').value.trim();
	  // date range
	  const minDate = $('input#minDate').value.trim();
	  const maxDate = $('input#maxDate').value.trim();
	  //advanced
	  const searchDelay = parseInt($('input#searchDelay').value.trim());
	  const deleteDelay = parseInt($('input#deleteDelay').value.trim());
	 
	  // token
	  const authToken = $('input#token').value.trim() || fillToken();
	  if (!authToken) return; // get token already logs an error.
	  
	  // validate input
	  if (!guildId) return log.error('You must fill the "Server ID" field!');
	 
	  // clear logArea
	  ui.logArea.innerHTML = '';

	  // reset stat tiles
	  undiscordCore.batch = null;
	  undiscordCore._userStopped = false;
	  ui.runStart = Date.now();
	  ui.stat.deleted.textContent = '0';
	  ui.stat.failed.textContent = '0';
	  ui.stat.time.textContent = '0h 0m 0s';
	  ui.stat.job.textContent = '–';
	  ui.stat.deletedSub.innerHTML = ui.stat.jobSub.innerHTML = ui.stat.timeSub.innerHTML = '&nbsp;';

	  undiscordCore.resetState();
	  undiscordCore.options = {
	    ...undiscordCore.options,
	    authToken,
	    authorId,
	    guildId,
	    channelId: channelIds.length === 1 ? channelIds[0] : undefined, // single or multiple channel
	    minId: minId || minDate,
	    maxId: maxId || maxDate,
	    content,
	    hasLink,
	    hasFile,
	    includeNsfw,
	    includePinned,
	    pattern,
	    searchDelay,
	    deleteDelay,
	    // maxAttempt: 2,
	  };
	  if (channelIds.length > 1) {
	    const jobs = channelIds.filter(Boolean).map(ch => ({
	      guildId: guildId,
	      channelId: ch,
	      label: dmLabels[ch],
	    }));

	    try {
	      await undiscordCore.runBatch(jobs);
	    } catch (err) {
	      log.error('CoreException', err);
	    }
	  }
	  // single channel
	  else {
	    try {
	      await undiscordCore.run();
	    } catch (err) {
	      log.error('CoreException', err);
	      undiscordCore.stop();
	    }
	  }
	}

	function stopAction() {
	  console.log(PREFIX, 'stopAction');
	  undiscordCore.stop();
	}

	// ---- END Undiscord ----

	initUI();

})();
