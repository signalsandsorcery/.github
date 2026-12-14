# Signals & Sorcery

**Lab → `.sasplay` → Minstrel** · Target architecture for interactive music

An artist prepares the transitions between parts of a song in Lab. One file lets the listener head straight to the chorus or ask Minstrel to choose a different path.

[Open the two-page draw.io file](Signals-and-Sorcery.drawio) · [Music flow](01-Music-flow.svg) · [Component map](02-Component-map.svg)

[![Lab exports one interactive song. Minstrel plays it two ways.](01-Music-flow.png)](01-Music-flow.svg)

[![Where Lab and Minstrel use the shared Rust components across desktop, web and mobile.](02-Component-map.png)](02-Component-map.svg)

## Edit the drawings

Open [the drawing](Signals-and-Sorcery.drawio) in [draw.io](https://app.diagrams.net/). Select a group and then a label inside it. The parts, connectors, piano roll, playback paths, platform bars and captions are editable objects. Each SVG and PNG also contains the model of its own page. If you export a changed page, turn on **Include a copy of my diagram**.

Decorative stars, dials and cable ornaments are individual stencils. Their vector paths are defined in [render.cjs](render.cjs). The original four illustrations from the [Signals & Sorcery website](https://signalsandsorcery.com/) are separate JPEG objects. Move or replace each as a unit. The files in [assets](assets/) retain their website filenames.

The SVGs embed [Rye](https://github.com/google/fonts/tree/main/ofl/rye) under the [SIL Open Font License](assets/OFL.txt). The editor can use [the included typeface](assets/Rye-Regular.ttf) if installed, with Georgia and the system serif as fallbacks. The PNG previews show the intended type.

## Regenerate the source

Edit the product names, platforms, example paths, component roles or part colors in [ecosystem.json](ecosystem.json). Use Node.js 22 or newer in this directory. No package installation is required.

```sh
node render.cjs --out preview
```

To refresh both SVGs and the two-page drawing, use the following commands. Preserve manual drawing changes in the source before regenerating. Export the PNG previews separately from draw.io if needed.

```sh
node render.cjs --write
node render.cjs --check
```

The [organization profile](https://github.com/signalsandsorcery) displays the PNGs so the typeface and illustrations look the same in every browser. When publishing an edit, refresh the matching PNG with the diagram data included. Keep the filenames stable.

## Mermaid overview

Edit this Markdown block for a smaller diagram that GitHub renders directly. It is independent of the full illustrations.

```mermaid
flowchart LR
    lab["Lab<br/>Generative DAW<br/>Grimoire engine"] -->|Exports| song[".sasplay<br/>Stems, timing and transitions"]
    song -->|Plays in| player["Minstrel<br/>Web and native players<br/>Wayfinder director"]
    lab --- shared["Shared Rust libraries<br/>Orrery · Procession · Scriptorium<br/>Cantrips · Aethergate · Runecraft"]
    shared --- player

    style lab fill:#263F3C,stroke:#62C896,color:#8AEBBD
    style song fill:#22272E,stroke:#B4C6CB,color:#F3F4F1
    style player fill:#33434B,stroke:#789093,color:#EAF8F6
    style shared fill:#182127,stroke:#789093,color:#D7DEE0
```
