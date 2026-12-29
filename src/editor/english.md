# Your first chart in Pezeditor

Use [Pezeditor for Windows](https://download.pezeditor.de/) Alpha .90 or later to place four notes and export a playable chart. This guide uses the English interface and default keyboard shortcuts.

## Switch to English

On the Projects screen, open the language list at the top and select **English**. If the first-run tutorial is open, press **Esc** to close it. With a chart open, press **F10** and use the language list at the top of **Settings**.

The editor uses English on first launch if your system language is English. Otherwise it starts in Simplified Chinese. Your choice is saved locally and applies to every project that uses the same settings folder. Choose **简体中文** to switch back. The editor leaves names, chart text, PCS source and key bindings unchanged.

## Open a project

If you have a chart package, click **Import PEZ** and choose its `.pez` file. To start from scratch, choose **New project**, enter a name and set **Initial BPM** to `120`. You can leave the music field empty for this exercise. Select **Create and open**.

## Place four notes

Press **F4** and double-click the **#00** line card if the grid is hidden. Pause playback. Move the pointer over the note grid, press **P**, enter `0` and confirm. Beats increase upward. The red vertical line marks the center.

| Beat | Pointer position | Key | Result |
| --- | --- | --- | --- |
| 1 | Center | Q | Tap |
| 2 | Left of center | W | Drag |
| 3 | Right of center | E | Flick |
| 4 | Center | R | Start a Hold |
| 5 | In the note grid | R | End the Hold |

Jump back to beat 0 and press **Space**. At 120 BPM the first note reaches the line after half a second. The Hold starts at two seconds and ends half a second later.

## Save and export

Press **Ctrl+S** to save the local project. Press **Ctrl+Shift+S** and choose **Phira package with textures** to export a `.pez` file. If you change the project later, export it again to update the package.

For a short script exercise, open [Variables and types](../pcs/language.md). Edit the first example and press **Ctrl+Enter** to run it locally. The [PCS language specification](/pcs-spec/) is a separate reference in Chinese.
