'use strict';

// Seasonal Santa hat on the sign-in brand mark, shown only in December and January.

(() => {
    const hat = document.getElementById('santaHat');
    if (!hat) return;
    const month = new Date().getMonth(); // 0 = January, 11 = December
    // SVG elements have no `hidden` property, so drop the attribute itself
    if (month === 11 || month === 0) hat.removeAttribute('hidden');
    else hat.remove();
})();
