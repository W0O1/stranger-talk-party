import { SCENES, CHARACTERS, RULES, ROUND_LIMIT } from './config.js';
import { audioDirector } from './audio.js';

const state = {
  cards: [], deck: [], round: 0, revealed: false,
  rule: 0, selectedCharacter: 0, players: [], currentPlayer: 0,
  traces: [], protocols: [], assets: 0, startedAt: 0, timer: null, timerLeft: 0
};

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const screenMap = Object.fromEntries($$('.screen').map(screen => [screen.dataset.screen, screen]));
const liveRegion = $('#liveRegion');

const entryStar = index => `<span class="entry-star star-${index}" aria-hidden="true"><svg viewBox="0 0 784.11 815.53" focusable="false"><path d="M392.05 0C371.15 210.08 207.99 378.41 0 407.78c207.96 29.37 371.12 197.68 392.05 407.74 20.93-210.06 184.09-378.37 392.05-407.74C576.12 378.4 412.95 210.09 392.05 0Z"/></svg></span>`;

function announce(message) { liveRegion.textContent = ''; requestAnimationFrame(() => { liveRegion.textContent = message; }); }

function applySignalCopy() {
  $('#entryTitle').innerHTML = 'Hawkins<br>After Dark';
  $('.entry-copy .brand-kicker').textContent = 'A SOCIAL GAME · HAWKINS 1983';
  $('.entry-copy .body-copy').textContent = '信号恢复后，每个人都会遇到一个不该被回避的问题。召集同伴，让霍金斯把你们带进同一段故事。';
  $('[data-action="open-rules"]').innerHTML = `<span class="story-action-label">进入故事</span>${[1, 2, 3, 4, 5, 6].map(entryStar).join('')}`;
  $('#partyTitle').innerHTML = 'Assemble your<br>Party.';
  $('.party-copy .body-copy').textContent = '选择一位霍金斯角色作为身份。每一轮都会公开当前主角，让整个房间一起参与。';
  $('#addPlayerButton').textContent = '确认并加入玩家';
  $('#startPartyButton').textContent = '开始游戏';
  $('#nextCardButton').innerHTML = '<span>↑</span>打开下一份档案';
  $('#roomCue').querySelector('span').textContent = 'THE CIRCLE';
  $('#reportTitle').innerHTML = 'The signal<br>fades at dawn.';
  $('.report-copy .body-copy').textContent = '信号已经消失，但今晚说出的秘密会留在你们之间。';
  $('[data-action="restart"]').innerHTML = '<span>↻</span>重新开始';
}

function applySilverCopy() {
  if (document.documentElement.dataset.artDirection !== 'silver') return;
  $('#entryTitle').innerHTML = 'The archive<br>is open.';
  $('.entry-copy .brand-kicker').textContent = 'ISSUE NO. 011 · HAWKINS, INDIANA';
  $('.entry-copy .body-copy').textContent = '像翻阅一份从未公开的霍金斯档案：召集同伴，让每一个问题和答案成为今晚故事的一部分。';
  $('[data-action="open-rules"]').innerHTML = '<span class="story-action-label">开始翻阅</span><span class="silver-arrow" aria-hidden="true">↗</span>';
}

function applyScenes() {
  const mobile = matchMedia('(max-width: 700px)').matches;
  $$('[data-scene]').forEach(element => {
    const scene = SCENES[element.dataset.scene];
    if (!scene) return;
    const source = mobile ? scene.mobile : scene.desktop;
    element.style.setProperty('--scene-image', `url("${new URL(source, document.baseURI).href}")`);
    element.style.setProperty('--scene-position', mobile ? scene.mobilePosition : scene.desktopPosition);
  });
}

