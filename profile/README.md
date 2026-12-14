<h1 align="center">Signals &amp; Sorcery</h1>

<p align="center">
  <a href="https://github.com/signalsandsorcery/grimoire-daw-engine">
    <img src="https://raw.githubusercontent.com/signalsandsorcery/grimoire-daw-engine/6e4ca6f6afed2c5d6529344b34211e1366154e42/docs/images/daw-engine.png" width="540" alt="Grimoire illustration from Signals &amp; Sorcery">
  </a>
</p>

Signals & Sorcery is a platform for authoring and playing interactive music. The goal is for artists to compose in Lab and listeners to shape how each song unfolds in Minstrel. Its modular Rust components cover the path from audio devices and sample files to musical time, realtime playback, plug-in hosting, and project editing. Use individual components in your own app, or explore how they fit together in [Grimoire](https://github.com/signalsandsorcery/grimoire-daw-engine).

[Project website](https://signalsandsorcery.com/) · [Build an audio app](https://signalsandsorcery.com/build-audio-apps/) · [Component catalog](https://signalsandsorcery.com/components/) · [GitHub Discussions](https://github.com/orgs/signalsandsorcery/discussions)

## Interactive music

In the target architecture, [Lab](https://github.com/signalsandsorcery/studio) generates the parts of a song and prepares a transition from every part to every other part. One [`.sasplay` file](https://github.com/signalsandsorcery/sas-interactive-contract) carries the stems, timing and transition rules to [Minstrel](https://github.com/signalsandsorcery/minstrel-audio-player). After a verse, the listener can jump straight to the break or let the player choose what comes next.

[![Lab exports one song. Minstrel can play the chorus before or after the break.](https://raw.githubusercontent.com/signalsandsorcery/.github/main/profile/diagrams/01-Music-flow.png)](https://raw.githubusercontent.com/signalsandsorcery/.github/main/profile/diagrams/01-Music-flow.png)

## Start with Grimoire

[**Grimoire**](https://github.com/signalsandsorcery/grimoire-daw-engine) is the early headless DAW engine and the best entry point for developers. Its JSON-RPC interface lets a separate UI drive the engine. The repository shows how session state, musical time, scheduling, and audio processing fit together.

| What you’re building | Where to look |
| --- | --- |
| An audio engine or mixer | [Runecraft](https://github.com/signalsandsorcery/runecraft-audio-core) for shared realtime contracts, [Aethergate](https://github.com/signalsandsorcery/aethergate-audio-platform) for devices and meters, and [Leyline](https://github.com/signalsandsorcery/leyline-audio-graph) and [Cantrips](https://github.com/signalsandsorcery/cantrips-audio-dsp) for the audio graph and mixer DSP |
| A sequencer or session editor | [Orrery](https://github.com/signalsandsorcery/orrery-musical-time) for tempo and musical time, [Procession](https://github.com/signalsandsorcery/procession-timeline-engine) for playback scheduling, and [Tapestry](https://github.com/signalsandsorcery/tapestry-session-model) for tracks, clips, scenes, and project state |
| A plug-in host or audio tool | [Summoner](https://github.com/signalsandsorcery/summoner-plugin-host) for out-of-process plug-in hosting, [Familiar](https://github.com/signalsandsorcery/familiar-plugin-sdk) for the plug-in SDK, [Glyphwork](https://github.com/signalsandsorcery/glyphwork-audio-ui) for audio UI widgets, and [Scriptorium](https://github.com/signalsandsorcery/scriptorium-audio-media) for decoding, encoding, and recording |

### Components by platform

Lab and Minstrel share Rust libraries for musical time, clip scheduling, media, mixing, audio devices and real-time safety. In the player, [Wayfinder](https://github.com/signalsandsorcery/wayfinder-interactive-music) chooses and times transitions.

[![Shared Rust libraries and product-specific components across Lab on macOS, Windows, Linux and the web, and Minstrel on the web, Android and iOS.](https://raw.githubusercontent.com/signalsandsorcery/.github/main/profile/diagrams/02-Component-map.png)](https://raw.githubusercontent.com/signalsandsorcery/.github/main/profile/diagrams/02-Component-map.png)

[Download both editable diagrams](https://raw.githubusercontent.com/signalsandsorcery/.github/main/profile/diagrams/Signals-and-Sorcery.drawio) · [SVGs, editable source and instructions](https://github.com/signalsandsorcery/.github/tree/main/profile/diagrams)

## Applications and formats

- [**Lab**](https://github.com/signalsandsorcery/studio) is the planned name for the generative DAW. The current desktop release exports linear audio. [Download Studio](https://signalsandsorcery.com/downloads/).
- [**Minstrel**](https://github.com/signalsandsorcery/minstrel-audio-player) is an early interactive music player with a Rust playback core and browser prototype. [Wayfinder](https://github.com/signalsandsorcery/wayfinder-interactive-music) handles nonlinear music progression and transitions.
- The [**arrangement export contract**](https://github.com/signalsandsorcery/sas-arrangement-export-contract) documents Lab’s arrangement exports. The [**interactive music contract**](https://github.com/signalsandsorcery/sas-interactive-contract) defines the draft `.sasplay` bundle format.

The Rust components are MIT-licensed. Lab is GPL-3.0-only. Check each repository for its build instructions, platform support, and current status.

## Join the project

Use [GitHub Discussions](https://github.com/orgs/signalsandsorcery/discussions) for questions, design ideas, and projects built with these components. For a reproducible bug or a component-specific change, open an issue in the relevant repository.
