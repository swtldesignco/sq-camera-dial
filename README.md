# sq-camera-dial

Full-screen camera-dial menu for **Squarespace 7.1**. The menu opens as a half split: a
dial on one side that bleeds off the screen edge like a real camera dial, and the page
photo on the other. Visitors turn the dial to pick a page.

**Repo:** github.com/swtldesignco/sq-camera-dial
**CDN:** https://cdn.jsdelivr.net/gh/swtldesignco/sq-camera-dial@1/sq-camera-dial.min.js
**Version:** 1.1.0
**Dependencies:** none
**Status:** Production (1.1.0, Jan 1, 2027)

SWTL Design.

---

## Basic install

### Overview

- The pages come from a **native Auto Layout list section** on one hidden page. Add,
  remove, reorder, retitle and change photos in the Squarespace editor. No code edits.
- Each page gets a small round icon on the dial. The page name shows for the active page
  and on hover. The large photo of the active (or hovered) page fills the other half.
- The dial turns endlessly, like a camera dial. Each page shows once.
- The menu button is a viewfinder-bracket icon (or a 6-blade aperture). Its four brackets
  open out to the corners of the screen as the menu opens, and fold back into the button
  as it closes. The close button shows the X alone.
- Scroll, drag, swipe, click and the arrow keys all turn the dial. Esc closes it.
- The menu opens on the page the visitor is on.
- In the editor, the plugin does nothing and the native navigation works as before.

Requires the **Core plan or higher** and Squarespace **7.1**.

### Step 1: Set up the source page

Do this once per site.

1. Add a page in **Not Linked**. Name it `Dial Menu`. The URL slug must be `/dial-menu`
   (or set `source` to your slug).
2. Add an **Auto Layout list section** (any layout). Turn on **Button** in the list
   content settings.
3. Add one item per menu page:
   - **Image**: the photo for the right-hand half.
   - **Title**: the page name on the dial.
   - **Description**: the short line under the name (optional).
   - **Button link**: the page URL, for example `/portraits`. The button text does not
     show.
4. Drag the items to set the order on the dial.
5. In the page settings, turn on **Hide from search results**.

### Step 2: Installation

Do this once per site. Open **Settings → Advanced → Code Injection**.

Paste [`snippets/header-code-injection.html`](snippets/header-code-injection.html) into
**Header**:

```html
<!-- sq-camera-dial 1.0.0 · github.com/swtldesignco/sq-camera-dial -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/swtldesignco/sq-camera-dial@1/sq-camera-dial.min.css">
```

Paste [`snippets/footer-code-injection.html`](snippets/footer-code-injection.html) into
**Footer**:

```html
<!-- sq-camera-dial 1.0.0 · github.com/swtldesignco/sq-camera-dial -->
<script>
  /* Global settings. Remove any line to use its default. */
  window.sqCameraDial = {
    source: '/dial-menu',
    brand: 'Site Name',
    icon: 'viewfinder',
    side: 'left',
    loop: true
  };
</script>
<script src="https://cdn.jsdelivr.net/gh/swtldesignco/sq-camera-dial@1/sq-camera-dial.min.js"></script>
```

The settings object must come **above** the plugin script.

### Step 3: Usage

Nothing more to add. The plugin puts its menu button in the header (desktop: the right
header actions; phone: next to the burger) and hides the native navigation.

### Customizations

All settings go in `window.sqCameraDial` in the Footer snippet.

```js
window.sqCameraDial = {
  source: '/dial-menu',
  brand: 'Studio Name',
  side: 'left',
  icon: 'viewfinder',
  loop: true,
  spread: 30,
  iconStyle: 'icon',
  icons: { '/case-study': 'book-open', '/inquire': 'envelope' },
  labels: 'radial',
  dim: 0.8,
  sound: false
};
```

| Setting | Default | Options | Description |
| --- | --- | --- | --- |
| `source` | `'/dial-menu'` | any page slug | Page that holds the list section. |
| `side` | `'left'` | `'left'`, `'right'` | Side of the dial on desktop. The photo takes the other half. Phone is always left. |
| `icon` | `'viewfinder'` | `'viewfinder'`, `'aperture'` | Menu button and open/close transition. `aperture` is the 6-blade iris. |
| `loop` | `true` | `true`, `false` | `true` turns endlessly. `false` stops at the first and last page. |
| `spread` | `0` (auto) | degrees | Space between pages. Auto: 30° desktop, 32° phone when looping; 26° / 30° with end stops. |
| `iconStyle` | `'icon'` | `'icon'`, `'letter'` | Page badges as icons, or as mode-dial letters (H, C, P, CS…). |
| `icons` | `{}` | `{ '/path': 'name' }` | Set the icon for a page. Names are in the table below. Pages not listed get an icon from their title. |
| `labels` | `'radial'` | `'radial'`, `'level'` | Names along the radius, or level. |
| `dim` | `0.8` | `0`–`1` | Opacity of the pages that are not active. |
| `brand` | site title | text | Text for the brand ring inside the dial. |
| `ring` | `false` | `true`, `false` | Show the brand ring. |
| `hideNativeNav` | `true` | `true`, `false` | Hide the native header navigation and burger. |
| `hint` | `true` | `true`, `false` | Turn the dial half a notch on the first open of each visit, to show it turns. |
| `hintPulse` | `true` | `true`, `false` | The "Scroll, drag or use the arrow keys" line pulses softly until the visitor first turns the dial. |
| `haptics` | `true` | `true`, `false` | Short vibration on each notch (Android). |
| `sound` | `false` | `true`, `false` | Quiet click on each notch. |
| `breakpoint` | `760` | px | Below this width the phone layout is used. |

#### Icon names

