from gifkit import *

S = lambda **k: k  # step helper


def graph_edges(d, pos, edges, states, t, active=None):
    """edges: list of (key, a, b, label, directed). states: key->style."""
    for key, a, b, label, directed in edges:
        st = states.get(key, 'normal')
        p, q = pos[a], pos[b]
        fill = {'dim': SOFT, 'normal': INK, 'path': INK, 'reject': SOFT, 'blocked': MID}.get(st, INK)
        w = {'path': 22, 'dim': 6, 'reject': 6}.get(st, 9)
        part = t if (active and key in active) else 1.0
        arrow(d, p, q, width=w, fill=fill, head=48 if directed else 0, shrink=96,
              dash=(st in ('blocked', 'reject')), partial=part)
        mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
        L = math.dist(p, q)
        nx, ny = -(q[1] - p[1]) / L, (q[0] - p[0]) / L
        if label:
            text(d, (mx + nx * 62, my + ny * 62), label, F('PlaywriteNG', 42), fill, 'mm')
        if st == 'reject':
            cross(d, (mx, my), r=26)
        if st == 'blocked':
            cross(d, (mx, my), r=30)


def heap_box(d, x, y, title, items, w=900):
    text(d, (x, y), title, F('Isometra', 54), INK, 'la')
    cx = x
    for i, it in enumerate(items):
        f = F('PlaywriteNG', 44)
        tw = d.textlength(it, font=f) + 70
        pill(d, [cx, y + 80, cx + tw, y + 170], it, f, inverted=(i == 0), radius=45)
        cx += tw + 26


# ---------------------------------------------------------------- 1 street dijkstra
def s_street():
    pos = dict(A=(260, 1000), B=(820, 560), C=(820, 1300), D=(1420, 930), E=(2160, 930), F=(1640, 420))
    E = [('0', 'A', 'B', 'e0 · 200', True), ('2', 'A', 'C', 'e2 · 300', True), ('1', 'B', 'D', 'e1 · 200', True),
         ('3', 'C', 'D', 'e3 · 200', True), ('6', 'B', 'F', 'e6 · 600', True), ('4', 'D', 'E', 'e4 · 300', True),
         ('5', 'D', 'F', 'e5 · 400', True)]

    def mk(states, styles, heap, active=None, subs=None, banner=None):
        def draw(img, d, t):
            graph_edges(d, pos, E, states, t, active)
            for n, p in pos.items():
                node(d, p, n, style=styles.get(n, 'open'), sub=(subs or {}).get(n))
            heap_box(d, 120, 1420, 'min-heap', heap)
            text(d, (120, 360), 'forbidden: [0,1,4] · [0,6] · [1,5]', F('mono', 46), MID, 'la')
            if banner:
                pill(d, [1220, 1460, 2360, 1620], banner, F('Isometra', 60), inverted=True)
        return draw
    return [
        S(draw=mk({}, {'A': 'filled'}, ['B 200', 'C 300'], active={'0', '2'}, subs={'A': '0 m'}),
          log='Pop A · 0 m. Queue B at 200 m (edge 0) and C at 300 m (edge 2).',
          note='Every candidate carries junction + metres + active restriction prefixes.'),
        S(draw=mk({'6': 'reject'}, {'A': 'ghost', 'B': 'filled'}, ['C 300', 'D 400'], active={'1'},
                  subs={'B': '200 · [0]'}),
          log='Pop B · 200 m, prefix [0]. Queue D at 400 m. Reject B→F: edge 6 completes [0,6].',
          note='Edge 6 would finish the banned turn [0, 6].'),
        S(draw=mk({'6': 'reject'}, {'A': 'ghost', 'B': 'ghost', 'C': 'filled'}, ['D 400', 'D 500'], active={'3'},
                  subs={'C': '300 m', 'D': '400 | 500'}),
          log='Pop C · 300 m. Queue D at 500 m with no prefixes — a distinct state at D.',
          note='Same junction, different state. Both arrivals stay alive!'),
        S(draw=mk({'6': 'reject', '4': 'reject', '5': 'reject'}, {'A': 'ghost', 'B': 'ghost', 'C': 'ghost', 'D': 'ring'},
                  ['D 500'], subs={'D': '400 · [0,1] [1]'}),
          log='Pop D · 400 m with [0,1] and [1]. Reject D→E (completes [0,1,4]) and D→F (completes [1,5]).',
          note='The shorter arrival is illegal onwards.'),
        S(draw=mk({'6': 'reject'}, {'A': 'ghost', 'B': 'ghost', 'C': 'ghost', 'D': 'filled'}, ['E 800', 'F 900'],
                  active={'4', '5'}, subs={'D': '500 m', 'E': '800 m', 'F': '900 m'}),
          log='Pop D · 500 m, no prefixes. Queue E at 800 m (edge 4) and F at 900 m (edge 5).'),
        S(draw=mk({'2': 'path', '3': 'path', '4': 'path', '0': 'dim', '1': 'dim', '6': 'dim', '5': 'dim'},
                  {'A': 'filled', 'C': 'filled', 'D': 'filled', 'E': 'filled', 'B': 'ghost', 'F': 'ghost'},
                  ['F 900'], subs={'E': '800 m'}, banner='A → C → D → E · 800 m'),
          log='Pop E · 800 m. Follow predecessors D, C, A. Return A → C → D → E, 800 m.',
          note='Legal route wins at 800 m — not the illegal 700 m one.'),
    ]


