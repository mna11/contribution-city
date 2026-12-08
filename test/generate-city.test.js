const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = readFileSync(path.join(root, 'generate-city.js'), 'utf8');
const previousSvg = '<svg><!-- Last published city --></svg>';
const themeDir = path.join(root, 'test', 'theme-assets');
const days = [
    { date: '2026-12-01', weekday: 2, contributionCount: 99 },
    { date: '2026-12-02', weekday: 3, contributionCount: 0 },
    { date: '2026-12-03', weekday: 4, contributionCount: 2 },
    { date: '2026-12-04', weekday: 5, contributionCount: 4 },
    { date: '2026-12-05', weekday: 6, contributionCount: 8 },
    { date: '2026-12-06', weekday: 0, contributionCount: 12 },
    { date: '2026-12-07', weekday: 1, contributionCount: 6 },
    { date: '2026-12-08', weekday: 2, contributionCount: 11 },
];

async function runGenerator(response, { themeFiles, outputPath } = {}) {
    let svg = previousSvg;
    const errors = [];
    const process = {
        argv: [],
        env: {
            GITHUB_TOKEN: 'test-token',
            GITHUB_USERNAME: 'test-user',
            CITY_THEME_ASSETS_DIR: themeFiles ? themeDir : undefined,
            CITY_OUTPUT_PATH: outputPath,
        },
    };
    await vm.runInNewContext(source, {
        __dirname: root,
        process,
        AbortSignal,
        fetch: async () => response,
        console: { log() {}, error(message) { errors.push(message); } },
        require(name) {
            if (name !== 'fs') return require(name);

            return {
                existsSync(filename) {
                    return path.dirname(filename) === themeDir ? themeFiles.has(path.basename(filename)) : existsSync(filename);
                },
                readFileSync(filename, encoding) {
                    return path.dirname(filename) === themeDir
                        ? themeFiles.get(path.basename(filename))
                        : readFileSync(filename, encoding);
                },
                writeFileSync(filename, content) {
                    assert.equal(filename, outputPath ?? path.join(root, 'contribution-city.svg'));
                    svg = content;
                },
            };
        },
    });
    return { svg, exitCode: process.exitCode, errors };
}

function svgArtwork(name) {
    const asset = readFileSync(path.join(root, 'assets', `${name}.svg`), 'utf8');
    return asset.slice(asset.indexOf('>', asset.indexOf('<svg')) + 1, asset.lastIndexOf('</svg>'));
}

function calendarResponse(contributionDays) {
    const contributionCalendar = {
        totalContributions: 321,
        weeks: [{ contributionDays: contributionDays.slice(5) }, { contributionDays: contributionDays.slice(0, 5) }],
    };
    return Response.json({
        data: { user: { contributionsCollection: { contributionCalendar } } },
    });
}

function createThemeFiles() {
    const names = ['Base', 'Xsmall', 'Small', 'Middle', 'Big', 'SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    return new Map(names.map(name => [`${name}.svg`, '<svg></svg>']));
}

test('renders the calendar count on the matching sign for each of the latest seven days', async () => {
    const { svg, exitCode } = await runGenerator(calendarResponse(days));
    assert.equal(exitCode, undefined);
    const signs = Array.from(svg.matchAll(/<!-- Day \d+ \(([A-Z]+)\) Sign -->([\s\S]*?)(?=<!-- Day|<\/svg>)/g));
    const expected = [['WED', '0'], ['THU', '2'], ['FRI', '4'], ['SAT', '8'], ['SUN', '12'], ['MON', '6'], ['TUE', '11']];

    assert.deepEqual(signs.map(sign => sign[1]), expected.map(([weekday]) => weekday));
    for (const [index, [weekday, count]] of expected.entries()) {
        const [, numberArtwork] = signs[index][2].split(svgArtwork(weekday));
        assert.ok(numberArtwork, `Expected the ${weekday} sign artwork`);
        const glyphs = Array.from(numberArtwork.matchAll(/<g transform="translate\([^)]+\)">([\s\S]*?)<\/g>/g), match => match[1]);
        assert.deepEqual(glyphs, Array.from(count, svgArtwork), `Expected ${count} on ${weekday}`);
    }
    assert.doesNotMatch(svg, /<!-- Day 1 \(WED\) Building/);
    assert.match(svg, /stats-text">43<\/text>/);
    assert.match(svg, /stats-text">321<\/text>/);
});

test('keeps the existing SVG when the contribution API fails', async () => {
    const { svg, exitCode } = await runGenerator(new Response(null, { status: 503 }));
    assert.equal(exitCode, 1);
    assert.equal(svg, previousSvg);
});

test('uses target artwork, shared numbers, and unique masks for seven identical buildings', async () => {
    const themeFiles = createThemeFiles();
    themeFiles.set('Base.svg', '<svg viewBox="0 0 2166 1280"><title>Theme background</title></svg>');
    themeFiles.set('Big.svg', '<svg><defs><mask id="mask0"><rect width="1" height="1"/></mask></defs><g mask="url(#mask0)"/></svg>');
    const allTallBuildings = days.map(day => ({ ...day, contributionCount: 10 }));
    const options = { themeFiles, outputPath: path.join(themeDir, 'contribution-city.svg') };
    const result = await runGenerator(calendarResponse(allTallBuildings), options);

    assert.equal(result.exitCode, undefined, result.errors.join('\n'));
    assert.match(result.svg, /<title>Theme background<\/title>/);
    assert.equal([...result.svg.matchAll(/Building \(Big\)/g)].length, 7);
    assert.deepEqual(
        Array.from(result.svg.matchAll(/<mask id="([^"]+)"/g), match => match[1]),
        Array.from({ length: 7 }, (_, index) => `building-${index + 1}-mask0`),
    );
    for (let day = 1; day <= 7; day++) {
        assert.ok(result.svg.includes(`mask="url(#building-${day}-mask0)"`));
    }
    assert.ok(result.svg.includes(svgArtwork(1)));
    assert.ok(result.svg.includes(svgArtwork(0)));
    assert.equal((await runGenerator(calendarResponse(allTallBuildings), options)).svg, result.svg);
});

test('keeps the existing SVG when required theme artwork is missing', async () => {
    const themeFiles = createThemeFiles();
    themeFiles.delete('SUN.svg');
    const { svg, exitCode, errors } = await runGenerator(calendarResponse(days), { themeFiles });

    assert.equal(exitCode, 1);
    assert.equal(svg, previousSvg);
    assert.match(errors[0], /Missing theme asset SUN\.svg/);
});
