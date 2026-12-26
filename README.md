# PlugVoltage

Live site (pending GitHub Pages deployment): `https://peterkuo.github.io/plug-voltage/`

A fast, ad-free, 100% offline-capable travel plug and voltage comparator (`v001 · Beta`). Select where you are traveling from, compare up to **8 destinations side by side**, inspect clean **IEC socket diagrams (Types A–O)**, and immediately check whether your **phone charger (100–240 V)** or **single-voltage hair dryer** needs a plug adapter or voltage converter.

- **Platforms**: Phones, tablets, and desktops (responsive layout, zero login, zero ads, zero external CDNs).
- **Languages**: Automatic detection across 18 locales (`en`, `zh-TW`, `zh-CN`, `ja`, `ko`, `es`, `pt`, `fr`, `de`, `it`, `ru`, `tr`, `ar` RTL, `hi`, `bn`, `id`, `vi`, `th`) with native English and Traditional Chinese UI copy and localized country names via `Intl.DisplayNames`.
- **Add to Home Screen**:
  - **iPhone / iPad**: Open in Safari → Share → **Add to Home Screen** → Add.
  - **Android**: Open in Chrome → `⋮` menu → **Install** or **Add to Home screen**.
- **Offline HTML**: Use **?** → **Download offline HTML** (or `Ctrl+S` / `⌘S`) to save a single portable HTML file (`plug-voltage.html`). Offline HTML files never auto-update.
- **Privacy & Analytics**: All comparison preferences stay in `localStorage` on your device. On the live GitHub Pages URL (`https://peterkuo.github.io/plug-voltage/`), the page sends one cookieless view ping to `https://taione.goatcounter.com/count` with only the fixed path `/plug-voltage/`. No URL fragments, parameters, or user selections are sent. Local preview and offline HTML never send analytics.
- **Limitations**: Socket standards and local voltages vary in older hotels and mixed-voltage cities (e.g., Brazil, Cuba, Belize, Suriname). Always verify the printed label on both your device and the wall outlet. Never use compact plug adapters or cheap mini-converters with high-wattage hair dryers (1200–2000 W).

## Development

```sh
node tools/icons.mjs           # Regenerate icons/app-{180,192,512}.png
node tools/prepare-preview.mjs # Prepare preview version and rebuild offline.html
node tools/preview.mjs         # Start local preview server on http://127.0.0.1:4173
node --test tools/verify.mjs   # Run automated unit and compliance checks
```

## Author & License

I write under the pen name **TaiOne**, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

Licensed under the [MIT License](./LICENSE).
