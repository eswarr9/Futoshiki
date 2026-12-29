function before(a, b) {
  if (a.bound !== b.bound) return a.bound < b.bound;
  if (a.depth !== b.depth) return a.depth > b.depth;
  return a.order < b.order;
}
export class Queue {
  heap = [];
  get size() {
    return this.heap.length;
  }
  peek() {
    return this.heap[0];
  }
  push(state) {
    const h = this.heap;
    let i = h.length;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (!before(state, h[parent])) break;
      h[i] = h[parent];
      i = parent;
    }
    h[i] = state;
  }
  pop() {
    const h = this.heap,
      first = h[0],
      last = h.pop();
    if (h.length) {
      let i = 0;
      while (2 * i + 1 < h.length) {
        let child = 2 * i + 1;
        if (child + 1 < h.length && before(h[child + 1], h[child])) child++;
        if (!before(h[child], last)) break;
        h[i] = h[child];
        i = child;
      }
      h[i] = last;
    }
    return first;
  }
}
