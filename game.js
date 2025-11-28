const screens = {
  start: document.getElementById('screen-start'),
  level: document.getElementById('screen-level'),
  levelResult: document.getElementById('screen-level-result'),
  final: document.getElementById('screen-final'),
};
const btnStart = document.getElementById('btn-start');
const btnInstructions = document.getElementById('btn-instructions');
const btnCloseModal = document.getElementById('btn-close-modal');
const modal = document.getElementById('modal');
const levelTitle = document.getElementById('level-title');
const livesEl = document.getElementById('lives');
const scoreEl = document.getElementById('score');
const questionText = document.getElementById('question-text');
const questionArea = document.getElementById('question-area');
const feedbackEl = document.getElementById('feedback');
const btnSubmit = document.getElementById('btn-submit');
const btnNext = document.getElementById('btn-next');
const progressInfo = document.getElementById('progress-info');
const levelPointsEl = document.getElementById('level-points');
const levelErrorsEl = document.getElementById('level-errors');
const levelBonusEl = document.getElementById('level-bonus');
const levelMessageEl = document.getElementById('level-message');
const btnContinue = document.getElementById('btn-continue');
const btnRetryLevel = document.getElementById('btn-retry-level');
const finalPointsEl = document.getElementById('final-points');
const finalTierEl = document.getElementById('final-tier');
const finalBonusEl = document.getElementById('final-bonus');
const finalRecoEl = document.getElementById('final-reco');
const btnRestart = document.getElementById('btn-restart');

let levels = [];
const helperDistractors = ['zanahoria','cohete','montaña','mariposa','sandía','patineta','robot','dragón','globo'];
let state = {
  levelIndex: 0,
  qIndex: 0,
  lives: 3,
  totalScore: 0,
  levelScore: 0,
  levelErrors: 0,
  perfectLevels: [],
  questionStartTs: 0,
  qOrder: [],
};

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function maxTotalPoints() {
  return levels.length * 50 + levels.length * 5 + 10;
}

function showScreen(key) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[key].classList.add('active');
}

function renderLives() {
  livesEl.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const d = document.createElement('div');
    d.className = 'life' + (i < state.lives ? '' : ' lost');
    livesEl.appendChild(d);
  }
}

function setScoreDisplay() {
  const percent = Math.round((state.totalScore / maxTotalPoints()) * 100);
  scoreEl.textContent = percent.toString();
}

function startGame() {
  state = { levelIndex: 0, qIndex: 0, lives: 3, totalScore: 0, levelScore: 0, levelErrors: 0, perfectLevels: [], questionStartTs: 0 };
  showLevel();
}

function showLevel() {
  const level = levels[state.levelIndex];
  levelTitle.textContent = `Nivel ${state.levelIndex + 1} – ${level.title}`;
  state.qIndex = 0;
  state.lives = 3;
  state.levelScore = 0;
  state.levelErrors = 0;
  state.qOrder = shuffle(level.questions.map((_, idx) => idx));
  renderLives();
  setScoreDisplay();
  showScreen('level');
  renderQuestion();
}

