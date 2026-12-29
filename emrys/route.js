// Sulphur 3.0, evaluation 02, submission C22. Preserve the tested function as written.
function solve(input) {
  const n = input.n;
  const edges = input.edges || [];
  const src = input.src;
  const dist = new Array(n).fill(null);
  if (n <= 0) return [];
  if (src < 0 || src >= n) return dist;

  const adj = new Array(n);
  for (let i = 0; i < n; i++) adj[i] = [];
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    const u = e[0], v = e[1], w = e[2];
    if (u >= 0 && u < n && v >= 0 && v < n && w >= 0) {
      adj[u].push([v, w]);
    }
  }

  const heap = [];
  const push = (d, v) => {
    heap.push([d, v]);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      const t = heap[p]; heap[p] = heap[i]; heap[i] = t;
      i = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      const len = heap.length;
      while (true) {
        const l = 2 * i + 1;
        const r = l + 1;
        let s = i;
        if (l < len && heap[l][0] < heap[s][0]) s = l;
        if (r < len && heap[r][0] < heap[s][0]) s = r;
        if (s === i) break;
        const t = heap[s]; heap[s] = heap[i]; heap[i] = t;
        i = s;
      }
    }
    return top;
  };

  dist[src] = 0;
  push(0, src);

  while (heap.length) {
    const [d, u] = pop();
    if (d > dist[u]) continue;
    const list = adj[u];
    for (let i = 0; i < list.length; i++) {
      const v = list[i][0];
      const w = list[i][1];
      const nd = d + w;
      if (dist[v] === null || nd < dist[v]) {
        dist[v] = nd;
        push(nd, v);
      }
    }
  }

  return dist;
}
