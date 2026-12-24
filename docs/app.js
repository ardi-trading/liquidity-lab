controls(select('Market', 'Normal|Illiquid|Volatile') + input('Units', 150, 1, 5000) + input('LimitTicks', 2, 0, 10) + play() + button('Restart', () => {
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
    const rows = [
        ['Sweep', sweep(ask, q)],
        ['Limit', sweep(ask, q, mid + spread * num('LimitTicks') / 2 + 1e-8)],
        ['TWAP', tape.slice(tick, tick + 4).map(x => sweep(x.ask, q / 4)).reduce((x, y) => ({
            cost: x.cost + y.cost,
            n: x.n + y.n,
            last: y.last
        }))]
    ]
    const book = (levels, name) => panel(name, levels.map(([p, d]) => '<div class="level" style="--w:' + d / 60 * 100 + '%">' + p.toFixed(3) + '<b>' + d + '</b></div>').join(''))
    view(stats({
            Snapshot: tick,
            Mid: mid.toFixed(3),
            Spread: f(spread),
            'Bid / ask': b + ' / ' + a,
            Imbalance: pct(100 * (b - a) / (b + a))
        }) +
        grid(book(bid, 'Bid depth') + book(ask, 'Ask depth')) +
        panel('Buy comparison • arrival shortfall', table(['Route', 'Filled', 'Residual', 'VWAP', 'Cost bp', 'Last vs mid bp'], rows.map(([s, x]) => [s, x.n, q - x.n, ...(x.n ? [f(x.cost / x.n), f((x.cost / x.n / mid - 1) * 1e4), f((x.last / mid - 1) * 1e4)] : ['—', '—', '—'])]))) +
        panel('Sweep size • slippage in bp', table(['Requested', 'Filled', 'Slippage'], [10, 50, 100, 250, 500].map(v => {
            const x = sweep(ask, v);
            return [v, x.n, f((x.cost / x.n / mid - 1) * 1e4)]
        }))))
}
render()