# ---------------------------------------------------------------- 2 trie
def s_trie():
    pos = {'root': (1220, 430), '0': (700, 760), '1r': (1740, 760), '01': (420, 1120), '06': (980, 1120),
           '014': (420, 1470), '15': (1740, 1120)}
    lab = {'root': '∅', '0': '0', '1r': '1', '01': '1', '06': '6', '014': '4', '15': '5'}
    E = [('a', 'root', '0'), ('b', 'root', '1r'), ('c', '0', '01'), ('d', '0', '06'), ('e', '01', '014'), ('f', '1r', '15')]
    forb = {'06', '014', '15'}

    def mk(active, reject=None, route='', ok=None):
        def draw(img, d, t):
            for k, a, b in E:
                arrow(d, pos[a], pos[b], width=9, head=0, shrink=92)
            for n, p in pos.items():
                if n == reject:
                    style = 'double'
                elif n in active:
                    style = 'ring'
                elif n in forb:
                    style = 'double'
                else:
                    style = 'open'
                node(d, p, lab[n], r=80, style=style)
                if n in forb and n != reject:
                    text(d, (p[0] + 140, p[1]), '⚑ banned', F('PlaywriteNG', 40), MID, 'lm')
            if reject:
                x, y = pos[reject]
                rr = 120 + 60 * t
                d.ellipse([x - rr, y - rr, x + rr, y + rr], outline=INK, width=10)
                text(d, (x + 220, y), 'REJECT', F('Isometra', 72), INK, 'lm')
            if ok:
                text(d, (1300, 1300), ok, F('Isometra', 66), INK, 'la')
            text(d, (120, 1600), 'route edges: ' + route, F('mono', 50), INK, 'la')
            act = ' · '.join({'0': '[0]', '01': '[0,1]', '1r': '[1]'}[a] for a in active) if active else '∅'
            text(d, (120, 360), 'active prefixes: ' + act, F('mono', 50), INK, 'la')
        return draw
    return [
        S(draw=mk([]), log='Trie stores edge indices: [0,1,4], [0,6], [1,5]. Final nodes are marked forbidden.',
          note='Shared prefix 0 means one branch for two bans.'),
        S(draw=mk(['0'], route='0'), log='Follow edge 0 from A to B. Start prefix [0] from the root.'),
        S(draw=mk(['01', '1r'], route='0 → 1'),
          log='Follow edge 1 from B to D. Extend [0] to [0,1] and start [1] from the root.',
          note='Both prefixes match suffixes of the route so far.'),
        S(draw=mk([], reject='014', route='0 → 1 → 4 ?'),
          log='Try edge 4 from D. [1] drops (no edge-4 child); [0,1] extends to [0,1,4] → rejected.'),
        S(draw=mk([], reject='15', route='0 → 1 → 5 ?'),
          log='Edge 5 from the same state completes [1,5] → also rejected.'),
        S(draw=mk([], route='2 → 3 → 4', ok='✓ no prefix → E reachable'),
          log='Reach D on edges 2 and 3 instead. No prefix starts, so edge 4 is legal to E.',
          note='The router repeats this lookup for every candidate edge.'),
    ]


