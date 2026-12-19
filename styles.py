import html
import re
from typing import List
import streamlit as st


def inject_saas_styles(dark_mode: bool = False) -> None:
    if dark_mode:
        bg_main = "#1E0D10"
        bg_sidebar = "#170A0C"
        bg_card = "#2A1317"
        bg_subcard = "#381B20"
        user_bubble_bg = "#3A1C22"
        text_primary = "#F5EFE6"
        text_muted = "#D6C7B8"
        border_col = "#522830"
        accent_burgundy = "#8B2936"
        accent_deep = "#4A151B"
        accent_soft = "rgba(139, 41, 54, 0.30)"
        rail_col = "#4A151B"
        gold_accent = "#D6B283"
        pill_text = "#F5EFE6"
        toggle_bg = "#F5EFE6"
        toggle_fg = "#4A151B"
        toggle_border = "#F5EFE6"
        shadow_soft = "0 6px 22px rgba(0, 0, 0, 0.38)"
        popover_shadow = "0 16px 40px rgba(0, 0, 0, 0.52)"
    else:
        bg_main = "#F5EFE6"
        bg_sidebar = "#EDE3D5"
        bg_card = "#FCF9F4"
        bg_subcard = "#E8DDD0"
        user_bubble_bg = "#EAE0D0"
        text_primary = "#241416"
        text_muted = "#6B5854"
        border_col = "#DCCEC0"
        accent_burgundy = "#4A151B"
        accent_deep = "#340D12"
        accent_soft = "rgba(74, 21, 27, 0.10)"
        rail_col = "#4A151B"
        gold_accent = "#9E6E3B"
        pill_text = "#F5EFE6"
        toggle_bg = "#4A151B"
        toggle_fg = "#F5EFE6"
        toggle_border = "#4A151B"
        shadow_soft = "0 6px 20px rgba(74, 21, 27, 0.06)"
        popover_shadow = "0 14px 36px rgba(74, 21, 27, 0.16)"

    st.markdown(
        f"""
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap');

/* Best-effort hiding of Streamlit Cloud host chrome and bottom-right "Manage app" badge.
   Note: Streamlit Cloud can occasionally re-render host-level chrome outside the app iframe,
   so elements rendered in the outer host shell may still appear above/outside the iframe. */
[data-testid="stStatusWidget"],
[data-testid="manage-app-button"],
.viewerBadge_container__r5tak,
.viewerBadge_link__qRIco,
.styles_viewerBadge__CvC9N,
[class*="viewerBadge_"],
[data-testid="stToolbarActions"],
[data-testid="stMainMenu"],
[data-testid="stDecoration"],
#MainMenu,
footer,
[data-testid="stActionButton"],
[data-testid="stAppDeployButton"],
header [data-testid="stToolbar"]:not(:has([data-testid="stExpandSidebarButton"])),
header [data-testid="stToolbar"] > div:last-child:not(:has([data-testid="stExpandSidebarButton"])) {{
    visibility: hidden !important;
    display: none !important;
}}

[data-testid="stHeader"] {{
    background-color: transparent !important;
    pointer-events: none !important;
    height: 2.5rem !important;
}}
[data-testid="stToolbar"] {{
    background: transparent !important;
    pointer-events: none !important;
}}
[data-testid="stToggle"],
[data-testid="stToggle"] * {{
    pointer-events: auto !important;
}}
[data-testid="stToggle"] {{
    position: relative;
    z-index: 50 !important;
    display: flex;
    justify-content: flex-end;
}}
[data-testid="stToggle"] p {{
    white-space: nowrap !important;
    overflow: visible !important;
    text-overflow: unset !important;
}}

[data-stale="true"] {{
    opacity: 1 !important;
    transition: none !important;
}}

html, body, [class*="css"]:not([data-testid="stIconMaterial"]), .stApp, button, input, textarea {{
    font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif !important;
}}
[data-testid="stIconMaterial"],
span[data-testid="stIconMaterial"] {{
    font-family: "Material Symbols Rounded" !important;
}}

.stApp, [data-testid="stAppViewContainer"], [data-testid="stMain"], .main {{
    background-color: {bg_main} !important;
    color: {text_primary} !important;
}}

/* Global Typography & Labels */
[data-testid="stWidgetLabel"] p,
[data-testid="stWidgetLabel"] label,
[data-testid="stCaptionContainer"] p,
.stMarkdown p,
.stMarkdown li,
.stMarkdown span {{
    font-family: 'Inter', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif !important;
    color: {text_primary};
}}
[data-testid="stCaptionContainer"] p {{
    color: {text_muted} !important;
}}

.block-container {{
    padding-top: 2.0rem !important;
    padding-bottom: 1.5rem !important;
    max-width: 1120px !important;
}}

/* Left Navigation Sidebar */
[data-testid="stSidebar"] {{
    background-color: {bg_sidebar} !important;
    border-right: 1px solid {border_col} !important;
    border-left: 10px solid {rail_col} !important;
    min-width: 274px !important;
}}
[data-testid="stSidebar"] h1,
[data-testid="stSidebar"] h2,
[data-testid="stSidebar"] h3,
[data-testid="stSidebar"] p,
[data-testid="stSidebar"] span,
[data-testid="stSidebar"] label {{
    color: {text_primary} !important;
}}

/* Sidebar Collapse & Expand Arrows (High Contrast in Light & Dark Mode) */
[data-testid="stSidebarCollapseButton"],
[data-testid="collapsedControl"] {{
    visibility: visible !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    pointer-events: auto !important;
    opacity: 1 !important;
}}
[data-testid="stSidebarCollapseButton"] button,
[data-testid="stExpandSidebarButton"],
[data-testid="collapsedControl"] button,
[data-testid="stSidebarHeader"] button,
button[kind="header"],
button[kind="headerNoPadding"] {{
    visibility: visible !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    pointer-events: auto !important;
    opacity: 1 !important;
    background-color: {toggle_bg} !important;
    color: {toggle_fg} !important;
    border: 1.5px solid {toggle_border} !important;
    border-radius: 10px !important;
    min-width: 34px !important;
    min-height: 34px !important;
    padding: 4px 8px !important;
    margin: 4px !important;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.22) !important;
    z-index: 999999 !important;
}}
[data-testid="stSidebar"] [data-testid="stSidebarCollapseButton"] span,
[data-testid="stSidebarCollapseButton"] button *,
[data-testid="stExpandSidebarButton"] *,
[data-testid="collapsedControl"] *,
[data-testid="stSidebarHeader"] button *,
button[kind="header"] *,
button[kind="headerNoPadding"] * {{
    color: {toggle_fg} !important;
    fill: {toggle_fg} !important;
    stroke: {toggle_fg} !important;
    opacity: 1 !important;
}}

/* Sidebar Brand Title */
.sidebar-wordmark {{
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-size: 19px;
    font-weight: 700;
    letter-spacing: 1.6px;
    color: {text_primary};
    padding: 2px 4px 12px 4px;
}}

.sidebar-section-label {{
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-size: 11px !important;
    font-weight: 700 !important;
    letter-spacing: 0.9px !important;
    text-transform: uppercase !important;
    color: {text_muted} !important;
    margin: 16px 6px 6px 6px !important;
}}
.sidebar-empty-recent {{
    font-family: 'Inter', 'Plus Jakarta Sans', sans-serif !important;
    font-size: 12.5px !important;
    color: {text_muted} !important;
    padding: 4px 10px !important;
    opacity: 0.85;
}}

/* Sidebar Primary "+ New chat" Pill Button */
[data-testid="stSidebar"] [data-testid="stBaseButton-primary"],
[data-testid="stSidebar"] button[kind="primary"] {{
    background: linear-gradient(135deg, {accent_burgundy} 0%, {accent_deep} 100%) !important;
    color: {pill_text} !important;
    border: 1px solid {accent_burgundy} !important;
    border-radius: 999px !important;
    font-weight: 600 !important;
    padding: 9px 16px !important;
    box-shadow: 0 3px 12px rgba(74, 21, 27, 0.20) !important;
}}
[data-testid="stSidebar"] [data-testid="stBaseButton-primary"] p,
[data-testid="stSidebar"] button[kind="primary"] p {{
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    color: {pill_text} !important;
    font-weight: 600 !important;
    font-size: 13.5px !important;
}}
[data-testid="stSidebar"] [data-testid="stBaseButton-primary"]:hover,
[data-testid="stSidebar"] button[kind="primary"]:hover {{
    transform: translateY(-1px) !important;
    box-shadow: 0 6px 16px rgba(74, 21, 27, 0.28) !important;
}}

/* Left-Aligned Full-Pill Sidebar Menu & Recent Chat Rows */
[data-testid="stSidebar"] [data-testid="stBaseButton-secondary"],
[data-testid="stSidebar"] button[kind="secondary"] {{
    display: flex !important;
    justify-content: flex-start !important;
    align-items: center !important;
    text-align: left !important;
    width: 100% !important;
    background: {accent_soft} !important;
    color: {text_primary} !important;
    border: 1px solid {border_col} !important;
    border-radius: 999px !important;
    padding: 7px 14px !important;
    box-shadow: none !important;
    min-height: 36px !important;
}}
[data-testid="stSidebar"] [data-testid="stBaseButton-tertiary"],
[data-testid="stSidebar"] button[kind="tertiary"] {{
    display: flex !important;
    justify-content: flex-start !important;
    align-items: center !important;
    text-align: left !important;
    width: 100% !important;
    background: transparent !important;
    color: {text_primary} !important;
    border: 1px solid transparent !important;
    border-radius: 999px !important;
    padding: 7px 14px !important;
    box-shadow: none !important;
    min-height: 36px !important;
}}
[data-testid="stSidebar"] [data-testid="stBaseButton-secondary"] > div,
[data-testid="stSidebar"] [data-testid="stBaseButton-tertiary"] > div,
[data-testid="stSidebar"] [data-testid="stBaseButton-secondary"] [data-testid="stMarkdownContainer"],
[data-testid="stSidebar"] [data-testid="stBaseButton-tertiary"] [data-testid="stMarkdownContainer"] {{
    width: 100% !important;
    display: flex !important;
    justify-content: flex-start !important;
    text-align: left !important;
}}
[data-testid="stSidebar"] [data-testid="stBaseButton-secondary"] p {{
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    color: {text_primary} !important;
    font-size: 13.5px !important;
    font-weight: 600 !important;
    text-align: left !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    margin: 0 !important;
}}
[data-testid="stSidebar"] [data-testid="stBaseButton-tertiary"] p {{
    font-family: 'Inter', 'Plus Jakarta Sans', sans-serif !important;
    color: {text_primary} !important;
    font-size: 13px !important;
    font-weight: 500 !important;
    text-align: left !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    margin: 0 !important;
}}
[data-testid="stSidebar"] [data-testid="stBaseButton-tertiary"]:hover {{
    background: {bg_subcard} !important;
    border-color: {border_col} !important;
}}

/* Sidebar Three-Dots (⋮) Popover Trigger */
[data-testid="stSidebar"] [data-testid="stPopover"] button,
[data-testid="stSidebar"] [data-testid="stPopoverButton"] {{
    background: transparent !important;
    color: {text_muted} !important;
    border: 1px solid transparent !important;
    border-radius: 999px !important;
    width: 32px !important;
    height: 32px !important;
    min-height: 32px !important;
    padding: 0 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-shadow: none !important;
}}
[data-testid="stSidebar"] [data-testid="stPopover"] button > div,
[data-testid="stSidebar"] [data-testid="stPopoverButton"] > div,
[data-testid="stSidebar"] [data-testid="stPopover"] button [data-testid="stMarkdownContainer"] {{
    width: 100% !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
}}
[data-testid="stSidebar"] [data-testid="stPopover"] button p,
[data-testid="stSidebar"] [data-testid="stPopoverButton"] p {{
    font-size: 16px !important;
    font-weight: 700 !important;
    line-height: 1 !important;
    color: {text_muted} !important;
    margin: 0 !important;
    width: 100% !important;
    text-align: center !important;
}}
[data-testid="stSidebar"] [data-testid="stPopover"] button svg,
[data-testid="stSidebar"] [data-testid="stPopover"] button [data-testid="stIconMaterial"],
[data-testid="stSidebar"] [data-testid="stPopover"] button [aria-hidden="true"],
[data-testid="stSidebar"] [data-testid="stPopoverButton"] svg,
[data-testid="stSidebar"] [data-testid="stPopoverButton"] [data-testid="stIconMaterial"],
[data-testid="stSidebar"] [data-testid="stPopoverButton"] [aria-hidden="true"] {{
    display: none !important;
    width: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
}}
[data-testid="stSidebar"] [data-testid="stPopover"] button:hover,
[data-testid="stSidebar"] [data-testid="stPopoverButton"]:hover {{
    background: {bg_subcard} !important;
    border-color: {border_col} !important;
}}
[data-testid="stSidebar"] [data-testid="stPopover"] button:hover p,
[data-testid="stSidebar"] [data-testid="stPopoverButton"]:hover p {{
    color: {text_primary} !important;
}}

/* Rounded Popup Menu Container (No transform/position overrides so Floating-UI stays anchored) */
[data-testid="stPopoverBody"] {{
    background-color: {bg_card} !important;
    border: 1px solid {border_col} !important;
    border-radius: 20px !important;
    padding: 10px !important;
    box-shadow: {popover_shadow} !important;
    color: {text_primary} !important;
}}
[data-testid="stPopoverBody"] p,
[data-testid="stPopoverBody"] span:not([data-testid="stIconMaterial"]),
[data-testid="stPopoverBody"] label {{
    color: {text_primary} !important;
    font-family: 'Plus Jakarta Sans', 'Inter', sans-serif !important;
}}
.popover-divider {{
    height: 1px;
    background-color: {border_col};
    margin: 8px 4px;
    opacity: 0.75;
}}
.popover-section-label {{
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.7px;
    text-transform: uppercase;
    color: {text_muted};
    padding: 2px 6px 4px 6px;
}}
.popover-file-name {{
    font-family: 'Inter', 'Plus Jakarta Sans', sans-serif !important;
    font-size: 12.5px;
    font-weight: 500;
    color: {text_primary};
    padding: 4px 6px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}}
[data-testid="stPopoverBody"] [data-testid="stHorizontalBlock"] > div:last-child [data-testid="stBaseButton-tertiary"] {{
    justify-content: center !important;
    padding: 4px !important;
    min-height: 28px !important;
}}
[data-testid="stPopoverBody"] [data-testid="stBaseButton-tertiary"],
[data-testid="stPopoverBody"] [data-testid="stBaseButton-secondary"] {{
    display: flex !important;
    justify-content: flex-start !important;
    text-align: left !important;
    width: 100% !important;
    background: transparent !important;
    border: 1px solid transparent !important;
    border-radius: 12px !important;
    padding: 6px 10px !important;
    min-height: 34px !important;
}}
[data-testid="stPopoverBody"] [data-testid="stBaseButton-tertiary"] > div,
[data-testid="stPopoverBody"] [data-testid="stBaseButton-secondary"] > div {{
    width: 100% !important;
    display: flex !important;
    justify-content: flex-start !important;
    text-align: left !important;
}}
[data-testid="stPopoverBody"] [data-testid="stBaseButton-tertiary"]:hover {{
    background: {bg_subcard} !important;
    border-color: {border_col} !important;
}}
[data-testid="stPopoverBody"] [data-testid="stTextInput"] input {{
    background-color: {bg_subcard} !important;
    color: {text_primary} !important;
    border: 1px solid {border_col} !important;
    border-radius: 12px !important;
    font-size: 13px !important;
    padding: 6px 10px !important;
}}

/* Minimal Top Bar */
.minimal-topbar {{
    display: flex;
    align-items: center;
    padding: 4px 2px 10px 2px;
    border-bottom: 1px solid {border_col};
    margin-bottom: 14px;
}}
.topbar-wordmark {{
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-size: 21px;
    font-weight: 700;
    letter-spacing: 1.8px;
    color: {text_primary};
    line-height: 1.15;
}}

/* Centered ChatGPT/Claude-Style Chat Column (max-width ~820px) */
.chat-column-shell {{
    max-width: 820px;
    margin: 0 auto;
}}
.chat-welcome-wrap {{
    max-width: 680px;
    margin: 5vh auto 2vh auto;
    text-align: center;
    padding: 20px 18px 12px 18px;
}}
.chat-welcome-emblem {{
    margin-bottom: 12px;
    display: flex;
    justify-content: center;
}}
.chat-welcome-title {{
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-size: 34px;
    font-weight: 700;
    letter-spacing: 1.8px;
    color: {text_primary};
    margin-bottom: 6px;
}}
.chat-welcome-sub {{
    font-family: 'Inter', sans-serif !important;
    font-size: 14px;
    font-weight: 500;
    color: {text_muted};
    line-height: 1.6;
}}

/* Welcome Quick-Start Prompt Pills */
[data-testid="stMainBlockContainer"] [data-testid="stBaseButton-tertiary"],
.main [data-testid="stBaseButton-tertiary"] {{
    background-color: {bg_card} !important;
    color: {text_primary} !important;
    border: 1px solid {border_col} !important;
    border-radius: 999px !important;
    padding: 8px 14px !important;
    min-height: 38px !important;
    box-shadow: 0 2px 8px rgba(74, 21, 27, 0.05) !important;
    transition: transform 0.18s ease, border-color 0.18s ease, background-color 0.18s ease !important;
}}
[data-testid="stMainBlockContainer"] [data-testid="stBaseButton-tertiary"] p,
.main [data-testid="stBaseButton-tertiary"] p {{
    font-family: 'Plus Jakarta Sans', 'Inter', sans-serif !important;
    font-size: 12.5px !important;
    font-weight: 500 !important;
    color: {text_primary} !important;
    margin: 0 !important;
    white-space: normal !important;
    line-height: 1.35 !important;
    text-align: center !important;
}}
[data-testid="stMainBlockContainer"] [data-testid="stBaseButton-tertiary"]:hover,
.main [data-testid="stBaseButton-tertiary"]:hover {{
    background-color: {bg_subcard} !important;
    border-color: {accent_burgundy} !important;
    transform: translateY(-1px) !important;
}}

/* Pulsing Assistant Thinking Indicator */
@keyframes dotPulse {{
    0%, 80%, 100% {{ transform: scale(0.65); opacity: 0.35; }}
    40% {{ transform: scale(1); opacity: 1; }}
}}
.thinking-indicator {{
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 6px 2px;
    font-family: 'Inter', 'Plus Jakarta Sans', sans-serif !important;
    font-size: 13.5px;
    font-weight: 500;
    color: {text_muted};
}}
.thinking-dots {{
    display: inline-flex;
    align-items: center;
    gap: 4px;
}}
.thinking-dots i {{
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: {accent_burgundy};
    display: inline-block;
    animation: dotPulse 1.25s ease-in-out infinite;
}}
.thinking-dots i:nth-child(2) {{ animation-delay: 0.16s; }}
.thinking-dots i:nth-child(3) {{ animation-delay: 0.32s; }}

/* Hide User & Assistant Avatars Completely */
[data-testid="stChatMessageAvatarUser"],
[data-testid="stChatMessageAvatarAssistant"] {{
    display: none !important;
    width: 0 !important;
    height: 0 !important;
}}

/* Base Editorial Assistant Message (Borderless) */
.stChatMessage,
[data-testid="stChatMessage"] {{
    max-width: 820px !important;
    margin-left: auto !important;
    margin-right: auto !important;
    background-color: transparent !important;
    border: none !important;
    border-radius: 0 !important;
    padding: 8px 2px 16px 2px !important;
    gap: 0 !important;
    box-shadow: none !important;
    color: {text_primary} !important;
}}

/* User Message Bubble (Right-Aligned Warm-Tinted Pill) */
[data-testid="stChatMessage"]:has([data-testid="stChatMessageAvatarUser"]) {{
    background-color: {user_bubble_bg} !important;
    border: 1px solid {border_col} !important;
    border-radius: 18px 18px 4px 18px !important;
    padding: 11px 16px !important;
    margin-left: auto !important;
    margin-right: max(0px, calc((100% - 820px) / 2)) !important;
    margin-bottom: 12px !important;
    width: fit-content !important;
    max-width: min(600px, 78%) !important;
    box-shadow: 0 2px 8px rgba(74, 21, 27, 0.05) !important;
}}

/* High-Contrast Editorial Typography Inside Chat Messages */
.stChatMessage *,
[data-testid="stChatMessage"] *,
[data-testid="stChatMessageContent"],
[data-testid="stChatMessageContent"] p,
[data-testid="stChatMessageContent"] li,
[data-testid="stChatMessageContent"] ol,
[data-testid="stChatMessageContent"] ul,
[data-testid="stChatMessageContent"] span,
[data-testid="stChatMessageContent"] div,
[data-testid="stChatMessageContent"] h1,
[data-testid="stChatMessageContent"] h2,
[data-testid="stChatMessageContent"] h3,
[data-testid="stChatMessageContent"] h4,
[data-testid="stChatMessageContent"] strong,
[data-testid="stChatMessageContent"] em,
[data-testid="stChatMessageContent"] a {{
    font-family: 'Inter', 'Plus Jakarta Sans', sans-serif !important;
    color: {text_primary} !important;
    line-height: 1.65;
}}
[data-testid="stChatMessageContent"] h1,
[data-testid="stChatMessageContent"] h2,
[data-testid="stChatMessageContent"] h3,
[data-testid="stChatMessageContent"] strong {{
    font-family: 'Plus Jakarta Sans', 'Inter', sans-serif !important;
}}
.stChatMessage small,
[data-testid="stChatMessage"] small,
[data-testid="stChatMessageContent"] blockquote,
[data-testid="stChatMessageContent"] blockquote p {{
    color: {text_muted} !important;
}}
[data-testid="stChatMessageContent"] code,
[data-testid="stChatMessageContent"] pre,
[data-testid="stChatMessageContent"] pre code {{
    background-color: {bg_subcard} !important;
    color: {text_primary} !important;
    border: 1px solid {border_col} !important;
    border-radius: 7px !important;
    padding: 2px 6px !important;
}}
[data-testid="stChatMessageContent"] pre {{
    padding: 10px 12px !important;
}}

/* Inline Page Citation Pills */
.cite-pill-row {{
    display: inline-flex !important;
    flex-wrap: wrap !important;
    align-items: center !important;
    gap: 6px !important;
    margin-top: 10px !important;
    width: auto !important;
    max-width: 100% !important;
}}
[data-testid="stChatMessageContent"] .cite-label,
.cite-label {{
    font-family: 'Inter', 'Plus Jakarta Sans', sans-serif !important;
    font-size: 11.5px !important;
    font-weight: 600 !important;
    color: {text_muted} !important;
    margin-right: 2px !important;
    white-space: nowrap !important;
    line-height: 1.35 !important;
}}
[data-testid="stChatMessageContent"] .cite-badge,
.cite-badge {{
    background: {accent_soft} !important;
    border: 1px solid {accent_burgundy} !important;
    color: {text_primary} !important;
    font-family: 'Plus Jakarta Sans', 'Inter', sans-serif !important;
    padding: 3px 10px !important;
    border-radius: 999px !important;
    font-size: 11.5px !important;
    font-weight: 500 !important;
    display: inline-flex !important;
    align-items: center !important;
    width: fit-content !important;
    white-space: nowrap !important;
    line-height: 1.35 !important;
    flex: 0 0 auto !important;
}}

/* Unified ChatGPT-Style Capsule Input Bar + "+" Popover + Attachment Chips */
[data-testid="stBottom"] {{
    background-color: {bg_main} !important;
}}
[data-testid="stBottom"] > div {{
    background-color: {bg_main} !important;
    max-width: 820px !important;
    margin: 0 auto !important;
    padding-top: 4px !important;
    padding-bottom: 14px !important;
}}

/* Single Cohesive Pill Capsule Around "+" & Chat Input */
[data-testid="stBottom"] [data-testid="stHorizontalBlock"] {{
    background-color: {bg_card} !important;
    border: 1.5px solid {border_col} !important;
    border-radius: 28px !important;
    padding: 4px 8px 4px 8px !important;
    gap: 4px !important;
    align-items: center !important;
    box-shadow: {shadow_soft} !important;
    transition: border-color 0.2s ease, box-shadow 0.2s ease !important;
}}
[data-testid="stBottom"] [data-testid="stHorizontalBlock"]:focus-within {{
    border-color: {accent_burgundy} !important;
    box-shadow: 0 8px 24px rgba(74, 21, 27, 0.14) !important;
}}
[data-testid="stBottom"] [data-testid="stChatInput"],
[data-testid="stBottom"] [data-testid="stChatInput"] > div {{
    background-color: transparent !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
}}
[data-testid="stBottom"] [data-testid="stChatInput"] textarea {{
    font-family: 'Inter', 'Plus Jakarta Sans', sans-serif !important;
    background-color: transparent !important;
    color: {text_primary} !important;
}}
[data-testid="stBottom"] [data-testid="stChatInput"] textarea::placeholder {{
    color: {text_muted} !important;
    opacity: 0.85 !important;
}}
[data-testid="stBottom"] [data-testid="stChatInputSubmitButton"] {{
    background-color: {accent_burgundy} !important;
    color: {pill_text} !important;
    border-radius: 999px !important;
}}
[data-testid="stBottom"] [data-testid="stChatInputSubmitButton"] svg {{
    fill: {pill_text} !important;
    color: {pill_text} !important;
}}

/* Circular "+" Attachment Button Inside Left End of Capsule */
[data-testid="stBottom"] [data-testid="stPopover"] button,
[data-testid="stBottom"] [data-testid="stPopoverButton"] {{
    background-color: {bg_subcard} !important;
    color: {text_primary} !important;
    border: 1px solid {border_col} !important;
    border-radius: 999px !important;
    width: 38px !important;
    height: 38px !important;
    min-height: 38px !important;
    padding: 0 !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    box-shadow: none !important;
}}
[data-testid="stBottom"] [data-testid="stPopover"] button > div,
[data-testid="stBottom"] [data-testid="stPopoverButton"] > div,
[data-testid="stBottom"] [data-testid="stPopover"] button [data-testid="stMarkdownContainer"] {{
    width: 100% !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    gap: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
}}
[data-testid="stBottom"] [data-testid="stPopover"] button p,
[data-testid="stBottom"] [data-testid="stPopoverButton"] p {{
    font-size: 20px !important;
    font-weight: 600 !important;
    line-height: 1 !important;
    color: {text_primary} !important;
    margin: 0 !important;
    width: 100% !important;
    text-align: center !important;
}}
[data-testid="stBottom"] [data-testid="stPopover"] button svg,
[data-testid="stBottom"] [data-testid="stPopover"] button [data-testid="stIconMaterial"],
[data-testid="stBottom"] [data-testid="stPopover"] button [aria-hidden="true"],
[data-testid="stBottom"] [data-testid="stPopoverButton"] svg,
[data-testid="stBottom"] [data-testid="stPopoverButton"] [data-testid="stIconMaterial"],
[data-testid="stBottom"] [data-testid="stPopoverButton"] [aria-hidden="true"] {{
    display: none !important;
    width: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
}}
[data-testid="stBottom"] [data-testid="stPopover"] button:hover,
[data-testid="stBottom"] [data-testid="stPopoverButton"]:hover {{
    background-color: {accent_burgundy} !important;
    border-color: {accent_burgundy} !important;
}}
[data-testid="stBottom"] [data-testid="stPopover"] button:hover p,
[data-testid="stBottom"] [data-testid="stPopoverButton"]:hover p {{
    color: {pill_text} !important;
}}

/* Clean PDF Attachment Chips Aligned Above Composer Bar */
[data-testid="stBottom"] [data-testid="stBaseButton-tertiary"],
[data-testid="stBottom"] button[kind="tertiary"] {{
    background-color: {bg_subcard} !important;
    color: {text_primary} !important;
    border: 1px solid {border_col} !important;
    border-radius: 999px !important;
    padding: 4px 12px !important;
    min-height: 28px !important;
    width: auto !important;
    margin-bottom: 4px !important;
    box-shadow: none !important;
}}
[data-testid="stBottom"] [data-testid="stBaseButton-tertiary"] p,
[data-testid="stBottom"] button[kind="tertiary"] p {{
    font-family: 'Plus Jakarta Sans', 'Inter', sans-serif !important;
    color: {text_primary} !important;
    font-size: 12px !important;
    font-weight: 500 !important;
}}
[data-testid="stBottom"] [data-testid="stBaseButton-tertiary"]:hover,
[data-testid="stBottom"] button[kind="tertiary"]:hover {{
    background-color: {accent_soft} !important;
}}

/* Clean "📎 Upload PDF files" Menu Row Inside "+" Popover */
[data-testid="stFileUploader"],
[data-testid="stFileUploaderDropzone"] {{
    background-color: transparent !important;
    border: none !important;
    border-radius: 12px !important;
    padding: 0 !important;
    margin: 0 !important;
    min-height: 0 !important;
    box-shadow: none !important;
}}
[data-testid="stFileUploaderDropzoneInstructions"],
[data-testid="stFileUploaderDropzone"] small {{
    display: none !important;
}}
[data-testid="stFileUploaderDropzone"] button {{
    width: 100% !important;
    display: flex !important;
    align-items: center !important;
    justify-content: flex-start !important;
    background-color: transparent !important;
    color: {text_primary} !important;
    border: 1px solid transparent !important;
    border-radius: 12px !important;
    padding: 8px 10px !important;
    min-height: 36px !important;
    box-shadow: none !important;
    transition: background-color 0.16s ease, border-color 0.16s ease !important;
}}
[data-testid="stFileUploaderDropzone"] button:hover {{
    background-color: {bg_subcard} !important;
    border-color: {border_col} !important;
}}
[data-testid="stFileUploaderDropzone"] button > *,
[data-testid="stFileUploaderDropzone"] button span,
[data-testid="stFileUploaderDropzone"] button div,
[data-testid="stFileUploaderDropzone"] button p,
[data-testid="stFileUploaderDropzone"] button [data-testid="stIconMaterial"] {{
    display: none !important;
    visibility: hidden !important;
    width: 0 !important;
    height: 0 !important;
    font-size: 0 !important;
    overflow: hidden !important;
}}
[data-testid="stFileUploaderDropzone"] button::before {{
    content: "📎";
    font-size: 14px;
    margin-right: 9px;
    line-height: 1;
}}
[data-testid="stFileUploaderDropzone"] button::after {{
    content: "Upload PDF files";
    font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
    font-size: 13.5px;
    font-weight: 500;
    color: {text_primary};
    line-height: 1.3;
}}

/* Vertical Dashboard Stack + Animated Downward Connector Lines */
@keyframes flowPulseDown {{
    0% {{ top: -18px; opacity: 0; }}
    20% {{ opacity: 1; }}
    80% {{ opacity: 1; }}
    100% {{ top: 38px; opacity: 0; }}
}}
@keyframes arrowBounceDown {{
    0%, 100% {{ transform: translateY(0px); opacity: 0.78; }}
    50% {{ transform: translateY(4px); opacity: 1; }}
}}
.vflow-stack {{
    max-width: 760px;
    margin: 8px auto 22px auto;
    display: flex;
    flex-direction: column;
    align-items: stretch;
}}
.vflow-card {{
    background: {bg_card};
    border: 1px solid {border_col};
    border-left: 5px solid {accent_burgundy};
    border-radius: 16px;
    padding: 18px 22px;
    box-shadow: {shadow_soft};
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
                box-shadow 0.24s ease,
                border-color 0.24s ease;
}}
.vflow-card:hover {{
    transform: translateY(-4px) scale(1.006);
    border-color: {accent_burgundy};
    box-shadow: 0 12px 28px rgba(74, 21, 27, 0.20), 0 0 0 1px {accent_soft};
}}
.vflow-card-main {{
    display: flex;
    flex-direction: column;
    gap: 4px;
}}
.vflow-step-pill {{
    background: {accent_burgundy};
    color: {pill_text} !important;
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-size: 10.5px;
    font-weight: 700;
    padding: 3px 11px;
    border-radius: 999px;
    display: inline-block;
    width: fit-content;
    margin-bottom: 4px;
    letter-spacing: 0.5px;
}}
.vflow-title {{
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-size: 17px;
    font-weight: 700;
    color: {text_primary};
}}
.vflow-desc {{
    font-family: 'Inter', sans-serif !important;
    font-size: 13px;
    color: {text_muted};
    line-height: 1.45;
}}
.vflow-metric-pill {{
    background: {bg_subcard};
    border: 1px solid {border_col};
    color: {text_primary};
    font-family: 'Plus Jakarta Sans', sans-serif !important;
    font-size: 12px;
    font-weight: 600;
    padding: 7px 14px;
    border-radius: 999px;
    white-space: nowrap;
}}
.vflow-connector {{
    height: 48px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
}}
.vflow-track {{
    width: 3px;
    height: 36px;
    background: linear-gradient(180deg, {border_col}, {accent_burgundy});
    border-radius: 999px;
    position: relative;
    overflow: hidden;
}}
.vflow-pulse {{
    position: absolute;
    left: -2px;
    width: 7px;
    height: 16px;
    border-radius: 999px;
    background: linear-gradient(180deg, transparent, {gold_accent}, {accent_burgundy});
    box-shadow: 0 0 10px {gold_accent};
    animation: flowPulseDown 1.7s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}}
.vflow-arrow {{
    color: {accent_burgundy};
    line-height: 1;
    margin-top: -3px;
    animation: arrowBounceDown 1.7s ease-in-out infinite;
}}

.dash-summary-wrap {{
    max-width: 760px;
    margin: 0 auto;
}}
.empty-state-box {{
    background: {bg_subcard};
    border: 1.5px dashed {border_col};
    border-radius: 14px;
    padding: 20px 18px;
    text-align: center;
    color: {text_muted};
    font-size: 13px;
    line-height: 1.55;
}}
</style>
        """,
        unsafe_allow_html=True,
    )