async function showScreen(name, audioScene = name) {
  const current = $('.screen.is-active');
  const next = screenMap[name];
  if (!next || current === next) return;
  current?.classList.add('is-leaving');
  await new Promise(resolve => setTimeout(resolve, matchMedia('(prefers-reduced-motion: reduce)').matches ? 20 : 360));
  current?.classList.remove('is-active', 'is-leaving');
  next.classList.add('is-active');
  document.body.dataset.currentScreen = name;
  next.scrollTop = 0;
  await audioDirector.setScene(audioScene);
  next.querySelector('button, input, [tabindex="0"]')?.focus({ preventScroll: true });
}

function preloadImage(src) {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = image.onerror = resolve;
    image.src = src;
  });
}

async function boot() {
  applySignalCopy();
  applySilverCopy();
  document.body.dataset.currentScreen = 'loading';
  applyScenes();
  addEventListener('resize', applyScenes, { passive: true });
  const critical = [
    SCENES.loading.desktop, SCENES.loading.mobile,
    SCENES.entry.desktop, SCENES.entry.mobile,
    SCENES.rules.desktop, SCENES.party.desktop,
    ...CHARACTERS.slice(0, 8).map(c => c.thumbnail)
  ];
  const tasks = critical.map(src => preloadImage(src));
  tasks.push(fetch('data/cards.json').then(response => {
    if (!response.ok) throw new Error(`Card data ${response.status}`);
    return response.json();
  }).then(cards => { state.cards = cards; }));
  let complete = 0;
  tasks.forEach(task => task.finally(() => {
    complete += 1;
    const progress = Math.round((complete / tasks.length) * 100);
    $('#loadingPercent').textContent = `${progress}%`;
    $('#loadingBar').style.width = `${progress}%`;
    $('#loadingBike').style.left = `${Math.max(0, progress - 3)}%`;
  }));
  const minimum = new Promise(resolve => setTimeout(resolve, 1100));
  try {
    await Promise.all([Promise.all(tasks), minimum]);
    $('#loadingStatus').textContent = 'SIGNAL FOUND';
    $('#signalLabel').textContent = 'ARCHIVE READY';
    await new Promise(resolve => setTimeout(resolve, 420));
    await showScreen('entry');
  } catch (error) {
    console.error(error);
    $('#loadingStatus').textContent = '信号读取失败，请刷新重试';
    $('#loadingPercent').textContent = 'ERROR';
  }
  renderRule();
  renderCharacterRail();
  renderFeaturedCharacter();
  audioDirector.renderStatus();
}

function renderRule() {
  const rule = RULES[state.rule];
  $('#ruleIndex').textContent = `${String(state.rule + 1).padStart(2, '0')} / 03`;
  $('#rulesTitle').textContent = rule.title;
  $('#ruleDescription').textContent = rule.description;
  $('#ruleSymbol').textContent = rule.symbol;
  $$('#ruleProgress i').forEach((dot, index) => dot.classList.toggle('is-active', index === state.rule));
}

function stepRule(direction) {
  const next = state.rule + direction;
  if (next < 0) return showScreen('entry');
  if (next >= RULES.length) return showScreen('party');
  state.rule = next;
  renderRule();
  audioDirector.cue('select');
}

function renderCharacterRail() {
  const used = new Set(state.players.map(player => player.character.id));
  $('#characterRail').innerHTML = CHARACTERS.map((character, index) => `
    <button class="character-thumb ${index === state.selectedCharacter ? 'is-active' : ''}" role="option"
      aria-selected="${index === state.selectedCharacter}" data-character="${index}" ${used.has(character.id) ? 'disabled' : ''}>
      <img src="${character.thumbnail}" alt="${character.name}"><span>${character.name}</span>
    </button>`).join('');
}

function renderFeaturedCharacter() {
  const character = CHARACTERS[state.selectedCharacter];
  $('#featuredPortrait').src = character.portrait;
  $('#featuredPortrait').alt = character.name;
  $('#featuredName').textContent = character.name;
  $('#subjectNumber').textContent = character.subject;
}

