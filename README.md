# JP's Writing Prompt Generator

A one-page story prompt spinner for a middle school writing class. Each spin
picks a random **Setting/Action**, **Character** and **Plot/Encounter**.

- **Spin** turns every row that isn't frozen.
- **Freeze** holds a row in place while the others spin again.
- **Copy** copies all three fields at once.
- **Reset** clears the fields and unfreezes everything.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page |
| `styles.css` | Layout and colors (page background `#afc4df`) |
| `app.js` | Spin, freeze, copy and reset |
| `prompts.js` | The prompt text, from the Story Prompt Bank |
| `assets/header.png` | Header image |

## Running it

No build step. Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

## Deploying

It is a plain static site, so Vercel can import the repo as-is: framework
preset "Other", no build command, output directory left as the repo root.

## Editing prompts

Edit the three lists in `prompts.js`. Each entry is one line of text.