# ---------------------------------------------------------------- 3 min heap
def s_heap():
    tree = [(1220, 470), (760, 820), (1680, 820), (520, 1180), (1000, 1180), (1440, 1180)]
    arr_y = 1470

    def slot(i):
        return (300 + i * 300, arr_y)

    def mk(before, after, note_pair=None, highlight=(), removed=None):
        def draw(img, d, t):
            for c in range(1, 6):
                p = (c - 1) // 2
                if c < max(len(before), len(after)):
                    arrow(d, tree[p], tree[c], width=8, head=0, shrink=92)
            # moving values
            seen = {}
            for v in set(before) | set(after):
                i0 = before.index(v) if v in before else None
                i1 = after.index(v) if v in after else None
                if i0 is None:
                    i0 = i1
                if i1 is None:
                    continue
                pt = dot_on(tree[i0], tree[i1], t)
                node(d, pt, str(v), r=96, style='filled' if i1 in highlight else 'open')
                sp = dot_on(slot(i0), slot(i1), t)
                pill(d, [sp[0] - 120, sp[1] - 70, sp[0] + 120, sp[1] + 70], str(v), F('sans', 56),
                     inverted=i1 in highlight, radius=20)
            for i in range(6):
                text(d, (slot(i)[0], arr_y + 110), f'[{i}]', F('mono', 40), MID, 'mm')
            if removed:
                text(d, (2050, 470), f'extract → {removed} m', F('Isometra', 70), INK, 'mm')
            text(d, (120, 360), 'keys = accumulated metres', F('PlaywriteNG', 44), MID, 'la')
        return draw
    a0 = [300, 500, 400, 900, 700]
    return [
        S(draw=mk(a0, a0, highlight=(0,)), log='Start: [300, 500, 400, 900, 700]. Root is 300 m.',
          note='Tree and array show the same level order.'),
        S(draw=mk(a0, a0 + [350], highlight=(5,)), log='Insert 350 m: append at index 5, child of 400 m.'),
        S(draw=mk(a0 + [350], [300, 500, 350, 900, 700, 400], highlight=(2,)),
          log='Sift up: 350 < 400, swap. Array [300, 500, 350, 900, 700, 400].'),
        S(draw=mk([300, 500, 350, 900, 700, 400], [300, 500, 350, 900, 700, 400], highlight=(0, 2)),
          log='Compare with 300 m root: 350 > 300, stop. Insert done in O(log n).'),
        S(draw=mk([300, 500, 350, 900, 700, 400], [400, 500, 350, 900, 700], highlight=(0,), removed=300),
          log='Extract minimum: return 300 m. Move last entry 400 m into the root.'),
        S(draw=mk([400, 500, 350, 900, 700], [350, 500, 400, 900, 700], highlight=(0,), removed=300),
          log='Sift down: children 500 and 350, promote 350. Result [350, 500, 400, 900, 700].',
          note='Dijkstra then checks the candidate still matches the best known distance.'),
    ]


# ---------------------------------------------------------------- 4 weighted dijkstra
def s_weighted():
    pos = dict(S=(330, 1000), A=(1100, 520), B=(1100, 1420), T=(1950, 980))
    E = [('SA', 'S', 'A', '2 min', False), ('SB', 'S', 'B', '3 min', False), ('AT', 'A', 'T', '2 min', False),
         ('AB', 'A', 'B', '2 min', False), ('BT', 'B', 'T', '4 min', False)]
    flood = [(1380, 560), (1720, 520), (1820, 820), (1560, 960), (1360, 820)]

    def mk(states, styles, subs, queue, flooded=True, flood_t=False, banner=None):
        def draw(img, d, t):
            if flooded:
                if flood_t:
                    cx, cy = 1580, 740
                    pts = [(cx + (x - cx) * t, cy + (y - cy) * t) for x, y in flood]
                else:
                    pts = flood
                hatch_poly(img, pts)
                d2 = ImageDraw.Draw(img)
                text(d2, (1600, 450), 'flood · A–T closed', F('IndieFlower', 54), INK, 'mm')
            d2 = ImageDraw.Draw(img)
            graph_edges(d2, pos, E, states, t)
            for n, p in pos.items():
                node(d2, p, n, style=styles.get(n, 'open'), sub=subs.get(n))
            heap_box(d2, 120, 360, 'priority queue', queue)
            if banner:
                pill(d2, [1300, 1460, 2360, 1620], banner, F('Isometra', 60), inverted=True)
        return draw
    return [
        S(draw=mk({'SA': 'path', 'AT': 'path'}, {'S': 'filled', 'A': 'filled', 'T': 'filled'}, {}, [], flooded=False,
                  banner='before: S → A → T · 4 min'),
          log='Cost = distanceKm × 60 / speedKph. Before flooding S → A → T takes 4 min.',
          note='1.5 km at 30 km/h → S–B costs 3 min.'),
        S(draw=mk({'AT': 'blocked'}, {}, {}, [], flood_t=True), log='Flooding closes A–T in both directions.'),
        S(draw=mk({'AT': 'blocked'}, {'S': 'filled'}, {'S': '0', 'A': '2', 'B': '3'}, ['A 2', 'B 3']),
          log='Extract S at 0 min. Set A = 2 and B = 3, both via S.'),
        S(draw=mk({'AT': 'blocked'}, {'S': 'ghost', 'A': 'filled'}, {'A': '2', 'B': '3'}, ['B 3']),
          log='Extract A at 2. Skip closed A–T. Via A, B would be 4 — keep 3.'),
        S(draw=mk({'AT': 'blocked'}, {'S': 'ghost', 'A': 'ghost', 'B': 'filled'}, {'B': '3', 'T': '7'}, ['T 7']),
          log='Extract B at 3. Set T = 3 + 4 = 7 via B.'),
        S(draw=mk({'AT': 'blocked', 'SB': 'path', 'BT': 'path', 'SA': 'dim', 'AB': 'dim'},
                  {'S': 'filled', 'B': 'filled', 'T': 'filled', 'A': 'ghost'}, {'T': '7 min'}, [],
                  banner='S → B → T · 7 min'),
          log='Extract T at 7. Follow predecessors T, B, S → S → B → T in 7 minutes.',
          note='Empty queue before T → unreachable, empty path.'),
    ]


