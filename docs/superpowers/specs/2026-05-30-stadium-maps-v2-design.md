---
name: stadium-maps-v2
description: "New sub-project: accurate SVG stadium seating maps for all 20 2026/27 Premier League grounds with real block numbers, away sections, block/stand selection flow, and Stripe/Formspree booking integration. Replaces the existing incorrect stadium-maps.js."
metadata:
  type: project
---

# Stadium Maps v2 — Design Spec

## Overview

A full replacement of the existing `js/stadium-maps.js`. The new system provides accurate, detailed SVG seating maps for all 20 Premier League stadiums in the 2026/27 season. Each map uses real block numbers, real stand names, and the correct stadium shape. Maps are embedded as the centrepiece of each fixture's `event.html` page, with a full block/stand selection and booking flow.

**Why:** The existing maps are geometrically incorrect and use approximate/invented section names. This sub-project rebuilds them from scratch using researched public block data.

---

## Sub-Project File Structure

```
onera-tickets/
  js/
    stadium-maps-v2.js     ← all 20 stadium definitions (SVG block data)
    maps-ui.js             ← selection panel, cart, Stripe/Formspree logic
  css/
    maps.css               ← map component, selection panel, cart, mobile drawer
  event.html               ← modified: map becomes hero, layout restructured
```

The existing `js/stadium-maps.js` is kept but no longer loaded on any page.

---

## Stadium Data Architecture

Each stadium is defined as a JS object in `STADIUM_DEFS_V2`. Structure:

```js
STADIUM_DEFS_V2['che'] = {
  name: 'Stamford Bridge',
  viewBox: '0 0 600 420',       // per-stadium, sized to real proportions
  pitch: { x, y, w, h },       // pitch rectangle coords within viewBox
  stands: [
    {
      id: 'mhl',                // stand ID
      name: 'Matthew Harding Lower',
      tier: 'standard',         // 'standard' | 'club' | 'suite'
      isAway: false,
      blocks: [
        {
          id: 'L08',
          label: 'L08',
          pts: '...',           // SVG polygon points (real coordinates)
        },
        // ...
      ]
    }
  ]
};
```

### Dual Pricing Model

Each stand has **two price points** per fixture:

| Price type | What the user gets | Expected price |
|---|---|---|
| **Block price** | A specific numbered block — they know exactly which block they're in | Higher |
| **Stand price** | Any block within that stand — Onera allocates the best available | Lower |

Prices are defined **per fixture, per tier** in `data.js`. The stand's `tier` field determines which price band applies. The new pricing structure in each fixture object:

```js
// data.js — updated fixture price structure
prices: {
  standard: { block: 150, stand: 120 },
  club:     { block: 350, stand: 280 },
  suite:    { block: 800, stand: 650 },
}
```

- `block` price is always greater than `stand` price for the same tier
- Away sections always use the stand price only (no specific block guarantee)
- Suite tier stands (executive boxes) only offer the block price — the box itself is the unit, there is no "any box in this stand" option for suites
```

**Tier colour coding** (retained from v1 palette):
- Standard: `#2d6b4a` / hover `#3d8b60`
- Club: `#b84018` / hover `#e8612e`
- Suite: `#7a5c10` / hover `#c9a227`
- Away: `#1a3a6b` / hover `#2a5aab`

---

## All 20 Stadiums — Block Data

Research status and known block data for each ground. Blocks marked **TBR** (To Be Researched) during implementation from public seating plan sources.

### 1. Chelsea — Stamford Bridge (41,312)
- **Matthew Harding Lower** (North, Standard): L08–L16
- **Matthew Harding Upper** (North, Club): U08–U17
- **Shed End Lower** (South, Standard): SL1–SL8
- **Shed End Upper** (South, Club): SU1–SU8
- **East Stand Lower** (Standard): ELS1–ELS4, ELN1–ELN2
- **East Stand Upper** (Club): EU1, EU3, EU5, EU7
- **West Stand Lower** (Standard): WL1–WL8
- **West Stand Club** (Suite): Named hospitality suites (Bonetti, Canalettos, etc.)
- **West Stand Upper** (Club): WU1–WU8
- **Away sections**: SL1–SL3, SU1–SU3 (Shed End Lower/Upper, south-west corner)

### 2. Arsenal — Emirates Stadium (60,704)
- **North Bank Lower** (Standard): Blocks 5–12
- **North Bank Upper** (Standard): Blocks 95–108
- **East Stand Lower** (Standard): Blocks 13–20
- **East Stand Upper** (Standard): Blocks 109–116
- **Clock End Lower** (South, Standard): Blocks 21–28
- **Clock End Upper** (South, Standard): Blocks 117–130
- **West Stand Lower** (Standard): Blocks 1–4, 29–32
- **West Stand Club / Diamond Club** (Suite): Directors' Box
- **West Stand Upper** (Club): Blocks 91–94, 131–134
- **Away sections**: Blocks 21–25, Clock End Lower (south-east corner)