function renderQuestion() {
  const level = levels[state.levelIndex];
  const q = level.questions[state.qOrder[state.qIndex]];
  feedbackEl.textContent = '';
  feedbackEl.className = 'feedback';
  btnNext.disabled = true;
  btnSubmit.disabled = false;
  questionText.textContent = q.text;
  questionArea.innerHTML = '';
  progressInfo.textContent = `Pregunta ${state.qIndex + 1} de ${level.questions.length}`;
  state.questionStartTs = Date.now();
  if (q.type === 'mc') {
    const order = shuffle(q.options.map((_, i) => i));
    order.forEach((origIdx) => {
      const div = document.createElement('label');
      div.className = 'option';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'mc';
      input.value = origIdx.toString();
      const span = document.createElement('span');
      span.textContent = q.options[origIdx];
      div.appendChild(input);
      div.appendChild(span);
      questionArea.appendChild(div);
    });
  } else if (q.type === 'tf') {
    const tf = ['Verdadero', 'Falso'];
    const order = shuffle([0,1]);
    order.forEach((i) => {
      const div = document.createElement('label');
      div.className = 'option';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'tf';
      input.value = i.toString();
      const span = document.createElement('span');
      span.textContent = tf[i];
      div.appendChild(input);
      div.appendChild(span);
      questionArea.appendChild(div);
    });
  } else if (q.type === 'fill') {
    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'fill-input';
    input.className = 'option';
    input.placeholder = 'Escribe tu respuesta';
    questionArea.appendChild(input);
    const helper = document.createElement('div');
    helper.className = 'helper-words';
    const correctWord = Array.isArray(q.accept) && q.accept.length ? q.accept[0] : '';
    let wrongWord = helperDistractors.find(w => !q.accept.some(a => (w.toLowerCase() === a.toLowerCase()) || a.toLowerCase().includes(w.toLowerCase())) ) || 'nube';
    const chipOk = document.createElement('div');
    chipOk.className = 'helper-chip';
    chipOk.textContent = correctWord || 'respuesta';
    chipOk.addEventListener('click', () => { input.value = chipOk.textContent; input.focus(); });
    const chipBad = document.createElement('div');
    chipBad.className = 'helper-chip bad';
    chipBad.textContent = wrongWord;
    chipBad.addEventListener('click', () => { input.value = chipBad.textContent; input.focus(); });
    helper.appendChild(chipOk);
    helper.appendChild(chipBad);
    questionArea.appendChild(helper);
  } else if (q.type === 'classify') {
    const wrap = document.createElement('div');
    wrap.className = 'drag-area';
    const left = document.createElement('div');
    left.className = 'bucket';
    const lh = document.createElement('h4');
    lh.textContent = q.categories[0];
    left.appendChild(lh);
    const right = document.createElement('div');
    right.className = 'bucket';
    const rh = document.createElement('h4');
    rh.textContent = q.categories[1];
    right.appendChild(rh);
    const chips = document.createElement('div');
    q.items.forEach((it, idx) => {
      const c = document.createElement('div');
      c.className = 'chip';
      c.draggable = true;
      c.dataset.index = idx.toString();
      c.textContent = it.text;
      chips.appendChild(c);
    });
    wrap.appendChild(left);
    wrap.appendChild(right);
    questionArea.appendChild(chips);
    questionArea.appendChild(wrap);
    function dragStart(e) { e.dataTransfer.setData('text/plain', e.target.dataset.index); }
    function allowDrop(e) { e.preventDefault(); }
    function drop(e, targetCat) {
      e.preventDefault();
      const idx = e.dataTransfer.getData('text/plain');
      const chip = chips.querySelector(`.chip[data-index="${idx}"]`);
      if (!chip) return;
      chip.dataset.cat = targetCat;
      (targetCat === q.categories[0] ? left : right).appendChild(chip);
    }
    chips.querySelectorAll('.chip').forEach(c => c.addEventListener('dragstart', dragStart));
    left.addEventListener('dragover', allowDrop);
    right.addEventListener('dragover', allowDrop);
    left.addEventListener('drop', e => drop(e, q.categories[0]));
    right.addEventListener('drop', e => drop(e, q.categories[1]));
  } else if (q.type === 'imagepoint') {
    const note = document.createElement('div');
    note.className = 'notice';
    note.textContent = 'Haz clic en la parte solicitada del periódico';
    const paper = document.createElement('div');
    paper.className = 'newspaper';
    const header = document.createElement('div');
    header.className = 'header';
    const content = document.createElement('div');
    content.className = 'content';
    paper.appendChild(header);
    paper.appendChild(content);
    questionArea.appendChild(note);
    questionArea.appendChild(paper);
    paper.addEventListener('click', e => {
      const rect = paper.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      questionArea.dataset.clickx = x.toString();
      questionArea.dataset.clicky = y.toString();
      if (q.highlight) {
        const mark = document.createElement('div');
        mark.style.position = 'absolute';
        mark.style.width = '10px';
        mark.style.height = '10px';
        mark.style.borderRadius = '50%';
        mark.style.background = '#22c55e';
        mark.style.left = `${x - 5}px`;
        mark.style.top = `${y - 5}px`;
        mark.style.pointerEvents = 'none';
        paper.appendChild(mark);
        setTimeout(() => mark.remove(), 1500);
      }
    });
  }
}