function selectCharacter(index) {
  if (state.players.some(player => player.character.id === CHARACTERS[index].id)) return;
  state.selectedCharacter = index;
  renderCharacterRail();
  renderFeaturedCharacter();
  audioDirector.cue('select');
  $(`[data-character="${index}"]`)?.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    inline: 'center', block: 'nearest'
  });
}

function renderRoster() {
  $('#partyRoster').innerHTML = state.players.map((player, index) => `
    <div class="roster-person"><img src="${player.character.thumbnail}" alt=""><span><b>${player.name}</b>${player.character.name}</span><button data-remove-player="${index}" aria-label="移除 ${player.name}">×</button></div>`).join('');
  $('#partyCount').textContent = `PLAYER ${String(Math.min(state.players.length + 1, 8)).padStart(2, '0')} / 08`;
  $('#startPartyButton').disabled = state.players.length < 3;
}

function addPlayer() {
  const input = $('#playerName');
  const name = input.value.trim();
  if (!name) { input.focus(); announce('请输入玩家名字'); return; }
  if (state.players.length >= 8) { announce('最多支持八位玩家'); return; }
  const character = CHARACTERS[state.selectedCharacter];
  if (state.players.some(player => player.character.id === character.id)) { announce('这个角色已经被选择'); return; }
  state.players.push({ name, character });
  input.value = '';
  const nextAvailable = CHARACTERS.findIndex((item, index) => index > state.selectedCharacter && !state.players.some(player => player.character.id === item.id));
  state.selectedCharacter = nextAvailable >= 0 ? nextAvailable : CHARACTERS.findIndex(item => !state.players.some(player => player.character.id === item.id));
  renderRoster(); renderCharacterRail(); renderFeaturedCharacter();
  audioDirector.cue('select'); announce(`${name} 已加入派对`);
}

function removePlayer(index) {
  state.players.splice(index, 1);
  renderRoster(); renderCharacterRail(); renderFeaturedCharacter();
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
}

function buildDeck() {
  const safe = shuffle(state.cards.filter(card => ['text', 'choice'].includes(card.type)));
  const volatile = shuffle(state.cards.filter(card => ['event', 'gold'].includes(card.type)));
  state.deck = safe.slice(0, 5).concat(shuffle([...safe.slice(5), ...volatile])).slice(0, ROUND_LIMIT);
}

async function startParty() {
  if (state.players.length < 3) { announce('至少需要三位玩家'); return; }
  await audioDirector.unlock();
  buildDeck();
  state.round = 0; state.currentPlayer = 0; state.revealed = false; state.traces = []; state.protocols = []; state.assets = 0; state.startedAt = Date.now();
  prepareRound();
  audioDirector.cue('door');
  await showScreen('game');
}

function cardConcept(card) {
  if (card.type === 'event') return 'SIGNAL ANOMALY';
  if (card.type === 'gold') return 'RARE ARCHIVE';
  return card.type === 'choice' ? 'CHOICE FILE' : 'HAWKINS FILE';
}

function roomCueFor(card, revealed = false) {
  const cues = {
    text: revealed ? '先让当前玩家完整回答，其他人随后可以提出一个追问。' : '所有人先看向当前玩家，再一起揭开问题。',
    choice: revealed ? '所有人先在心里做出选择，再比较你们的答案是否一致。' : '这是一个选择题。不要替当前玩家抢先回答。',
    event: revealed ? '全员一起读出这条规则，并从现在开始执行。' : '异常信号正在接近：这张牌可能改变整个房间。',
    gold: revealed ? '当前玩家获得一次公共奖励，由全场见证它如何使用。' : '档案中出现了罕见信号，所有人保持注意。'
  };
  return cues[card.type] || cues.text;
}

