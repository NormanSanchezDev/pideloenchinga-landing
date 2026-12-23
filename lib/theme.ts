/**
 * Color theme preference shared by the head script and the toggle.
 */
export type Theme = "light" | "dark";

export const themeStorageKey = "pideloenchinga.theme";
export const lightThemeQuery = "(prefers-color-scheme: light)";

/**
 * Applies the saved or system theme before the first paint to avoid a flash.
 */
export const themeScript = `(function(){var t;try{t=localStorage.getItem("${themeStorageKey}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("${lightThemeQuery}").matches?"light":"dark";document.documentElement.dataset.theme=t})()`;