function evalAnswer() {
  const level = levels[state.levelIndex];
  const q = level.questions[state.qOrder[state.qIndex]];
  const elapsed = Date.now() - state.questionStartTs;
  let correct = false;
  let fastPenaltyApplied = false;
  if (q.type === 'mc') {
    const sel = questionArea.querySelector('input[name="mc"]:checked');
    if (!sel) return;
    correct = parseInt(sel.value, 10) === q.correctIndex;
  } else if (q.type === 'tf') {
    const sel = questionArea.querySelector('input[name="tf"]:checked');
    if (!sel) return;
    const val = parseInt(sel.value, 10);
    correct = (val === 0 && q.correct === true) || (val === 1 && q.correct === false);
  } else if (q.type === 'fill') {
    const input = document.getElementById('fill-input');
    const ans = (input.value || '').trim().toLowerCase();
    correct = q.accept.includes(ans);
  } else if (q.type === 'classify') {
    const placed = [];
    const chips = questionArea.querySelectorAll('.chip');
    chips.forEach(ch => {
      const idx = parseInt(ch.dataset.index, 10);
      const target = ch.dataset.cat;
      placed[idx] = target;
    });
    correct = placed.length === q.items.length && q.items.every((it, idx) => placed[idx] === it.category);
  } else if (q.type === 'imagepoint') {
    const x = parseFloat(questionArea.dataset.clickx || 'NaN');
    const y = parseFloat(questionArea.dataset.clicky || 'NaN');
    if (isNaN(x) || isNaN(y)) return;
    const r = q.targetRegion;
    correct = x >= r.x1 && x <= r.x2 && y >= r.y1 && y <= r.y2;
  }
  let ptsDelta = 0;
  if (correct) ptsDelta += 10;
  if (elapsed < 1500) {
    ptsDelta -= 1;
    fastPenaltyApplied = true;
  }
  if (!correct || fastPenaltyApplied) {
    if (state.lives > 0) state.lives -= 1;
  }
  if (!correct) state.levelErrors += 1;
  state.levelScore = Math.max(0, Math.min(50, state.levelScore + ptsDelta));
  renderLives();
  feedbackEl.textContent = correct ? q.feedback.ok : q.feedback.bad;
  feedbackEl.className = 'feedback ' + (correct ? 'ok' : 'bad');
  btnSubmit.disabled = true;
  btnNext.disabled = false;
  if (state.lives <= 0) {
    setTimeout(() => showLevelRestart(), 500);
  }
}

function showLevelRestart() {
  const level = levels[state.levelIndex];
  levelPointsEl.textContent = state.levelScore.toString();
  levelErrorsEl.textContent = state.levelErrors.toString();
  levelBonusEl.textContent = '';
  levelMessageEl.textContent = 'Has perdido todas las vidas. El nivel se reinicia.';
  showScreen('levelResult');
}

function nextQuestion() {
  if (state.lives <= 0) return;
  const level = levels[state.levelIndex];
  if (state.qIndex < level.questions.length - 1) {
    state.qIndex += 1;
    renderQuestion();
  } else {
    finishLevel();
  }
}

function finishLevel() {
  const level = levels[state.levelIndex];
  const perfect = state.levelErrors === 0 && state.lives === 3;
  const bonus = perfect ? 5 : 0;
  const levelPoints = Math.min(50, state.levelScore) + bonus;
  state.totalScore = state.totalScore + levelPoints;
  setScoreDisplay();
  levelPointsEl.textContent = levelPoints.toString();
  levelErrorsEl.textContent = state.levelErrors.toString();
  levelBonusEl.textContent = bonus ? `Bonificación: +${bonus} puntos` : '';
  levelMessageEl.textContent = perfect ? 'Excelente, sin errores.' : 'Buen trabajo, sigue practicando.';
  if (perfect) state.perfectLevels[state.levelIndex] = true;
  showScreen('levelResult');
}

function continueAfterLevel() {
  if (state.lives <= 0) {
    state.qIndex = 0;
    state.lives = 3;
    state.levelScore = 0;
    state.levelErrors = 0;
    showScreen('level');
    renderQuestion();
    return;
  }
  if (state.levelIndex < levels.length - 1) {
    state.levelIndex += 1;
    showLevel();
  } else {
    finishGame();
  }
}

function retryLevel() {
  state.qIndex = 0;
  state.lives = 3;
  state.levelScore = 0;
  state.levelErrors = 0;
  showLevel();
}

function finishGame() {
  const allPerfect = levels.every((_, idx) => state.perfectLevels[idx]);
  const globalBonus = allPerfect ? 10 : 0;
  const rawTotal = state.totalScore + globalBonus;
  const finalPercent = Math.round((rawTotal / maxTotalPoints()) * 100);
  finalPointsEl.textContent = finalPercent.toString();
  finalBonusEl.textContent = globalBonus ? `Bonificación global: +${globalBonus} puntos` : '';
  const tier = finalPercent >= 90 ? 'Excelente' : finalPercent >= 70 ? 'Bueno' : finalPercent >= 50 ? 'Aceptable' : 'Bajo';
  finalTierEl.textContent = tier;
  let reco = '';
  if (tier === 'Excelente') reco = 'Sigue explorando y crea tus propios contenidos.';
  else if (tier === 'Bueno') reco = 'Refuerza con prácticas guiadas y proyectos cortos.';
  else if (tier === 'Aceptable') reco = 'Repasa definiciones y realiza ejercicios de clasificación.';
  else reco = 'Revisa conceptos básicos, solicita apoyo y vuelve a intentar.';
  finalRecoEl.textContent = reco;
  showScreen('final');
}