### 3. Manchester United — Old Trafford (74,244)
- **Sir Alex Ferguson Stand Lower** (North, Standard): N1401–N1413
- **Sir Alex Ferguson Stand Upper** (North, Club): N3401–N3408, N4401–N4408, NE3417–NE3426, NW3427–NW3436
- **Sir Bobby Charlton Stand Lower** (South, Standard): S121–S128
- **Sir Bobby Charlton Stand Upper** (South, Club): S221–S229 + Directors Box
- **Sir Bobby Charlton Stand Middle** (Suite): Executive boxes/hospitality
- **Stretford End Lower** (West, Standard): W101–W106, W201–W212
- **Stretford End Upper** (West, Club): W3101–W3106
- **East Stand Lower** (Standard): E133–E139, E233–E239
- **East Stand Upper** (Club): E331–E336
- **Away sections**: E132, E230–E232 (East Stand, Munich End corner)

### 4. Liverpool — Anfield (61,276)
- Block data: **TBR** (research from official LFC seating plan)
- Known stands: The Kop (South), Anfield Road End (North, recently expanded 3-tier), Main Stand (West, 3 tiers), Kenny Dalglish Stand (East, 2 tiers)
- **Away sections**: Anfield Road End upper — **TBR exact blocks**

### 5. Manchester City — Etihad Stadium (61,470)
- Block data: **TBR**
- Known stands: South Stand (Academy), Colin Bell Stand (North), East Stand (main, 3 tiers incl. Tunnel Club), West Stand
- **Away sections**: Colin Bell Stand upper corner — **TBR exact blocks**

### 6. Tottenham Hotspur — Tottenham Hotspur Stadium (62,850)
- Block data: **TBR**
- Known stands: North Stand (massive single tier, 17,500), South Stand (3 tiers), East Stand, West Stand (Gold Premium)
- **Away sections**: South Stand upper corner — **TBR exact blocks**

### 7. Aston Villa — Villa Park (37,000)
- Block data: **TBR**
- Known stands: Holte End (North), Trinity Road Stand (West, main), Doug Ellis Stand (East), North Stand
- **Away sections**: Doug Ellis Stand lower corner — **TBR exact blocks**

### 8. Newcastle United — St James' Park (52,264)
- Block data: **TBR**
- Known stands: Gallowgate End (South), Milburn Stand (West, main), Leazes End (North), East Stand
- **Away sections**: Leazes End upper corner — **TBR exact blocks**

### 9. Nottingham Forest — City Ground (31,042)
- Block data: **TBR**
- Known stands: Brian Clough Stand (South, main), Peter Taylor Stand (North), Trent End (East), Bridgford Stand (West)
- **Away sections**: Bridgford Stand or Trent End corner — **TBR exact blocks**

### 10. Fulham — Craven Cottage (29,589)
- Block data: **TBR**
- Known stands: Riverside Stand (West, new), Johnny Haynes Stand (South, historic), Hammersmith End, Putney End
- **Away sections**: Putney End upper — **TBR exact blocks**

### 11. Brentford — Gtech Community Stadium (17,250)
- Block data: **TBR**
- Modern compact ground, 4 stands
- **Away sections**: TBR

### 12. Brighton — Amex Stadium / Falmer (31,876)
- Block data: **TBR**
- Known stands: North Stand, South Stand, East Stand (main), West Stand
- **Away sections**: North Stand corner — **TBR exact blocks**

### 13. Crystal Palace — Selhurst Park (25,486)
- Block data: **TBR**
- Known stands: Holmesdale Road End (South), Arthur Wait Stand (East, main), Whitehorse Lane Stand (North), Main Stand (West)
- **Away sections**: Whitehorse Lane upper — **TBR exact blocks**

### 14. Bournemouth — Vitality Stadium / Dean Court (11,307)
- Block data: **TBR**
- Compact modern ground, 4 stands
- **Away sections**: TBR

### 15. Ipswich Town — Portman Road (30,056)
- Block data: **TBR**
- Known stands: North Stand, South Stand (Sir Alf Ramsey), Cobbold Stand (East, main), Sir Bobby Robson Stand (West)
- **Away sections**: North Stand — **TBR exact blocks**

### 16. Leeds United — Elland Road (37,645)
- Block data: **TBR**
- Known stands: South Stand (main), East Stand, North Stand (Kop), West Stand
- **Away sections**: North Stand corner — **TBR exact blocks**

### 17. Sunderland — Stadium of Light (49,000)
- Block data: **TBR**
- Known stands: North Stand (main), South Stand, East Stand, West Stand
- **Away sections**: South Stand upper corner — **TBR exact blocks**

### 18. Coventry City — CBS Arena (32,609)
- Block data: **TBR**
- Modern ground, 4 stands
- **Away sections**: TBR

### 19. Hull City — MKM Stadium (25,586)
- Block data: **TBR**
- Modern ground, 4 stands
- **Away sections**: TBR

