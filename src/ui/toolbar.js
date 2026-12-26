'use strict';
const $ = id => document.getElementById(id);
const api = window.browserDemo;
const cmd = (name, value) => api.command(name, value).catch(() => { $('status').textContent = 'Command unavailable.'; });
const address = $('address');
let activeId = null;
api.onState(state => {
  $('tabs').replaceChildren();
  for (const t of state.tabs) {
    const container = document.createElement('div');
    container.className = 'tab' + (state.activeId === t.id ? ' active' : '');
    const select = document.createElement('button'); select.type = 'button';
    select.textContent = (t.private ? 'Private · ' : '') + t.title; select.title = select.textContent;
    select.setAttribute('aria-pressed', String(state.activeId === t.id));
    select.addEventListener('click', () => cmd('select', t.id));
    const close = document.createElement('button'); close.type = 'button'; close.className = 'close';
    close.textContent = '×'; close.setAttribute('aria-label', 'Close ' + t.title);
    close.addEventListener('click', () => cmd('close', t.id));
    container.append(select, close); $('tabs').append(container);
  }
  const tab = state.tabs.find(t => t.id === state.activeId);
  if (activeId !== state.activeId || document.activeElement !== address) address.value = tab?.url === 'arktech-home' ? '' : (tab?.url || '');
  activeId = state.activeId;
  $('back').disabled = !state.canBack; $('forward').disabled = !state.canForward;
  $('status').textContent = state.status;
});
for (const name of ['back','forward','reload','home','new','private']) $(name).addEventListener('click', () => cmd(name));
$('navigation').addEventListener('submit', e => { e.preventDefault(); cmd('navigate', address.value); address.blur(); });
