const assert = require('node:assert/strict');
const { existsSync, readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = readFileSync(path.join(root, 'generate-city.js'), 'utf8');
const previousSvg = '<svg><!-- Last published city --></svg>';

async function runGenerator(response) {
    let svg = previousSvg;
    const process = {
        argv: [],
        env: { GITHUB_TOKEN: 'test-token', GITHUB_USERNAME: 'test-user' },
    };
    await vm.runInNewContext(source, {
        __dirname: root,
        process,
        AbortSignal,
        fetch: async () => response,
        console: { log() {}, error() {} },
        require(name) {
            if (name !== 'fs') return require(name);

            return {
                existsSync,
                readFileSync,
                writeFileSync(filename, content) {
                    assert.equal(filename, path.join(root, 'contribution-city.svg'));
                    svg = content;
                },
            };
        },
    });
    return { svg, exitCode: process.exitCode };
}

function svgArtwork(name) {
    const asset = readFileSync(path.join(root, 'assets', `${name}.svg`), 'utf8');
    return asset.slice(asset.indexOf('>', asset.indexOf('<svg')) + 1, asset.lastIndexOf('</svg>'));
}

test('renders the calendar count on the matching sign for each of the latest seven days', async () => {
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
    const contributionCalendar = {
        totalContributions: 321,
        weeks: [{ contributionDays: days.slice(5) }, { contributionDays: days.slice(0, 5) }],
    };
    const response = Response.json({
        data: { user: { contributionsCollection: { contributionCalendar } } },
    });

    const { svg, exitCode } = await runGenerator(response);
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
