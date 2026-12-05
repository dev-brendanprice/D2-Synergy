import Fuse from 'fuse.js';

function filterSealsBySearch(inputText, {originalSealsArray, setMutableSealsArray}) {
    // originalSealsArray, mutableSealsArray, setMutableSealsArray are useState variables

    // if search bar empty, reset
    if (!inputText) {
        setMutableSealsArray(originalSealsArray);
        return;
    }

    // configure for a fuzzy search using fuse.js
    const fuseOptions = {
        keys: [
            {
                name: 'displayProperties.uiName',
                weight: 2
            },
            'displayProperties.name'
        ]
    };

    const fuse = new Fuse(originalSealsArray, fuseOptions);
    const fuzzySearchOutput = fuse.search(inputText.toString()).map(v => v.item);
    setMutableSealsArray(fuzzySearchOutput);
}

export default filterSealsBySearch;