def get_logo_svg(size: int = 64, dark_mode: bool = False) -> str:
    stroke = "#E6C79C" if dark_mode else "#4A151B"
    fill = "#25181C" if dark_mode else "#FCF9F4"
    node_accent = "#D6B283" if dark_mode else "#9E6E3B"
    line_mid = "#C87D86" if dark_mode else "#7D2430"
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">'
        f'<path d="M24 12H58L76 30V84C76 86.2 74.2 88 72 88H24C21.8 88 20 86.2 20 84V16C20 13.8 21.8 12 24 12Z" stroke="{stroke}" stroke-width="3.2" fill="{fill}"/>'
        f'<path d="M58 12V30H76" stroke="{stroke}" stroke-width="3.2" stroke-linejoin="round"/>'
        f'<line x1="33" y1="44" x2="63" y2="44" stroke="{line_mid}" stroke-width="2.6"/>'
        f'<line x1="33" y1="56" x2="66" y2="56" stroke="{stroke}" stroke-width="2.6"/>'
        f'<line x1="33" y1="68" x2="56" y2="68" stroke="{node_accent}" stroke-width="2.6"/>'
        f'<line x1="33" y1="44" x2="66" y2="56" stroke="{node_accent}" stroke-width="1.6" stroke-dasharray="3 2"/>'
        f'<line x1="66" y1="56" x2="56" y2="68" stroke="{line_mid}" stroke-width="1.6" stroke-dasharray="3 2"/>'
        f'<circle cx="33" cy="44" r="4" fill="{stroke}"/>'
        f'<circle cx="63" cy="44" r="4" fill="{node_accent}"/>'
        f'<circle cx="66" cy="56" r="4" fill="{stroke}"/>'
        f'<circle cx="33" cy="56" r="3.5" fill="{line_mid}"/>'
        f'<circle cx="56" cy="68" r="4" fill="{node_accent}"/>'
        f'</svg>'
    )