### 20. Everton — Hill Dickinson Stadium (52,769)
- **Brand new stadium** (Bramley-Moore Dock). Limited public seating plan data at time of writing.
- Block data: **TBR** — monitor official Everton ticketing site as data becomes available
- Known stands (from stadium design): North Stand (main), South Stand, East Stand, West Stand (Goodison Way End)
- **Away sections**: TBR

---

## SVG Shape Accuracy

Each stadium SVG is drawn to its real proportions:

- **Stamford Bridge**: Compact rectangle (~40k). West Stand significantly deeper than East. Matthew Harding and Shed End are the shallower goal ends. All corners filled.
- **Emirates**: Large symmetrical oval (~60k). All four stands similar depth. Curved corners.
- **Old Trafford**: Asymmetric rectangle (~74k). Sir Alex Ferguson Stand (North) is the massive 3-tier cantilever — notably deeper. Sir Bobby Charlton Stand (South) is shallower. Pitch runs East–West. NE corner historically less developed.
- All other stadiums: SVG shapes researched and drawn to match real footprint during implementation.

Each stand is rendered as a polygon with the correct visual depth. Individual blocks within each stand are subdivided polygons with real coordinates positioned correctly within the stand boundary.

---

## Selection UX Flow

### Step 1 — Map interaction
- **Hover block**: block highlights + tooltip shows block number and stand name
- **Click block**: selection popover appears with two distinct options side by side:

  **Option A — Specific block**
  - Label: "Block L10, Matthew Harding Lower"
  - Tier badge (Standard / Club / Suite)
  - Price: `prices.standard.block` per head
  - CTA: **"Select Block L10"**
  - Description: "You're allocated specifically to Block L10"

  **Option B — Stand allocation**
  - Label: "Matthew Harding Lower — any block"
  - Same tier badge
  - Price: `prices.standard.stand` per head (lower)
  - CTA: **"Select Matthew Harding Lower"** — adds the entire stand as a single line item in the cart (not individual blocks)
  - Description: "Onera allocates the best available block in this stand"

  **Exception — Suite tier**: Only Option A shown (the box is the unit; there is no stand-allocation option for executive boxes).

  **Exception — Away blocks**: Only Option B shown at stand price. Popover note: "Away allocation — Onera confirms availability after enquiry."

### Step 2 — Selection panel
Persistent panel on the right (desktop) / bottom drawer (mobile). Shows:
- Each selected block or stand as a line item
- Stand name + block number
- Tier badge
- Quantity stepper (number of seats, min 1)
- Price per head × quantity = line total
- Remove button per item
- Running total at bottom

### Step 3 — Booking
Two paths based on whether a Stripe link exists for the tier:

**Path A — Stripe (price confirmed):**
- "Book Now — £X total" button
- Opens Stripe checkout link for that tier (from `data.js`)
- Selection details passed as Stripe metadata where possible

**Path B — Formspree enquiry (no Stripe link):**
- "Request this" button
- Opens enquiry modal pre-filled with:
  - Fixture name + date
  - Selected blocks/stands
  - Tier
  - Number of tickets
  - Name + email fields
- Submits to the same Formspree endpoint ID already used in `enquiry.html` (`YOUR_FORM_ID` placeholder — user must wire this before launch)

---

## Event.html Layout Redesign

The stadium map becomes the primary visual element of the page.

### Desktop (≥1024px)
```
┌─────────────────────────────────────────────┬──────────────────┐
│  Fixture header (teams, date, competition)  │                  │
├─────────────────────────────────────────────┤  Selection       │
│                                             │  Panel           │
│         STADIUM MAP (hero, ~65% width)      │  (sticky, ~35%)  │
│                                             │                  │
├─────────────────────────────────────────────┤                  │
│  Map legend (tier colours + away key)       │                  │
└─────────────────────────────────────────────┴──────────────────┘
│  Hospitality packages + host card           │
│  Recently viewed fixtures                   │
```

### Mobile (<1024px)
- Fixture header full width
- Stadium map full width (scrollable/zoomable)
- Floating "X selected — View" button when blocks are selected
- Bottom drawer slides up with selection panel + booking CTA

---

## Away Section Handling

Away blocks are colour-coded separately (dark blue `#1a3a6b`). On click:
- Popover states: "Away allocation — [Block X, Stand Y]"
- Selection flow same as standard blocks
- Description note: "Away sections are subject to away club allocation. Onera will confirm availability after enquiry."
- Always routes to Formspree enquiry (never directly to Stripe) regardless of tier pricing

---

## Implementation Notes

- Research all TBR block data from: official club ticketing pages, SeatPick, ticket-compare.com, stadiumseatingplan.com, aviewfrommyseat.com
- Everton's Hill Dickinson Stadium: check official Everton ticketing site; if no block data available yet, render a placeholder shape with stand-level sections only (no block subdivision) until data is published
- `maps-ui.js` must not depend on any external libraries — vanilla JS only, consistent with rest of site
- All interaction handlers must work on touch devices
- Stadium map SVGs must be accessible: each block polygon has `aria-label="Block X, Stand Y, Tier"`
- Existing `stadium-maps.js` stays in codebase but is removed from all `<script>` tags in HTML files