# ---------------------------------------------------------------- 5 unit fit
def s_unitfit():
    units = [('M1', '⚕', 'cap 6 · 6.65 min', 'medical ✓'), ('M2', '⚕', 'cap 7 · 7.05 min', 'medical ✓'),
             ('B1', '⛵', 'cap 8 · 4.10 min', 'no medical gear')]

    def mk(stage, t_only=False):
        def draw(img, d, t):
            pill(d, [120, 380, 900, 640], '', F('sans', 40), inverted=True, radius=30)
            text(d, (510, 450), 'SOS ⚕', F('NotoSymbols', 90), BG, 'mm')
            text(d, (510, 570), '5 people · medical', F('PlaywriteNG', 50), BG, 'mm')
            for i, (u, sym, cap, gear) in enumerate(units):
                y = 760 + i * 300
                rej = (u == 'B1' and stage >= 1)
                d.rounded_rectangle([120, y, 1200, y + 240], radius=30, fill=BG,
                                    outline=SOFT if rej else INK, width=8)
                text(d, (180, y + 120), sym, F('NotoSymbols', 110), SOFT if rej else INK, 'lm')
                text(d, (340, y + 80), u, F('Isometra', 70), SOFT if rej else INK, 'lm')
                text(d, (340, y + 170), cap + ' · ' + gear, F('PlaywriteNG', 40), SOFT if rej else MID, 'lm')
                if rej:
                    cross(d, (1120, y + 120), r=36)
                elif stage >= 2:
                    tick(d, (1120, y + 120), r=36)
            if stage >= 3:
                data = [('M1', 6.65, 0.35, 7.00), ('M2', 7.05, 0.70, 7.75)]
                text(d, (1400, 380), 'score = travel + 0.35 × spare seats', F('mono', 42), INK, 'la')
                for i, (u, tr, sp, tot) in enumerate(data):
                    y = 560 + i * 320
                    sc = 95
                    grow = t if stage == 3 else 1
                    x0 = 1500
                    d.rectangle([x0, y, x0 + tr * sc * grow, y + 120], fill=INK)
                    d.rectangle([x0 + tr * sc * grow, y, x0 + (tr + sp) * sc * grow, y + 120], fill=SOFT, outline=INK, width=4)
                    text(d, (1400, y + 60), u, F('Isometra', 64), INK, 'rm')
                    text(d, (x0 + (tr + sp) * sc * grow + 30, y + 60), f'{tot:.2f}', F('sans', 58), INK, 'lm')
            if stage >= 4:
                pill(d, [1400, 1300, 2360, 1460], 'rank: M1 7.00 → M2 7.75', F('Isometra', 56), inverted=True)
                text(d, (1880, 1560), 'coordinator confirms dispatch', F('IndieFlower', 56), INK, 'mm')
        return draw
    return [
        S(draw=mk(0), log='Medical SOS for five people arrives. Three candidate units are considered.'),
        S(draw=mk(1), log='Filter: available and equipped? B1 has no medical gear → rejected.',
          note='Constraints first, scoring second.'),
        S(draw=mk(2), log='Route reachable and capacity ≥ 5 for M1 and M2 → both eligible.'),
        S(draw=mk(3), log='Score: travel minutes + 0.35 × spare seats + specialist penalties.'),
        S(draw=mk(4), log='Sort ascending: M1 7.00 ranks ahead of M2 7.75. Coordinator approves.',
          note='Local greedy ranking is not a global fleet optimum.'),
    ]