function prepareRound() {
  const player = state.players[state.currentPlayer];
  const card = state.deck[state.round];
  state.revealed = false;
  $('#storyCard').classList.remove('is-revealed');
  $('#storyCard').dataset.signal = card.type === 'event' ? 'distorted' : 'stable';
  $('#nextCardButton').disabled = true;
  $('#currentPortrait').src = player.character.portrait;
  $('#currentPlayerName').textContent = player.name;
  $('#currentCharacterName').textContent = player.character.name;
  $('#roundLabel').textContent = `ROUND ${String(state.round + 1).padStart(2, '0')} / ${String(state.deck.length).padStart(2, '0')}`;
  $('#stageRound').textContent = String(state.round + 1).padStart(2, '0');
  $('#modeLabel').textContent = 'ROOM SIGNAL';
  $('#cardType').textContent = `${cardConcept(card)} · ${card.type === 'event' ? 'DISTORTED' : 'STABLE'}`;
  $('#cardText').textContent = card.text;
  $('#cardsLeft').textContent = `${state.deck.length - state.round} CARDS LEFT`;
  $('#cardSignal').textContent = card.type === 'event' ? 'SIGNAL DISTORTED' : 'SIGNAL STABLE';
  $('#roomCue').querySelector('p').textContent = roomCueFor(card);
  $('#cardOptions').innerHTML = Array.isArray(card.options) ? card.options.map(option => `<button>${option}</button>`).join('') : '';
  renderTrace();
}

function revealCard() {
  if (state.revealed) return;
  state.revealed = true;
  $('#storyCard').classList.add('is-revealed');
  $('#nextCardButton').disabled = false;
  const card = state.deck[state.round];
  const player = state.players[state.currentPlayer];
  $('#roomCue').querySelector('p').textContent = roomCueFor(card, true);
  state.traces.unshift({ time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }), label: cardConcept(card), text: `${player.name} 揭开了 ${card.tag}` });
  if (card.type === 'event') { state.protocols.unshift(card); audioDirector.cue('consequence'); setTimeout(() => showConsequence(card), 600); }
  else if (card.type === 'gold') { state.assets += 1; audioDirector.cue('report'); }
  else audioDirector.cue('reveal');
  renderTrace(); announce('卡牌已揭开');
}

function renderTrace() {
  const items = state.traces.slice(0, 4);
  $('#partyTrace').innerHTML = items.length ? items.map(item => `<div><small>${item.time} · ${item.label}</small><p>${item.text}</p></div>`).join('') : '<p class="empty-copy">No trace recorded.</p>';
}

function showConsequence(card) {
  $('#consequenceTitle').textContent = card.tag.replace(/^[^A-Z]+/i, '') || 'The signal changed.';
  $('#consequenceText').textContent = card.text;
  $('#consequenceDialog').showModal();
}

function nextCard() {
  if (!state.revealed) return;
  if (state.round + 1 >= state.deck.length) return finishGame();
  state.round += 1;
  state.currentPlayer = (state.currentPlayer + 1) % state.players.length;
  audioDirector.cue('door'); prepareRound();
}

async function finishGame() {
  const minutes = Math.max(1, Math.round((Date.now() - state.startedAt) / 60000));
  $('#reportStats').innerHTML = [
    ['PLAYERS', state.players.length], ['ROUNDS', state.deck.length], ['PROTOCOLS', state.protocols.length], ['ASSETS', state.assets], ['RUNTIME', `${minutes} MIN`]
  ].map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join('');
  audioDirector.cue('report'); await showScreen('report');
}

function restart() {
  state.players = []; state.traces = []; state.protocols = []; state.assets = 0; state.rule = 0; state.selectedCharacter = 0;
  renderRoster(); renderCharacterRail(); renderFeaturedCharacter(); renderRule();
  showScreen('entry');
}

async function togglePresentation() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (error) {
    console.warn('Fullscreen is unavailable in this browser.', error);
    announce('当前浏览器无法进入全屏展示');
  }
}

