const STORAGE_KEY = "allagan-xiv-theme"

/*
 * Runs at the start of the body, before anything is painted, so a saved theme is there from the first
 * frame. Dark and Light are a class on <html>, which next-themes sets in the same way.
 */
const themeScript = `try{var t=localStorage.getItem("${STORAGE_KEY}");if(t&&t!=="dark"&&t!=="light")document.body.dataset.xivTheme=t}catch{}`

export { STORAGE_KEY, themeScript }
