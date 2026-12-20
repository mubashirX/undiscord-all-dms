// ==UserScript==
// @name            Undiscord (All DMs)
// @description     Delete your messages in ALL your Discord DMs automatically, one after another. Based on Undiscord by victornpb.
// @version         5.3.0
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
 * 2s pause between chats, redesigned UI with live stats, closed DMs with friends.
 */
(function () {
	'use strict';

	/* rollup-plugin-baked-env */
	const VERSION = "5.2.6";

	var themeCss = (`
/* ===== Undiscord (All DMs) UI ===== */
#undiscord {
  --bg: #121214; --panel: #161619; --log: #0e0e10; --field: #0c0c0e;
  --line: #24242a; --line-strong: #34343b;
  --text: #ececef; --muted: #a0a0ab; --faint: #6b6b76;
  --accent: #5865f2; --accent-h: #4c58d9; --danger: #e5484d; --danger-h: #cf3d42; --ok: #46c487;
  --sans: "gg sans", "Inter", "Noto Sans", "Segoe UI", system-ui, sans-serif;
  --mono: "JetBrains Mono", "SF Mono", ui-monospace, Menlo, Consolas, monospace;
  position: fixed; z-index: 100; top: 58px; right: 10px; display: flex; flex-direction: column;
  width: 860px; height: 80vh; min-width: 640px; max-width: 100vw; min-height: 480px; max-height: 100vh;
  color: var(--text); background: var(--bg); border: 1px solid var(--line-strong); border-radius: 10px; overflow: hidden;
  box-shadow: 0 1px 0 rgba(255,255,255,.04) inset, 0 20px 50px rgba(0,0,0,.5);
  font-family: var(--sans); font-size: 13px; -webkit-font-smoothing: antialiased;
  will-change: top, left, width, height;
}
#undiscord, #undiscord * { box-sizing: border-box; }
#undiscord a { color: var(--muted); text-decoration: none; transition: color .12s; }
#undiscord a:hover { color: var(--text); }
#undiscord b { font-weight: 600; color: var(--text); }
#undiscord sup { vertical-align: top; }
#undiscord .spacer { flex-grow: 1; }
#undiscord .row { display: flex; flex-direction: row; align-items: center; }
#undiscord .col { display: flex; flex-direction: column; }
#undiscord .mb1 { margin-bottom: 6px; }
#undiscord svg.i { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.75; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }

/* header */
#undiscord .header { display: flex; align-items: center; gap: 10px; height: 46px; min-height: 46px; padding: 0 8px 0 16px; cursor: grab; background: var(--panel); border-bottom: 1px solid var(--line); user-select: none; }
#undiscord .brand { display: flex; align-items: center; gap: 8px; font-size: 13.5px; font-weight: 600; letter-spacing: -.01em; white-space: nowrap; }
#undiscord .brand svg { color: var(--muted); }
#undiscord .brand .sep { color: var(--line-strong); font-weight: 400; }
#undiscord .brand .mod { color: var(--muted); font-weight: 500; }
#undiscord .pill { display: flex; align-items: center; gap: 7px; padding: 0 8px; font-size: 12px; color: var(--muted); white-space: nowrap; }
#undiscord .pill::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--faint); }
#undiscord .pill.running { color: var(--text); }
#undiscord .pill.running::before { background: var(--accent); box-shadow: 0 0 0 3px rgba(88,101,242,.22); animation: u-pulse 1.4s ease-in-out infinite; }
#undiscord .pill.done::before { background: var(--ok); }
@keyframes u-pulse { 50% { box-shadow: 0 0 0 5px rgba(88,101,242,0); } }
#undiscord #hide { width: 30px; height: 30px; border-radius: 6px; display: grid; place-items: center; color: var(--faint); cursor: pointer; transition: color .12s, background .12s; }
#undiscord #hide:hover { color: var(--text); background: rgba(255,255,255,.05); }

/* layout */
#undiscord .window-body { display: flex; flex-direction: row; height: calc(100% - 46px); }
#undiscord .sidebar { display: flex; flex-direction: column; width: 288px; min-width: 260px; height: 100%; overflow-y: auto; background: var(--panel); border-right: 1px solid var(--line); }
#undiscord .main { display: flex; flex-direction: column; flex-grow: 1; min-width: 0; background: var(--bg); }
#undiscord.hide-sidebar .sidebar { display: none; }

/* All DMs block */
#undiscord .hero { padding: 16px; border-bottom: 1px solid var(--line); }
#undiscord .hero-title { font-size: 13px; font-weight: 600; }
#undiscord .hero-desc { margin: 4px 0 12px; font-size: 12.5px; line-height: 1.5; color: var(--muted); }
#undiscord .chip { display: flex; align-items: center; gap: 7px; margin-top: 10px; font-size: 12px; color: var(--muted); }
#undiscord .chip::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: var(--ok); }

/* sections */
#undiscord details { border-bottom: 1px solid var(--line); }
#undiscord summary { list-style: none; display: flex; align-items: center; padding: 12px 16px; cursor: pointer; user-select: none;
  font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--faint); transition: color .12s; }
#undiscord summary::-webkit-details-marker { display: none; }
#undiscord summary::after { content: ""; margin-left: auto; width: 5px; height: 5px; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor; transform: rotate(-45deg); transition: transform .15s; }
#undiscord summary:hover { color: var(--muted); }
#undiscord details[open] > summary { color: var(--text); }
#undiscord details[open] > summary::after { transform: rotate(45deg); }
#undiscord details > fieldset { padding: 0 16px; }
#undiscord details > fieldset:last-of-type { padding-bottom: 14px; }
#undiscord fieldset { border: none; margin: 0 0 8px; padding: 0; min-width: 0; }
#undiscord legend, #undiscord .lbl { display: flex; width: 100%; align-items: baseline; justify-content: space-between; float: none; padding: 0; margin: 4px 0 6px; font-size: 12px; font-weight: 500; color: var(--muted); }
#undiscord legend a, #undiscord .lbl a { font-size: 11px; color: var(--faint); }
#undiscord legend a:hover { color: var(--accent); }
#undiscord .lbl { margin-top: 10px; }
#undiscord .sectionDescription { margin: 8px 0 2px; font-size: 12px; line-height: 1.5; color: var(--faint); }

/* fields */
#undiscord input[type="text"], #undiscord input[type="search"], #undiscord input[type="password"], #undiscord input[type="number"], #undiscord input[type="datetime-local"] {
  width: 100%; height: 32px; padding: 0 10px; font-family: var(--sans); font-size: 13px; color: var(--text);
  background: var(--field); border: 1px solid var(--line-strong); border-radius: 6px; outline: none; color-scheme: dark; transition: border-color .12s, box-shadow .12s; }
#undiscord input[type="text"]:hover, #undiscord input[type="datetime-local"]:hover { border-color: #44444c; }
#undiscord input[type="text"]:focus, #undiscord input[type="datetime-local"]:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(88,101,242,.18); }
#undiscord input::placeholder { color: #55555f; }
#undiscord input[type="file"] { width: 100%; font-size: 12px; color: var(--faint); }
#undiscord input[type="file"]::file-selector-button { margin-right: 10px; height: 30px; padding: 0 12px; border: 1px solid var(--line-strong); border-radius: 6px; color: var(--text); background: transparent; font: 500 12px var(--sans); cursor: pointer; }
#undiscord input[type="range"] { flex-grow: 1; height: auto; padding: 0; margin: 0; border: none; background: transparent; accent-color: var(--accent); }
#undiscord .input-wrapper { display: flex; align-items: center; gap: 6px; width: 100%; }
#undiscord .input-wrapper .info { font-family: var(--mono); color: var(--faint); }
#undiscord #searchDelayValue, #undiscord #deleteDelayValue { min-width: 62px; text-align: right; font-family: var(--mono); font-size: 11.5px; color: var(--muted); }
#undiscord .multiInput { display: flex; align-items: center; gap: 6px; width: 100%; }
#undiscord .multiInput .input-wrapper { flex-grow: 1; min-width: 0; }

/* checkbox + switch */
#undiscord .check { display: flex; align-items: center; gap: 9px; padding: 5px 0; font-size: 12.5px; color: var(--muted); cursor: pointer; user-select: none; transition: color .12s; }
#undiscord .check:hover { color: var(--text); }
#undiscord input[type="checkbox"] { -webkit-appearance: none; appearance: none; display: inline-grid; place-content: center; flex-shrink: 0; width: 14px; height: 14px; margin: 0;
  border: 1px solid #44444c; border-radius: 4px; background: var(--field); cursor: pointer; transition: background .12s, border-color .12s; }
#undiscord input[type="checkbox"]:checked { background: var(--accent); border-color: var(--accent); }
#undiscord input[type="checkbox"]:checked::after { content: ""; width: 7px; height: 4px; border-left: 1.5px solid #fff; border-bottom: 1.5px solid #fff; transform: translateY(-1px) rotate(-45deg); }
#undiscord input.switch { width: 26px; height: 16px; padding: 2px; place-content: center start; border: none; border-radius: 999px; background: #3a3a42; }
#undiscord input.switch::after { content: ""; width: 12px; height: 12px; border: none; border-radius: 50%; background: #fafafa; transform: none; transition: transform .15s ease; }
#undiscord input.switch:checked { background: var(--accent); }
#undiscord input.switch:checked::after { width: 12px; height: 12px; border: none; transform: translateX(10px); }

/* buttons */
#undiscord button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 32px; padding: 0 12px; flex-shrink: 0;
  font-family: var(--sans); font-size: 12.5px; font-weight: 500; white-space: nowrap; color: var(--text);
  background: transparent; border: 1px solid var(--line-strong); border-radius: 6px; cursor: pointer; transition: background .12s, border-color .12s, color .12s; }
#undiscord button:hover { background: rgba(255,255,255,.04); border-color: #4a4a52; }
#undiscord button:active { transform: translateY(.5px); }
#undiscord button:focus-visible, #undiscord input:focus-visible, #undiscord summary:focus-visible { outline: 2px solid rgba(88,101,242,.55); outline-offset: 1px; }
#undiscord button.primary { color: #fff; background: var(--accent); border-color: transparent; }
#undiscord button.primary:hover { background: var(--accent-h); }
#undiscord button.danger { color: #fff; background: var(--danger); border-color: transparent; padding: 0 16px; }
#undiscord button.danger:hover { background: var(--danger-h); }
#undiscord button.ghost { color: var(--faint); border-color: transparent; }
#undiscord button.ghost:hover { color: var(--text); background: rgba(255,255,255,.04); }
#undiscord button.block { width: 100%; height: 34px; }
#undiscord button.icon-btn { width: 32px; padding: 0; color: var(--muted); }
#undiscord :disabled { display: none !important; }

/* toolbar + stats */
#undiscord .tbar { display: flex; align-items: center; gap: 8px; height: 52px; min-height: 52px; padding: 0 16px; border-bottom: 1px solid var(--line); }
#undiscord .tbar .check { font-size: 12px; }
#undiscord .stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-bottom: 1px solid var(--line); }
#undiscord .stat { min-width: 0; padding: 14px 16px 13px; border-left: 1px solid var(--line); }
#undiscord .stat:first-child { border-left: none; }
#undiscord .stat .k { font-size: 11px; font-weight: 500; letter-spacing: .06em; text-transform: uppercase; color: var(--faint); }
#undiscord .stat .v { margin-top: 6px; font-family: var(--mono); font-size: 20px; font-weight: 500; letter-spacing: -.02em; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#undiscord .stat .s { min-height: 15px; margin-top: 3px; font-size: 11.5px; color: var(--faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#undiscord .stat.bad .v { color: var(--danger); }
#undiscord .progress-wrap { position: relative; height: 2px; min-height: 2px; background: var(--line); }
#undiscord #progressBar { position: absolute; inset: 0; width: 100%; height: 2px; margin: 0; border: none; -webkit-appearance: none; appearance: none; background: transparent; }
#undiscord #progressBar::-webkit-progress-bar { background: transparent; }
#undiscord #progressBar::-webkit-progress-value { background: var(--accent); transition: width .3s ease; }
#undiscord #progressBar::-moz-progress-bar { background: var(--accent); }
#undiscord #progressBar:indeterminate { background: linear-gradient(90deg, transparent, var(--accent), transparent) 0 0 / 30% 100% no-repeat; animation: u-indet 1.4s ease-in-out infinite; }
#undiscord #progressBar:indeterminate::-webkit-progress-bar { background: transparent; }
@keyframes u-indet { from { background-position: -40% 0; } to { background-position: 140% 0; } }
#undiscord #progressPercent { display: none !important; }

/* log */
#undiscord #logArea { flex-grow: 1; margin: 0; padding: 16px 18px; overflow: auto; cursor: auto; user-select: text; background: var(--log);
  white-space: pre-wrap; word-break: break-word; font-family: var(--mono); font-size: 11.5px; line-height: 1.65; color: #c9c9d1; }
#undiscord .log { margin-bottom: 1px; }
#undiscord .log-debug { color: #c9c9d1; }
#undiscord .log-info { color: #8b93f8; }
#undiscord .log-verb { color: #5c5c68; }
#undiscord .log-warn { color: #d6a243; }
#undiscord .log-error { color: #ef6b6b; }
#undiscord .log-success { color: #4cc38a; }
#undiscord .welcome { max-width: 520px; white-space: normal; font-family: var(--sans); }
#undiscord .welcome h4 { margin: 2px 0 16px; font-size: 13px; font-weight: 600; color: var(--text); }
#undiscord .steps { display: grid; gap: 12px; margin-bottom: 20px; }
#undiscord .step { display: grid; grid-template-columns: 30px 1fr; font-size: 13px; line-height: 1.55; color: var(--muted); }
#undiscord .step .n { padding-top: 1px; font-family: var(--mono); font-size: 11.5px; color: var(--faint); }
#undiscord .welcome .foot { padding-top: 14px; border-top: 1px solid var(--line); font-size: 12px; line-height: 1.6; color: var(--faint); }
#undiscord .welcome .foot a { color: var(--muted); text-decoration: underline; text-decoration-color: var(--line-strong); text-underline-offset: 3px; }
#undiscord .welcome .foot a:hover { color: var(--text); }

/* footer */
#undiscord .footer { position: relative; display: flex; align-items: center; gap: 10px; height: 34px; min-height: 34px; padding: 0 16px; border-top: 1px solid var(--line); background: var(--panel); }
#undiscord .footer .check { font-size: 12px; padding: 0; }
#undiscord .credits { margin-top: auto; padding: 16px; font-size: 11px; line-height: 1.6; color: var(--faint); }
#undiscord .credits a { color: var(--muted); }
.resize-handle { position: absolute; bottom: -15px; right: -15px; width: 30px; height: 30px; transform: rotate(-45deg); background: repeating-linear-gradient(0, #3a3a42, #3a3a42 1px, transparent 2px, transparent 4px); cursor: nwse-resize; }

/* scrollbars */
#undiscord .scroll::-webkit-scrollbar { width: 8px; height: 8px; }
#undiscord .scroll::-webkit-scrollbar-corner { background: transparent; }
#undiscord .scroll::-webkit-scrollbar-thumb { background-clip: padding-box; border: 2px solid transparent; border-radius: 4px; background-color: rgba(255,255,255,.1); min-height: 40px; }
#undiscord .scroll::-webkit-scrollbar-track { background: transparent; }

/* streamer mode (redact) */
#undiscord.redact .priv { display: none !important; }
#undiscord.redact x:not(:active) { color: transparent !important; background-color: #26262c !important; border-radius: 3px; cursor: default; user-select: none; }
#undiscord.redact x:hover { position: relative; }
#undiscord.redact x:hover::after { content: "Hidden (Streamer mode)"; position: absolute; display: inline-block; top: -30px; left: -20px; padding: 4px 8px; width: max-content; font: 11px var(--sans); white-space: nowrap; background-color: #1c1c20; border: 1px solid var(--line-strong); color: var(--text); border-radius: 6px; pointer-events: none; }
#undiscord.redact [priv] { -webkit-text-security: disc !important; }

/* toolbar trash button inside Discord */
#undicord-btn { position: relative; width: auto; height: 24px; margin: 0 8px; cursor: pointer; color: var(--interactive-normal, #b5bac1); flex: 0 0 auto; }
#undicord-btn:hover { color: var(--interactive-hover, #dbdee1); }
#undicord-btn progress { position: absolute; top: 26px; left: 0; width: 24px; height: 2px; display: none; -webkit-appearance: none; appearance: none; border: none; background: rgba(255,255,255,.12); }
#undicord-btn progress::-webkit-progress-bar { background: rgba(255,255,255,.12); }
#undicord-btn progress::-webkit-progress-value { background: #5865f2; }
#undicord-btn.running { color: #5865f2 !important; }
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
        <div class="brand"><svg class="i" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg><span>Undiscord</span><span class="sep">/</span><span class="mod">All DMs</span></div>
        <div class="spacer"></div>
        <span id="statusPill" class="pill">Idle</span>
        <div id="hide" aria-label="Close" role="button" tabindex="0">
            <svg class="i" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </div>
    </div>
    <div class="window-body">
        <div class="sidebar scroll">
            <div class="hero">
                <div class="hero-title">All DMs</div>
                <div class="hero-desc">Queue your DMs, then press Delete once. Each chat is processed in turn.</div>
                <button id="getAllDms" class="primary block">Load ALL my DMs</button>
                <label class="check" style="margin-top:10px"><input id="includeGroupDms" type="checkbox" checked>Include group DMs</label>
                <label class="check" title="Looks up the DM with each friend, even if you closed it. Nothing is sent. Reopened DMs are closed again when the run ends."><input id="includeFriends" type="checkbox" checked>Include closed DMs with friends</label>
                <div id="dmCount" class="chip" style="display:none"></div>
            </div>

            <details open>
                <summary>General</summary>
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
                <summary>Wipe archive</summary>
                <fieldset>
                    <legend>Import index.json <a href="{{WIKI}}/importJson" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="input-wrapper"><input type="file" id="importJsonInput" accept="application/json,.json"></div>
                    <div class="sectionDescription">Includes DMs you already closed. Request your data from Discord, then pick <b>messages/index.json</b> from the package.</div>
                </fieldset>
            </details>

            <details>
                <summary>Filter</summary>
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
                <summary>Message range</summary>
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
                <summary>Date range</summary>
                <fieldset>
                    <legend>After date <a href="{{WIKI}}/dateRange" title="Help" target="_blank" rel="noopener noreferrer">help</a></legend>
                    <div class="input-wrapper"><input id="minDate" type="datetime-local" title="Messages posted AFTER this date"></div>
                    <div class="lbl">Before date</div>
                    <div class="input-wrapper"><input id="maxDate" type="datetime-local" title="Messages posted BEFORE this date"></div>
                    <div class="sectionDescription">Doesn't work together with "Messages interval".</div>
                </fieldset>
            </details>

            <details>
                <summary>Advanced</summary>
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
                Built on <a href="{{HOME}}" target="_blank" rel="noopener noreferrer">Undiscord</a> {{VERSION}} by victornpb.<br>
                <a href="{{MODHOME}}" target="_blank" rel="noopener noreferrer">All DMs edition</a> · MIT
            </div>
        </div>

        <div class="main col">
            <div class="tbar">
                <button id="toggleSidebar" class="icon-btn" title="Toggle sidebar"><svg class="i" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/></svg></button>
                <button id="start" class="danger" title="Start the deletion process">Delete messages</button>
                <button id="stop" title="Stop the deletion process" disabled>Stop</button>
                <button id="clear" class="ghost">Clear log</button>
                <span class="spacer"></span>
                <label class="check" title="Hide sensitive information on your screen for taking screenshots">
                    <input id="redact" class="switch" type="checkbox" checked>Streamer mode
                </label>
            </div>
            <div class="stats">
                <div class="stat"><div class="k">Deleted</div><div class="v" id="statDeleted">0</div><div class="s" id="statDeletedSub">&nbsp;</div></div>
                <div class="stat" id="statFailedBox"><div class="k">Failed</div><div class="v" id="statFailed">0</div><div class="s">&nbsp;</div></div>
                <div class="stat"><div class="k">Chat</div><div class="v" id="statJob">–</div><div class="s" id="statJobSub">&nbsp;</div></div>
                <div class="stat"><div class="k">Elapsed</div><div class="v" id="statTime">0h 0m 0s</div><div class="s" id="statTimeSub">&nbsp;</div></div>
            </div>
            <div class="progress-wrap">
                <progress id="progressBar" style="display:none;"></progress>
                <div id="progressPercent" style="display:none;"></div>
            </div>
            <pre id="logArea" class="logarea scroll"><div class="welcome"><h4>Getting started</h4><div class="steps"><div class="step"><span class="n">01</span><div><b>Load ALL my DMs</b> fills in your user ID and every open conversation.</div></div><div class="step"><span class="n">02</span><div>Optionally narrow it down with filters. They apply to every chat in the queue.</div></div><div class="step"><span class="n">03</span><div>Press <b>Delete messages</b> and confirm once. Keep this tab open; long histories can take a while because of Discord's rate limits.</div></div></div><div class="foot">Only your own messages can be deleted, and deletion is permanent.<br>Built on <a href="{{HOME}}" target="_blank" rel="noopener noreferrer">Undiscord</a> by victornpb · <a href="{{MODHOME}}/issues" target="_blank" rel="noopener noreferrer">Report an issue</a></div></div></pre>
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
	const FRIEND_LOOKUP_DELAY = 1000; // ms between friend DM lookups (keeps it slow and polite)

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
	      for (const id of channelIds) if (json[id]) dmLabels[id] = String(json[id]).replace(/^Direct Message with /, '');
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
	    const failedTotal = (b ? b.prevFailed : 0) + state.failCount;
	    ui.stat.failed.textContent = failedTotal;
	    ui.stat.failed.parentElement.classList.toggle('bad', failedTotal > 0);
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

	// channelId -> readable name, filled by loadAllDms / archive import (used for log lines)
	const dmLabels = {};
	// DMs that were closed and had to be reopened to reach them; closed again after the run
	const reopenedDms = new Set();

	const API = 'https://discord.com/api/v9';
	const userLabel = u => (u && (u.global_name || u.username)) || '';

	// fetch with a simple wait-and-retry when Discord rate limits us
	async function apiFetch(url, opts = {}, tries = 4) {
	  for (let i = 0; i < tries; i++) {
	    const resp = await fetch(url, opts);
	    if (resp.status !== 429) return resp;
	    const body = await resp.json().catch(() => ({}));
	    const w = ((body.retry_after || 1) * 1000) + 1000;
	    log.warn(`Rate limited by Discord. Waiting ${(w / 1000).toFixed(1)}s...`);
	    await wait(w);
	  }
	  return fetch(url, opts);
	}

	async function loadAllDms() {
	  const authToken = $('input#token').value.trim() || fillToken();
	  if (!authToken) return;
	  const headers = { 'Authorization': authToken };
	  const chip = $('#dmCount');
	  const setChip = t => { chip.style.display = ''; chip.textContent = t; };
	  if (loadAllDms.busy) return log.warn('Already loading DMs...');
	  loadAllDms.busy = true;
	  try {
	    // 1) DMs that are open in the sidebar
	    const resp = await apiFetch(`${API}/users/@me/channels`, { headers });
	    if (!resp.ok) return log.error(`Could not load DMs, API responded with status ${resp.status}`);
	    const channels = await resp.json();
	    const withGroups = $('input#includeGroupDms').checked;
	    // type 1 = DM, type 3 = group DM
	    const dms = channels.filter(c => c.type === 1 || (withGroups && c.type === 3));
	    for (const c of dms) {
	      dmLabels[c.id] = c.name || (c.recipients || []).map(userLabel).join(', ') || c.id;
	    }
	    log.info(`Found ${dms.length} open DMs.`);

	    // 2) closed DMs with friends: asking for the DM channel returns the existing one (nothing is sent)
	    if ($('input#includeFriends').checked) {
	      const relResp = await apiFetch(`${API}/users/@me/relationships`, { headers });
	      if (!relResp.ok) {
	        log.warn(`Could not load friends list (status ${relResp.status}), skipping closed DMs.`);
	      } else {
	        const openWith = new Set(dms.filter(c => c.type === 1).flatMap(c => (c.recipients || []).map(u => u.id)));
	        const friends = (await relResp.json()).filter(r => r.type === 1 && !openWith.has(r.id));
	        log.info(`Looking up closed DMs with ${friends.length} friends...`);
	        let found = 0;
	        for (let i = 0; i < friends.length; i++) {
	          setChip(`Looking up closed DMs... ${i + 1} / ${friends.length}`);
	          const f = friends[i];
	          const r = await apiFetch(`${API}/users/@me/channels`, {
	            method: 'POST',
	            headers: { ...headers, 'Content-Type': 'application/json' },
	            body: JSON.stringify({ recipients: [f.id] }),
	          });
	          const body = await r.json().catch(() => ({}));
	          if (body.captcha_key || body.captcha_sitekey) {
	            log.warn('Discord asked for a captcha, so the friend lookup stopped here. The DMs found so far are queued. For the rest, use "Wipe archive" with your data package.');
	            break;
	          }
	          if (r.ok && body.id && body.type === 1) {
	            if (!dms.some(c => c.id === body.id)) {
	              dms.push(body);
	              reopenedDms.add(body.id);
	              dmLabels[body.id] = userLabel(f.user) || f.nickname || f.id;
	              found++;
	            }
	          } else {
	            log.verb(`Could not open DM with ${redact(userLabel(f.user) || f.id)} (status ${r.status}), skipping.`);
	          }
	          await wait(FRIEND_LOOKUP_DELAY);
	        }
	        log.info(`Found ${found} closed DMs with friends.`);
	      }
	    }

	    $('input#guildId').value = '@me';
	    $('input#channelId').value = dms.map(c => c.id).join(',');
	    if (!$('input#authorId').value.trim()) $('input#authorId').value = getAuthorId();
	    log.info(`Queued ${dms.length} DMs. Press "Delete messages" to remove yours in all of them.`);
	    setChip(`${dms.length} conversations queued` + (reopenedDms.size ? ` (${reopenedDms.size} closed)` : ''));
	  } catch (err) {
	    log.error('Error loading DMs', err);
	  } finally {
	    loadAllDms.busy = false;
	  }
	}

	// close the DMs we reopened so the sidebar looks like before (closing a DM never deletes anything)
	async function recloseDms(authToken) {
	  if (!reopenedDms.size) return;
	  log.info(`Closing ${reopenedDms.size} DMs that were reopened to reach them...`);
	  for (const id of [...reopenedDms]) {
	    try {
	      await apiFetch(`${API}/channels/${id}`, { method: 'DELETE', headers: { 'Authorization': authToken } });
	    } catch (err) {
	      log.verb('Could not close DM', redact(id));
	    }
	    reopenedDms.delete(id);
	    await wait(500);
	  }
	  log.info('Done closing reopened DMs.');
	}

	async function runDeletion() {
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
	  ui.stat.failed.parentElement.classList.remove('bad');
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

	// run, then close any DMs we reopened, however the run ended (batch or single chat)
	async function startAction() {
	  await runDeletion();
	  if (!reopenedDms.size) return;
	  const authToken = $('input#token').value.trim() || fillToken();
	  if (authToken) await recloseDms(authToken);
	}

	function stopAction() {
	  console.log(PREFIX, 'stopAction');
	  undiscordCore.stop();
	}

	// ---- END Undiscord ----

	initUI();

})();