function openUtility(type) {
  const dialog = $('#utilityDialog');
  const title = $('#utilityTitle');
  const eyebrow = $('#utilityEyebrow');
  const content = $('#utilityContent');
  if (type === 'settings') {
    eyebrow.textContent = 'SIGNAL CONTROL'; title.textContent = 'Audio';
    content.innerHTML = ['master', 'music', 'sfx'].map(key => `<label class="range-row"><span>${key.toUpperCase()}</span><input type="range" min="0" max="1" step="0.05" value="${audioDirector.settings[key]}" data-audio-level="${key}"></label>`).join('');
  } else if (type === 'timer') {
    eyebrow.textContent = 'HOST TOOL'; title.textContent = 'Timer';
    content.innerHTML = `<div id="timerReadout" class="timer-readout">${formatTime(state.timerLeft)}</div><div class="preset-row">${[10,30,60,120,180].map(s => `<button type="button" data-timer="${s}">${s < 60 ? `${s}s` : `${s/60}m`}</button>`).join('')}<button type="button" data-timer-stop>STOP</button></div>`;
  } else {
    eyebrow.textContent = 'ACTIVE PROTOCOL'; title.textContent = state.protocols[0]?.tag || 'No anomaly';
    content.innerHTML = `<p class="body-copy">${state.protocols[0]?.text || '当前没有生效的 Consequence。'}</p><button type="button" class="quiet-action" data-protocol-clear>解除规则</button>`;
  }
  dialog.showModal();
}

function formatTime(seconds) { return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; }
function startTimer(seconds) {
  clearInterval(state.timer); state.timerLeft = seconds;
  const update = () => { const readout = $('#timerReadout'); if (readout) readout.textContent = formatTime(state.timerLeft); };
  update();
  state.timer = setInterval(() => {
    state.timerLeft -= 1; update();
    if (state.timerLeft <= 0) { clearInterval(state.timer); state.timer = null; audioDirector.cue('timer'); navigator.vibrate?.([100,60,100]); announce('计时结束'); }
  }, 1000);
}

document.addEventListener('click', async event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action) {
    event.preventDefault();
    if (action !== 'audio-toggle') await audioDirector.unlock();
    const actions = {
      home: () => showScreen('entry'), 'audio-toggle': () => audioDirector.toggle(), 'settings-open': () => openUtility('settings'),
      'presentation-toggle': togglePresentation,
      'open-rules': () => { audioDirector.cue('enter'); showScreen('rules'); }, 'rule-prev': () => stepRule(-1), 'rule-next': () => stepRule(1),
      'player-add': addPlayer, 'party-start': startParty, 'rail-prev': () => $('#characterRail').scrollBy({ left: -260, behavior: 'smooth' }),
      'rail-next': () => $('#characterRail').scrollBy({ left: 260, behavior: 'smooth' }), 'card-next': nextCard,
      'timer-open': () => openUtility('timer'), 'protocol-open': () => openUtility('protocol'), restart
    };
    actions[action]?.();
  }
  const character = event.target.closest('[data-character]');
  if (character) selectCharacter(Number(character.dataset.character));
  const remove = event.target.closest('[data-remove-player]');
  if (remove) removePlayer(Number(remove.dataset.removePlayer));
  const timer = event.target.closest('[data-timer]');
  if (timer) startTimer(Number(timer.dataset.timer));
  if (event.target.closest('[data-timer-stop]')) { clearInterval(state.timer); state.timer = null; state.timerLeft = 0; const readout = $('#timerReadout'); if (readout) readout.textContent = '00:00'; }
  if (event.target.closest('[data-protocol-clear]')) { state.protocols.shift(); $('#utilityDialog').close(); announce('规则已解除'); }
});

document.addEventListener('input', event => {
  const key = event.target.dataset.audioLevel;
  if (key) audioDirector.setLevel(key, event.target.value);
});

$('#storyCard').addEventListener('click', revealCard);
$('#storyCard').addEventListener('keydown', event => { if (['Enter', ' '].includes(event.key)) { event.preventDefault(); revealCard(); } });
$('#playerName').addEventListener('keydown', event => { if (event.key === 'Enter') addPlayer(); });

boot();
