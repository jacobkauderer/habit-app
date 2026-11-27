# Habits

A personal habit tracker for iPhone: exercise, nutrition, sleep, meditation, reading, journaling, and a Vice (alcohol) tracker.

This is the web prototype. It is plain HTML, CSS and JavaScript with no build step, hosted on GitHub Pages. All data stays on the phone in Safari's local storage; back it up from Settings.

Sleep and steps arrive from Apple Health through an iPhone Shortcut that opens the app with `?sync=1&steps=…&sleep_min=…` (setup steps are inside the app under Settings → Apple Health).

Food search uses the USDA FoodData Central API; barcode lookups use Open Food Facts.
