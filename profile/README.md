<p align="center">
  <img src="https://raw.githubusercontent.com/shiehn/signals-and-sorcery-docs/6c6b4580039a478d94d475b639cdab0b6b92d3e8/src/.vuepress/public/sas_logo_two.png" alt="Signals &amp; Sorcery illustrated synthesizer artwork" width="100%">
</p>

<h1 align="center">Signals &amp; Sorcery</h1>

Signals & Sorcery is a platform for authoring and playing interactive music. The goal is for artists to compose in Lab and listeners to shape how each song unfolds in Minstrel. Its modular Rust components cover the path from audio devices and sample files to musical time, realtime playback, plug-in hosting, and project editing. Use individual components in your own app, or explore how they fit together in [Grimoire](https://github.com/signalsandsorcery/grimoire-daw-engine).

[Project website](https://signalsandsorcery.com/) · [Build an audio app](https://signalsandsorcery.com/build-audio-apps/) · [Component catalog](https://signalsandsorcery.com/components/) · [GitHub Discussions](https://github.com/orgs/signalsandsorcery/discussions)

## Who it's for

| You are | Start here |
| --- | --- |
| A musician or producer | [Lab](https://signalsandsorcery.com/app/), the desktop app available today (or try [Web Lab](https://signalsandsorceryapi.com/lab/) in your browser). Set a key, chords and tempo, generate MIDI and audio parts that fit, then arrange and export the song. |
| An artist who wants listeners to shape a song | [The Lab to Minstrel workflow](https://signalsandsorcery.com/#interactive-music), in development. You author the parts and the transitions between them, and each listener chooses a path. |
| A game or app developer who needs adaptive music | [Wayfinder](https://github.com/signalsandsorcery/wayfinder-interactive-music) for timed transitions between parts, the [`.sasplay` format](https://github.com/signalsandsorcery/runepact-contract) and the [Minstrel](https://github.com/signalsandsorcery/minstrel-audio-player) player, a developer preview. |
| An audio developer working in Rust | [The component catalog](https://signalsandsorcery.com/components/) and [Grimoire](https://github.com/signalsandsorcery/grimoire-daw-engine). Take one library or the whole engine. |
| Someone automating music work with scripts or agents | [Lab's CLI and local HTTP API](https://signalsandsorcery.com/automation/) and the [plain-text component index](https://signalsandsorcery.com/llms.txt). |

## Interactive music

In the first [Lab](https://github.com/signalsandsorcery/studio) phase, the Track Arranger orders scenes in one song. A separate Transitions view defines how each scene leads to every other scene, how it enters from silence and how it exits to silence. Lab renders the scenes and transitions into a [`.sasplay` file](https://github.com/signalsandsorcery/runepact-contract) that [Minstrel](https://github.com/signalsandsorcery/minstrel-audio-player) can play along the authored routes.

The second phase lets one project contain multiple songs. Minstrel will address songs and scenes as destinations, so an authored route can move between songs or jump directly to a scene in another song. [Explore the Lab overview](https://signalsandsorcery.com/app/).

[![Lab exports one song. Minstrel can play the chorus before or after the break.](https://raw.githubusercontent.com/signalsandsorcery/.github/main/profile/diagrams/01-Music-flow.png)](https://raw.githubusercontent.com/signalsandsorcery/.github/main/profile/diagrams/01-Music-flow.png)

## Start with Grimoire

[**Grimoire**](https://github.com/signalsandsorcery/grimoire-daw-engine) is the headless DAW engine, a developer preview, and the best entry point for developers. Its JSON-RPC interface lets a separate UI drive the engine. The repository shows how session state, musical time, scheduling, and audio processing fit together.

| What you’re building | Where to look |
| --- | --- |
| An audio engine or mixer | [Runecraft](https://github.com/signalsandsorcery/runecraft-audio-core) for shared realtime contracts, [Aethergate](https://github.com/signalsandsorcery/aethergate-audio-platform) for audio devices, and [Leyline](https://github.com/signalsandsorcery/leyline-audio-graph) and [Cantrips](https://github.com/signalsandsorcery/cantrips-audio-dsp) for the audio graph and mixer DSP |
| A sequencer or session editor | [Orrery](https://github.com/signalsandsorcery/orrery-musical-time) for tempo and musical time, [Procession](https://github.com/signalsandsorcery/procession-timeline-engine) for playback scheduling, and [Tapestry](https://github.com/signalsandsorcery/tapestry-session-model) for crash-safe project storage (the session model is planned) |
| A plug-in host or audio tool | [Summoner](https://github.com/signalsandsorcery/summoner-plugin-host) for out-of-process plug-in hosting, [Familiar](https://github.com/signalsandsorcery/familiar-plugin-sdk) for your own processors and instruments, [Glyphwork](https://github.com/signalsandsorcery/glyphwork-audio-ui) for knobs, faders, meters, a piano roll and waveforms in web pages, and [Scriptorium](https://github.com/signalsandsorcery/scriptorium-audio-media) for audio and MIDI files and recording |

### Components by platform

Lab and Minstrel share Rust libraries for musical time, clip scheduling, media, mixing, audio devices and real-time safety. In the player, [Wayfinder](https://github.com/signalsandsorcery/wayfinder-interactive-music) chooses and times transitions.

[![Shared Rust libraries and product-specific components across Lab on macOS, Windows, Linux and the web, and Minstrel on the web, Android and iOS.](https://raw.githubusercontent.com/signalsandsorcery/.github/main/profile/diagrams/02-Component-map.png)](https://raw.githubusercontent.com/signalsandsorcery/.github/main/profile/diagrams/02-Component-map.png)

[Download both editable diagrams](https://raw.githubusercontent.com/signalsandsorcery/.github/main/profile/diagrams/Signals-and-Sorcery.drawio) · [SVGs, editable source and instructions](https://github.com/signalsandsorcery/.github/tree/main/profile/diagrams)

## Applications and formats

- [**Lab**](https://github.com/signalsandsorcery/studio) is the generative DAW. The current desktop release exports linear audio. [Download Lab](https://signalsandsorcery.com/downloads/) or [try Web Lab](https://signalsandsorceryapi.com/lab/).
- [**Minstrel**](https://github.com/signalsandsorcery/minstrel-audio-player) is the interactive music player, a developer preview with a Rust playback core that also runs in the browser. [Wayfinder](https://github.com/signalsandsorcery/wayfinder-interactive-music) handles nonlinear music progression and transitions.
- The [**arrangement export contract**](https://github.com/signalsandsorcery/sas-arrangement-export-contract) documents Lab’s arrangement exports. The [**interactive music contract**](https://github.com/signalsandsorcery/runepact-contract) defines the draft `.sasplay` bundle format.

The Rust components, Minstrel and Wayfinder are MIT-licensed. Lab is GPL-3.0-only. Most components are [ready to use](https://signalsandsorcery.com/components/) on macOS, Windows and Linux, and more than 20 [example apps](https://signalsandsorcery.com/examples/) show them at work. Check each repository for its build instructions and platform support.

## Join the project

Use [GitHub Discussions](https://github.com/orgs/signalsandsorcery/discussions) for questions, design ideas, and projects built with these components. For a reproducible bug or a component-specific change, open an issue in the relevant repository.