The icons are [Heroicons](https://heroicons.com) v2.2.0 outline (MIT), the set in Will's
Toolkit.

| Name | Given automatically to titles with |
| --- | --- |
| `home` | home, start, welcome |
| `envelope` | inquire, enquire, contact, hire, get in touch, book, booking |
| `camera` | portrait, headshot, people, shoot |
| `building-office-2` | commercial, business, office, brand, corporate |
| `book-open` | case, study, project, work |
| `user` | about, team, studio, bio, story |
| `pencil-square` | blog, journal, news, article |
| `briefcase` | service, pricing, package |
| `photo` | gallery, portfolio, photo |
| `document-text` | (set it with `icons`) |
| `sparkles` | (set it with `icons`) |

A title that matches nothing gets its letters in the badge.

### Per-site checklist

1. Build the `/dial-menu` page and hide it from search.
2. Give every list item an image, a title and a button link.
3. Paste the Header and Footer snippets. Set `brand`.
4. Check each page link and icon on the live site, not in the editor.
5. Check on a phone.

---

## Styling

### Optional styles

All CSS goes in Design → Custom CSS, as its own numbered section. Every default is set in
`:where()`, so a value in Custom CSS wins without `!important`.

```css
/* sq-camera-dial overrides */
.scd {
  --scd-accent: #c9a24a;
  --scd-fs: clamp(32px, 3.4vw, 56px);
  --scd-gap: 28px;
}
```

| Variable | Default | Description |
| --- | --- | --- |
| `--scd-bg` | `#000` | Menu background. |
| `--scd-ink` | `#f4f2ee` | Text, icons and ring. |
| `--scd-trigger-color` | the header's navigation link colour | Colour of the two lines in the header menu button. It follows the section theme, like the native burger. |
| `--scd-mute` | ink at 58% | Subtitles and hint. |
| `--scd-line` | ink at 20% | Ring lines. |
| `--scd-accent` | the site accent colour, lightened | Active badge, active tick, brackets. |
| `--scd-font` | site heading font | Page names. |
| `--scd-fs` / `--scd-fs-mobile` | `clamp(32px, 3.7vw, 60px)` / `32px` | Size of the active page name. It shrinks by itself if the longest name would not fit. The hovered names are 55% of this size. |
| `--scd-weight` / `--scd-weight-active` | `400` / `600` | Name weights. |
| `--scd-frame-weight` | `3px` | Line weight of the brackets framing the open menu. They thin back to the button's 2px as they fold in. |
| `--scd-badge` / `--scd-badge-mobile` | `34px` / `28px` | Icon badge size. |
| `--scd-gap` / `--scd-gap-mobile` | `24px` / `16px` | Space between the badge and the name. |
| `--scd-photo-dim-mobile` | `.3` | Photo opacity behind the dial on phones. |

### Targeting

There is one menu per site, so `.scd` targets it. The menu button is `.scd-trigger`.

---

## For developers

### Component HTML

```html
<button class="scd-trigger" data-scd-icon="viewfinder">…</button>   <!-- in the header -->
<div class="scd" role="dialog" aria-modal="true">
  <div class="scd-stage">                 <!-- the dial half -->
    <svg>…ring, ticks, brand ring…</svg>
    <ul class="scd-labels">
      <li><a class="scd-label on" href="/portraits">   <!-- .on = active page -->
        <span class="scd-in">
          <span class="scd-ico"><svg>…</svg></span>     <!-- icon badge -->
          <b>Portraits</b><small>People, authentically</small>
        </span>
      </a></li>
    </ul>
  </div>
  <div class="scd-shot"><img>…</div>      <!-- the photo half -->
</div>
```

### Functions

`window.SqCameraDial`:

| Function | Description |
| --- | --- |
| `open()` | Open the menu. |
| `close()` | Close the menu. |
| `set({ … })` | Change settings at run time, for example `set({ loop: false, spread: 26 })`. Also takes `font` and `weights: [400, 600]`. |
| `readList()` | Read the list section again. |

Testing settings: `sourceHTML` (list markup in place of `source`), `currentPath` (act as if
on that page) and `onNavigate(item)` (called in place of following a link).

### Demo

[`demo/index.html`](demo/index.html) runs the plugin on a mock header and list section,
with controls for every main setting.

### Releases

- Tag `1.x.y` to release. `@1` in the CDN links follows the newest 1.x tag within about
  12 hours.
- To push a release out sooner, purge each file:
  `https://purge.jsdelivr.net/gh/swtldesignco/sq-camera-dial@1/sq-camera-dial.min.js`
  and `…/sq-camera-dial.min.css`.
- Rebuild the `.min` files from the source files before tagging.

---

## Support

### Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| Nothing happens | Testing in the editor | Test on the live site. Use `?noredirect` when signed in. |
| The dial shows the old header links | The source page was not found or has no list section | Check the `source` slug and that the page has an Auto Layout list section. The console shows a warning. |
| A page goes nowhere | The list item has no button link | Turn on **Button** for the list and set each item's link. |
| A page has the wrong icon | Its title matched another word | Set it with `icons: { '/path': 'name' }`. |
| No photo for a page | The list item has no image | Add an image to the item. |
| Menu button lines invisible on a phone (1.0.0) | The mobile header does not pass the theme colour down | Fixed in 1.0.1. To force a colour, set `--scd-trigger-color` on `.scd-trigger`. |
| Changes don't show after a release | jsDelivr cache | Purge the files (see Releases) and check in a private window. |

### Deployed on

- One client staging site (Dec 2026)

### Credits

Icons: [Heroicons](https://github.com/tailwindlabs/heroicons) v2.2.0 by Tailwind Labs, MIT
licence.
