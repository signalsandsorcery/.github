# Signals & Sorcery diagrams

The [organization profile](https://github.com/signalsandsorcery) displays two SVGs. The [music flow](01-Music-flow.svg) shows how a song moves from Studio to Minstrel. The [component map](02-Component-map.svg) shows which Rust libraries the two products share.

## Edit the artwork

Open [both pages](Signals-and-Sorcery.drawio) in [draw.io](https://app.diagrams.net/), or open either SVG as a diagram. Each SVG embeds its own page with editable labels, shapes and connectors. To publish a visual edit, save the two-page file and export the changed page under the same SVG filename with **Include a copy of my diagram** enabled.

## Regenerate from text

[ecosystem.json](ecosystem.json) holds the labels, platforms, part colors, playback paths and component roles. [render.cjs](render.cjs) defines the layout and writes the two SVGs and the two-page draw.io file. It uses only Node.js built-ins.

From the repository root, preview changes in a separate directory with Node.js 22 or later.

```sh
node profile/diagrams/render.cjs --out /tmp/ss-diagram-preview
```

Inspect both pages before replacing the tracked files. Manual changes in draw.io do not flow back to the JSON or layout code. Preserve them there before regenerating.

```sh
node profile/diagrams/render.cjs --write
node profile/diagrams/render.cjs --check
```

The check compares all three files with a fresh render. The profile reads the committed SVGs directly. No build runs when someone views the page.

## Mermaid overview

Edit this Markdown block for a smaller diagram that GitHub renders directly. It is independent of the full illustrations.

```mermaid
flowchart LR
    studio["Studio<br/>Generative DAW<br/>Grimoire engine"] -->|Exports| song[".sasplay<br/>Stems, timing and transitions"]
    song -->|Plays in| player["Minstrel<br/>Web and native players<br/>Wayfinder director"]
    studio --- shared["Shared Rust libraries<br/>Orrery · Procession · Scriptorium<br/>Cantrips · Aethergate · Runecraft"]
    shared --- player

    style studio fill:#EDF3FF,stroke:#214DC1,color:#153B96
    style song fill:#FFF3D8,stroke:#B9721C,color:#784108
    style player fill:#E9F7F3,stroke:#008477,color:#00534E
    style shared fill:#F4F7FA,stroke:#60768A,color:#11253B
```
