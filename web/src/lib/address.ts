/** Changes the address without opening a page. Next keeps its own notes in history.state, and only looks after them once every
    first effect has run. Changed any earlier, the notes are lost and Back shows the wrong page, so this waits for that. */
export const setAddress = (url: string) => { setTimeout(() => history.replaceState(null, "", url)); };
