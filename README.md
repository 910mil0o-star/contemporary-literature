# Captain Kai and the Tide Compass: step-by-step guide

An original pirate visual novel.

## Step 1: Run it
Unzip the folder and double-click `index.html`. Nothing to install.
Keep all the files together in the same folder.

## Step 2: Know the files
| File | Job |
|---|---|
| index.html | The structure: title screen, story screen, pop-up |
| style.css | The look: backgrounds, buttons, animations, phone layout |
| story.js | The story: dialogue, choices, endings |
| game.js | The rules: shows scenes, remembers choices, saves |

To edit, use any free text editor (such as VS Code). Save, then refresh the browser.

## Step 3: Change some dialogue
In `story.js`, each line looks like `["kai", "Hello!"],`
Change the words and refresh. Keep the quotes, brackets and commas.
If the game goes blank, one of those is usually missing.

## Step 4: Add a scene and a choice
Add this inside `STORY`, just before the endings:

    beach: {
      bg: "sea",
      lines: [["kai", "Look, a giant crab!"]],
      next: "crossroads"
    },

Then add this to the `choices` list in `arrival` (put a comma after the line above it):

    { text: "Check out the beach.", next: "beach" }

## Step 5: Understand flags
Flags are the game's memory.
- `set: "trust"` on a choice, or `gain: "bell"` on a scene, earns a flag.
- `needs: "bell"` shows a choice only if you have that flag.
- `check` picks a different result depending on a flag.

The flags are `fed`, `trust` and `bell`. For a new flag, also add its message to `FLAG_MESSAGES`.

## Step 6: Customize the look
- Colors: each background has one line of color variables in section 3 of `style.css`.
- Typing speed: change `TYPE_SPEED` in `game.js`.
- Character art: Pia, Old Gus and Vell use pia.png, gus.png and vell.png. Captain Kai uses kai.png. To use other pictures, add art you drew or have permission to use, and set
  its file name in `image` in `CHARACTERS`, for example
  `image: "name.png"`. Transparent PNGs work best.

## Step 7: Publish for free (GitHub Pages)
1. Create a free account at github.com.
2. Create a new **public** repository.
3. Upload the files (index.html must be at the top level, not inside a folder).
4. Open Settings > Pages. Choose "Deploy from a branch", then `main` and `/ (root)`. Save.
5. After a few minutes, the page shows your game's link. Open it on your phone.

Only upload artwork and music you made or have permission to use.

## Test checklist
- All 7 endings (open "Endings" on the title screen to track them)
- Tip for the best ending: eat first, then take the quiet route and follow the humming
