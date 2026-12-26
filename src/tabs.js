'use strict';
const { HOME_URL } = require('./nav');
class TabRegistry {
  constructor(maxTabs = 12) {
    this.maxTabs = maxTabs;
    this.items = new Map();
    this.activeId = null;
    this.nextId = 1;
  }
  add(privateMode = false) {
    if (this.items.size >= this.maxTabs) return null;
    const tab = { id: this.nextId++, title: 'New tab', url: HOME_URL, private: Boolean(privateMode) };
    this.items.set(tab.id, tab);
    this.activeId = tab.id;
    return tab;
  }
  select(id) {
    if (!this.items.has(id)) return false;
    this.activeId = id;
    return true;
  }
  close(id) {
    if (!this.items.delete(id)) return false;
    if (this.activeId === id) this.activeId = [...this.items.keys()].at(-1) ?? null;
    return true;
  }
  get active() { return this.items.get(this.activeId) ?? null; }
  snapshot() { return { activeId: this.activeId, tabs: [...this.items.values()].map(t => ({...t})) }; }
}
module.exports = { TabRegistry };