def get_welcome_hero_html(dark_mode: bool = False) -> str:
    emblem = get_logo_svg(size=64, dark_mode=dark_mode)
    return (
        '<div class="chat-welcome-wrap">'
        f'<div class="chat-welcome-emblem">{emblem}</div>'
        '<div class="chat-welcome-title">DOCUMIND AI</div>'
        '<div class="chat-welcome-sub">From Documents to Discoveries — Every Page, Every Proof</div>'
        '</div>'
    )


def get_splash_html() -> str:
    return (
        '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;'
        'height:68vh;text-align:center;">'
        '<div style="font-family:Plus Jakarta Sans,Inter,sans-serif;font-size:38px;font-weight:700;'
        'letter-spacing:2.4px;color:#4A151B;">DOCUMIND AI</div>'
        '<div style="font-family:Inter,sans-serif;font-size:14px;color:#6B5854;margin-top:6px;">'
        'Document Intelligence Studio</div>'
        '</div>'
    )


def get_topbar_html() -> str:
    return (
        '<div class="minimal-topbar">'
        '<div class="topbar-wordmark">DOCUMIND AI</div>'
        '</div>'
    )


def get_dashboard_vertical_flow_html(
    file_count: int,
    chunk_count: int,
) -> str:
    steps = [
        (
            "STEP 1",
            "Document Ingestion",
            "Layout-aware PDF parsing and page-indexed text extraction.",
            f"{file_count} Active File(s)",
        ),
        (
            "STEP 2",
            "Semantic Chunking",
            "Context-preserving overlapping blocks with page metadata tracking.",
            f"{chunk_count} Chunks Generated",
        ),
        (
            "STEP 3",
            "Hybrid Vector DB",
            "Dense FAISS semantic vectors fused with lexical BM25 RRF and Cross-Encoder reranking.",
            "FAISS + BM25 RRF",
        ),
        (
            "STEP 4",
            "Context Synthesis",
            "Zero-hallucination verification with grounded page-level proof.",
            "Page-Level Proof",
        ),
    ]
    connector_html = (
        '<div class="vflow-connector">'
        '<div class="vflow-track"><div class="vflow-pulse"></div></div>'
        '<div class="vflow-arrow">'
        '<svg width="18" height="12" viewBox="0 0 18 12" fill="none">'
        '<path d="M2 2L9 10L16 2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
        '</svg>'
        '</div>'
        '</div>'
    )
    parts = ['<div class="vflow-stack">']
    for idx, (pill, title, desc, metric) in enumerate(steps):
        if idx > 0:
            parts.append(connector_html)
        parts.append(
            '<div class="vflow-card">'
            '<div class="vflow-card-main">'
            f'<span class="vflow-step-pill">{html.escape(pill)}</span>'
            f'<div class="vflow-title">{html.escape(title)}</div>'
            f'<div class="vflow-desc">{html.escape(desc)}</div>'
            '</div>'
            f'<div class="vflow-metric-pill">{html.escape(metric)}</div>'
            '</div>'
        )
    parts.append('</div>')
    return "".join(parts)


