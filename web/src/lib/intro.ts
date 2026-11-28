/** sessionStorage key: the home intro plays once per browser session. */
export const INTRO_KEY = "beatoff:intro-seen";

/**
 * Runs in <head> before first paint. Marks <html> so CSS hides the intro overlay at once for
 * visitors who've already seen it this session or who ask for less motion.
 */
export const INTRO_SKIP_SCRIPT = `try{if(sessionStorage.getItem(${JSON.stringify(INTRO_KEY)})||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="skip"}catch(e){}`;
