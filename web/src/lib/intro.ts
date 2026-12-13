/** sessionStorage key: the home intro plays once per browser session. */
export const INTRO_KEY = "beatoff:intro-seen";

/** localStorage key: whether the desktop sidebar vertical marquee is collapsed. */
export const MARQUEE_KEY = "beatoff:marquee-collapsed";

/**
 * Runs in <head> before first paint. Marks <html> so CSS hides the intro overlay for returning
 * visitors and restores a collapsed sidebar marquee without a layout flash.
 */
export const INTRO_SKIP_SCRIPT = `try{if(sessionStorage.getItem(${JSON.stringify(INTRO_KEY)})||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="skip";if(localStorage.getItem(${JSON.stringify(MARQUEE_KEY)})==="1")document.documentElement.dataset.marquee="collapsed"}catch(e){}`;