def _truncate_filename(filename: str, max_len: int = 28) -> str:
    clean = filename.strip()
    if len(clean) <= max_len:
        return clean
    return f"{clean[:max_len].rstrip()}..."


def get_citation_pills_html(sources: str) -> str:
    if not sources or not sources.strip():
        return ""
    grouped: dict[str, set[int]] = {}
    extra_tags: dict[str, list[str]] = {}

    for raw in sources.split("|"):
        item = raw.strip()
        if not item:
            continue
        match = re.match(r"^(.*?),\s*(?:Pg|Page|page|p\.?)\s*(\d+)\s*$", item)
        if match:
            fname = match.group(1).strip()
            pg = int(match.group(2))
            grouped.setdefault(fname, set()).add(pg)
        else:
            fname = item
            grouped.setdefault(fname, set())
            extra_tags.setdefault(fname, []).append(item)

    if not grouped:
        return ""

    pills: List[str] = ['<span class="cite-label">Sources</span>']
    for fname, pages in grouped.items():
        short_name = _truncate_filename(fname, max_len=28)
        if pages:
            pages_str = ", ".join(str(p) for p in sorted(pages))
            label = f"{short_name} • p. {pages_str}"
        else:
            label = short_name
        pills.append(
            f'<span class="cite-badge" title="{html.escape(fname)}">{html.escape(label)}</span>'
        )
    return '<div class="cite-pill-row">' + "".join(pills) + '</div>'