# ---------------------------------------------------------------- 6 all pairs
def s_allpairs():
    pos = dict(S=(230, 950), A=(600, 600), B=(600, 1300), T=(980, 950))
    E = [('SA', 'S', 'A', '2', False), ('SB', 'S', 'B', '3', False), ('AT', 'A', 'T', '', False),
         ('AB', 'A', 'B', '2', False), ('BT', 'B', 'T', '4', False)]
    names = 'SABT'
    M = {'S': [0, 2, 3, 7], 'A': [2, 0, 2, 6], 'B': [3, 2, 0, 4], 'T': [7, 6, 4, 0]}

    def mk(rows, reuse=False, active_row=None):
        def draw(img, d, t):
            graph_edges(d, pos, E, {'AT': 'blocked'}, t)
            for n, p in pos.items():
                node(d, p, n, r=66)
            x0, y0, c = 1150, 420, 200
            for j, n in enumerate(names):
                text(d, (x0 + c * (j + 1) + c / 2, y0 + c / 2), n, F('Isometra', 66), INK, 'mm')
                text(d, (x0 + c / 2, y0 + c * (j + 1) + c / 2), n, F('Isometra', 66), INK, 'mm')
            for i, r in enumerate(names):
                for j in range(4):
                    box = [x0 + c * (j + 1), y0 + c * (i + 1), x0 + c * (j + 2), y0 + c * (i + 2)]
                    filled = r in rows and not (r == active_row and j / 4 > t)
                    hl = reuse and r == 'S' and j == 3
                    d.rectangle(box, fill=INK if hl else (PALE if filled else BG), outline=INK, width=4)
                    if filled:
                        text(d, ((box[0] + box[2]) / 2, (box[1] + box[3]) / 2), str(M[r][j]), F('sans', 64),
                             BG if hl else INK, 'mm')
            text(d, (x0, 400), 'travel minutes, origin → destination', F('PlaywriteNG', 40), MID, 'la')
            if reuse:
                pill(d, [1150, 1480, 1640, 1630], 'FIFO replay', F('Isometra', 50))
                pill(d, [1700, 1480, 2370, 1630], 'HydroGrid replay', F('Isometra', 50))
                arrow(d, (2050, 1420), (1395, 1480), width=8, partial=t, head=40)
                arrow(d, (2150, 1420), (2035, 1480), width=8, partial=t, head=40)
        return draw
    return [
        S(draw=mk([]), log='Fix the closures first: the scenario blocks A–T before routing.',
          note='S → B → T = 3 + 4 = 7 min; A → B → T = 6 min.'),
        S(draw=mk(['S'], active_row='S'), log='engine.route(S, *, blocked) for every destination.'),
        S(draw=mk(['S', 'A'], active_row='A'), log='Row A: same-node routes cost zero minutes.'),
        S(draw=mk(['S', 'A', 'B'], active_row='B'), log='Row B: each Route stores reachability, path and time.'),
        S(draw=mk(list('SABT'), active_row='T'), log='Row T: all 4 × 4 = 16 ordered pairs stored once.'),
        S(draw=mk(list('SABT'), reuse=True), log='Both policies call routes.get("S").get("T") → same 7-min route via B.',
          note='Same routes, fair comparison.'),
    ]


# ---------------------------------------------------------------- 7 flood intersection
def s_flood():
    poly = [(1250, 700), (1750, 640), (1900, 1050), (1650, 1400), (1250, 1300), (1120, 1000)]
    N = {'N05': (260, 1250), 'N06': (900, 1080), 'N07': (2200, 1020)}

    def seg_inter(p1, p2, p3, p4):
        d_ = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0])
        if d_ == 0:
            return None
        ua = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d_
        ub = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d_
        if 0 <= ua <= 1 and 0 <= ub <= 1:
            return (p1[0] + ua * (p2[0] - p1[0]), p1[1] + ua * (p2[1] - p1[1]))
    hits = [h for k in range(len(poly)) if (h := seg_inter(N['N06'], N['N07'], poly[k], poly[(k + 1) % len(poly)]))]

    def mk(stage):
        def draw(img, d, t):
            if stage >= 1:
                cx, cy = 1500, 1000
                s = t if stage == 1 else 1
                hatch_poly(img, [(cx + (x - cx) * s, cy + (y - cy) * s) for x, y in poly])
            d = ImageDraw.Draw(img)
            text(d, (1500, 560), 'F01 · Canal overflow', F('IndieFlower', 58), INK, 'mm')
            arrow(d, N['N05'], N['N06'], width=16 if stage == 2 else 9, head=0, shrink=70)
            st5 = stage >= 4
            if st5:
                dashed(d, N['N06'], N['N07'], width=12)
            else:
                arrow(d, N['N06'], N['N07'], width=16 if stage == 3 else 9, head=0, shrink=70)
            text(d, (580, 1080), 'R04', F('Isometra', 56), INK, 'mm')
            text(d, (2000, 940), 'R05', F('Isometra', 56), INK, 'mm')
            for n, p in N.items():
                node(d, p, n[1:], r=70, sub=n)
            if stage == 2:
                tick(d, (580, 1240), r=34)
            if stage == 3:
                k = int(t * len(poly))
                for i in range(min(k + 1, len(poly))):
                    d.line([poly[i], poly[(i + 1) % len(poly)]], fill=INK, width=18)
            if stage >= 3:
                for h in hits[: (1 if stage == 3 and t < .6 else 2)]:
                    d.ellipse([h[0] - 40, h[1] - 40, h[0] + 40, h[1] + 40], fill=BG, outline=INK, width=10)
            if stage >= 4:
                cross(d, (1550, 1050 - 60), r=38)
                pill(d, [200, 1480, 1300, 1630], 'blocked = { R05 }', F('Isometra', 62), inverted=True)
            text(d, (120, 360), 'flood intensity 30 → only F01 active', F('PlaywriteNG', 46), MID, 'la')
        return draw
    return [
        S(draw=mk(0), log='Roads R04 (N05–N06) and R05 (N06–N07) on the exercise graph.'),
        S(draw=mk(1), log='Intensity 30 activates only F01 (Canal overflow).'),
        S(draw=mk(2), log='R04 shares no point with F01 → stays open.'),
        S(draw=mk(3), log='R05: both endpoints outside, but scanning boundary segments finds two crossings.',
          note='Boundary contact alone is enough to block.'),
        S(draw=mk(4), log='R05 blocked. Dijkstra skips it. PostGIS: ST_Intersects(road, flood).'),
    ]


