# nami design

The centered headline and wave print frame a compact, left-aligned Windows preview. Alternating text and interactive examples use a 1120px container and 640px reading measure. The grid collapses below 801px. At phone widths the sidebar becomes an icon strip and process details retain hidden columns.

app/style.css defines dark and light semantic tokens. Use --bg, --surface and --raised for depth, --fg and --muted for text, --accent with --on for primary controls, --success for activity and --danger for stop controls. Light destructive text mixes in foreground for contrast. Keep 6px controls, 10px windows and 4px keycaps.

Geist and Geist Mono are local through the geist package (OFL). The display stack uses installed Newsreader with Georgia and system serif fallbacks. The segmented wordmark and app/icon.svg were drawn for this project.

app/ui.tsx contains shared controls. app/demo.tsx owns fixture state and composes the table, sidebar, details, finder and palette with typed callbacks. Native adapters should supply process data and actions outside presentation components. Use native selects, title tooltips, details and modal dialogs. Keyboard handlers belong inside the demo only.

## Artwork

public/sea.webp is an original AI-generated ukiyo-e-inspired seascape created for this project with OpenAI ImageGen. public/social.png is a rendered crop of the site with that artwork. Neither file is a museum reproduction or claimed as a public-domain scan. No third-party artwork license is attached. The original generation is retained outside the project in the local generated images library.
