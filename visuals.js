/* රූප රටා (Level 3) සඳහා SVG ජනක */
function renderVisualSVG(type) {
    if (type === 'visual-triangle') {
        // Triangular dots: Step 1 (1), Step 2 (3), Step 3 (6), Step 4 (?)
        return `
        <svg viewBox="0 0 540 135" class="w-full max-w-xl h-auto">
            <!-- Step 1 -->
            <g transform="translate(45, 20)">
                <rect x="-35" y="-10" width="70" height="95" rx="12" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.15)"/>
                <circle cx="0" cy="40" r="8" fill="#34d399"/>
                <text x="0" y="105" text-anchor="middle" fill="#cbd5e1" font-size="13" font-family="Noto Sans Sinhala">1 වන රූපය</text>
            </g>
            <!-- Step 2 -->
            <g transform="translate(175, 20)">
                <rect x="-40" y="-10" width="80" height="95" rx="12" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.15)"/>
                <circle cx="0" cy="24" r="8" fill="#34d399"/>
                <circle cx="-13" cy="48" r="8" fill="#fbbf24"/>
                <circle cx="13" cy="48" r="8" fill="#fbbf24"/>
                <text x="0" y="105" text-anchor="middle" fill="#cbd5e1" font-size="13" font-family="Noto Sans Sinhala">2 වන රූපය</text>
            </g>
            <!-- Step 3 -->
            <g transform="translate(315, 20)">
                <rect x="-48" y="-10" width="96" height="95" rx="12" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.15)"/>
                <circle cx="0" cy="14" r="7" fill="#34d399"/>
                <circle cx="-12" cy="35" r="7" fill="#fbbf24"/>
                <circle cx="12" cy="35" r="7" fill="#fbbf24"/>
                <circle cx="-24" cy="56" r="7" fill="#38bdf8"/>
                <circle cx="0" cy="56" r="7" fill="#38bdf8"/>
                <circle cx="24" cy="56" r="7" fill="#38bdf8"/>
                <text x="0" y="105" text-anchor="middle" fill="#cbd5e1" font-size="13" font-family="Noto Sans Sinhala">3 වන රූපය</text>
            </g>
            <!-- Step 4 (?) -->
            <g transform="translate(460, 20)">
                <rect x="-45" y="-10" width="90" height="95" rx="12" fill="rgba(251,191,36,0.15)" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5,5"/>
                <text x="0" y="48" text-anchor="middle" fill="#fbbf24" font-size="34" font-weight="bold" font-family="Fredoka">?</text>
                <text x="0" y="105" text-anchor="middle" fill="#fbbf24" font-size="13" font-weight="bold" font-family="Noto Sans Sinhala">4 වන රූපය</text>
            </g>
        </svg>`;
    }

    if (type === 'visual-square') {
        // Square dots: 1x1, 2x2, 3x3, ?
        const drawGrid = (n, cx, cy, color) => {
            let dots = '';
            const gap = 18;
            const startX = cx - ((n - 1) * gap) / 2;
            const startY = cy - ((n - 1) * gap) / 2;
            for (let r = 0; r < n; r++) {
                for (let c = 0; c < n; c++) {
                    dots += `<circle cx="${startX + c * gap}" cy="${startY + r * gap}" r="6.5" fill="${color}"/>`;
                }
            }
            return dots;
        };
        return `
        <svg viewBox="0 0 540 135" class="w-full max-w-xl h-auto">
            <g transform="translate(50, 15)">
                <rect x="-35" y="0" width="70" height="80" rx="12" fill="rgba(255,255,255,0.06)"/>
                ${drawGrid(1, 0, 40, '#f472b6')}
                <text x="0" y="100" text-anchor="middle" fill="#cbd5e1" font-size="13">1 වන රූපය</text>
            </g>
            <g transform="translate(180, 15)">
                <rect x="-40" y="0" width="80" height="80" rx="12" fill="rgba(255,255,255,0.06)"/>
                ${drawGrid(2, 0, 40, '#38bdf8')}
                <text x="0" y="100" text-anchor="middle" fill="#cbd5e1" font-size="13">2 වන රූපය</text>
            </g>
            <g transform="translate(315, 15)">
                <rect x="-45" y="0" width="90" height="80" rx="12" fill="rgba(255,255,255,0.06)"/>
                ${drawGrid(3, 0, 40, '#34d399')}
                <text x="0" y="100" text-anchor="middle" fill="#cbd5e1" font-size="13">3 වන රූපය</text>
            </g>
            <g transform="translate(460, 15)">
                <rect x="-45" y="0" width="90" height="80" rx="12" fill="rgba(251,191,36,0.15)" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5,5"/>
                <text x="0" y="50" text-anchor="middle" fill="#fbbf24" font-size="34" font-weight="bold" font-family="Fredoka">?</text>
                <text x="0" y="100" text-anchor="middle" fill="#fbbf24" font-size="13" font-weight="bold">4 වන රූපය</text>
            </g>
        </svg>`;
    }

    if (type === 'visual-match-squares') {
        // Connected matchstick squares: 1 square (4), 2 squares (7), 3 squares (10)
        const drawMatchSquares = (count, xOffset) => {
            let s = '';
            const size = 34;
            for (let i = 0; i < count; i++) {
                const x = xOffset + i * size;
                const y = 32;
                // Top, Bottom, Right sticks
                s += `<line x1="${x+2}" y1="${y}" x2="${x+size-2}" y2="${y}" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>`;
                s += `<line x1="${x+2}" y1="${y+size}" x2="${x+size-2}" y2="${y+size}" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>`;
                s += `<line x1="${x+size}" y1="${y+2}" x2="${x+size}" y2="${y+size-2}" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>`;
                s += `<circle cx="${x+size}" cy="${y+3}" r="3" fill="#ef4444"/>`;
                if (i === 0) {
                    s += `<line x1="${x}" y1="${y+2}" x2="${x}" y2="${y+size-2}" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>`;
                    s += `<circle cx="${x}" cy="${y+3}" r="3" fill="#ef4444"/>`;
                }
            }
            return s;
        };
        return `
        <svg viewBox="0 0 540 125" class="w-full max-w-xl h-auto">
            <g>
                ${drawMatchSquares(1, 35)}
                <text x="52" y="95" text-anchor="middle" fill="#cbd5e1" font-size="12">රූපය 1 (4)</text>
            </g>
            <g>
                ${drawMatchSquares(2, 130)}
                <text x="164" y="95" text-anchor="middle" fill="#cbd5e1" font-size="12">රූපය 2 (7)</text>
            </g>
            <g>
                ${drawMatchSquares(3, 255)}
                <text x="306" y="95" text-anchor="middle" fill="#cbd5e1" font-size="12">රූපය 3 (10)</text>
            </g>
            <g transform="translate(455, 18)">
                <rect x="-42" y="0" width="84" height="62" rx="10" fill="rgba(251,191,36,0.15)" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5,5"/>
                <text x="0" y="42" text-anchor="middle" fill="#fbbf24" font-size="30" font-weight="bold" font-family="Fredoka">?</text>
                <text x="0" y="77" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="bold">රූපය 4 (?)</text>
            </g>
        </svg>`;
    }

    if (type === 'visual-lshape') {
        // L-shape dots: 1, 3, 5, ?
        return `
        <svg viewBox="0 0 540 130" class="w-full max-w-xl h-auto">
            <!-- Step 1: 1 dot -->
            <g transform="translate(55, 65)">
                <circle cx="0" cy="0" r="8" fill="#a78bfa"/>
                <text x="0" y="38" text-anchor="middle" fill="#cbd5e1" font-size="12">රූපය 1 (1)</text>
            </g>
            <!-- Step 2: 3 dots -->
            <g transform="translate(175, 65)">
                <circle cx="-12" cy="0" r="8" fill="#a78bfa"/>
                <circle cx="-12" cy="-22" r="8" fill="#34d399"/>
                <circle cx="10" cy="0" r="8" fill="#34d399"/>
                <text x="0" y="38" text-anchor="middle" fill="#cbd5e1" font-size="12">රූපය 2 (3)</text>
            </g>
            <!-- Step 3: 5 dots -->
            <g transform="translate(310, 65)">
                <circle cx="-20" cy="0" r="7.5" fill="#a78bfa"/>
                <circle cx="-20" cy="-20" r="7.5" fill="#34d399"/>
                <circle cx="0" cy="0" r="7.5" fill="#34d399"/>
                <circle cx="-20" cy="-40" r="7.5" fill="#fbbf24"/>
                <circle cx="20" cy="0" r="7.5" fill="#fbbf24"/>
                <text x="0" y="38" text-anchor="middle" fill="#cbd5e1" font-size="12">රූපය 3 (5)</text>
            </g>
            <!-- Step 4 -->
            <g transform="translate(455, 20)">
                <rect x="-42" y="0" width="84" height="65" rx="10" fill="rgba(251,191,36,0.15)" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5,5"/>
                <text x="0" y="44" text-anchor="middle" fill="#fbbf24" font-size="30" font-weight="bold" font-family="Fredoka">?</text>
                <text x="0" y="83" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="bold">රූපය 4 (?)</text>
            </g>
        </svg>`;
    }

    if (type === 'visual-match-triangles') {
        // Matchstick triangles: 1 (3), 2 (5), 3 (7), 4 (?)
        const drawTri = (count, startX) => {
            let s = '';
            const w = 36;
            const h = 32;
            const baseY = 65;
            for (let i = 0; i < count; i++) {
                const x = startX + i * w;
                // Base
                s += `<line x1="${x+2}" y1="${baseY}" x2="${x+w-2}" y2="${baseY}" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>`;
                // Left slant
                s += `<line x1="${x+1}" y1="${baseY-2}" x2="${x+w/2-1}" y2="${baseY-h}" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>`;
                // Right slant
                s += `<line x1="${x+w/2+1}" y1="${baseY-h}" x2="${x+w-1}" y2="${baseY-2}" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>`;
                s += `<circle cx="${x+w/2}" cy="${baseY-h}" r="3" fill="#ef4444"/>`;
            }
            return s;
        };
        return `
        <svg viewBox="0 0 540 120" class="w-full max-w-xl h-auto">
            <g>
                ${drawTri(1, 35)}
                <text x="53" y="92" text-anchor="middle" fill="#cbd5e1" font-size="12">රූපය 1 (3)</text>
            </g>
            <g>
                ${drawTri(2, 130)}
                <text x="166" y="92" text-anchor="middle" fill="#cbd5e1" font-size="12">රූපය 2 (5)</text>
            </g>
            <g>
                ${drawTri(3, 250)}
                <text x="304" y="92" text-anchor="middle" fill="#cbd5e1" font-size="12">රූපය 3 (7)</text>
            </g>
            <g transform="translate(455, 18)">
                <rect x="-42" y="0" width="84" height="60" rx="10" fill="rgba(251,191,36,0.15)" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5,5"/>
                <text x="0" y="40" text-anchor="middle" fill="#fbbf24" font-size="30" font-weight="bold" font-family="Fredoka">?</text>
                <text x="0" y="74" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="bold">රූපය 4 (?)</text>
            </g>
        </svg>`;
    }
    return '';
}