# ---------------------------------------------------------------- 8 nearest node
def s_nearest():
    c = (1200, 1000)
    sc = 1.0
    near = [('N06', 311, -30), ('N07', 813, 35), ('N02', 1055, 200)]
    others = [(1150, 160), (1200, 340), (1300, 10), (1250, 185), (1180, 222), (1400, 355), (1500, 120),
              (1200, 280), (1350, 170), (1260, 75), (1450, 300), (1600, 240), (1150, 320), (1500, 200), (1300, 60),
              (1700, 15), (1900, 345)]

    def P(dist, ang):
        a = math.radians(ang)
        return (c[0] + math.cos(a) * dist * sc, c[1] + math.sin(a) * dist * sc * .62)

    def mk(stage):
        def draw(img, d, t):
            for i, (dd, a) in enumerate(others):
                p = P(dd, a)
                if 100 < p[0] < 2380 and 330 < p[1] < 1680:
                    node(d, p, '·', r=34, style='ghost')
            if stage >= 2:
                for k in range(3):
                    rr = (t * 1100 + k * 360) % 1100 if stage == 2 else 0
                    if rr:
                        d.ellipse([c[0] - rr, c[1] - rr * .62, c[0] + rr, c[1] + rr * .62], outline=SOFT, width=5)
            for i, (n, dd, a) in enumerate(near):
                p = P(dd, a)
                if stage >= 3:
                    dashed(d, c, p, width=6, fill=MID)
                    m = ((c[0] + p[0]) / 2, (c[1] + p[1]) / 2 - 40)
                    text(d, m, f'≈{dd:,} m', F('PlaywriteNG', 44), INK, 'mm')
                if stage >= 4 and n == 'N06':
                    d.line([c, P(dd * (1 - t), a) if False else p], fill=INK, width=20)
                node(d, p, n[1:], r=64, style='filled' if (stage >= 4 and n == 'N06') else 'open', sub=n)
            d.ellipse([c[0] - 40, c[1] - 40, c[0] + 40, c[1] + 40], fill=INK)
            text(d, (c[0] - 60, c[1] + 100), 'SOS', F('Isometra', 66), INK, 'mm')
            text(d, (120, 360), '12.9800° N, 77.6120° E', F('mono', 50), INK, 'la')
            if stage >= 1:
                text(d, (120, 440), 'ST_MakePoint(77.6120, 12.9800)  -- lon first', F('mono', 40), MID, 'la')
            if stage >= 4:
                pill(d, [120, 1480, 1350, 1630], 'snap → N06 Market Cross', F('Isometra', 56), inverted=True)
        return draw
    return [
        S(draw=mk(0), log='A practice report arrives at 12.9800° N, 77.6120° E.'),
        S(draw=mk(1), log='Make a WGS 84 point — longitude first in ST_MakePoint.'),
        S(draw=mk(2), sub=10, log='PostGIS ranks all 16 nodes by spherical distance (geography <->).'),
        S(draw=mk(3), log='Closest three: N06 ≈311 m, N07 ≈813 m, N02 ≈1,055 m.',
          note='Ties break by node ID; LIMIT 1.'),
        S(draw=mk(4), log='N06 becomes the report’s graph endpoint for routing and matching.'),
    ]


# ---------------------------------------------------------------- 9 haversine
def s_haversine():
    lines = ['Δφ ≈ −0.0000314159 rad   Δλ ≈ 0.000178024 rad',
             'a = sin²(Δφ/2) + cos φ₁ cos φ₂ sin²(Δλ/2)',
             '  ≈ 7.77014 × 10⁻⁹',
             'θ = 2·asin(√a) ≈ 0.000176297 rad',
             'd = 6371 km × θ ≈ 1.123187 km',
             'R05 = round(1.123186628 × 1.12, 3) = 1.258 km']

    def mk(n, arc=False, bend=False):
        def draw(img, d, t):
            cx, cy, R = 640, 1350, 560
            d.arc([cx - R, cy - R, cx + R, cy + R], 200, 340, fill=INK, width=10)
            a1, a2 = math.radians(240), math.radians(300)
            p1 = (cx + R * math.cos(a1), cy + R * math.sin(a1))
            p2 = (cx + R * math.cos(a2), cy + R * math.sin(a2))
            d.line([(cx, cy), p1], fill=MID, width=6)
            d.line([(cx, cy), p2], fill=MID, width=6)
            d.ellipse([cx - 20, cy - 20, cx + 20, cy + 20], fill=INK)
            text(d, (cx, cy - 190), 'θ', F('mono', 72), INK, 'mm')
            if arc:
                end = 240 + 60 * (t if n == 4 else 1)
                d.arc([cx - R, cy - R, cx + R, cy + R], 240, end, fill=INK, width=26)
            if bend:
                pts = [p1, (cx - 120, cy - R - 120), (cx + 120, cy - R - 40), p2]
                d.line(pts, fill=INK, width=8, joint='curve')
                text(d, (cx, cy - R - 200), 'bend × 1.12', F('IndieFlower', 56), INK, 'mm')
            node(d, p1, '6', r=56, sub='N06')
            node(d, p2, '7', r=56, sub='N07')
            text(d, (120, 360), 'N06 12.9806° N 77.6092° E', F('mono', 42), INK, 'la')
            text(d, (120, 430), 'N07 12.9788° N 77.6194° E', F('mono', 42), INK, 'la')
            for i in range(n + 1):
                s = lines[i]
                if i == n:
                    s = s[: max(1, int(len(s) * min(1, t * 1.5)))]
                text(d, (1180, 560 + i * 150), s, F('mono', 42), INK, 'la')
            if bend:
                pill(d, [1260, 1500, 2360, 1640], 'R05 = 1.258 km', F('Isometra', 62), inverted=True)
        return draw
    return [
        S(draw=mk(0), log='Convert latitude and longitude differences to radians.'),
        S(draw=mk(1), log='Compute a from the haversine of Δφ and Δλ.'),
        S(draw=mk(2), log='a ≈ 7.77014 × 10⁻⁹.'),
        S(draw=mk(3), log='Central angle θ = 2 asin(√a).', note='Code folds 2 × radius into 12_742 × asin(√a).'),
        S(draw=mk(4, arc=True), log='Multiply by 6,371 km → 1.123187 km along the sphere.'),
        S(draw=mk(5, arc=True, bend=True), log='Apply bend allowance 1.12, round to 3 decimals → 1.258 km.'),
    ]


