const galaxiesSpinbox = document.getElementById("galaxiesSpinbox");
const dimboostsSpinbox = document.getElementById("dimboostsSpinbox");
const instructionTable = document.getElementById("instructionTable");

const maxDimboosts = [8, 11, 15];

const instructionMapping = {
    'speedrunTricks': 'Konami Code and Over in 0 seconds tricks',
    'buyDimension': 'Dimension',
    'buyTickSpeed': 'Tickspeed',
    'buyDimensionBoost': 'Dimension Boost',
    'buyGalaxyReset': 'Antimatter Galaxy',
    'trySacrificeReset': 'Dimensional Sacrifice',
    'tryBigCrunchReset': 'Big Crunch'
}

const argNames = {
    'Dimension': ['Tier', 'Amount'],
    'Dimensional Sacrifice': ['Bonus'],
}

// cache fetch responses.
const cache = {}

function updateSpinboxes() {
    // parseInt is safer than Number(). 
    const val = parseInt(galaxiesSpinbox.value);
    const max = parseInt(dimboostsSpinbox.max = maxDimboosts[val]);

    if (parseInt(dimboostsSpinbox.value) > max) {
        dimboostsSpinbox.value = max;
    }
}

function clampSpinboxes() {
    const dimboostval = parseInt(dimboostsSpinbox.value);
    const dimboostmax = parseInt(dimboostsSpinbox.max);
    const dimboostmin = parseInt(dimboostsSpinbox.min);

    const galaxyval = parseInt(galaxiesSpinbox.value);
    const galaxymax = parseInt(galaxiesSpinbox.max);
    const galaxymin = parseInt(galaxiesSpinbox.min);

    if (dimboostval > dimboostmax) {
        dimboostsSpinbox.value = dimboostmax;
    } else if (dimboostval < dimboostmin) {
        dimboostsSpinbox.value = dimboostmin;
    }

    if (galaxyval > galaxymax) {
        galaxiesSpinbox.value = galaxymax;
    } else if (galaxyval < galaxymin) {
        galaxiesSpinbox.value = galaxymin;
    }
}

async function getOrCacheFetchable(path) {
    if (path in cache) {
        return cache[path];
    } else {
        try {
            var data = await fetch(path);
            var json = await data.json();

        } catch(e) {
            throw new Error(e);
        }

        cache[path] = json;

        return json;
    }
}

// the instruction name is the hint. 
function handlehint(hint) {
    if (hint.includes('Konami')) {
        const cell = document.createElement('span');

        cell.className = 'hint';
        cell.textContent = hint;

        cell.dataset.tooltip = `
        Input most of konami code (up, up, down, down, left, right, left, right, B, A)
        before buying 1st Dimension, then press Enter immediately after.
        After doing that, export the save as soon as possible, then reimport it repeatedly
        for 30 seconds to get Achievement 44 - this saves some time in several dimboosts.
        `;

        return cell;
    // default to returning a cell with textcontent as the hint, to allow handlehint to be in charge of the name
    // as well as the node itself.
    } else {
        const cell = document.createElement("span");
        cell.textContent = hint;

        return cell;
    }
}

async function loadInstructions() {
    const g = parseInt(galaxiesSpinbox.value) || 0;
    const d = parseInt(dimboostsSpinbox.value) || 0;

    const path = `./data/g${g}d${d}.json`;
    const instructions = await getOrCacheFetchable(path);

    const maxArgs = Math.max(...instructions.map(entry => entry[1].length));
    
    instructionTable.replaceChildren();

    for (const [i, [name, args]] of instructions.entries()) {
        const row = instructionTable.insertRow();
        const instrName = instructionMapping[name];
        const node = handlehint(instrName);

        row.insertCell().appendChild(node);

        for (var j = 0; j < maxArgs; j++) {
            const cell = row.insertCell();

            if (j < args.length) {
                if (j == 0 && args[j] == 0) {
                    continue;
                }

                cell.textContent = `${argNames[instrName][j]}: ${args[j]}`;
            }
        }
    }
}

galaxiesSpinbox.addEventListener("input", () => {
    clampSpinboxes();
    updateSpinboxes();
    loadInstructions();
});

dimboostsSpinbox.addEventListener("input", () => {
    clampSpinboxes();
    updateSpinboxes();
    loadInstructions();
});

window.onload = function() {
    clampSpinboxes();
    updateSpinboxes();
    loadInstructions();
}

// allow selection of table data and table row elements,
// for better copy and paste; 
// idea and skeleton taken from Advent of Code's source.
window.addEventListener('click', function(e, s, r) {
    // check if their exists a table data element
    let d = e.target.closest('td');
    // if there doesn't, the click isn't over a table element, and can return
    if(!d) return;

    let element;

    // handle double click
    if (e.detail === 2) element = d
    // handle triple click
    else if (e.detail === 3) element = d.closest('tr');
    // handle the fabled quadruple click to select ALL the content
    else if (e.detail === 4) element = d.closest('table');
    // return from any other click, because their is nothing to highlight
    else return;

    // don't let the pesky default browser behavior get in the way!
    e.preventDefault();
    // get the currently selected and highlighted value
    s = window.getSelection();
    // and remove them
    s.removeAllRanges();

    // then create a range of highlighted text
    r = document.createRange();
    // select it
    r.selectNodeContents(element);
    // and add it 
    s.addRange(r);
});
