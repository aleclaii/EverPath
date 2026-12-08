---
name: Everpath
description: A compact life journal with illustrated scenery, emoji-led navigation, and a persistent yearly action.
colors:
  year-band: "#215d81"
  action-dock: "#164f74"
  age-control: "#259c51"
  new-life: "#f2e395"
  character-bar: "#fffdf7"
  play-area: "#f0f5f5"
  ink: "#203649"
  divider: "#d7e1e4"
  happiness: "#e9b143"
  health: "#e58378"
  smarts: "#5d9acb"
  looks: "#a088cb"
typography:
  wordmark:
    fontFamily: "Bricolage Grotesque, DM Sans, sans-serif"
    fontSize: "38px"
    fontWeight: 800
  journal-body:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "14px"
rounded:
  panel: "13px"
  toolbar-button: "8px"
  age-control: "50%"
components:
  age-control:
    backgroundColor: "{colors.age-control}"
    rounded: "{rounded.age-control}"
    width: "87px"
    height: "87px"
  action-dock:
    backgroundColor: "{colors.action-dock}"
    height: "76px"
---

# Everpath design system

## Overview

An illustrated river valley identifies Everpath at the top of the game. The character, current year, journal, and primary actions remain in the same reading order on phones and computers.

## Colors

Deep blue anchors the year strip and action dock. Gold marks available free moments, green marks the bank balance and Age up control, and the journal sits on white. Each stat keeps its own color, emoji, name, and numeric percentage.

## Typography

Bricolage Grotesque gives the wordmark, character name, and journal titles their compact, heavy shapes. DM Sans carries narrative text and menus. Journal entries use 17px titles and 14px body text on desktop, dropping to 15px and 13px on mobile.

## Layout

The game fills the dynamic viewport and centers at a maximum width of 1380px. Only the middle play area scrolls. The character and year remain above it, and the dock and stat meters stay within reach below.

The desktop journal occupies roughly two thirds of the content width. Quick actions and a short life summary fill the right column. At 640px and below, the journal fills the width, the dock compresses to 62px, and the four stat meters stack in rows above the device safe area.

## Elevation & Depth

Fine borders separate journal entries, panels, and controls. A dark overlay keeps the masthead controls legible over the illustration. A pale rim and lower inset shadow distinguish the raised, circular Age up button.

## Components

- **Character strip.** A tappable emoji portrait and name open the character profile. The right-aligned balance opens Assets. The blue strip below shows age, life stage, year, and remaining free moments.
- **Life journal.** Each entry pairs a category emoji with age, category, title, and narrative. A thin vertical line connects entries. The journal’s filter stays accessible while reading.
- **Action dock.** School or Career, Assets, Relationships, and Activities surround the central action. Its label changes to Decide, Hearing, or Legacy when the simulation reaches those states. Selected destinations receive a gold underline.
- **Stat meters.** Happiness, health, smarts, and looks each open the full profile. Keep percentages visible when values or viewport widths change.