# ---------------------------------------------------------------- 10 triage
def s_triage():
    A = lambda m: 104 + m
    B = lambda m: 71 + 2 * m
    x0, y0, x1, y1 = 300, 1500, 2300, 450
    X = lambda m: x0 + (m - 20) / 20 * (x1 - x0)
    Y = lambda s: y0 - (s - 110) / 50 * (y0 - y1)

    def mk(upto, mark=None, order=None):
        def draw(img, d, t):
            d.line([(x0, y0), (x1, y0)], fill=INK, width=6)
            d.line([(x0, y0), (x0, y1)], fill=INK, width=6)
            for m in range(20, 41, 5):
                text(d, (X(m), y0 + 50), str(m), F('PlaywriteNG', 40), MID, 'mm')
            for s in range(110, 161, 10):
                text(d, (x0 - 30, Y(s)), str(s), F('PlaywriteNG', 40), MID, 'rm')
            text(d, ((x0 + x1) / 2, y0 + 120), 'replay minute', F('IndieFlower', 50), MID, 'mm')
            prev = upto[0]
            end = lerp(prev, upto[1], t)
            ms = [20 + k * 0.25 for k in range(int((end - 20) / 0.25) + 1)]
            d.line([(X(m), Y(A(m))) for m in ms], fill=INK, width=12)
            for k in range(0, len(ms) - 1, 2):
                d.line([(X(ms[k]), Y(B(ms[k]))), (X(ms[k + 1]), Y(B(ms[k + 1])))], fill=INK, width=12)
            text(d, (X(end) + 30, Y(A(end))), f'A {A(end):.0f}', F('sans', 46), INK, 'lm')
            text(d, (X(end) + 30, Y(B(end)) + 50), f'B {B(end):.0f}', F('sans', 46), MID, 'lm')
            if mark:
                d.line([(X(mark), y0), (X(mark), y1)], fill=SOFT, width=4)
            if order:
                for i, o in enumerate(order):
                    pill(d, [x0 + 40 + i * 260, 360, x0 + 260 + i * 260, 460], o, F('Isometra', 56), inverted=i == 0)
                text(d, (x0 + 600, 410), '← dispatch order', F('IndieFlower', 50), INK, 'lm')
        return draw
    return [
        S(draw=mk((20, 26), 26, ['A', 'B']), log='Minute 26: report A leads, 130 vs 123.',
          note='Band base 0/100/200/300 + bounded factor points.'),
        S(draw=mk((26, 33), 33, ['A', 'B']), log='Minute 33: waiting minutes close the gap — 137 tie, FIFO-style tie-break.'),
        S(draw=mk((33, 34), 34, ['B', 'A']), log='Minute 34: B moves first with 139 points; A stays at 138.'),
        S(draw=mk((34, 40), 34, ['B', 'A']), log='Pending incidents re-sort every replay minute when dispatch is possible.',
          note='Illustrative slopes; numbers from the seeded worked example.'),
    ]


