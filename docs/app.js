controls(select('Market', 'Normal|Illiquid|Volatile') + input('Units', 150, 1, 5000) + input('LimitTicks', 2, 0, 10) + select('Side', 'Buy|Sell') + select('Refill', '100%|50%|0%') + play() + button('Restart', () => {
    tick = 0
}))
let tick = 0

function step() {
    tick = (tick + 1) % 81
}

function sweep(asks, q, limit = Infinity) {
    let cost = 0,
        n = 0,
        last = null
    for (const [p, d] of asks) {
        if (p > limit || n >= q) break
        const x = Math.min(d, q - n)
        n += x;
        cost += p * x;
        last = p
    }
    return {
        cost,
        n,
        last
    }
}

function render() {
    const tape = data[idx('Market')],
        {
            ask,
            bid
        } = tape[tick],
        q = num('Units')
    const spread = ask[0][0] - bid[0][0],
        mid = ask[0][0] - spread / 2
    const depth = a => sum(a.map(x => x[1])),
        a = depth(ask),
        b = depth(bid)
    const sign = idx('Side') ? -1 : 1
    // Reflect bids so one ascending sweep handles either side.
    const levels = book => (sign === 1 ? book.ask : book.bid).map(([p, n]) => [sign * p, n])
    const ladder = levels(tape[tick])
    const debt = ladder.map(() => 0),
        refill = [1, .5, 0][idx('Refill')]
    const slices = tape.slice(tick, tick + 4).map(book => {
        const available = levels(book).map(([p, n], i) => [p, Math.max(0, n - debt[i])])
        const fill = sweep(available, q / 4)
        let remaining = fill.n
        available.forEach(([p, n], i) => {
            const used = Math.min(remaining, n)
            debt[i] = (debt[i] + used) * (1 - refill)
            remaining -= used
        })
        return fill
    })
    const rows = [
        ['Sweep', sweep(ladder, q)],
        ['Limit', sweep(ladder, q, sign * mid + spread * num('LimitTicks') / 2 + 1e-8)],
        ['TWAP', slices.reduce((x, y) => ({
            cost: x.cost + y.cost,
            n: x.n + y.n,
            last: y.last ?? x.last
        }))]
    ]
    const deadline = tape[tick + 3],
        mark = (deadline.bid[0][0] + deadline.ask[0][0]) / 2
    const cost = (x) => ((x.cost - sign * mid * x.n) + sign * (mark - mid) * (q - x.n)) / (mid * q) * 10000
    const book = (levels, name) => panel(name, levels.map(([p, d]) => '<div class="level" style="--w:' + d / 60 * 100 + '%">' + p.toFixed(3) + '<b>' + d + '</b></div>').join(''))
    view(stats({
            Snapshot: tick,
            Mid: mid.toFixed(3),
            Spread: f(spread),
            'Bid / ask': b + ' / ' + a,
            Imbalance: pct(100 * (b - a) / (b + a))
        }) +
        '<div class="ladder">' + book(bid, 'Bid • buyers') + book(ask, 'Ask • sellers') + '</div>' +
        panel(val('Side') + ' • execution vs arrival midpoint', table(['Route', 'Filled', 'Residual', 'VWAP', 'Cost bp', 'Last vs mid bp', 'With residual bp'], rows.map(([s, x]) => [s, x.n, q - x.n, ...(x.n ? [(sign * x.cost / x.n).toFixed(3), f((x.cost / x.n / mid - sign) * 1e4), f((x.last / mid - sign) * 1e4)] : ['—', '—', '—']), f(cost(x))]))) +
        '<p>A sweep takes available prices now. A limit refuses worse prices. TWAP splits the order over four snapshots. VWAP is the average price paid or received, weighted by units.</p><p>Cost bp covers filled units only. With residual marks unfilled units at the fourth midpoint (' + mark.toFixed(3) + ') and divides by the full order value. Positive is worse. This is a hindsight comparison, not a guaranteed exit.</p>' +
        panel('Did the book refill?', table(['Slice', 'Requested', 'Bought or sold', 'Still needed'], slices.map((x, i) => [i + 1, q / 4, x.n, q / 4 - x.n])) + '<p>Taking units leaves fewer for the next slice. Refill sets how much of that shortage disappears before the next snapshot. This tracks depth by level, even when prices move. It does not predict how other traders react.</p>') + panel('Sweep size • slippage in bp', table(['Requested', 'Filled', 'Slippage'], [10, 50, 100, 250, 500].map(v => {
            const x = sweep(ladder, v);
            return [v, x.n, f((x.cost / x.n / mid - sign) * 1e4)]
        }))))
}
render()
