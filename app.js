"use strict";

/* O Despertar — PWA local, sem servidor e sem coleta de dados. */
const STORAGE_KEY = "minha-rotina-2027-v1";
const START_DATE = "2026-12-28";
const LEGACY_START_DATE = "2027-01-11";
const END_DATE = "2027-12-31";
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const app = $("#app");

const PREP_DEFAULTS = [
  { id: "academia", label: "Escolher a academia e o plano (a matrícula pode vir depois — o treino em casa já vale)" },
  { id: "roupa", label: "Separar roupa e tênis de treino" },
  { id: "mochila", label: "Preparar garrafa, toalha e um cantinho para treinar em casa" },
  { id: "livro", label: "Escolher o primeiro livro de persuasão/comunicação" },
  { id: "porque", label: "Escrever meu porquê no aplicativo" },
  { id: "foto", label: "Registrar peso e foto inicial (quando estiver pronto)" }
];
const EVENING_PREP_DEFAULTS = ["Roupa do treino", "Tênis", "Garrafa de água", "Toalha", "Chave/cartão da academia"];

const FOOD_TABLE = [
  ["arroz", 180], ["feijao", 150], ["feijão", 150], ["frango", 220], ["carne", 280], ["bife", 280],
  ["peixe", 210], ["ovo", 80], ["ovos", 80], ["pao", 150], ["pão", 150], ["queijo", 110],
  ["presunto", 70], ["manteiga", 75], ["cafe", 10], ["café", 10], ["leite", 120], ["suco", 140],
  ["refrigerante", 150], ["salada", 60], ["batata", 170], ["macarrao", 320], ["macarrão", 320],
  ["pizza", 320], ["hamburguer", 650], ["hambúrguer", 650], ["sanduiche", 420], ["sanduíche", 420],
  ["bolo", 300], ["banana", 105], ["maca", 95], ["maçã", 95], ["iogurte", 130], ["aveia", 160],
  ["tapioca", 240], ["farofa", 180], ["sopa", 260], ["pipoca", 180], ["chocolate", 230],
  ["sorvete", 260], ["cerveja", 150], ["vinho", 125], ["acai", 380], ["açaí", 380], ["sushi", 450],
  ["lasanha", 520], ["strogonoff", 480], ["escondidinho", 520], ["coxinha", 280], ["pastel", 320]
];
const MEAL_SHORTCUTS = [
  { type: "Café da manhã", label: "Café leve", kcal: 300 },
  { type: "Almoço", label: "Almoço completo", kcal: 650 },
  { type: "Lanche", label: "Lanche", kcal: 250 },
  { type: "Jantar", label: "Jantar completo", kcal: 600 },
  { type: "Outro", label: "Sobremesa", kcal: 280 }
];

const PERSUASION_PRACTICES = [
  "Use o nome da pessoa em uma conversa hoje.",
  "Escute alguém até o fim, sem interromper.",
  "Faça uma pergunta aberta e ouça a resposta com atenção.",
  "Elogie algo específico e sincero em alguém.",
  "Antes de discordar, repita o ponto da pessoa com suas palavras.",
  "Observe o que a pessoa precisa antes de tentar convencer.",
  "Troque uma ordem por uma pergunta gentil.",
  "Agradeça alguém de forma específica, dizendo o porquê.",
  "Em uma conversa difícil, fale do fato sem culpar a pessoa.",
  "Perceba a linguagem corporal de quem está falando com você.",
  "Ofereça ajuda antes de pedir um favor.",
  "Resuma o que entendeu e confirme: “é isso mesmo?”",
  "Fale de um benefício para a outra pessoa, não só para você.",
  "Sorria e cumprimente alguém pelo nome."
];

const HOME_WORKOUT = [
  "Aquecimento: 2 min de marcha no lugar e mobilidade leve",
  "Agachamento: 2 séries de 8–12 repetições",
  "Flexão na parede ou de joelhos: 2 séries de 6–10",
  "Ponte de glúteo: 2 séries de 10–12",
  "Remada com mochila: 2 séries de 8–10 de cada lado",
  "Prancha curta: 2 vezes de 15–25 segundos",
  "Volta à calma: respirar e alongar leve por 2 min"
];
function defaultState() {
  return {
    version: 1,
    theme: "auto",
    settings: { startDate: START_DATE, why: "", calorieReference: 2200, waterGoalLiters: 2, gymEnrolled: false, gymEnrolledAt: "", lastBackupAt: "", backupReminderSnoozedUntil: "", eveningPrepItems: [...EVENING_PREP_DEFAULTS] },
    prepDone: {},
    days: {},
    weights: [],
    profile: { name: "", age: "", heightCm: "", weightKg: "", title: "Aventureiro da Constância", goal: "Condicionamento e saúde", traits: "", showBmi: true, avatar: "" },
    book: { title: "", author: "", totalPages: "", readPages: 0, startedAt: "", history: [] },
    diary: [],
    weeklyReviews: []
  };
}
let state = loadState();
let currentTab = "hoje";
let selectedDate = todayISO();
let hardMode = false;
let retroMode = "mes";
let retroMonth = selectedDate.slice(0, 7);
let includeWeightInCard = false;
let includePhotoInCard = false;
let photosCache = [];
let compareBeforeId = "";
let compareAfterId = "";
let diarySearch = "";
let editingDiaryId = "";