# ---------------------------------------------------------------- 11 timeline
def s_timeline():
    x0, x1, y = 250, 2300, 1000
    X = lambda m: x0 + m / 30 * (x1 - x0)
    events = [(5, 'dispatch'), (11, 'arrive'), (21, 'available')]

    def mk(m0, m1, shown):
        def draw(img, d, t):
            d.line([(x0, y), (x1, y)], fill=INK, width=8)
            for m in range(0, 31, 5):
                d.line([(X(m), y - 20), (X(m), y + 20)], fill=INK, width=6)
                text(d, (X(m), y + 70), str(m), F('PlaywriteNG', 42), MID, 'mm')
            segs = [(0, 5, 'idle', BG), (5, 11, 'travel', SOFT), (11, 21, 'service', INK), (21, 30, 'free', BG)]
            cur = lerp(m0, m1, t)
            for a, b, lab, fill in segs:
                if a < cur:
                    bb = min(b, cur)
                    d.rectangle([X(a), y - 300, X(bb), y - 160], fill=fill, outline=INK, width=5)
                    if bb - a > 2:
                        text(d, ((X(a) + X(bb)) / 2, y - 230), lab, F('PlaywriteNG', 44), BG if fill == INK else INK, 'mm')
            for m, lab in events[:shown]:
                d.line([(X(m), y - 360), (X(m), y + 140)], fill=INK, width=6)
                text(d, (X(m), y + 200), lab, F('Isometra', 52), INK, 'mm')
                text(d, (X(m), y + 270), f'minute {m}', F('IndieFlower', 48), MID, 'mm')
            d.polygon([(X(cur), y - 30), (X(cur) - 34, y - 100), (X(cur) + 34, y - 100)], fill=INK)
            text(d, (120, 380), f'clock = {cur:04.1f} min', F('mono', 60), INK, 'la')
            text(d, (120, 1500), 'loop minute 0 … 119: deliver SOS → free units → order → dispatch → update',
                 F('mono', 38), MID, 'la')
        return draw
    return [
        S(draw=mk(0, 5, 1), log='Minutes 0–5: unit idle; at minute 5 the replay dispatches it.'),
        S(draw=mk(5, 11, 2), log='Minutes 5–11: travel; the unit reaches the report at minute 11.'),
        S(draw=mk(11, 21, 3), log='Minutes 11–21: service; available again at minute 21.',
          note='Served only if within the 120-minute horizon.'),
        S(draw=mk(21, 30, 3), log='Free units return to the pool for the next decision tick.'),
    ]


# ---------------------------------------------------------------- 12 seed
def s_seed():
    def mk(stage):
        def draw(img, d, t):
            f = F('Isometra', 56)
            pill(d, [120, 820, 560, 1000], 'seed 42', F('Isometra', 70), inverted=True)
            if stage >= 1:
                pill(d, [700, 820, 1260, 1000], 'SplittableRandom', F('PlaywriteNG', 46))
                arrow(d, (560, 910), (700, 910), width=8, head=36, partial=t if stage == 1 else 1)
            if stage >= 2:
                pill(d, [1400, 420, 2000, 600], 'stream A · incidents', F('PlaywriteNG', 40))
                pill(d, [1400, 1220, 2000, 1400], 'stream B · units', F('PlaywriteNG', 40))
                arrow(d, (1260, 870), (1400, 510), width=8, head=36, partial=t if stage == 2 else 1)
                arrow(d, (1260, 950), (1400, 1310), width=8, head=36, partial=t if stage == 2 else 1)
                for i in range(3):
                    if stage > 2 or i / 3 <= t:
                        node(d, (1520 + i * 190, 720), f'I{i + 1}', r=62, style='filled')
                for i in range(2):
                    if stage > 2 or i / 2 <= t:
                        text(d, (1560 + i * 260, 1080), '⛵', F('NotoSymbols', 100), INK, 'mm')
                        text(d, (1640 + i * 260, 1080), f'U{i + 1}', F('sans', 46), INK, 'lm')
            if stage >= 3:
                d.rounded_rectangle([1380, 380, 2370, 1440], radius=40, outline=INK, width=6)
                text(d, (1875, 1500), 'fixed scenario inputs', F('IndieFlower', 56), INK, 'mm')
            if stage >= 4:
                pill(d, [120, 1300, 700, 1460], 'FIFO replay', f)
                pill(d, [760, 1300, 1320, 1460], 'HydroGrid replay', F('Isometra', 46))
                arrow(d, (1380, 1100), (410, 1300), width=8, head=36, partial=t if stage == 4 else 1)
                arrow(d, (1380, 1100), (1040, 1300), width=8, head=36, partial=t if stage == 4 else 1)
            if stage >= 5:
                pill(d, [120, 1530, 1320, 1660], 'compare like-for-like', F('Isometra', 52), inverted=True)
        return draw
    return [
        S(draw=mk(0), log='Scenario seed 42 is fixed with the scenario settings.'),
        S(draw=mk(1), log='Java SplittableRandom(seed) is created.'),
        S(draw=mk(2), log='Split streams: A generates three incidents, B two starting units.'),
        S(draw=mk(3), log='Generated incidents, units and route table become fixed inputs.',
          note='A seed means reproducibility, not real-world prediction.'),
        S(draw=mk(4), log='FIFO and HydroGrid each replay the very same scenario.'),
        S(draw=mk(5), log='Differences come only from the scheduling and matching policies.'),
    ]