btnStart.addEventListener('click', startGame);
btnInstructions.addEventListener('click', () => modal.classList.remove('hidden'));
btnCloseModal.addEventListener('click', () => modal.classList.add('hidden'));
btnSubmit.addEventListener('click', evalAnswer);
btnNext.addEventListener('click', nextQuestion);
btnContinue.addEventListener('click', continueAfterLevel);
btnRetryLevel.addEventListener('click', retryLevel);
btnRestart.addEventListener('click', () => showScreen('start'));

levels = [
  {
    title: 'Contenidos digitales',
    questions: [
      { type: 'mc', text: '¿Qué son los contenidos digitales?', options: ['Material en papel', 'Información en formatos electrónicos', 'Sólo videojuegos', 'Mensajes de voz únicamente'], correctIndex: 1, feedback: { ok: 'Muy bien, incluyen videos, imágenes y textos.', bad: 'Revisa esto: son información en formatos electrónicos.' } },
      { type: 'tf', text: 'Un podcast es un contenido digital.', correct: true, feedback: { ok: 'Correcto, es audio distribuido digitalmente.', bad: 'Es correcto: un podcast es contenido digital.' } },
      { type: 'fill', text: 'Completa: Un ______ es un contenido visual que combina fotos en secuencia.', accept: ['slideshow', 'presentación'], feedback: { ok: 'Exacto, una presentación o slideshow.', bad: 'Piensa en una secuencia de imágenes: presentación o slideshow.' } },
      { type: 'mc', text: '¿Cuál es un paso para crear contenidos?', options: ['Ignorar al público', 'Planificar objetivo y audiencia', 'No revisar calidad', 'Evitar herramientas'], correctIndex: 1, feedback: { ok: 'Planificar es clave para crear bien.', bad: 'Se debe planificar objetivo y audiencia.' } },
      { type: 'classify', text: 'Clasifica en formatos: imagen vs texto', categories: ['Imagen', 'Texto'], items: [ { text: 'PNG', category: 'Imagen' }, { text: 'JPEG', category: 'Imagen' }, { text: 'Artículo', category: 'Texto' }, { text: 'Ensayo', category: 'Texto' } ], feedback: { ok: 'Perfecto, formatos correctamente clasificados.', bad: 'Revisa: PNG/JPEG son imagen; artículo/ensayo son texto.' } },
    ],
  },
  {
    title: 'TIC y funciones',
    questions: [
      { type: 'mc', text: '¿Qué son las TIC?', options: ['Tecnologías de la Información y la Comunicación', 'Técnicas Industriales y Científicas', 'Televisión Interactiva Comunitaria', 'Teoría de Internet y Conectividad'], correctIndex: 0, feedback: { ok: 'Correcto.', bad: 'Son Tecnologías de la Información y la Comunicación.' } },
      { type: 'mc', text: 'Función de las TIC en equipo escolar', options: ['Aislar el trabajo', 'Facilitar colaboración', 'Eliminar interacción', 'Evitar automatización'], correctIndex: 1, feedback: { ok: 'Sí, facilitan colaboración.', bad: 'Facilitan colaboración, automatización e interacción.' } },
      { type: 'tf', text: 'Un formulario en línea puede automatizar la recolección de datos.', correct: true, feedback: { ok: 'Exacto, automatiza procesos.', bad: 'Sí puede, automatiza la recolección.' } },
      { type: 'fill', text: 'Completa: Una ______ educativa apoya el aprendizaje con recursos digitales.', accept: ['plataforma', 'app'], feedback: { ok: 'Así es, una plataforma o app educativa.', bad: 'Piensa en una plataforma o app educativa.' } },
      { type: 'classify', text: 'Clasifica herramientas: colaboración vs entretenimiento', categories: ['Colaboración', 'Entretenimiento'], items: [ { text: 'Google Docs', category: 'Colaboración' }, { text: 'Foro escolar', category: 'Colaboración' }, { text: 'Videojuego', category: 'Entretenimiento' }, { text: 'Streaming', category: 'Entretenimiento' } ], feedback: { ok: 'Correcto.', bad: 'Docs/Foro colaboran; videojuego/streaming entretienen.' } },
    ],
  },
  {
    title: 'La prensa',
    questions: [
      { type: 'mc', text: 'La prensa se dedica a…', options: ['Sólo vender anuncios', 'Informar, educar y entretener', 'Fabricar dispositivos', 'Programar apps'], correctIndex: 1, feedback: { ok: 'Bien, cumple esas funciones.', bad: 'Informa, educa y entretiene.' } },
      { type: 'tf', text: 'El periódico es un medio impreso de prensa.', correct: true, feedback: { ok: 'Correcto.', bad: 'Sí, es medio impreso.' } },
      { type: 'mc', text: '¿Cuál NO es parte del periódico?', options: ['Titular', 'Sección', 'Teclado', 'Artículo'], correctIndex: 2, feedback: { ok: 'Bien, teclado no es parte.', bad: 'Teclado no pertenece al periódico.' } },
      { type: 'imagepoint', text: 'Señala el titular principal (zona superior)', targetRegion: { x1: 0, y1: 0, x2: 800, y2: 80 }, highlight: true, feedback: { ok: '¡Correcto! Esa es la franja del titular.', bad: 'El titular está en la franja superior.' } },
      { type: 'fill', text: 'Completa: La ______ busca atraer al lector con un resumen llamativo.', accept: ['portada', 'entradilla'], feedback: { ok: 'Correcto.', bad: 'Portada o entradilla atrae al lector.' } },
    ],
  },
  {
    title: 'Textos periodísticos',
    questions: [
      { type: 'mc', text: 'Texto informativo', options: ['Expone hechos verificables', 'Sólo opiniones personales', 'Historias ficticias', 'Instrucciones de cocina'], correctIndex: 0, feedback: { ok: 'Sí, expone hechos.', bad: 'Debe exponer hechos verificables.' } },
      { type: 'mc', text: 'Texto de opinión', options: ['Analiza con postura del autor', 'Solo datos sin valoración', 'Código de programación', 'Mapa físico'], correctIndex: 0, feedback: { ok: 'Exacto, expresa postura.', bad: 'Presenta postura del autor.' } },
      { type: 'tf', text: 'El reportaje es interpretativo.', correct: true, feedback: { ok: 'Así es, interpreta y profundiza.', bad: 'Sí, reportaje interpreta y profundiza.' } },
      { type: 'fill', text: 'Completa: La ______ resume el contenido principal del artículo.', accept: ['entradilla', 'copete'], feedback: { ok: 'Correcto.', bad: 'La entradilla o copete resume.' } },
      { type: 'classify', text: 'Clasifica: informativo vs opinión', categories: ['Informativo', 'Opinión'], items: [ { text: 'Noticia', category: 'Informativo' }, { text: 'Crónica', category: 'Informativo' }, { text: 'Editorial', category: 'Opinión' }, { text: 'Columna', category: 'Opinión' } ], feedback: { ok: 'Muy bien.', bad: 'Noticia/Crónica informan; Editorial/Columna opinan.' } },
    ],
  },
  {
    title: 'Riesgos y buenas prácticas',
    questions: [
      { type: 'mc', text: 'El ciberacoso es…', options: ['Broma inofensiva', 'Acoso mediante medios digitales', 'Juego escolar', 'Actividad deportiva'], correctIndex: 1, feedback: { ok: 'Correcto, es acoso digital.', bad: 'Es acoso mediante medios digitales.' } },
      { type: 'tf', text: 'Compartir contraseñas con amigos es buena práctica.', correct: false, feedback: { ok: 'Bien, nunca debe compartirse.', bad: 'No es buena práctica, no compartas contraseñas.' } },
      { type: 'fill', text: 'Completa: Verifica fuentes para evitar la ______.', accept: ['desinformación', 'fake news'], feedback: { ok: 'Exacto, evita la desinformación.', bad: 'Es desinformación o fake news.' } },
      { type: 'classify', text: 'Clasifica: riesgos vs buenas prácticas', categories: ['Riesgos', 'Buenas prácticas'], items: [ { text: 'Ciberacoso', category: 'Riesgos' }, { text: 'Desinformación', category: 'Riesgos' }, { text: 'Contraseñas seguras', category: 'Buenas prácticas' }, { text: 'Privacidad', category: 'Buenas prácticas' } ], feedback: { ok: 'Perfecto.', bad: 'Ciberacoso/Desinformación son riesgos; contraseñas/privacidad son buenas prácticas.' } },
      { type: 'mc', text: 'Para protegerte en línea debes…', options: ['Aceptar todo link', 'Usar contraseñas fuertes y verificar fuentes', 'Publicar datos personales', 'Desactivar privacidad'], correctIndex: 1, feedback: { ok: 'Muy bien, así te proteges.', bad: 'Usa contraseñas fuertes y verifica fuentes.' } },
    ],
  },
];