function normalizeSettings(settings = {}) {
  const merged = { ...defaultState().settings, ...settings };
  if (merged.startDate === LEGACY_START_DATE) merged.startDate = START_DATE;
  // Migração: meta antiga em copos (250 ml cada) vira litros.
  if (!(Number(settings.waterGoalLiters) > 0) && Number(settings.waterGoal) > 0) {
    merged.waterGoalLiters = Number(settings.waterGoal) * 0.25;
  }
  merged.waterGoalLiters = Math.max(0.25, Math.min(5, Number(merged.waterGoalLiters) || 2));
  merged.waterGoal = Math.round(merged.waterGoalLiters / 0.25); // compatibilidade com backups antigos
  merged.gymEnrolled = !!merged.gymEnrolled;
  merged.gymEnrolledAt = merged.gymEnrolledAt || "";
  const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value || "") ? value : "";
  merged.lastBackupAt = validDate(merged.lastBackupAt);
  merged.backupReminderSnoozedUntil = validDate(merged.backupReminderSnoozedUntil);
  return merged;
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return { ...base, ...parsed, settings: normalizeSettings(parsed.settings || {}),
      profile: { ...base.profile, ...(parsed.profile || {}) },
      book: { ...base.book, ...(parsed.book || {}), history: parsed.book?.history || [] },
      diary: Array.isArray(parsed.diary) ? parsed.diary : [],
      weeklyReviews: Array.isArray(parsed.weeklyReviews) ? parsed.weeklyReviews : [] };
  } catch { return defaultState(); }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function escapeHTML(value = "") {
  return String(value).replace(/[&<>'"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[ch]));
}
function pad(n) { return String(n).padStart(2, "0"); }
function toISO(date) { return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`; }
function parseISO(iso) { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); }
function todayISO() { return toISO(new Date()); }
function addDays(iso, amount) { const d = parseISO(iso); d.setDate(d.getDate() + amount); return toISO(d); }
function daysBetween(fromISO, toISODate) {
  return Math.round((parseISO(toISODate) - parseISO(fromISO)) / 86400000);
}
function backupReminderDue(today = todayISO()) {
  const { lastBackupAt, backupReminderSnoozedUntil } = state.settings;
  if (backupReminderSnoozedUntil && backupReminderSnoozedUntil > today) return false;
  if (!lastBackupAt) return true;
  return daysBetween(lastBackupAt, today) > 14;
}
function backupReminderCard() {
  if (!backupReminderDue()) return "";
  const last = state.settings.lastBackupAt;
  const text = last
    ? `Seu último backup foi em ${formatShort(last)}. Que tal guardar uma cópia nova dos seus registros e fotos?`
    : "Você ainda não exportou um backup. Guarde uma cópia dos seus registros e fotos em local seguro — leva poucos segundos.";
  return `<section class="card backup-reminder" aria-label="Lembrete de backup">
      <p class="eyebrow">PROTEJA SUA JORNADA 🔒</p>
      <h2>Hora do backup</h2>
      <p class="muted">${text}</p>
      <div class="actions">
        <button class="primary-button" data-action="export-backup">Exportar backup</button>
        <button class="secondary-button" data-action="dismiss-backup-reminder">Lembrar depois</button>
      </div>
    </section>`;
}
function formatDate(iso, options = { weekday: "long", day: "numeric", month: "long" }) {
  return new Intl.DateTimeFormat("pt-BR", options).format(parseISO(iso));
}
function formatShort(iso) { return formatDate(iso, { day: "2-digit", month: "2-digit", year: "numeric" }); }
function defaultCare() { return { waterMl: 0, water: 0, sleepStart: "", sleepEnd: "", stretch: false, persuasion: false }; }
function normalizeCare(care = {}) {
  // Migração: copos antigos (250 ml cada) viram mililitros, sem perder registros.
  const waterMl = Number.isFinite(Number(care.waterMl)) && care.waterMl !== undefined && care.waterMl !== null && care.waterMl !== ""
    ? Math.max(0, Number(care.waterMl))
    : Math.max(0, (Number(care.water) || 0) * 250);
  return { ...defaultCare(), ...care, waterMl, water: waterMl / 250 };
}
function waterMlOf(care = {}) { return normalizeCare(care).waterMl; }
function formatLiters(ml) {
  const liters = (Number(ml) || 0) / 1000;
  return liters.toFixed(2).replace(/\.?0+$/, "").replace(".", ",") + " L";
}
function dayState(iso) {
  if (!state.days[iso]) state.days[iso] = { done: {}, details: {}, checkin: {}, meals: [], eveningPrep: {}, care: defaultCare() };
  const d = state.days[iso];
  d.done ||= {}; d.details ||= {}; d.checkin ||= {}; d.meals ||= []; d.eveningPrep ||= {};
  d.care = normalizeCare(d.care || {});
  return d;
}
function peekDay(iso) {
  const d = state.days[iso] || { done: {}, details: {}, checkin: {}, meals: [], eveningPrep: {}, care: defaultCare() };
  return { ...d, care: normalizeCare(d.care || {}) };
}
function waterGoalLiters() { return Math.max(0.25, Math.min(5, Number(state.settings.waterGoalLiters) || 2)); }
function waterGoalMl() { return Math.round(waterGoalLiters() * 1000); }
function sleepMinutes(care = {}) {
  if (!care.sleepStart || !care.sleepEnd) return 0;
  const [sh, sm] = care.sleepStart.split(":").map(Number);
  const [eh, em] = care.sleepEnd.split(":").map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return 0;
  let minutes = (eh * 60 + em) - (sh * 60 + sm);
  if (minutes <= 0) minutes += 24 * 60;
  return minutes;
}
function formatDuration(minutes) {
  if (!minutes) return "";
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return m ? `${h}h${pad(m)}` : `${h}h`;
}
function persuasionPractice(iso) {
  const dayNumber = Math.floor(parseISO(iso).getTime() / 86400000);
  return PERSUASION_PRACTICES[Math.abs(dayNumber) % PERSUASION_PRACTICES.length];
}
function proteinCount(iso) { return (peekDay(iso).meals || []).filter(meal => meal.protein).length; }

function block(id, time, title, description, icon, type, options = {}) {
  return { id, time, title, description, icon, type, mission: options.mission !== false, optional: !!options.optional, min: options.min || "", exercises: options.exercises || null, gymLocked: !!options.gymLocked };
}
function routineFor(iso) {
  const weekday = parseISO(iso).getDay(); // 0 domingo ... 6 sábado
  const workPresencial = block("trabalho", "08:30–17:54", "Trabalho presencial", "Foco no trabalho. O treino vem depois, sem pressa.", "💼", "trabalho", { mission: false });
  const workHome = block("trabalho", "08:30–17:54", "Trabalho em casa", "Home office no horário normal.", "🏠", "trabalho", { mission: false });
  const enrolled = isGymEnrolledFor(iso);
  const strengthBlock = (time, gymDescription) => enrolled
    ? block("academia", time, "Academia — corpo todo", gymDescription, "🏋️", "academia", { min: "Caminhar 10 minutos ou fazer 1 série leve de cada exercício." })
    : block("academia", time, "Treino em casa — corpo todo", "Peso do corpo, leve e sem pressa. Descanse 40–60 segundos entre as séries e pare se sentir dor aguda, tontura ou falta de ar forte.", "🏠", "casa", { min: "Fazer 1 série leve de agachamento, flexão na parede e ponte de glúteo — ou caminhar 10 minutos.", exercises: HOME_WORKOUT, gymLocked: true });
  const sleep = block("dormir", "22:30", "Dormir", "Desligar as telas e descansar. Sono também é treino.", "🌙", "sono", { min: "Deitar 15 minutos mais cedo que o habitual." });
  const gymEvening = [
    block("acordar", "06:25", "Acordar", "Levantar, luz no rosto e começar o dia.", "☀️", "acordar", { min: "Levantar e beber água." }),
    block("sair", "07:15", "Sair de casa", "Deslocamento para o trabalho.", "🚌", "deslocamento", { mission: false }),
    workPresencial,
    block("chegar", "18:45", "Chegar, lanchar e trocar de roupa", "Passar em casa primeiro, como você prefere.", "🥪", "rotina", { mission: false }),
    strengthBlock("19:20–20:05", "Movimentos básicos, carga leve a moderada e orientação do instrutor."),
    sleep
  ];
  const schedules = {
    0: [
      block("acordar", "09:00", "Acordar sem pressa", "Domingo é descanso de verdade.", "☀️", "acordar", { min: "Levantar e tomar café com calma." }),
      block("leitura", "10:00–10:40", "Leitura longa (opcional)", "Persuasão e comunicação, no seu ritmo.", "📚", "leitura", { optional: true, min: "Ler 5 minutos." }),
      block("descanso", "Tarde", "Descanso e vida pessoal", "Recarregar para a semana.", "🌿", "descanso", { mission: false }),
      sleep
    ],
    1: [
      ...gymEvening.slice(0, 5),
      block("leitura", "21:15–21:35", "Leitura curta (opcional)", "Só se sobrar energia. Sem obrigação.", "📖", "leitura", { optional: true, min: "Ler 5 minutos." }),
      sleep
    ],
    2: [
      block("acordar", "06:40", "Acordar", "Roupa de corrida já separada.", "☀️", "acordar", { min: "Levantar e beber água." }),
      block("corrida", "07:00–07:30", "Corrida leve intervalada", "Comece com 1 min de trote leve e 2 min de caminhada, em ritmo conversável.", "👟", "corrida", { min: "Caminhar 10 minutos." }),
      workHome,
      block("leitura", "20:30–21:00", "Leitura — persuasão e comunicação", "25 minutos de leitura + 5 de anotações: 3 ideias e 1 aplicação.", "📚", "leitura", { min: "Ler 5 minutos e anotar 1 ideia." }),
      sleep
    ],
    3: [
      block("acordar", "06:25", "Acordar", "Roupa de treino separada da véspera facilita tudo.", "☀️", "acordar", { min: "Levantar e beber água." }),
      strengthBlock("06:50–07:30", "Treino da manhã, depois banho e café antes do trabalho."),
      workHome,
      block("descanso", "Noite", "Noite livre", "Descansar também faz parte do plano.", "🌿", "descanso", { mission: false }),
      sleep
    ],
    4: [
      block("acordar", "06:25", "Acordar", "Dia presencial, sem treino hoje.", "☀️", "acordar", { min: "Levantar e beber água." }),
      block("sair", "07:15", "Sair de casa", "Deslocamento para o trabalho.", "🚌", "deslocamento", { mission: false }),
      workPresencial,
      block("descanso", "18:45", "Chegar e descansar", "Quinta é descanso do treino. Aproveite.", "🌿", "descanso", { mission: false }),
      block("leitura", "20:30–21:00", "Leitura — persuasão e comunicação", "25 minutos de leitura + 5 de anotações.", "📚", "leitura", { min: "Ler 5 minutos e anotar 1 ideia." }),
      sleep
    ],
    5: gymEvening,
    6: [
      block("acordar", "08:30", "Acordar", "Café com calma antes da corrida.", "☀️", "acordar", { min: "Levantar e beber água." }),
      block("corrida", "09:00–09:40", "Corrida leve intervalada", "Superfície plana, aquecimento e volta à calma caminhando.", "👟", "corrida", { min: "Caminhar 15 minutos." }),
      block("descanso", "Restante do dia", "Descanso e vida pessoal", "Fim de semana livre, como combinado.", "🌿", "descanso", { mission: false }),
      sleep
    ]
  };
  return schedules[weekday];
}
function isPrepPhase(iso) { return iso < state.settings.startDate; }
function isGymEnrolledFor(iso) {
  if (!state.settings.gymEnrolled) return false;
  return !state.settings.gymEnrolledAt || iso >= state.settings.gymEnrolledAt;
}
function missionInfo(iso) {
  if (isPrepPhase(iso)) {
    const total = PREP_DEFAULTS.length;
    const done = PREP_DEFAULTS.filter(item => state.prepDone[item.id]).length;
    return { percent: total ? Math.round(done / total * 100) : 100, done, total, missing: PREP_DEFAULTS.filter(i => !state.prepDone[i.id]).map(i => i.label) };
  }
  const blocks = routineFor(iso).filter(b => b.mission && !b.optional);
  const d = peekDay(iso);
  const done = blocks.filter(b => d.done[b.id]).length;
  return { percent: blocks.length ? Math.round(done / blocks.length * 100) : 100, done, total: blocks.length, missing: blocks.filter(b => !d.done[b.id]).map(b => `${b.time} — ${b.title}`) };
}

function allStats() {
  const stats = { academia: 0, casa: 0, corrida: 0, leitura: 0, blocks: 0, minBlocks: 0, checkins: 0, meals: 0, activeDays: 0, xp: 0,
    waterGoalDays: 0, waterMlTotal: 0, sleepDays: 0, sleepMinutesTotal: 0, stretchDays: 0, persuasionDays: 0, proteinMeals: 0 };
  for (const [iso, d] of Object.entries(state.days)) {
    let active = false;
    const blocks = isPrepPhase(iso) ? [] : routineFor(iso);
    for (const b of blocks) {
      const status = d.done?.[b.id];
      if (status) {
        active = true; stats.blocks++;
        if (status === "min") stats.minBlocks++;
        if (stats[b.type] !== undefined) stats[b.type]++;
        stats.xp += status === "min" ? 6 : (b.optional ? 8 : 10);
      }
    }
    if (d.checkin && Object.keys(d.checkin).length) { stats.checkins++; stats.xp += 5; active = true; }
    stats.meals += d.meals?.length || 0;
    stats.xp += (d.meals?.length || 0) * 3;
    if (d.meals?.length) active = true;
    const care = normalizeCare(d.care || {});
    const goalMl = waterGoalMl();
    if (care.waterMl > 0) { active = true; stats.waterMlTotal += care.waterMl; stats.xp += Math.min(Math.floor(care.waterMl / 250), Math.floor(goalMl / 250)); }
    if (care.waterMl >= goalMl) { stats.waterGoalDays++; stats.xp += 4; }
    const slept = sleepMinutes(care);
    if (slept) { active = true; stats.sleepDays++; stats.sleepMinutesTotal += slept; stats.xp += 4; }
    if (care.stretch) { active = true; stats.stretchDays++; stats.xp += 6; }
    if (care.persuasion) { active = true; stats.persuasionDays++; stats.xp += 8; }
    const protein = (d.meals || []).filter(meal => meal.protein).length;
    stats.proteinMeals += protein;
    stats.xp += protein * 2;
    if (active) stats.activeDays++;
  }
  stats.xp += PREP_DEFAULTS.filter(i => state.prepDone[i.id]).length * 6;
  stats.xp += state.weights.length * 5 + photosCache.length * 10;
  stats.weeklyReviews = (state.weeklyReviews || []).length;
  stats.xp += stats.weeklyReviews * 20;
  stats.avgSleepMinutes = stats.sleepDays ? Math.round(stats.sleepMinutesTotal / stats.sleepDays) : 0;
  stats.diary = state.diary.length;
  stats.xp += stats.diary * 4;
  stats.bookPages = Number(state.book.readPages) || 0;
  stats.booksDone = state.book.history.length;
  stats.xp += Math.floor(stats.bookPages / 10) * 2 + stats.booksDone * 40;
  if (state.profile.name && state.profile.age && state.profile.heightCm) stats.xp += 15;
  stats.treinos = stats.academia + stats.casa + stats.corrida;
  return stats;
}
function levelInfo(xp) {
  let level = 1, floor = 0, next = 100;
  while (xp >= next) { level++; floor = next; next += Math.round(100 * Math.pow(level, 1.25)); }
  return { level, floor, next, percent: Math.min(100, Math.round((xp - floor) / (next - floor) * 100)) };
}
function achievements(stats) {
  const defs = [
    ["🌱", "Primeiro passo", "Concluir o primeiro bloco", stats.blocks >= 1],
    ["🎒", "Preparado", "Completar a preparação inicial", PREP_DEFAULTS.every(i => state.prepDone[i.id])],
    ["🏋️", "Primeiro treino", "Concluir 1 treino", stats.treinos >= 1],
    ["🔥", "10 treinos", "Acumular 10 treinos", stats.treinos >= 10],
    ["💪", "25 treinos", "Acumular 25 treinos", stats.treinos >= 25],
    ["🏆", "50 treinos", "Acumular 50 treinos", stats.treinos >= 50],
    ["📖", "Primeira leitura", "Concluir 1 sessão de leitura", stats.leitura >= 1],
    ["📚", "10 leituras", "Acumular 10 sessões de leitura", stats.leitura >= 10],
    ["🧠", "30 leituras", "Acumular 30 sessões de leitura", stats.leitura >= 30],
    ["🍽️", "Consciência alimentar", "Registrar 10 refeições", stats.meals >= 10],
    ["⚖️", "Acompanhando a evolução", "Registrar o peso 4 vezes", state.weights.length >= 4],
    ["📸", "Antes e depois", "Guardar 2 fotos de progresso", photosCache.length >= 2],
    ["🌤️", "Dia difícil vencido", "Usar uma versão mínima sem desistir", stats.minBlocks >= 1],
    ["🗓️", "30 dias ativos", "Acumular 30 dias com algum registro", stats.activeDays >= 30],
    ["⭐", "100 dias ativos", "Acumular 100 dias com algum registro", stats.activeDays >= 100],
    ["🧙", "Personagem criado", "Preencher nome, idade e altura na ficha", !!(state.profile.name && state.profile.age && state.profile.heightCm)],
    ["📕", "Leitor em progresso", "Ler 100 páginas do livro atual ou de livros anteriores", (Number(state.book.readPages)||0) + state.book.history.reduce((a,b)=>a+(Number(b.totalPages)||0),0) >= 100],
    ["🏅", "Livro concluído", "Terminar um livro inteiro", state.book.history.length >= 1],
    ["✍️", "Cronista", "Escrever 7 entradas no diário", state.diary.length >= 7],
    ["📓", "Diário vivo", "Escrever 30 entradas no diário", state.diary.length >= 30],
    ["💧", "Bem hidratado", "Bater a meta de água em 7 dias", stats.waterGoalDays >= 7],
    ["🧘", "Corpo solto", "Alongar em 10 dias", stats.stretchDays >= 10],
    ["🗣️", "Comunicador", "Fazer 10 práticas de persuasão", stats.persuasionDays >= 10],
    ["🗺️", "Estrategista", "Fazer 4 revisões semanais", stats.weeklyReviews >= 4]
  ];
  return defs.map(([medal, title, description, unlocked]) => ({ medal, title, description, unlocked }));
}
function estimateCalories(description, type, portionFactor = 1) {
  const text = description.toLowerCase();
  let total = 0; const found = [];
  for (const [food, kcal] of FOOD_TABLE) {
    const index = text.indexOf(food);
    if (index === -1) continue;
    if (found.some(f => f.food.includes(food) || food.includes(f.food))) continue;
    const before = text.slice(Math.max(0, index - 4), index);
    const qtyMatch = before.match(/(\d+)\s*$/);
    const qty = qtyMatch ? Math.min(6, Number(qtyMatch[1])) : 1;
    total += kcal * qty;
    found.push({ food, kcal: kcal * qty, qty });
  }
  if (!total) {
    const fallback = { "Café da manhã": 350, "Almoço": 650, "Lanche": 250, "Jantar": 600, "Outro": 300 };
    total = fallback[type] || 400;
    return { kcal: Math.round(total * portionFactor), explanation: "Não reconheci os alimentos, então usei uma média para esse tipo de refeição. Ajuste se quiser." };
  }
  const detail = found.map(f => `${f.qty > 1 ? f.qty + "× " : ""}${f.food} (~${f.kcal})`).join(", ");
  return { kcal: Math.round(total * portionFactor), explanation: `Estimativa por porções comuns: ${detail}. É uma aproximação, não precisa ser exata.` };
}
function mealsTotal(iso) { return (peekDay(iso).meals || []).reduce((sum, meal) => sum + Number(meal.kcal || 0), 0); }
function recentMealAverage() {
  const totals = [];
  for (let i = 0; i < 7; i++) {
    const iso = addDays(todayISO(), -i);
    if ((peekDay(iso).meals || []).length) totals.push(mealsTotal(iso));
  }
  return totals.length ? Math.round(totals.reduce((a, b) => a + b, 0) / totals.length) : 0;
}

/* IndexedDB: fotos ficam no aparelho, fora do localStorage. */
function openPhotoDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("minha-rotina-2027", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("photos", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function photoStore(mode, action) {
  const db = await openPhotoDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("photos", mode);
    const store = tx.objectStore("photos");
    const request = action(store);
    tx.oncomplete = () => { db.close(); resolve(request?.result); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
async function loadPhotos() {
  try {
    photosCache = (await photoStore("readonly", store => store.getAll()) || []).sort((a, b) => a.date.localeCompare(b.date));
  } catch { photosCache = []; }
  if (!compareBeforeId && photosCache[0]) compareBeforeId = photosCache[0].id;
  if (!compareAfterId && photosCache.length) compareAfterId = photosCache[photosCache.length - 1].id;
}
async function addPhoto(photo) { await photoStore("readwrite", store => store.put(photo)); await loadPhotos(); }
async function removePhoto(id) { await photoStore("readwrite", store => store.delete(id)); compareBeforeId = ""; compareAfterId = ""; await loadPhotos(); }
async function clearPhotos() { await photoStore("readwrite", store => store.clear()); photosCache = []; }
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 1000;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = reject;
    img.src = url;
  });
}

let toastTimer;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}
function celebrate(big = false) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = $("#confetti");
  const ctx = canvas.getContext("2d");
  canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio;
  const colors = ["#0a0a0a", "#ffffff", "#8a8a86", "#c9c9c6", "#3d3d3d"];
  const pieces = Array.from({ length: big ? 170 : 85 }, () => ({
    x: Math.random() * canvas.width, y: -30 - Math.random() * canvas.height * .35,
    w: (6 + Math.random() * 8) * devicePixelRatio, h: (9 + Math.random() * 12) * devicePixelRatio,
    vy: (2.4 + Math.random() * 3.6) * devicePixelRatio, vx: (-1.4 + Math.random() * 2.8) * devicePixelRatio,
    angle: Math.random() * Math.PI, spin: -.12 + Math.random() * .24,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
  const start = performance.now();
  function frame(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.x += p.vx; p.y += p.vy; p.angle += p.spin;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
    }
    if (now - start < (big ? 2800 : 1900)) requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(frame);
}


/* ===== Jogo: missões, ficha do personagem, livro e diário ===== */
function countInRange(fromIso, toIso, predicate) {
  let total = 0;
  for (let iso = fromIso; iso <= toIso; iso = addDays(iso, 1)) {
    if (predicate(iso, peekDay(iso))) total++;
  }
  return total;
}
function questList() {
  const today = todayISO();
  const monday = startOfWeek(today);
  const sunday = addDays(monday, 6);
  const todayBlocks = isPrepPhase(today)
    ? PREP_DEFAULTS.filter(i => state.prepDone[i.id]).length
    : routineFor(today).filter(b => peekDay(today).done[b.id]).length;
  const weekTreinos = countInRange(monday, sunday, iso => !isPrepPhase(iso) && routineFor(iso).some(b => ["academia","casa","corrida"].includes(b.type) && peekDay(iso).done[b.id]));
  const weekLeituras = countInRange(monday, sunday, iso => !isPrepPhase(iso) && routineFor(iso).some(b => b.type === "leitura" && peekDay(iso).done[b.id]));
  const weekActive = countInRange(monday, sunday, iso => {
    const d = peekDay(iso);
    const care = d.care || {};
    return Object.keys(d.done || {}).length || d.meals?.length || Object.keys(d.checkin || {}).length || waterMlOf(care) || care.stretch || care.persuasion || sleepMinutes(care);
  });
  const weekDiary = state.diary.filter(e => e.date >= monday && e.date <= sunday).length;
  const diaryToday = state.diary.some(e => e.date === today);
  const todayCare = peekDay(today).care;
  const weekStretch = countInRange(monday, sunday, iso => peekDay(iso).care.stretch);
  const weekReview = (state.weeklyReviews || []).some(r => r.weekStart === monday || (r.date >= monday && r.date <= sunday));
  return [
    { group: "Missões de hoje", icon: "⚔️", title: "Dar o primeiro passo", desc: "Concluir 1 bloco da missão do dia", progress: Math.min(1, todayBlocks), target: 1, xp: 10 },
    { group: "Missões de hoje", icon: "🧭", title: "Check-in do herói", desc: "Registrar energia, humor e sono", progress: Object.keys(peekDay(today).checkin || {}).length ? 1 : 0, target: 1, xp: 8 },
    { group: "Missões de hoje", icon: "🍎", title: "Combustível registrado", desc: "Anotar 1 refeição de hoje", progress: Math.min(1, peekDay(today).meals?.length || 0), target: 1, xp: 8 },
    { group: "Missões de hoje", icon: "✍️", title: "Página do diário", desc: "Escrever uma anotação de hoje", progress: diaryToday ? 1 : 0, target: 1, xp: 10 },
    { group: "Missões de hoje", icon: "💧", title: "Hidratação do herói", desc: `Beber ${formatLiters(waterGoalMl())} de água`, progress: Math.min(waterGoalMl(), waterMlOf(todayCare)), target: waterGoalMl(), progressLabel: `${formatLiters(Math.min(waterGoalMl(), waterMlOf(todayCare)))} de ${formatLiters(waterGoalMl())}`, xp: 10 },
    { group: "Missões de hoje", icon: "🍗", title: "Proteína no prato", desc: "Ter proteína em 2 refeições", progress: Math.min(2, proteinCount(today)), target: 2, xp: 10 },
    { group: "Missões de hoje", icon: "🗣️", title: "Prática de persuasão", desc: persuasionPractice(today), progress: todayCare.persuasion ? 1 : 0, target: 1, xp: 12 },
    { group: "Missões da semana", icon: "🏋️", title: "Semana forte", desc: "Treinar em 3 dias da semana", progress: Math.min(3, weekTreinos), target: 3, xp: 40 },
    { group: "Missões da semana", icon: "📚", title: "Mente afiada", desc: "Fazer 2 sessões de leitura na semana", progress: Math.min(2, weekLeituras), target: 2, xp: 30 },
    { group: "Missões da semana", icon: "🌟", title: "Constância lendária", desc: "Ter 5 dias ativos na semana", progress: Math.min(5, weekActive), target: 5, xp: 50 },
    { group: "Missões da semana", icon: "📓", title: "Cronista da semana", desc: "Escrever no diário em 3 dias", progress: Math.min(3, weekDiary), target: 3, xp: 30 },
    { group: "Missões da semana", icon: "🧘", title: "Mobilidade em dia", desc: "Alongar 5 minutos em 4 dias", progress: Math.min(4, weekStretch), target: 4, xp: 30 },
    { group: "Missões da semana", icon: "🗺️", title: "Revisão da semana", desc: "Reservar 10 minutos no domingo para revisar", progress: weekReview ? 1 : 0, target: 1, xp: 25 }
  ].map(q => ({ ...q, done: q.progress >= q.target, percent: Math.round(q.progress / q.target * 100) }));
}
function questBonusXp() { return questList().filter(q => q.done).reduce((sum, q) => sum + q.xp, 0); }
function totalXp() { return allStats().xp + questBonusXp(); }
function bmiInfo() {
  const kg = Number(String(state.profile.weightKg || latestWeight()?.kg || "").replace(",", "."));
  const cm = Number(String(state.profile.heightCm || "").replace(",", "."));
  if (!kg || !cm) return null;
  return (kg / Math.pow(cm / 100, 2)).toFixed(1).replace(".", ",");
}
function latestWeight() { return [...state.weights].sort((a,b) => b.date.localeCompare(a.date))[0] || null; }
function profileCard(compact = false) {
  const pr = state.profile;
  const bmi = bmiInfo();
  const avatar = pr.avatar ? `<img class="avatar-img" src="${pr.avatar}" alt="Foto do personagem">` : `<div class="avatar-fallback">🧙</div>`;
  if (compact) return `<section class="card hud-card"><div class="hud-top">${avatar}
    <div class="hud-main"><strong>${escapeHTML(pr.name || "Seu personagem")}</strong>
    <small>${escapeHTML(pr.title || "Aventureiro da Constância")}${pr.age ? ` • ${escapeHTML(pr.age)} anos` : ""}${pr.heightCm ? ` • ${escapeHTML(pr.heightCm)} cm` : ""}</small></div>
    <button class="small-button" data-action="go-evolution">Editar ficha</button></div></section>`;
  return `<section class="card"><p class="eyebrow">FICHA DO PERSONAGEM</p><h2>Quem está nessa jornada? 🧙</h2>
    <div class="hud-top" style="margin-bottom:14px">${avatar}<div class="hud-main">
      <strong>${escapeHTML(pr.name || "Seu personagem")}</strong>
      <small>${escapeHTML(pr.title || "Aventureiro da Constância")}</small>
      ${bmi && pr.showBmi ? `<small>IMC atual: ${bmi} — só um número de referência, sem julgamento. O que importa é a tendência e como você se sente.</small>` : ""}
    </div></div>
    <form id="profile-form"><div class="form-grid">
      <label class="field">Nome ou apelido<input name="name" value="${escapeHTML(pr.name)}" placeholder="Como quer ser chamado?"></label>
      <label class="field">Idade<input name="age" inputmode="numeric" value="${escapeHTML(pr.age)}" placeholder="Ex.: 30"></label>
      <label class="field">Altura (cm)<input name="heightCm" inputmode="decimal" value="${escapeHTML(pr.heightCm)}" placeholder="Ex.: 175"></label>
      <label class="field">Peso atual (kg)<input name="weightKg" inputmode="decimal" value="${escapeHTML(pr.weightKg || latestWeight()?.kg || "")}" placeholder="Ex.: 84,5"></label>
      <label class="field">Título / classe<input name="title" value="${escapeHTML(pr.title)}" placeholder="Ex.: Guerreiro da Constância"></label>
      <label class="field">Objetivo<input name="goal" value="${escapeHTML(pr.goal)}" placeholder="Ex.: condicionamento e saúde"></label>
      <label class="field full">Características e pontos fortes<textarea name="traits" placeholder="Ex.: gosto de correr, sou persistente quando vejo progresso, prefiro treinar com música...">${escapeHTML(pr.traits)}</textarea></label>
      <label class="field">Foto/avatar (opcional)<input type="file" name="avatar" accept="image/*"></label>
      <label class="check-item"><input type="checkbox" name="showBmi" ${pr.showBmi ? "checked" : ""}><span>Mostrar IMC na ficha</span></label>
    </div><button class="primary-button" style="margin-top:12px">Salvar ficha ✨</button></form></section>`;
}
function bookInfo() {
  const total = Number(state.book.totalPages) || 0;
  const read = Math.min(total || Infinity, Number(state.book.readPages) || 0);
  const percent = total ? Math.round(read / total * 100) : 0;
  const remaining = total ? Math.max(0, total - read) : 0;
  const sessions = remaining ? Math.ceil(remaining / 12) : 0;
  return { total, read, percent, remaining, sessions };
}
function bookCard() {
  const b = state.book; const info = bookInfo();
  return `<section class="card"><p class="eyebrow">MISSÃO DE LEITURA</p><h2>📖 Livro atual</h2>
    ${b.title ? `<p style="margin:0 0 4px"><strong>${escapeHTML(b.title)}</strong>${b.author ? ` <span class="muted">— ${escapeHTML(b.author)}</span>` : ""}</p>
    <div class="bar xp-bar" style="margin:10px 0"><i style="width:${info.percent}%"></i></div>
    <p class="muted" style="margin:0">${info.read} de ${info.total || "?"} páginas • <strong>${info.percent}%</strong>${info.remaining ? ` • faltam ${info.remaining} páginas (umas ${info.sessions} sessões de leitura)` : " • livro concluído! 🎉"}</p>
    <div class="actions" style="margin-top:12px">
      <button class="small-button" data-action="book-pages" data-delta="-5">−5 pág.</button>
      <button class="small-button" data-action="book-pages" data-delta="5">+5 pág.</button>
      <button class="small-button" data-action="book-pages" data-delta="10">+10 pág.</button>
      <button class="small-button" data-action="book-pages" data-delta="20">+20 pág.</button>
      ${info.total && info.read >= info.total ? `<button class="primary-button" data-action="finish-book">Concluir livro 🏅</button>` : ""}
    </div>` : `<p class="muted">Escolha o livro da vez e acompanhe as páginas como uma barra de progresso do jogo.</p>`}
    <form id="book-form" style="margin-top:14px"><div class="form-grid">
      <label class="field">Título do livro<input name="title" value="${escapeHTML(b.title)}" placeholder="Ex.: Como Fazer Amigos e Influenciar Pessoas"></label>
      <label class="field">Autor (opcional)<input name="author" value="${escapeHTML(b.author)}" placeholder="Ex.: Dale Carnegie"></label>
      <label class="field">Total de páginas<input name="totalPages" inputmode="numeric" value="${escapeHTML(b.totalPages)}" placeholder="Ex.: 320"></label>
      <label class="field">Páginas já lidas<input name="readPages" inputmode="numeric" value="${Number(b.readPages) || 0}"></label>
    </div><button class="primary-button" style="margin-top:12px">Salvar livro</button></form>
    ${b.history.length ? `<h3 style="margin-top:18px">Livros concluídos 🏆</h3><div class="simple-list">${[...b.history].reverse().map(h => `<div class="simple-row"><div><strong>${escapeHTML(h.title)}</strong><small>${escapeHTML(h.author || "")}${h.totalPages ? ` • ${h.totalPages} páginas` : ""} • concluído em ${formatShort(h.finishedAt)}</small></div><span>🏅</span></div>`).join("")}</div>` : ""}
  </section>`;
}
function questsCard() {
  const quests = questList();
  const groups = [...new Set(quests.map(q => q.group))];
  return groups.map(group => `<section class="card"><p class="eyebrow">${group.toUpperCase()}</p>
    <div class="quest-list">${quests.filter(q => q.group === group).map(q => `<article class="quest ${q.done ? "done" : ""}">
      <div class="quest-icon">${q.done ? "✅" : q.icon}</div>
      <div class="quest-main"><div class="quest-head"><strong>${q.title}</strong><span class="xp-pill">+${q.xp} XP</span></div>
      <small class="muted">${q.desc} • ${q.progressLabel || `${q.progress}/${q.target}`}</small>
      <div class="bar" style="margin-top:7px"><i style="width:${q.percent}%"></i></div></div></article>`).join("")}</div></section>`).join("");
}
function renderDiary() {
  const query = diarySearch.trim().toLowerCase();
  const entries = [...state.diary].sort((a,b) => b.date.localeCompare(a.date) || String(b.createdAt||"").localeCompare(String(a.createdAt||"")))
    .filter(e => !query || e.text.toLowerCase().includes(query));
  const editing = state.diary.find(e => e.id === editingDiaryId);
  app.innerHTML = `${levelCard()}
    <section class="card"><p class="eyebrow">DIÁRIO DE BORDO</p><h2>${editing ? "Editar anotação ✍️" : "Como foi o dia? ✍️"}</h2>
      <p class="muted">Poucos toques: escreva o que aconteceu, uma ideia, uma vitória pequena ou algo pra lembrar amanhã.</p>
      <form id="diary-form"><div class="form-grid">
        <label class="field">Data<input type="date" name="date" value="${editing?.date || todayISO()}" required></label>
        <label class="field">Humor do dia<select name="mood">
          ${["", "😄 Ótimo", "🙂 Bom", "😐 Normal", "😕 Difícil", "😴 Cansado"].map(m => `<option value="${m}" ${editing?.mood === m ? "selected" : ""}>${m || "Não registrar"}</option>`).join("")}
        </select></label>
        <label class="field full">Anotação<textarea name="text" required placeholder="Hoje eu...">${escapeHTML(editing?.text || "")}</textarea></label>
      </div><div class="actions" style="margin-top:12px">
        <button class="primary-button">${editing ? "Salvar edição" : "Guardar no diário +4 XP"}</button>
        ${editing ? `<button class="secondary-button" type="button" data-action="cancel-diary-edit">Cancelar</button>` : ""}
      </div></form></section>
    <section class="card"><h2>Suas anotações 📓</h2>
      <label class="field">Buscar no diário<input id="diary-search" value="${escapeHTML(diarySearch)}" placeholder="Ex.: academia, ideia, família..."></label>
      <div class="simple-list">${entries.length ? entries.map(e => `<article class="diary-entry">
        <div class="quest-head"><strong style="text-transform:capitalize">${formatDate(e.date, { weekday: "short", day: "2-digit", month: "short" })}</strong><span>${escapeHTML(e.mood || "")}</span></div>
        <p>${escapeHTML(e.text).replace(/\n/g, "<br>")}</p>
        <div class="actions"><button class="small-button" data-action="edit-diary" data-id="${e.id}">Editar</button>
        <button class="small-button" data-action="delete-diary" data-id="${e.id}">Excluir</button></div></article>`).join("")
        : `<div class="empty">${query ? "Nada encontrado com essa busca." : "Seu diário começa com a primeira anotação. 🌱"}</div>`}</div>
    </section>`;
  bindDiary();
}
function bindDiary() {
  bindCommon();
  $("#diary-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    if (!data.text.trim()) return;
    if (editingDiaryId) {
      const entry = state.diary.find(e => e.id === editingDiaryId);
      if (entry) Object.assign(entry, { date: data.date, mood: data.mood, text: data.text.trim() });
      editingDiaryId = "";
      toast("Anotação atualizada. ✍️");
    } else {
      state.diary.push({ id: uid(), date: data.date, mood: data.mood, text: data.text.trim(), createdAt: new Date().toISOString() });
      celebrate(false); toast("Diário atualizado. +4 XP ✍️");
    }
    saveState(); renderDiary();
  });
  $("#diary-search")?.addEventListener("input", event => {
    diarySearch = event.target.value;
    const pos = event.target.selectionStart;
    renderDiary();
    const input = $("#diary-search"); input.focus(); input.setSelectionRange(pos, pos);
  });
  $$("[data-action='edit-diary']").forEach(b => b.addEventListener("click", () => { editingDiaryId = b.dataset.id; renderDiary(); }));
  $("[data-action='cancel-diary-edit']")?.addEventListener("click", () => { editingDiaryId = ""; renderDiary(); });
  $$("[data-action='delete-diary']").forEach(b => b.addEventListener("click", () => {
    if (!confirm("Excluir esta anotação do diário?")) return;
    state.diary = state.diary.filter(e => e.id !== b.dataset.id);
    if (editingDiaryId === b.dataset.id) editingDiaryId = "";
    saveState(); renderDiary();
  }));
}
function bindBook() {
  $("#book-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    const total = Math.max(0, Number(data.totalPages) || 0);
    state.book = { ...state.book, title: data.title.trim(), author: data.author.trim(), totalPages: total || "",
      readPages: Math.max(0, Math.min(total || Infinity, Number(data.readPages) || 0)),
      startedAt: state.book.startedAt || todayISO() };
    saveState(); celebrate(false); toast("Livro salvo. Boa leitura! 📖"); render();
  });
  $$("[data-action='book-pages']").forEach(b => b.addEventListener("click", () => {
    const info = bookInfo();
    state.book.readPages = Math.max(0, Math.min(info.total || Infinity, info.read + Number(b.dataset.delta)));
    saveState();
    if (info.total && state.book.readPages >= info.total) { celebrate(true); toast("Você chegou ao fim do livro! Toque em concluir. 🏅"); }
    else toast(`Progresso salvo: ${state.book.readPages} páginas. 📖`);
    render();
  }));
  $("[data-action='finish-book']")?.addEventListener("click", () => {
    if (!state.book.title) return;
    state.book.history.push({ title: state.book.title, author: state.book.author, totalPages: state.book.totalPages, finishedAt: todayISO() });
    state.book = { ...state.book, title: "", author: "", totalPages: "", readPages: 0, startedAt: "" };
    saveState(); celebrate(true); toast("Livro concluído e guardado no seu hall da fama! 🏆 +40 XP"); render();
  });
}

function levelCard() {
  const stats = allStats();
  const xp = stats.xp + questBonusXp();
  const level = levelInfo(xp);
  const stars = Math.floor(xp / 50);
  const pr = state.profile;
  const avatar = pr.avatar ? `<img class="avatar-img" src="${pr.avatar}" alt="Foto do personagem">` : `<div class="avatar-fallback">🧙</div>`;
  return `<section class="card hud-card">
    <div class="hud-top">${avatar}
      <div class="hud-main"><strong>${escapeHTML(pr.name || "Seu personagem")} <span class="level-chip">Nv ${level.level}</span></strong>
      <small>${escapeHTML(pr.title || "Aventureiro da Constância")}</small></div>
      <div class="hud-coins"><span title="Estrelas de constância">⭐ ${stars}</span><span title="Dias ativos">🔥 ${stats.activeDays}</span></div>
    </div>
    <div class="bar xp-bar" style="margin-top:13px"><i style="width:${level.percent}%"></i></div>
    <small class="muted">${xp} XP • faltam ${level.next - xp} XP para o nível ${level.level + 1}. Seu progresso nunca volta a zero.</small>
  </section>`;
}
function missionCard(iso) {
  const info = missionInfo(iso);
  const circumference = 2 * Math.PI * 54;
  const offset = circumference * (1 - info.percent / 100);
  const prep = isPrepPhase(iso);
  const daysToStart = Math.ceil((parseISO(state.settings.startDate) - parseISO(todayISO())) / 86400000);
  const title = prep ? "Missão: preparar o começo" : "Missão do dia";
  const message = info.percent === 100
    ? "Missão concluída. Orgulho define! 🎉"
    : prep
      ? `A rotina começa em ${formatShort(state.settings.startDate)}${daysToStart > 0 ? ` — faltam ${daysToStart} dia${daysToStart === 1 ? "" : "s"}` : ""}. Prepare sem pressa.`
      : `Você concluiu ${info.done} de ${info.total}. Um passo de cada vez.`;
  return `<section class="card hero">
    <p class="eyebrow">${title.toUpperCase()}</p>
    <div class="mission-layout">
      <div class="ring-wrap">
        <svg class="progress-ring" viewBox="0 0 132 132" role="img" aria-label="${info.percent}% da missão concluída">
          <circle class="track" cx="66" cy="66" r="54"></circle>
          <circle class="value" cx="66" cy="66" r="54" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"></circle>
        </svg>
        <div class="ring-label"><strong>${info.percent}%</strong><span>concluído</span></div>
      </div>
      <div>
        <h2>${info.percent === 100 ? "Dia vencido! 🏆" : "Você consegue 💜"}</h2>
        <p class="muted" style="margin:0">${message}</p>
        ${info.missing.length ? `<p style="margin:14px 0 0;font-weight:900">Ainda falta:</p><ul class="missing-list">${info.missing.slice(0, 5).map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>` : ""}
      </div>
    </div>
  </section>`;
}
function detailFields(blockItem, detail = {}) {
  if (blockItem.type === "academia") return `<div class="form-grid">
    <label class="field">Exercício<input name="exercicio" value="${escapeHTML(detail.exercicio || "")}" placeholder="Ex.: leg press"></label>
    <label class="field">Carga / séries<input name="carga" value="${escapeHTML(detail.carga || "")}" placeholder="Ex.: 40 kg, 3×10"></label>
    <label class="field full">Como foi?<input name="nota" value="${escapeHTML(detail.nota || "")}" placeholder="Esforço, dor, sensação..."></label></div>`;
  if (blockItem.type === "casa") return `<div class="form-grid">
    <label class="field">Exercícios feitos<input name="exercicio" value="${escapeHTML(detail.exercicio || "")}" placeholder="Ex.: agachamento, flexão na parede"></label>
    <label class="field">Séries / repetições<input name="carga" value="${escapeHTML(detail.carga || "")}" placeholder="Ex.: 2 séries leves"></label>
    <label class="field full">Como foi?<input name="nota" value="${escapeHTML(detail.nota || "")}" placeholder="Esforço, dor, sensação..."></label></div>`;
  if (blockItem.type === "corrida") return `<div class="form-grid">
    <label class="field">Distância (km)<input name="distancia" inputmode="decimal" value="${escapeHTML(detail.distancia || "")}" placeholder="Ex.: 2,5"></label>
    <label class="field">Tempo<input name="tempo" value="${escapeHTML(detail.tempo || "")}" placeholder="Ex.: 28 min"></label>
    <label class="field full">Como foi?<input name="nota" value="${escapeHTML(detail.nota || "")}" placeholder="Ritmo, respiração, sensação..."></label></div>`;
  if (blockItem.type === "leitura") return `<div class="form-grid">
    <label class="field">Livro<input name="livro" value="${escapeHTML(detail.livro || state.book.title || "")}" placeholder="Nome do livro"></label>
    <label class="field">Páginas<input name="paginas" value="${escapeHTML(detail.paginas || "")}" placeholder="Ex.: 32–48"></label>
    <label class="field full">Ideia principal e aplicação<textarea name="ideia" placeholder="3 ideias e 1 forma de aplicar">${escapeHTML(detail.ideia || "")}</textarea></label></div>`;
  return "";
}
function blockCard(iso, blockItem) {
  const d = peekDay(iso);
  const status = d.done[blockItem.id];
  const detail = d.details[blockItem.id] || {};
  const hasDetail = ["academia", "casa", "corrida", "leitura"].includes(blockItem.type);
  return `<article class="block ${status || ""}">
    <div class="block-icon" aria-hidden="true">${blockItem.icon}</div>
    <div>
      <div class="block-head"><h3>${escapeHTML(blockItem.title)}</h3><span class="block-time">${escapeHTML(blockItem.time)}</span></div>
      <p>${escapeHTML(hardMode && blockItem.min && !status ? "Versão mínima: " + blockItem.min : blockItem.description)}</p>
      ${blockItem.exercises && !(hardMode && !status) ? `<ul class="exercise-list">${blockItem.exercises.map(item => `<li>${escapeHTML(item)}</li>`).join("")}</ul>` : ""}
      ${blockItem.gymLocked ? `<div class="gym-locked"><strong>🔒 Próximo capítulo: academia</strong>
        <span>Enquanto a matrícula não vem, o treino em casa vale o mesmo XP. Sem cobrança — quando se matricular, marque aqui e a missão vira academia.</span>
        <button class="secondary-button" data-action="toggle-gym-enrolled">Já me matriculei na academia ✓</button></div>` : ""}
      <div class="actions">
        ${blockItem.optional ? `<span class="pill">Opcional</span>` : ""}
        ${!blockItem.mission ? `<span class="pill">Contexto do dia</span>` : ""}
        ${status === "done" ? `<span class="pill good">✓ Concluído</span>` : status === "min" ? `<span class="pill warn">✓ Versão mínima feita</span>` : ""}
      </div>
      <div class="actions" style="margin-top:11px">
        ${status
          ? `<button class="secondary-button" data-action="undo-block" data-block="${blockItem.id}">Desfazer</button>`
          : `<button class="primary-button" data-action="complete-block" data-block="${blockItem.id}" data-mode="${hardMode && blockItem.min ? "min" : "done"}">${hardMode && blockItem.min ? "Fiz a versão mínima ✓" : "Concluir ✓"}</button>
             ${blockItem.min && !hardMode ? `<button class="secondary-button" data-action="complete-block" data-block="${blockItem.id}" data-mode="min">Versão mínima</button>` : ""}`}
      </div>
      ${hasDetail ? `<details ${Object.keys(detail).length ? "open" : ""}><summary>Registrar detalhes</summary>
        <form class="detail-form" data-detail-form="${blockItem.id}">${detailFields(blockItem, detail)}
        <button class="secondary-button" style="margin-top:11px">Salvar detalhes</button></form></details>` : ""}
    </div>
  </article>`;
}
function careCard(iso) {
  const care = peekDay(iso).care;
  const goalMl = waterGoalMl();
  const waterMl = waterMlOf(care);
  const slept = sleepMinutes(care);
  return `<section class="card care-card"><p class="eyebrow">CUIDADOS DO DIA</p><h2>Pequenos cuidados, grande constância 🌱</h2>
    <div class="care-list">
      <div class="care-row water-row">
        <div class="water-head">
          <strong>💧 Água</strong>
          <span class="water-amount">${formatLiters(waterMl)}<small> de ${formatLiters(goalMl)}</small></span>
        </div>
        <span class="bar water-bar"><i style="width:${Math.min(100, Math.round(waterMl / goalMl * 100))}%"></i></span>
        <div class="water-buttons">
          <button class="small-button water-step" data-action="water-change" data-delta="-250" aria-label="Tirar 250 ml de água">−250 ml</button>
          <button class="small-button water-step" data-action="water-change" data-delta="250" aria-label="Adicionar 250 ml de água">+250 ml</button>
          <button class="small-button water-step" data-action="water-change" data-delta="500" aria-label="Adicionar 500 ml de água">+500 ml</button>
        </div>
        <div class="water-foot">
          <span>${waterMl >= goalMl ? "Meta batida! 🎉" : `Faltam ${formatLiters(goalMl - waterMl)}`}</span>
          <label class="water-goal">meta <input id="water-goal" type="number" min="0.25" max="5" step="0.25" inputmode="decimal" value="${waterGoalLiters()}" aria-label="Meta diária de água em litros"> L</label>
        </div>
      </div>
      <div class="care-row">
        <div class="care-main"><strong>🌙 Sono</strong><small>${slept ? `Você dormiu ${formatDuration(slept)}. Só um registro, sem julgamento.` : "Que horas dormiu e acordou?"}</small></div>
        <div class="sleep-inputs">
          <label>dormi<input type="time" data-sleep="sleepStart" value="${escapeHTML(care.sleepStart || "")}"></label>
          <label>acordei<input type="time" data-sleep="sleepEnd" value="${escapeHTML(care.sleepEnd || "")}"></label>
        </div>
      </div>
      <div class="care-row">
        <div class="care-main"><strong>🧘 Alongamento</strong><small>5 minutinhos de mobilidade, do seu jeito.</small></div>
        <button class="${care.stretch ? "primary-button" : "secondary-button"} care-toggle" data-action="toggle-care" data-care="stretch" aria-pressed="${!!care.stretch}">${care.stretch ? "Feito ✓" : "Fiz 5 min"}</button>
      </div>
      <div class="care-row">
        <div class="care-main"><strong>🗣️ Persuasão do dia</strong><small>${escapeHTML(persuasionPractice(iso))}</small></div>
        <button class="${care.persuasion ? "primary-button" : "secondary-button"} care-toggle" data-action="toggle-care" data-care="persuasion" aria-pressed="${!!care.persuasion}">${care.persuasion ? "Feita ✓" : "Pratiquei"}</button>
      </div>
    </div></section>`;
}
function currentWeekReview() {
  const monday = startOfWeek(todayISO());
  return (state.weeklyReviews || []).find(r => r.weekStart === monday);
}
function weeklyReviewCard(openByDefault = false) {
  const review = currentWeekReview();
  const isSunday = parseISO(todayISO()).getDay() === 0;
  return `<section class="card"><p class="eyebrow">REVISÃO SEMANAL</p><h2>🗺️ Ritual de domingo, 10 minutos</h2>
    <p class="muted">${review ? "Revisão desta semana guardada. Pode ajustar quando quiser, sem cobrança." : isSunday ? "Hoje é domingo: olhe a semana com carinho e escolha o foco da próxima." : "O ritual é no domingo, mas se esquecer, vale fazer em outro dia."}</p>
    <details ${openByDefault || isSunday || review ? "open" : ""}><summary>${review ? "Ver ou ajustar a revisão" : "Fazer a revisão"}</summary>
      <form id="weekly-review-form" style="margin-top:12px"><div class="form-grid">
        <label class="field full">O que funcionou?<input name="worked" value="${escapeHTML(review?.worked || "")}" placeholder="Ex.: treinei de manhã e rendeu mais"></label>
        <label class="field full">O que ajustar?<input name="adjust" value="${escapeHTML(review?.adjust || "")}" placeholder="Ex.: deixar a roupa pronta na véspera"></label>
        <label class="field full">Foco da semana<input name="focus" value="${escapeHTML(review?.focus || "")}" placeholder="Ex.: não pular a corrida de sábado"></label>
      </div><button class="primary-button" style="margin-top:12px">Guardar revisão +20 XP</button></form>
    </details></section>`;
}
function sleepHistoryCard() {
  const entries = Object.entries(state.days)
    .map(([iso, d]) => ({ iso, minutes: sleepMinutes(d.care || {}), care: d.care || {} }))
    .filter(e => e.minutes)
    .sort((a, b) => b.iso.localeCompare(a.iso));
  if (!entries.length) return "";
  const recent = entries.slice(0, 7);
  const average = Math.round(recent.reduce((sum, e) => sum + e.minutes, 0) / recent.length);
  return `<section class="card"><p class="eyebrow">SONO RECENTE</p><h2>🌙 Média de ${formatDuration(average)}</h2>
    <p class="muted">Nos últimos ${recent.length} registro${recent.length === 1 ? "" : "s"}. Só para perceber padrões, sem nota nem culpa.</p>
    <div class="simple-list">${recent.map(e => `<div class="simple-row"><div><strong>${formatDuration(e.minutes)}</strong>
      <small>${formatShort(e.iso)} • ${escapeHTML(e.care.sleepStart)} → ${escapeHTML(e.care.sleepEnd)}</small></div><span>🌙</span></div>`).join("")}</div></section>`;
}
function reviewHistoryCard() {
  const reviews = [...(state.weeklyReviews || [])].sort((a, b) => b.date.localeCompare(a.date));
  if (!reviews.length) return "";
  return `<section class="card"><h2>Revisões anteriores 🗺️</h2>
    <div class="simple-list">${reviews.slice(0, 8).map(r => `<article class="diary-entry">
      <div class="quest-head"><strong>Semana de ${formatShort(r.weekStart || r.date)}</strong><span>${formatShort(r.date)}</span></div>
      ${r.worked ? `<p><strong>Funcionou:</strong> ${escapeHTML(r.worked)}</p>` : ""}
      ${r.adjust ? `<p><strong>Ajustar:</strong> ${escapeHTML(r.adjust)}</p>` : ""}
      ${r.focus ? `<p><strong>Foco:</strong> ${escapeHTML(r.focus)}</p>` : ""}
    </article>`).join("")}</div></section>`;
}
function checkinCard(iso) {
  const checkin = peekDay(iso).checkin || {};
  const row = (key, label, icon) => `<div class="range-row"><span>${icon} ${label}</span>
    <input type="range" min="1" max="5" step="1" value="${checkin[key] || 3}" data-checkin="${key}" aria-label="${label} de 1 a 5">
    <strong id="checkin-${key}-value">${checkin[key] || 3}/5</strong></div>`;
  return `<section class="card"><p class="eyebrow">CHECK-IN RÁPIDO</p><h2>Como você está hoje?</h2>
    <p class="muted">Sem julgamento: isso ajuda a perceber padrões ao longo do ano.</p>
    <div class="checkin">${row("energia", "Energia", "⚡")}${row("humor", "Humor", "🙂")}${row("sono", "Sono", "🌙")}</div>
    <button class="secondary-button" data-action="save-checkin" style="margin-top:15px">Salvar check-in</button></section>`;
}
function foodCard(iso) {
  const meals = peekDay(iso).meals || [];
  const total = mealsTotal(iso);
  const reference = Number(state.settings.calorieReference) || 2200;
  const percent = Math.min(100, Math.round(total / reference * 100));
  const protein = meals.filter(meal => meal.protein).length;
  return `<section class="card"><p class="eyebrow">ALIMENTAÇÃO</p><h2>O que você comeu?</h2>
    <p class="muted">Escreva de forma simples. A estimativa usa porções comuns e pode ser ajustada — consciência vale mais que precisão.</p>
    <div class="grid three">
      <div class="stat"><strong>~${total}</strong><span>kcal hoje</span></div>
      <div class="stat"><strong>${percent}%</strong><span>da referência</span></div>
      <div class="stat"><strong>${recentMealAverage() ? "~" + recentMealAverage() : "—"}</strong><span>média recente</span></div>
    </div>
    <div class="bar" style="margin:14px 0"><i style="width:${percent}%"></i></div>
    <p class="muted" style="margin:0 0 10px">🍗 Proteína em <strong>${protein} de ${meals.length}</strong> refeições hoje. Toque no 🍗 de uma refeição para marcar ou desmarcar.</p>
    <label class="check-item protein-next"><input type="checkbox" id="meal-protein-next"><span>Próxima refeição teve proteína</span></label>
    <div class="actions" style="margin-top:10px">${MEAL_SHORTCUTS.map(s => `<button class="small-button" data-action="meal-shortcut" data-type="${s.type}" data-label="${s.label}" data-kcal="${s.kcal}">+ ${s.label} ~${s.kcal}</button>`).join("")}</div>
    <form id="meal-form" style="margin-top:16px"><div class="form-grid">
      <label class="field">Refeição<select name="type"><option>Café da manhã</option><option selected>Almoço</option><option>Lanche</option><option>Jantar</option><option>Outro</option></select></label>
      <label class="field">Porção<select name="portion"><option value="0.75">Pequena</option><option value="1" selected>Normal</option><option value="1.35">Grande</option></select></label>
      <label class="field full">O que comeu?<input name="description" required placeholder="Ex.: arroz, feijão, frango grelhado e salada"></label>
      <label class="field">Calorias aproximadas<input name="kcal" inputmode="numeric" placeholder="Toque em estimar"></label>
      <div class="field"><span>&nbsp;</span><button class="secondary-button" type="button" data-action="estimate-meal">Estimar calorias ✨</button></div>
      <label class="check-item"><input type="checkbox" name="protein"><span>Teve proteína 🍗</span></label>
    </div><p id="meal-estimate-note" class="muted"></p>
    <button class="primary-button">Adicionar refeição</button></form>
    <div class="meal-list">${meals.length ? meals.map(meal => `<div class="meal"><div><strong>${escapeHTML(meal.description)}</strong><small>${escapeHTML(meal.type)}</small></div>
      <span class="kcal">~${meal.kcal} kcal</span>
      <button class="protein-toggle ${meal.protein ? "on" : ""}" data-action="toggle-protein" data-id="${meal.id}" aria-pressed="${!!meal.protein}" aria-label="${meal.protein ? "Desmarcar" : "Marcar"} proteína nesta refeição" title="Teve proteína?">🍗</button>
      <button class="delete-button" data-action="delete-meal" data-id="${meal.id}" aria-label="Apagar refeição">×</button></div>`).join("") : `<div class="empty">Nenhuma refeição registrada neste dia.</div>`}</div>
  </section>`;
}
function whyCard() {
  return `<section class="card"><p class="eyebrow">SEU PORQUÊ</p><h2>Por que você começou? 💜</h2>
    <p class="muted">Escreva com suas palavras. Nos dias de vontade de desistir, volte aqui e releia.</p>
    <form id="why-form"><label class="field">Meu motivo<textarea name="why" placeholder="Ex.: quero ter energia, saúde e orgulho de mim no fim de 2027.">${escapeHTML(state.settings.why)}</textarea></label>
    <button class="primary-button" style="margin-top:11px">Salvar meu porquê</button></form></section>`;
}
function eveningPrepCard(iso) {
  const tomorrow = routineFor(addDays(iso, 1));
  const hasGymTomorrow = !isPrepPhase(addDays(iso, 1)) && tomorrow.some(b => b.type === "academia");
  const hasHomeTomorrow = !isPrepPhase(addDays(iso, 1)) && tomorrow.some(b => b.type === "casa");
  const doneMap = peekDay(iso).eveningPrep || {};
  return `<section class="card"><p class="eyebrow">PREPARAÇÃO DA VÉSPERA</p><h2>${hasGymTomorrow ? "Amanhã tem academia 🎒" : hasHomeTomorrow ? "Amanhã tem treino em casa 🏠" : "Deixe amanhã mais fácil"}</h2>
    <p class="muted">${hasGymTomorrow || hasHomeTomorrow ? "Separe agora e acorde sem pensar." : "Use quando quiser preparar roupa, mochila ou o livro."}</p>
    <div class="check-list">${state.settings.eveningPrepItems.map((item, index) => `<label class="check-item ${doneMap[index] ? "done" : ""}">
      <input type="checkbox" data-evening-prep="${index}" ${doneMap[index] ? "checked" : ""}><span>${escapeHTML(item)}</span></label>`).join("")}</div>
    <form id="prep-item-form" class="actions" style="margin-top:12px"><input name="item" placeholder="Adicionar item..." style="flex:1;min-width:180px"><button class="secondary-button">Adicionar</button></form>
  </section>`;
}
function renderToday() {
  const iso = selectedDate;
  const prep = isPrepPhase(iso);
  const blocks = prep ? [] : routineFor(iso);
  const next = blocks.find(b => b.mission && !b.optional && !peekDay(iso).done[b.id]);
  app.innerHTML = `
    <section class="card date-nav">
      <button data-action="change-date" data-days="-1" aria-label="Dia anterior">‹</button>
      <div class="date-title"><strong>${formatDate(iso)}</strong><span>${iso === todayISO() ? "Hoje" : formatShort(iso)}</span></div>
      <button data-action="change-date" data-days="1" aria-label="Próximo dia">›</button>
    </section>
    ${iso !== todayISO() ? `<div style="text-align:center"><button class="small-button" data-action="go-today">Voltar para hoje</button></div>` : ""}
    ${missionCard(iso)}
    ${levelCard()}
    ${prep ? `<section class="card"><p class="eyebrow">ANTES DE COMEÇAR</p><h2>Preparação com calma 🌱</h2>
      <p class="muted">A rotina começa em ${formatDate(state.settings.startDate)}. Até lá, sua única missão é deixar tudo pronto.</p>
      <div class="check-list">${PREP_DEFAULTS.map(item => `<label class="check-item ${state.prepDone[item.id] ? "done" : ""}">
        <input type="checkbox" data-prep="${item.id}" ${state.prepDone[item.id] ? "checked" : ""}><span>${item.label}</span></label>`).join("")}</div></section>`
    : `<section class="card"><div class="switch-row"><div><p class="eyebrow">MODO DIA DIFÍCIL</p><h2>Hoje está puxado?</h2>
        <p class="muted" style="margin:0">Ative e faça só a versão mínima. Ela conta como vitória.</p></div>
        <label class="switch"><input type="checkbox" id="hard-mode" ${hardMode ? "checked" : ""}><span></span></label></div>
        ${next ? `<p class="privacy-note">👉 <strong>Próximo passo:</strong> ${next.time} — ${escapeHTML(next.title)}</p>` : `<p class="privacy-note">🏆 Todos os passos principais foram concluídos.</p>`}
      </section>
      <section class="card"><p class="eyebrow">LINHA DO TEMPO</p><h2>Seu dia, passo a passo</h2>
      <div class="timeline">${blocks.map(b => blockCard(iso, b)).join("")}</div></section>`}
    ${careCard(iso)}
    ${parseISO(iso).getDay() === 0 ? weeklyReviewCard(true) : ""}
    ${state.book.title ? bookCard() : ""}
    ${checkinCard(iso)}
    ${foodCard(iso)}
    ${eveningPrepCard(iso)}
    ${whyCard()}`;
  bindToday();
}

function startOfWeek(iso) {
  const date = parseISO(iso);
  const mondayOffset = (date.getDay() + 6) % 7;
  return addDays(iso, -mondayOffset);
}
function renderWeek() {
  const monday = startOfWeek(selectedDate);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const names = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
  app.innerHTML = `<section class="card"><p class="eyebrow">VISÃO DA SEMANA</p><h2>Semana de ${formatShort(monday)}</h2>
    <p class="muted">Toque em um dia para abrir a missão dele. Treino seg/qua/sex (em casa até a matrícula, depois academia), corrida ter/sáb e leitura ao longo da semana.</p>
    <div class="actions"><button class="small-button" data-action="change-week" data-days="-7">‹ Semana anterior</button>
    <button class="small-button" data-action="change-week" data-days="7">Próxima semana ›</button></div></section>
    <section class="week-grid">${days.map((iso, i) => {
      const info = missionInfo(iso);
      const highlights = isPrepPhase(iso) ? "Preparação" : routineFor(iso).filter(b => ["academia", "casa", "corrida", "leitura"].includes(b.type)).map(b => `${b.icon} ${b.title.split("—")[0].trim()}`).join(" • ");
      return `<button class="week-day ${iso === todayISO() ? "today" : ""}" data-action="open-day" data-date="${iso}">
        <span class="day-badge">${names[i]}<strong>${parseISO(iso).getDate()}</strong></span>
        <span><strong style="text-transform:capitalize">${formatDate(iso, { weekday: "long" })}</strong><br><small class="muted">${escapeHTML(highlights)}</small>
        <span class="bar" style="display:block;margin-top:9px"><i style="width:${info.percent}%"></i></span></span>
        <span class="week-percent">${info.percent}%</span></button>`;
    }).join("")}</section>
    ${levelCard()}`;
  bindCommon();
}
function heatLevel(iso) {
  if (iso > todayISO()) return 0;
  const percent = missionInfo(iso).percent;
  const day = peekDay(iso);
  const active = day.meals?.length || Object.keys(day.checkin || {}).length || waterMlOf(day.care) || day.care.stretch || day.care.persuasion;
  if (percent >= 100) return 4;
  if (percent >= 60) return 3;
  if (percent > 0) return 2;
  return active ? 1 : 0;
}
function weeklyRhythm() {
  const monday = startOfWeek(todayISO());
  return Array.from({ length: 6 }, (_, week) => {
    const start = addDays(monday, -7 * (5 - week));
    let total = 0, count = 0;
    for (let i = 0; i < 7; i++) {
      const iso = addDays(start, i);
      if (iso <= todayISO() && !isPrepPhase(iso)) { total += missionInfo(iso).percent; count++; }
    }
    return { label: formatDate(start, { day: "2-digit", month: "2-digit" }), percent: count ? Math.round(total / count) : 0 };
  });
}
function readingNotes() {
  const notes = [];
  for (const [iso, d] of Object.entries(state.days).sort().reverse()) {
    const detail = d.details?.leitura;
    if (detail && (detail.livro || detail.ideia)) notes.push({ iso, ...detail });
  }
  return notes;
}
function renderProgress() {
  const stats = allStats();
  const today = todayISO();
  const heatDays = Array.from({ length: 84 }, (_, i) => addDays(today, i - 83));
  const rhythm = weeklyRhythm();
  const notes = readingNotes();
  app.innerHTML = `${levelCard()}
    ${questsCard()}
    ${weeklyReviewCard(false)}
    ${sleepHistoryCard()}
    ${reviewHistoryCard()}
    ${bookCard()}
    <section class="card"><p class="eyebrow">MAPA DA SEMANA</p><h2>Sua semana em um olhar 🗺️</h2>
      <p class="muted">Treino seg/qua/sex (em casa até a matrícula, depois academia), corrida ter/sáb e leitura ao longo da semana.</p>
      <button class="primary-button" data-action="go-week">Abrir a semana</button></section>
    <section class="card"><p class="eyebrow">SEU PROGRESSO</p><h2>Constância que se acumula 📈</h2>
      <p class="muted">Um dia ruim não apaga nada daqui. Tudo que você já fez continua contando.</p>
      <div class="grid three">
        <div class="stat"><strong>${stats.treinos}</strong><span>treinos</span></div>
        <div class="stat"><strong>${stats.leitura}</strong><span>leituras</span></div>
        <div class="stat"><strong>${stats.activeDays}</strong><span>dias ativos</span></div>
        <div class="stat"><strong>${stats.casa}</strong><span>treinos em casa</span></div>
        <div class="stat"><strong>${stats.academia}</strong><span>academia</span></div>
        <div class="stat"><strong>${stats.corrida}</strong><span>corridas</span></div>
        <div class="stat"><strong>${stats.minBlocks}</strong><span>versões mínimas</span></div>
      </div></section>
    <section class="card"><h2>Mapa das últimas 12 semanas</h2><p class="muted">Cada quadradinho é um dia. Quanto mais colorido, mais missão concluída.</p>
      <div class="heatmap">${heatDays.map(iso => `<span class="heat l${heatLevel(iso)}" title="${formatShort(iso)} — ${missionInfo(iso).percent}%"></span>`).join("")}</div></section>
    <section class="card"><h2>Ritmo semanal</h2><p class="muted">Média da missão nas últimas semanas. Tendência importa mais que perfeição.</p>
      ${rhythm.map(week => `<div class="range-row" style="grid-template-columns:58px 1fr 48px;margin:11px 0"><span>${week.label}</span><span class="bar"><i style="width:${week.percent}%"></i></span><strong>${week.percent}%</strong></div>`).join("")}</section>
    <section class="card"><h2>Troféus e conquistas 🏆</h2><div class="achievements">
      ${achievements(stats).map(a => `<article class="achievement ${a.unlocked ? "unlocked" : ""}"><div class="medal">${a.medal}</div><strong>${a.title}</strong><p>${a.description}</p><p>${a.unlocked ? "✓ Desbloqueada" : "Ainda vem aí"}</p></article>`).join("")}
    </div></section>
    <section class="card"><h2>Leituras anotadas 📚</h2>
      ${notes.length ? `<div class="simple-list">${notes.slice(0, 12).map(n => `<div class="simple-row"><div><strong>${escapeHTML(n.livro || "Leitura")}</strong><small>${formatShort(n.iso)}${n.paginas ? " • páginas " + escapeHTML(n.paginas) : ""}</small><small>${escapeHTML(n.ideia || "")}</small></div></div>`).join("")}</div>` : `<div class="empty">Suas ideias de leitura aparecerão aqui.</div>`}
    </section>`;
  bindCommon();
}

function weightChart() {
  const entries = [...state.weights].sort((a, b) => a.date.localeCompare(b.date));
  if (entries.length < 2) return `<div class="empty">Registre o peso pelo menos duas vezes para ver o gráfico nascer. 🌱</div>`;
  const width = 640, height = 260, padX = 42, padY = 30;
  const values = entries.map(e => Number(e.kg));
  let min = Math.min(...values), max = Math.max(...values);
  if (min === max) { min -= 1; max += 1; }
  const points = entries.map((entry, i) => {
    const x = padX + i * (width - padX * 2) / (entries.length - 1);
    const y = padY + (max - Number(entry.kg)) * (height - padY * 2) / (max - min);
    return { x, y, entry };
  });
  const line = points.map(p => `${p.x},${p.y}`).join(" ");
  const area = `${padX},${height - padY} ${line} ${width - padX},${height - padY}`;
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Gráfico de evolução do peso">
    <defs><linearGradient id="weightGradient" x1="0" x2="1"><stop offset="0" stop-color="#4a4a4a"/><stop offset=".6" stop-color="#686868"/><stop offset="1" stop-color="#828282"/></linearGradient></defs>
    <polygon points="${area}" fill="rgba(117,117,117,.18)"></polygon>
    <polyline points="${line}" fill="none" stroke="url(#weightGradient)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></polyline>
    ${points.map(p => `<circle cx="${p.x}" cy="${p.y}" r="6" fill="#f4f4f4" stroke="#4a4a4a" stroke-width="4"><title>${formatShort(p.entry.date)} — ${p.entry.kg} kg</title></circle>`).join("")}
    <text x="${padX}" y="20" fill="currentColor" font-size="15" font-weight="700">${max.toFixed(1)} kg</text>
    <text x="${padX}" y="${height - 7}" fill="currentColor" font-size="15" font-weight="700">${min.toFixed(1)} kg</text>
  </svg>`;
}
function periodStats(mode, month) {
  const inPeriod = iso => mode === "ano" ? (iso >= state.settings.startDate && iso <= END_DATE) : iso.startsWith(month);
  const result = { academia: 0, casa: 0, corrida: 0, leitura: 0, activeDays: 0, meals: 0, kcalDays: 0, kcalTotal: 0, bestWeek: 0, minBlocks: 0,
    waterGoalDays: 0, waterMlTotal: 0, stretchDays: 0, persuasionDays: 0, proteinMeals: 0, sleepDays: 0, sleepMinutesTotal: 0, weeklyReviews: 0 };
  const weekTotals = {};
  for (const [iso, d] of Object.entries(state.days)) {
    if (!inPeriod(iso) || isPrepPhase(iso)) continue;
    let active = false;
    for (const b of routineFor(iso)) {
      if (d.done?.[b.id]) {
        active = true;
        if (result[b.type] !== undefined) result[b.type]++;
        if (d.done[b.id] === "min") result.minBlocks++;
      }
    }
    if (d.meals?.length) { result.meals += d.meals.length; result.kcalDays++; result.kcalTotal += mealsTotal(iso); active = true; }
    const care = normalizeCare(d.care || {});
    result.waterMlTotal += care.waterMl;
    if (care.waterMl >= waterGoalMl()) result.waterGoalDays++;
    if (care.stretch) { result.stretchDays++; active = true; }
    if (care.persuasion) { result.persuasionDays++; active = true; }
    result.proteinMeals += (d.meals || []).filter(meal => meal.protein).length;
    const slept = sleepMinutes(care);
    if (slept) { result.sleepDays++; result.sleepMinutesTotal += slept; active = true; }
    if (active) result.activeDays++;
    const monday = startOfWeek(iso);
    weekTotals[monday] = (weekTotals[monday] || 0) + missionInfo(iso).percent;
  }
  result.bestWeek = Object.values(weekTotals).length ? Math.min(100, Math.round(Math.max(...Object.values(weekTotals)) / 7)) : 0;
  result.treinos = result.academia + result.casa + result.corrida;
  result.avgKcal = result.kcalDays ? Math.round(result.kcalTotal / result.kcalDays) : 0;
  result.avgSleepMinutes = result.sleepDays ? Math.round(result.sleepMinutesTotal / result.sleepDays) : 0;
  result.weeklyReviews = (state.weeklyReviews || []).filter(r => inPeriod(r.date)).length;
  const weights = state.weights.filter(w => inPeriod(w.date)).sort((a, b) => a.date.localeCompare(b.date));
  result.weightDelta = weights.length > 1 ? Number(weights[weights.length - 1].kg) - Number(weights[0].kg) : null;
  return result;
}
function renderEvolution() {
  const weights = [...state.weights].sort((a, b) => b.date.localeCompare(a.date));
  const stats = periodStats(retroMode, retroMonth);
  const before = photosCache.find(p => p.id === compareBeforeId) || photosCache[0];
  const after = photosCache.find(p => p.id === compareAfterId) || photosCache[photosCache.length - 1];
  app.innerHTML = `
    ${backupReminderCard()}
    ${profileCard()}
    <section class="card"><p class="eyebrow">EVOLUÇÃO</p><h2>Peso e medidas ⚖️</h2>
      <p class="muted">A balança oscila. Olhe a tendência de semanas, a cintura e como as roupas vestem.</p>
      ${weightChart()}
      <form id="weight-form" style="margin-top:15px"><div class="form-grid">
        <label class="field">Data<input type="date" name="date" value="${todayISO()}" required></label>
        <label class="field">Peso (kg)<input name="kg" inputmode="decimal" required placeholder="Ex.: 84,5"></label>
        <label class="field">Cintura (cm)<input name="cintura" inputmode="decimal" placeholder="Opcional"></label>
        <label class="field">Como as roupas vestem?<select name="roupas"><option value="">Não registrar</option><option>Mais apertadas</option><option>Igual</option><option>Um pouco mais folgadas</option><option>Bem mais folgadas</option></select></label>
      </div><button class="primary-button" style="margin-top:12px">Registrar evolução</button></form>
      <div class="simple-list">${weights.length ? weights.slice(0, 10).map(w => `<div class="simple-row"><div><strong>${Number(w.kg).toLocaleString("pt-BR")} kg</strong>
        <small>${formatShort(w.date)}${w.cintura ? ` • cintura ${escapeHTML(w.cintura)} cm` : ""}${w.roupas ? ` • roupas: ${escapeHTML(w.roupas)}` : ""}</small></div>
        <button class="delete-button" data-action="delete-weight" data-id="${w.id}" aria-label="Apagar registro">×</button></div>`).join("") : `<div class="empty">Nenhum peso registrado ainda.</div>`}</div>
    </section>

    <section class="card"><h2>Fotos de progresso 📸</h2>
      <p class="muted">Ficam somente neste aparelho. Mesma luz, mesma distância e sem julgamento: a foto conta a história.</p>
      <form id="photo-form"><div class="form-grid">
        <label class="field">Data<input type="date" name="date" value="${todayISO()}" required></label>
        <label class="field">Foto<input type="file" name="photo" accept="image/*" required></label>
      </div><button class="primary-button" style="margin-top:12px">Guardar foto</button></form>
      ${photosCache.length ? `<div class="photo-grid" style="margin-top:16px">${photosCache.map(p => `<figure class="photo" style="margin:0"><img src="${p.dataUrl}" alt="Foto de progresso de ${formatShort(p.date)}">
        <figcaption>${formatShort(p.date)}</figcaption><button data-action="delete-photo" data-id="${p.id}" aria-label="Apagar foto">×</button></figure>`).join("")}</div>` : `<div class="empty" style="margin-top:14px">Sua primeira foto será o “antes” dessa história.</div>`}
      ${photosCache.length > 1 ? `<h3 style="margin-top:20px">Comparar antes e depois</h3><div class="form-grid">
        <label class="field">Antes<select id="compare-before">${photosCache.map(p => `<option value="${p.id}" ${p.id === before.id ? "selected" : ""}>${formatShort(p.date)}</option>`).join("")}</select></label>
        <label class="field">Depois<select id="compare-after">${photosCache.map(p => `<option value="${p.id}" ${p.id === after.id ? "selected" : ""}>${formatShort(p.date)}</option>`).join("")}</select></label></div>
        <div class="compare" id="compare-box" style="--split:50%;margin-top:14px">
          <img src="${before.dataUrl}" alt="Foto antes"><img class="after" src="${after.dataUrl}" alt="Foto depois">
          <span class="compare-label before">Antes</span><span class="compare-label after-label">Depois</span><span class="compare-line"></span></div>
        <input id="compare-range" type="range" min="0" max="100" value="50" aria-label="Deslizar comparação" style="margin-top:12px">` : ""}
    </section>

    <section class="card"><p class="eyebrow">RETROSPECTIVA</p><h2>Para publicar com orgulho ✨</h2>
      <div class="actions">
        <button class="${retroMode === "mes" ? "primary-button" : "secondary-button"}" data-action="retro-mode" data-mode="mes">Mensal</button>
        <button class="${retroMode === "ano" ? "primary-button" : "secondary-button"}" data-action="retro-mode" data-mode="ano">Anual 2027</button>
        ${retroMode === "mes" ? `<input type="month" id="retro-month" value="${retroMonth}" style="width:auto">` : ""}
      </div>
      <div class="grid three" style="margin-top:15px">
        <div class="stat"><strong>${stats.treinos}</strong><span>treinos</span></div>
        <div class="stat"><strong>${stats.leitura}</strong><span>leituras</span></div>
        <div class="stat"><strong>${stats.activeDays}</strong><span>dias ativos</span></div>
        <div class="stat"><strong>${stats.bestWeek}%</strong><span>melhor semana</span></div>
        <div class="stat"><strong>${stats.avgKcal ? "~" + stats.avgKcal : "—"}</strong><span>kcal/dia média</span></div>
        <div class="stat"><strong>${stats.minBlocks}</strong><span>dias difíceis vencidos</span></div>
        <div class="stat"><strong>${stats.waterGoalDays}</strong><span>dias de água na meta</span></div>
        <div class="stat"><strong>${formatLiters(stats.waterMlTotal || 0)}</strong><span>de água no período</span></div>
        <div class="stat"><strong>${stats.stretchDays}</strong><span>alongamentos</span></div>
        <div class="stat"><strong>${stats.weeklyReviews}</strong><span>revisões semanais</span></div>
      </div>
      <div class="check-list" style="margin-top:15px">
        <label class="check-item"><input type="checkbox" id="card-weight" ${includeWeightInCard ? "checked" : ""}><span>Mostrar variação de peso no card</span></label>
        <label class="check-item"><input type="checkbox" id="card-photo" ${includePhotoInCard ? "checked" : ""}><span>Mostrar foto mais recente no card</span></label>
      </div>
      <p class="muted">Por padrão, peso e foto ficam fora. Você decide o que publicar.</p>
      <canvas id="retro-canvas" class="retro-card" width="1080" height="1350" aria-label="Prévia do card de retrospectiva"></canvas>
      <div class="actions" style="margin-top:13px"><button class="primary-button" data-action="download-card">Baixar imagem</button>
      <button class="secondary-button" data-action="share-card">Compartilhar</button></div>
    </section>

    <section class="card"><h2>Backup e ajustes 🔒</h2>
      <p class="muted">Exporte um arquivo de backup de tempos em tempos. Ele inclui registros e fotos; guarde em local seguro.</p>
      <div class="form-grid">
        <label class="field">Referência diária de calorias<input id="calorie-reference" type="number" min="800" max="6000" value="${state.settings.calorieReference}"></label>
        <label class="field">Início da rotina<input id="start-date" type="date" value="${state.settings.startDate}"></label>
      </div>
      <label class="check-item" style="margin-top:12px"><input type="checkbox" data-action="gym-enrolled-toggle" ${state.settings.gymEnrolled ? "checked" : ""}><span>Já me matriculei na academia${state.settings.gymEnrolled && state.settings.gymEnrolledAt ? ` (desde ${formatShort(state.settings.gymEnrolledAt)})` : " — até lá, seg/qua/sex é treino em casa"}</span></label>
      <div class="actions" style="margin-top:14px">
        <button class="secondary-button" data-action="save-settings">Salvar ajustes</button>
        <button class="primary-button" data-action="export-backup">Exportar backup</button>
        <label class="secondary-button" style="display:inline-block">Importar backup<input id="import-backup" type="file" accept="application/json" hidden></label>
        <button class="danger-button" data-action="delete-all">Apagar todos os dados</button>
      </div>
    </section>`;
  bindEvolution();
  drawRetroCard();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawRetroCard() {
  const canvas = $("#retro-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const stats = periodStats(retroMode, retroMonth);
  const gradient = ctx.createLinearGradient(0, 0, 1080, 1350);
  gradient.addColorStop(0, "#1e1e1e"); gradient.addColorStop(.55, "#3b3b3b"); gradient.addColorStop(1, "#626262");
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = "rgba(248,248,248,.14)";
  for (const [x, y, r] of [[920, 120, 210], [80, 1180, 180], [980, 1120, 110]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#f8f8f8"; ctx.textAlign = "left";
  ctx.font = "800 38px -apple-system, Arial"; ctx.fillText("MINHA ROTINA 2027", 80, 105);
  ctx.font = "900 92px -apple-system, Arial";
  const title = retroMode === "ano" ? "Meu ano de" : "Meu mês de";
  ctx.fillText(title, 80, 225); ctx.fillText("constância ✨", 80, 330);
  const period = retroMode === "ano" ? "Retrospectiva anual" : new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(parseISO(retroMonth + "-01"));
  ctx.font = "700 42px -apple-system, Arial"; ctx.fillStyle = "rgba(248,248,248,.86)";
  ctx.fillText(period.charAt(0).toUpperCase() + period.slice(1), 80, 405);
  const cards = [
    [`${stats.treinos}`, "treinos"], [`${stats.leitura}`, "leituras"],
    [`${stats.activeDays}`, "dias ativos"], [`${stats.bestWeek}%`, "melhor semana"]
  ];
  if (includeWeightInCard && stats.weightDelta !== null) cards.push([`${stats.weightDelta > 0 ? "+" : ""}${stats.weightDelta.toFixed(1).replace(".", ",")} kg`, "variação de peso"]);
  else cards.push([`${stats.minBlocks}`, "dias difíceis vencidos"]);
  cards.slice(0, 4).forEach(([value, label], i) => {
    const x = 80 + (i % 2) * 470, y = 490 + Math.floor(i / 2) * 245;
    ctx.fillStyle = "rgba(248,248,248,.17)"; roundRect(ctx, x, y, 430, 205, 38); ctx.fill();
    ctx.fillStyle = "#f8f8f8"; ctx.font = "900 76px -apple-system, Arial"; ctx.fillText(value, x + 38, y + 96);
    ctx.font = "700 34px -apple-system, Arial"; ctx.fillStyle = "rgba(248,248,248,.85)"; ctx.fillText(label, x + 38, y + 158);
  });
  const finish = () => {
    ctx.fillStyle = "#f8f8f8"; ctx.font = "900 48px -apple-system, Arial";
    ctx.fillText("Um dia de cada vez. 💜", 80, 1245);
    ctx.font = "600 31px -apple-system, Arial"; ctx.fillStyle = "rgba(248,248,248,.82)";
    ctx.fillText("Progresso acumulado, sem perfeição.", 80, 1300);
  };
  if (includePhotoInCard && photosCache.length) {
    const img = new Image();
    img.onload = () => {
      ctx.save(); roundRect(ctx, 700, 1010, 300, 300, 42); ctx.clip();
      const scale = Math.max(300 / img.width, 300 / img.height);
      ctx.drawImage(img, 700 + (300 - img.width * scale) / 2, 1010 + (300 - img.height * scale) / 2, img.width * scale, img.height * scale);
      ctx.restore(); finish();
    };
    img.src = photosCache[photosCache.length - 1].dataUrl;
  } else finish();
}

function render() {
  $$(".tab").forEach(tab => tab.classList.toggle("active", tab.dataset.tab === currentTab));
  if (currentTab === "hoje") renderToday();
  else if (currentTab === "semana") renderWeek();
  else if (currentTab === "missoes" || currentTab === "progresso") renderProgress();
  else if (currentTab === "diario") renderDiary();
  else renderEvolution();
  window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
function bindWeeklyReview() {
  $("#weekly-review-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    const monday = startOfWeek(todayISO());
    state.weeklyReviews ||= [];
    const existing = state.weeklyReviews.find(r => r.weekStart === monday);
    const review = { id: existing?.id || uid(), date: todayISO(), weekStart: monday,
      worked: (data.worked || "").trim(), adjust: (data.adjust || "").trim(), focus: (data.focus || "").trim() };
    if (existing) Object.assign(existing, review); else state.weeklyReviews.push(review);
    saveState(); celebrate(false);
    toast(existing ? "Revisão atualizada. 🗺️" : "Revisão guardada. Semana fechada com carinho! 🗺️ +20 XP");
    render();
  });
}
function setGymEnrolled(enrolled) {
  state.settings.gymEnrolled = enrolled;
  state.settings.gymEnrolledAt = enrolled ? (state.settings.gymEnrolledAt || todayISO()) : "";
  if (enrolled) state.prepDone.academia = true;
  saveState();
  if (enrolled) { celebrate(true); toast("Academia desbloqueada! 🏋️ A missão de seg/qua/sex agora é na academia."); }
  else toast("Tudo bem: seg/qua/sex volta a ser treino em casa, valendo o mesmo XP. 🏠");
  render();
}
function bindCommon() {
  bindWeeklyReview();
  $$("[data-action='toggle-gym-enrolled']").forEach(b => b.addEventListener("click", () => setGymEnrolled(true)));
  $$("[data-action='gym-enrolled-toggle']").forEach(input => input.addEventListener("change", () => setGymEnrolled(input.checked)));
  $$("[data-action='go-week']").forEach(b => b.addEventListener("click", () => { currentTab = "semana"; render(); }));
  $$("[data-action='go-missions']").forEach(b => b.addEventListener("click", () => { currentTab = "missoes"; render(); }));
  $$("[data-action='go-evolution']").forEach(b => b.addEventListener("click", () => { currentTab = "evolucao"; render(); }));
  bindBook();
  $$("[data-action='open-day']").forEach(button => button.addEventListener("click", () => {
    selectedDate = button.dataset.date; currentTab = "hoje"; render();
  }));
  $$("[data-action='change-week']").forEach(button => button.addEventListener("click", () => {
    selectedDate = addDays(selectedDate, Number(button.dataset.days)); render();
  }));
}
function bindToday() {
  bindCommon();
  $$("[data-action='change-date']").forEach(button => button.addEventListener("click", () => {
    selectedDate = addDays(selectedDate, Number(button.dataset.days)); render();
  }));
  $("[data-action='go-today']")?.addEventListener("click", () => { selectedDate = todayISO(); render(); });
  $$("[data-action='water-change']").forEach(button => button.addEventListener("click", () => {
    const care = dayState(selectedDate).care;
    const before = waterMlOf(care);
    care.waterMl = Math.max(0, Math.min(10000, before + Number(button.dataset.delta)));
    care.water = care.waterMl / 250;
    saveState();
    if (before < waterGoalMl() && care.waterMl >= waterGoalMl()) { celebrate(false); toast("Meta de água batida! 💧 +10 XP de missão"); }
    renderToday();
  }));
  $("#water-goal")?.addEventListener("change", event => {
    const liters = Math.max(0.25, Math.min(5, Number(String(event.target.value).replace(",", ".")) || 2));
    state.settings.waterGoalLiters = Math.round(liters * 4) / 4;
    state.settings.waterGoal = Math.round(state.settings.waterGoalLiters / 0.25);
    saveState(); toast(`Meta de água: ${formatLiters(waterGoalMl())} por dia. 💧`); renderToday();
  });
  $$("[data-sleep]").forEach(input => input.addEventListener("change", () => {
    dayState(selectedDate).care[input.dataset.sleep] = input.value;
    saveState();
    const slept = sleepMinutes(dayState(selectedDate).care);
    if (slept) toast(`Sono registrado: ${formatDuration(slept)}. 🌙`);
    renderToday();
  }));
  $$("[data-action='toggle-care']").forEach(button => button.addEventListener("click", () => {
    const care = dayState(selectedDate).care;
    const key = button.dataset.care;
    care[key] = !care[key];
    saveState();
    if (care[key]) {
      celebrate(false);
      toast(key === "stretch" ? "Alongamento feito. Corpo agradece! 🧘 +6 XP" : "Prática de persuasão feita! 🗣️ +8 XP");
    }
    renderToday();
  }));
  $("#hard-mode")?.addEventListener("change", event => {
    hardMode = event.target.checked;
    toast(hardMode ? "Modo dia difícil ativado. Versão mínima também é vitória. 🌤️" : "Modo normal ativado.");
    renderToday();
  });
  $$("[data-prep]").forEach(input => input.addEventListener("change", () => {
    state.prepDone[input.dataset.prep] = input.checked;
    if (input.dataset.prep === "porque" && input.checked && !state.settings.why) toast("Escreva seu porquê no cartão abaixo. 💜");
    saveState();
    if (missionInfo(selectedDate).percent === 100 && input.checked) { celebrate(true); toast("Preparação completa! Você está pronto para começar. 🎉"); }
    renderToday();
  }));
  $$("[data-action='complete-block']").forEach(button => button.addEventListener("click", () => {
    const beforeLevel = levelInfo(totalXp()).level;
    dayState(selectedDate).done[button.dataset.block] = button.dataset.mode;
    saveState();
    const info = missionInfo(selectedDate);
    const afterLevel = levelInfo(totalXp()).level;
    if (info.percent === 100) { celebrate(true); toast("Missão do dia concluída! Orgulho define. 🏆"); }
    else if (afterLevel > beforeLevel) { celebrate(true); toast(`Você subiu para o nível ${afterLevel}! ⭐`); }
    else { celebrate(false); toast(button.dataset.mode === "min" ? "Versão mínima feita — vitória registrada! 🌤️" : "Passo concluído. Muito bem! 🎉"); }
    renderToday();
  }));
  $$("[data-action='undo-block']").forEach(button => button.addEventListener("click", () => {
    delete dayState(selectedDate).done[button.dataset.block];
    saveState(); renderToday();
  }));
  $$("[data-detail-form]").forEach(form => form.addEventListener("submit", event => {
    event.preventDefault();
    const detailData = Object.fromEntries(new FormData(form).entries());
    dayState(selectedDate).details[form.dataset.detailForm] = detailData;
    if (form.dataset.detailForm === "leitura") {
      if (detailData.livro && !state.book.title) state.book.title = detailData.livro;
      const pageNumbers = String(detailData.paginas || "").match(/\d+/g);
      if (pageNumbers?.length && state.book.title) {
        const endPage = Math.max(...pageNumbers.map(Number));
        const total = Number(state.book.totalPages) || Infinity;
        if (endPage > (Number(state.book.readPages) || 0)) state.book.readPages = Math.min(total, endPage);
      }
    }
    saveState(); toast("Detalhes salvos. 📝"); renderToday();
  }));
  $$("[data-checkin]").forEach(input => input.addEventListener("input", () => {
    $(`#checkin-${input.dataset.checkin}-value`).textContent = `${input.value}/5`;
  }));
  $("[data-action='save-checkin']")?.addEventListener("click", () => {
    const checkin = {};
    $$("[data-checkin]").forEach(input => checkin[input.dataset.checkin] = Number(input.value));
    dayState(selectedDate).checkin = checkin;
    saveState(); toast("Check-in salvo. Obrigado por se observar sem julgamento. 💜"); renderToday();
  });
  $$("[data-action='meal-shortcut']").forEach(button => button.addEventListener("click", () => {
    dayState(selectedDate).meals.push({ id: uid(), type: button.dataset.type, description: button.dataset.label, kcal: Number(button.dataset.kcal), protein: !!$("#meal-protein-next")?.checked });
    saveState(); celebrate(false); toast("Refeição registrada. 🍽️"); renderToday();
  }));
  $("[data-action='estimate-meal']")?.addEventListener("click", () => {
    const form = $("#meal-form");
    const description = form.description.value.trim();
    if (!description) { toast("Escreva primeiro o que você comeu."); return; }
    const estimate = estimateCalories(description, form.type.value, Number(form.portion.value));
    form.kcal.value = estimate.kcal;
    $("#meal-estimate-note").textContent = estimate.explanation;
  });
  $("#meal-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const form = event.target;
    const description = form.description.value.trim();
    let kcal = Number(form.kcal.value);
    if (!kcal) kcal = estimateCalories(description, form.type.value, Number(form.portion.value)).kcal;
    dayState(selectedDate).meals.push({ id: uid(), type: form.type.value, description, kcal: Math.round(kcal), protein: !!form.protein?.checked });
    saveState(); celebrate(false); toast("Refeição registrada. Consciência, sem culpa. 🍽️"); renderToday();
  });
  $$("[data-action='toggle-protein']").forEach(button => button.addEventListener("click", () => {
    const meal = dayState(selectedDate).meals.find(m => m.id === button.dataset.id);
    if (meal) meal.protein = !meal.protein;
    saveState(); renderToday();
  }));
  $$("[data-action='delete-meal']").forEach(button => button.addEventListener("click", () => {
    const d = dayState(selectedDate);
    d.meals = d.meals.filter(meal => meal.id !== button.dataset.id);
    saveState(); renderToday();
  }));
  $$("[data-evening-prep]").forEach(input => input.addEventListener("change", () => {
    dayState(selectedDate).eveningPrep[input.dataset.eveningPrep] = input.checked;
    saveState(); renderToday();
  }));
  $("#prep-item-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const item = new FormData(event.target).get("item").trim();
    if (item) { state.settings.eveningPrepItems.push(item); saveState(); renderToday(); }
  });
  $("#why-form")?.addEventListener("submit", event => {
    event.preventDefault();
    state.settings.why = new FormData(event.target).get("why").trim();
    if (state.settings.why) state.prepDone.porque = true;
    saveState(); toast("Seu porquê está guardado. 💜"); renderToday();
  });
}
function bindEvolution() {
  bindCommon();
  $("#profile-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.target;
    const data = Object.fromEntries(new FormData(form).entries());
    const previousWeight = Number(String(state.profile.weightKg || "").replace(",", "."));
    state.profile = { ...state.profile, name: data.name.trim(), age: data.age, heightCm: data.heightCm,
      weightKg: data.weightKg, title: data.title.trim() || "Aventureiro da Constância",
      goal: data.goal.trim(), traits: data.traits.trim(), showBmi: !!data.showBmi };
    const newWeight = Number(String(data.weightKg || "").replace(",", "."));
    if (newWeight && newWeight !== previousWeight && latestWeight()?.kg !== newWeight) {
      state.weights.push({ id: uid(), date: todayISO(), kg: newWeight, cintura: "", roupas: "" });
    }
    const avatarFile = form.avatar.files?.[0];
    if (avatarFile) {
      try { state.profile.avatar = await compressImage(avatarFile); } catch { toast("Não consegui ler essa foto, mas a ficha foi salva."); }
    }
    saveState(); celebrate(false); toast("Ficha do personagem salva! 🧙 +15 XP ao completar nome, idade e altura."); renderEvolution();
  });
  $("#weight-form")?.addEventListener("submit", event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    const kg = Number(String(data.kg).replace(",", "."));
    if (!kg) { toast("Confira o peso digitado."); return; }
    state.weights.push({ id: uid(), date: data.date, kg, cintura: data.cintura, roupas: data.roupas });
    state.profile.weightKg = String(kg).replace(".", ",");
    saveState(); celebrate(false); toast("Evolução registrada. Olhe a tendência, não um dia só. ⚖️"); renderEvolution();
  });
  $$("[data-action='delete-weight']").forEach(button => button.addEventListener("click", () => {
    state.weights = state.weights.filter(w => w.id !== button.dataset.id);
    saveState(); renderEvolution();
  }));
  $("#photo-form")?.addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.target;
    const file = form.photo.files[0];
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      await addPhoto({ id: uid(), date: form.date.value, dataUrl });
      celebrate(false); toast("Foto guardada somente neste aparelho. 📸"); renderEvolution();
    } catch { toast("Não consegui ler essa foto. Tente outra imagem."); }
  });
  $$("[data-action='delete-photo']").forEach(button => button.addEventListener("click", async () => {
    if (!confirm("Apagar esta foto de progresso?")) return;
    await removePhoto(button.dataset.id); renderEvolution();
  }));
  $("#compare-before")?.addEventListener("change", event => { compareBeforeId = event.target.value; renderEvolution(); });
  $("#compare-after")?.addEventListener("change", event => { compareAfterId = event.target.value; renderEvolution(); });
  $("#compare-range")?.addEventListener("input", event => $("#compare-box").style.setProperty("--split", event.target.value + "%"));
  $$("[data-action='retro-mode']").forEach(button => button.addEventListener("click", () => { retroMode = button.dataset.mode; renderEvolution(); }));
  $("#retro-month")?.addEventListener("change", event => { retroMonth = event.target.value; renderEvolution(); });
  $("#card-weight")?.addEventListener("change", event => { includeWeightInCard = event.target.checked; drawRetroCard(); });
  $("#card-photo")?.addEventListener("change", event => { includePhotoInCard = event.target.checked; drawRetroCard(); });
  $("[data-action='download-card']")?.addEventListener("click", () => downloadCard());
  $("[data-action='share-card']")?.addEventListener("click", shareCard);
  $("[data-action='save-settings']")?.addEventListener("click", () => {
    state.settings.calorieReference = Number($("#calorie-reference").value) || 2200;
    state.settings.startDate = $("#start-date").value || START_DATE;
    saveState(); toast("Ajustes salvos."); renderEvolution();
  });
  $$("[data-action='export-backup']").forEach(button => button.addEventListener("click", exportBackup));
  $("[data-action='dismiss-backup-reminder']")?.addEventListener("click", () => {
    state.settings.backupReminderSnoozedUntil = addDays(todayISO(), 7);
    saveState(); toast("Tudo bem — lembro de novo em uma semana. 🙂"); renderEvolution();
  });
  $("#import-backup")?.addEventListener("change", importBackup);
  $("[data-action='delete-all']")?.addEventListener("click", async () => {
    if (!confirm("Apagar TODOS os registros e fotos deste aparelho? Isso não tem volta.")) return;
    if (!confirm("Tem certeza mesmo? Considere exportar um backup antes.")) return;
    state = defaultState(); saveState(); await clearPhotos();
    selectedDate = todayISO(); toast("Dados apagados deste aparelho."); render();
  });
}
function cardBlob() {
  return new Promise(resolve => $("#retro-canvas").toBlob(resolve, "image/png"));
}
async function downloadCard() {
  const blob = await cardBlob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = `minha-rotina-2027-${retroMode === "ano" ? "ano" : retroMonth}.png`;
  link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Card baixado. Publique com orgulho! ✨");
}
async function shareCard() {
  const blob = await cardBlob();
  const file = new File([blob], "minha-rotina-2027.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "O Despertar", text: "Minha constância em 2027 💜" }); }
    catch { /* usuário cancelou */ }
  } else downloadCard();
}
function exportBackup() {
  state.settings.lastBackupAt = todayISO();
  state.settings.backupReminderSnoozedUntil = "";
  saveState();
  const backup = { app: "minha-rotina-2027", exportedAt: new Date().toISOString(), state, photos: photosCache };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = `minha-rotina-2027-backup-${todayISO()}.json`;
  link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast("Backup exportado. Guarde em local seguro. 🔒");
  if (currentTab === "evolucao") renderEvolution();
}
async function importBackup(event) {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const backup = JSON.parse(await file.text());
    if (backup.app !== "minha-rotina-2027" || !backup.state) throw new Error("formato");
    if (!confirm("Importar este backup e substituir os dados atuais do aparelho?")) return;
    state = { ...defaultState(), ...backup.state, settings: normalizeSettings(backup.state.settings || {}),
      profile: { ...defaultState().profile, ...(backup.state.profile || {}) },
      book: { ...defaultState().book, ...(backup.state.book || {}), history: backup.state.book?.history || [] },
      diary: Array.isArray(backup.state.diary) ? backup.state.diary : [],
      weeklyReviews: Array.isArray(backup.state.weeklyReviews) ? backup.state.weeklyReviews : [] };
    saveState();
    await clearPhotos();
    for (const photo of backup.photos || []) await photoStore("readwrite", store => store.put(photo));
    await loadPhotos();
    toast("Backup importado com sucesso. 🎉"); renderEvolution();
  } catch { toast("Esse arquivo não parece um backup válido do aplicativo."); }
  event.target.value = "";
}
function applyTheme() {
  const dark = state.theme === "dark" || (state.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}
$("#theme-button").addEventListener("click", () => {
  const isDark = document.documentElement.dataset.theme === "dark";
  state.theme = isDark ? "light" : "dark";
  saveState(); applyTheme();
});
$("#guide-button").addEventListener("click", () => $("#guide-dialog").showModal());
$$(".tab").forEach(tab => tab.addEventListener("click", () => { currentTab = tab.dataset.tab; render(); }));
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", applyTheme);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").then(reg => reg.update()).catch(() => {}));
}
(async function init() {
  // Pede ao navegador para proteger os dados contra limpeza automática (silencioso).
  try { navigator.storage?.persist?.().catch(() => {}); } catch { /* sem suporte, segue o jogo */ }
  applyTheme();
  await loadPhotos();
  render();
})();
