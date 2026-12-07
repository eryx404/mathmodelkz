/* =========================================================
   MathModel KZ v4.4 — Интерактивті модельдеу ядросы
   Автор: Әлайдар Ердәулет | МК-231 | Ш. Уәлиханов атындағы КУ
   ========================================================= */

(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const fmt = (n, d = 2) => {
    if (!Number.isFinite(n)) return '—';
    const fixed = Number(n.toFixed(d));
    return Number.isInteger(fixed) ? String(fixed) : fixed.toFixed(d).replace(/0+$/, '').replace(/\.$/, '');
  };
  const fmtMoney = (n) => Number.isFinite(n) ? Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸' : '—';
  const gcd = (a, b) => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) [a, b] = [b, a % b]; return a || 1; };
  const randChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const showToast = (msg) => {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(showToast._id);
    showToast._id = setTimeout(() => t.classList.add('hidden'), 2700);
  };

  const getThemeColors = () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    return {
      isLight,
      bg: isLight ? '#f8fafc' : '#0b1222',
      grid: isLight ? 'rgba(15,23,42,0.08)' : 'rgba(148,163,184,0.12)',
      axis: isLight ? 'rgba(15,23,42,0.45)' : 'rgba(148,163,184,0.45)',
      text: isLight ? '#0f172a' : '#e2e8f0',
      muted: isLight ? '#64748b' : '#94a3b8',
      road: isLight ? '#334155' : '#1e293b',
      cyan: isLight ? '#0284c7' : '#38bdf8',
      purple: isLight ? '#9333ea' : '#a855f7',
      emerald: isLight ? '#059669' : '#10b981',
      rose: isLight ? '#e11d48' : '#f43f5e',
      amber: isLight ? '#d97706' : '#f59e0b'
    };
  };

  const setupHiDPI = (canvas) => {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(10, Math.floor(rect.width));
    const h = Math.max(10, Math.floor(rect.height));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  };

  /* =========================================================
     КӨПТІЛДІЛІК (ҚАЗ / РУС / ENG)
     ========================================================= */
  const I18N = {
    kk: {
      brandSub: 'Ш. Уәлиханов атындағы КУ • МК-231',
      navMotion: 'Қозғалыс', navMixtures: 'Қоспалар', navPipes: 'Құбырлар',
      navFinance: 'Қаржы', navTrainer: 'Тренажер', navExam: 'Бақылау', navAbout: 'Жоба',
      btnParser: 'Парсер', mod1Badge: 'Модуль 01 • Кинематикалық модельдеу',
      mod1Title: 'Қозғалысқа берілген есептер симуляторы',
      mod1Desc: 'Қарама-қарсы, қуып жету (кешігіп шығу Δt және жолда аялдау), өзен ағысы, шеңбер, пойыз-көпір және орташа жылдамдықты зерттеңіз.',
      quickPresets: 'Жылдам мысалдар:', prClassic: 'Қарама-қарсы', prDelayStop: 'Δt + Аялдау',
      prRiver: 'Өзен ағысы', prTrain: 'Пойыз & Көпір', prAverage: 'Орташа v',
      mOpposite: 'Қарама-қарсы', mCatchup: 'Қуып жету', mRiver: 'Өзен ағысы',
      mCircle: 'Шеңбер', mTrain: 'Пойыз & көпір', mAverage: 'Орташа жылдамдық',
      paramsTitle: 'Есеп параметрлері', delayStopTitle: 'Кешігіп шығу (Δt) және аялдау',
      delay2Label: '2-көліктің кешігуі Δt (сағ)', stop1Label: '1-көліктің аялдауы (сағ)',
      avgSplitTitle: '1-ші бөліктің жол үлесі (S₁ / S)', avgRatioLabel: '1-бөлік үлесі (%)',
      animSpeed: 'Анимация жылдамдығы', btnStart: 'Іске қосу', btnPause: 'Кідірту',
      timeAxis: 'Уақыт шкаласы (t)', graphTitle: 'Координата графигі — x(t)',
      mathModelTitle: 'Математикалық модель', stepByStep: 'Қадамдап шешу',
      mod2Badge: 'Модуль 02 • Пайыздық концентрация', mod2Title: 'Қоспалар, ерітінділер және кептіру зертханасы',
      mod2Desc: 'Ерітінділерді араластыру, Пирсон шаршысы, буландыру және ҰБТ-ның «Жемістерді кептіру» моделін зерттеңіз.',
      mixBlend: 'Араластыру', mixPearson: 'Пирсон шаршысы', mixEvap: 'Су қосу / Буландыру', mixDrying: 'Жемістерді кептіру',
      beakerParams: 'Ыдыс параметрлері', btnPour: 'Араластыру анимациясы', totalMass: 'Жалпы масса',
      pureSolute: 'Таза зат', finalConc: 'Қорытынды концентрация (ω)', labVisual: 'Зертханалық визуализация',
      massFractionEq: 'Массалық үлес теңдеуі', pearsonDiag: 'Крест диаграммасы', evapParams: 'Процесс параметрлері',
      subEvap: 'Буландыру (−су)', subDilute: 'Су қосу (+0%)', btnRunExp: 'Тәжірибені бастау',
      newMass: 'Жаңа масса', newConc: 'Жаңа ω',
      dryTitle: 'Жемістерді кептіру моделі', dryGrape: 'Жүзім → Мейіз', dryApple: 'Алма → Қақ', dryApricot: 'Өрік → Кепкен өрік',
      dryFreshMass: 'Жаңа жеміс массасы m₁ (кг)', dryFreshWater: 'Бастапқы ылғалдылық w₁ (%)', dryFinalWater: 'Кепкен жеміс ылғалдылығы w₂ (%)',
      btnDryAnim: 'Кептіру анимациясы', dryMatter: 'Құрғақ зат (const)', dryResultMass: 'Кепкен масса m₂',
      dryEvapWater: 'Ұшқан су массасы', dryShrink: 'Салмақ азаюы', dryVisualTitle: 'Ылғал мен құрғақ зат балансы',
      dryMathTitle: 'Құрғақ зат инварианты (ҰБТ әдісі)',
      mod3Badge: 'Модуль 03 • Бірлескен өнімділік', mod3Title: 'Құбырлар мен жұмыс симуляторы',
      mod3Desc: 'Толтыру және ағызу құбырларының сағаттық өнімділігін (1/T) және хауыздың толу процесін зерттеңіз.',
      pipeParams: 'Құбыр параметрлері', drainPipe: '3-құбыр (Ағызу)', drainHint: 'Суды қатар босату',
      btnFillStart: 'Толтыруды бастау', fillTime: 'Толу уақыты', netRate: 'Өнімділік P', tankModel: 'Су хауызының моделі', rateEqTitle: 'Өнімділік теңдеуі',
      mod4Badge: 'Модуль 04 • Функционалдық сауаттылық (PISA)', mod4Title: 'Қаржылық математика: Жай және күрделі пайыз',
      mod4Desc: 'Сызықтық (жай) және экспоненциалды (күрделі) өсудің айырмашылығын графикте салыстырыңыз.',
      finParams: 'Қаржы параметрлері', simpleInt: 'Жай пайыз', compoundInt: 'Күрделі пайыз', netGrowth: 'Өсім %',
      finChartTitle: 'Өсу динамикасы: Сызықтық vs Экспоненциалды', finFormulas: 'Қаржылық формулалар', finTable: 'Жылдық кесте',
      mod5Badge: 'Модуль 05 • Адаптивті тренажер', mod5Title: 'ҰБТ Интерактивті тренажері және Теңдеу конструкторы',
      mod5Desc: 'Есеп шығару, блоктардан Drag & Drop арқылы теңдеу құру, қатемен жұмыс және диагностика.',
      stTotal: 'Шығарылды:', stCorrect: 'Дұрыс:', stAcc: 'Дәлдік:', stStreak: 'Серия:',
      trPracticeTab: 'Есеп шығару', trBuilderTab: 'Теңдеу құру (Drag & Drop)', trMistakesTab: 'Қатемен жұмыс', trDiagTab: 'Диагностика',
      catAll: 'Барлығы', catMotion: 'Қозғалыс & Орташа v', catMix: 'Қоспа & Кептіру', catPipes: 'Құбырлар', catFin: 'Қаржы',
      btnNewProb: 'Жаңа есеп ↻', btnCheck: 'Тексеру', btnFormula: 'Формула', btnSolution: 'Шешуі', btnHandbook: 'Анықтамалық', btnToSim: 'Симуляторда көру',
      ddHint: 'Блоктарды сүйреп немесе басып теңдеу құрастырыңыз', ddDropLabel: 'Математикалық модель (теңдеу аймағы):',
      ddBankLabel: 'Қолжетімді блоктар (сүйреңіз немесе басыңыз):', ddCheck: 'Теңдеуді тексеру', ddClear: 'Тазалау', ddShowAns: 'Дұрыс теңдеу',
      mistakesTitle: 'Қате жіберілген есептер', btnClearList: 'Тазалау', diagTitle: 'Білім диагностикасы', btnResetStats: 'Нөлдеу',
      mod6Badge: 'Модуль 06 • Мұғалім құралы', mod6Title: 'Бақылау жұмысының генераторы (PDF / Баспа)',
      mod6Desc: '30 нұсқаға дейін бірегей тапсырма карточкалары және соңғы бетте мұғалімге арналған жауап кілті.',
      examSettings: 'Баптаулар', varCount: 'Нұсқалар', probCount: 'Есеп саны', keySep: 'Кілт бөлек бетте',
      btnGenVars: 'Нұсқаларды құру', btnPrint: 'Басып шығару / PDF', previewSheet: 'Алдын ала қарау',
      aboutTitle: 'Қозғалыс пен қоспаларға берілген мәтіндік есептерді интерактивті модельдеу жүйесі',
      aboutLead: 'MathModel KZ v4.4 — мектеп математика курсында және ҰБТ/PISA емтихандарында кездесетін мәтіндік есептерді 60 FPS анимация, дауыстық парсер, Drag & Drop теңдеу құру және көптілді (ҚАЗ/РУС/ENG) орта арқылы оқыту платформасы.',
      parserTitle: 'Мәтіндік есепті автоматты тану', parserDesc: 'Есептің мәтінін жазыңыз, үлгіні таңдаңыз немесе микрофонды басып дауыстап оқыңыз.',
      btnVoice: 'Дауыспен оқу', btnVoiceListening: 'Тыңдап тұрмын...', btnAnalyze: 'Талдау', btnLaunchSim: 'Симуляторда ашу',
      formulasTitle: 'Негізгі формулалар анықтамалығы', shareTitle: 'Есеппен бөлісу', btnCopy: 'Көшіру'
    },
    ru: {
      brandSub: 'КУ им. Ш. Уалиханова • МК-231',
      navMotion: 'Движение', navMixtures: 'Смеси', navPipes: 'Трубы',
      navFinance: 'Финансы', navTrainer: 'Тренажёр', navExam: 'Контрольная', navAbout: 'О проекте',
      btnParser: 'Парсер', mod1Badge: 'Модуль 01 • Кинематическое моделирование',
      mod1Title: 'Симулятор текстовых задач на движение',
      mod1Desc: 'Исследуйте встречное движение, догонку (задержка Δt и остановка в пути), течение реки, круг, поезд-мост и среднюю скорость.',
      quickPresets: 'Примеры:', prClassic: 'Встречное', prDelayStop: 'Δt + Остановка',
      prRiver: 'Течение реки', prTrain: 'Поезд & Мост', prAverage: 'Средняя v',
      mOpposite: 'Встречное', mCatchup: 'Догонка', mRiver: 'Река',
      mCircle: 'Круг', mTrain: 'Поезд & мост', mAverage: 'Средняя скорость',
      paramsTitle: 'Параметры задачи', delayStopTitle: 'Задержка старта (Δt) и остановка',
      delay2Label: 'Задержка 2-й машины Δt (ч)', stop1Label: 'Остановка 1-й машины (ч)',
      avgSplitTitle: 'Доля 1-го участка пути (S₁ / S)', avgRatioLabel: 'Доля 1-го участка (%)',
      animSpeed: 'Скорость анимации', btnStart: 'Запустить', btnPause: 'Пауза',
      timeAxis: 'Шкала времени (t)', graphTitle: 'График координаты — x(t)',
      mathModelTitle: 'Математическая модель', stepByStep: 'Пошагово',
      mod2Badge: 'Модуль 02 • Процентная концентрация', mod2Title: 'Лаборатория смесей, растворов и сушки',
      mod2Desc: 'Смешивание растворов, квадрат Пирсона, выпаривание и классическая модель ЕНТ «Сушка фруктов».',
      mixBlend: 'Смешивание', mixPearson: 'Квадрат Пирсона', mixEvap: 'Вода / Выпаривание', mixDrying: 'Сушка фруктов',
      beakerParams: 'Параметры сосудов', btnPour: 'Анимация смешивания', totalMass: 'Общая масса',
      pureSolute: 'Чистое вещество', finalConc: 'Итоговая концентрация (ω)', labVisual: 'Визуализация',
      massFractionEq: 'Уравнение массовой доли', pearsonDiag: 'Диаграмма креста', evapParams: 'Параметры процесса',
      subEvap: 'Выпаривание (−вода)', subDilute: 'Добавить воду (+0%)', btnRunExp: 'Начать опыт',
      newMass: 'Новая масса', newConc: 'Новая ω',
      dryTitle: 'Модель сушки фруктов', dryGrape: 'Виноград → Изюм', dryApple: 'Яблоки → Сухофрукты', dryApricot: 'Абрикос → Курага',
      dryFreshMass: 'Масса свежих фруктов m₁ (кг)', dryFreshWater: 'Влажность свежих w₁ (%)', dryFinalWater: 'Влажность сушёных w₂ (%)',
      btnDryAnim: 'Анимация сушки', dryMatter: 'Сухое вещество (const)', dryResultMass: 'Масса сушёных m₂',
      dryEvapWater: 'Испарившаяся вода', dryShrink: 'Уменьшение веса', dryVisualTitle: 'Баланс влаги и сухого вещества',
      dryMathTitle: 'Инвариант сухого вещества (Метод ЕНТ)',
      mod3Badge: 'Модуль 03 • Совместная работа', mod3Title: 'Симулятор труб и производительности',
      mod3Desc: 'Исследуйте часовую производительность (1/T) наполняющих и сливных труб.',
      pipeParams: 'Параметры труб', drainPipe: '3-я труба (Слив)', drainHint: 'Параллельный слив воды',
      btnFillStart: 'Начать наполнение', fillTime: 'Время заполнения', netRate: 'Скорость P', tankModel: 'Модель бассейна', rateEqTitle: 'Уравнение работы',
      mod4Badge: 'Модуль 04 • Финансовая грамотность (PISA)', mod4Title: 'Финансовая математика: Простые и сложные проценты',
      mod4Desc: 'Сравните линейный и экспоненциальный рост вклада на интерактивном графике.',
      finParams: 'Параметры вклада', simpleInt: 'Простые %', compoundInt: 'Сложные %', netGrowth: 'Прирост %',
      finChartTitle: 'Динамика роста: Линейный vs Экспоненциальный', finFormulas: 'Финансовые формулы', finTable: 'Таблица по годам',
      mod5Badge: 'Модуль 05 • Адаптивный тренажёр', mod5Title: 'Интерактивный тренажёр ЕНТ и Конструктор уравнений',
      mod5Desc: 'Решение задач, сборка уравнений методом Drag & Drop, работа над ошибками и диагностика.',
      stTotal: 'Решено:', stCorrect: 'Верно:', stAcc: 'Точность:', stStreak: 'Серия:',
      trPracticeTab: 'Решение задач', trBuilderTab: 'Сборка уравнения (Drag & Drop)', trMistakesTab: 'Ошибки', trDiagTab: 'Диагностика',
      catAll: 'Все', catMotion: 'Движение & Средняя v', catMix: 'Смеси & Сушка', catPipes: 'Трубы', catFin: 'Финансы',
      btnNewProb: 'Новая задача ↻', btnCheck: 'Проверить', btnFormula: 'Формула', btnSolution: 'Решение', btnHandbook: 'Справочник', btnToSim: 'В симулятор',
      ddHint: 'Перетащите или нажмите на блоки, чтобы составить уравнение', ddDropLabel: 'Математическая модель (область уравнения):',
      ddBankLabel: 'Доступные блоки (перетащите или кликните):', ddCheck: 'Проверить уравнение', ddClear: 'Очистить', ddShowAns: 'Показать ответ',
      mistakesTitle: 'Работа над ошибками', btnClearList: 'Очистить', diagTitle: 'Диагностика знаний', btnResetStats: 'Сброс',
      mod6Badge: 'Модуль 06 • Инструмент учителя', mod6Title: 'Генератор контрольных работ (PDF / Печать)',
      mod6Desc: 'До 30 уникальных вариантов и готовые ключи ответов на отдельной странице.',
      examSettings: 'Настройки', varCount: 'Варианты', probCount: 'Задач в варианте', keySep: 'Ключи отдельно',
      btnGenVars: 'Сгенерировать', btnPrint: 'Печать / PDF', previewSheet: 'Предпросмотр',
      aboutTitle: 'Система интерактивного моделирования текстовых задач на движение и смеси',
      aboutLead: 'MathModel KZ v4.4 — учебная платформа для моделирования школьных и экзаменационных задач с 60 FPS анимацией, голосовым парсером, Drag & Drop конструктором уравнений и поддержкой 3 языков.',
      parserTitle: 'Автоматический анализ текста задачи', parserDesc: 'Вставьте текст задачи, выберите пример или продиктуйте условие голосом.',
      btnVoice: 'Диктовать голосом', btnVoiceListening: 'Слушаю...', btnAnalyze: 'Анализировать', btnLaunchSim: 'Открыть в симуляторе',
      formulasTitle: 'Справочник основных формул', shareTitle: 'Поделиться задачей', btnCopy: 'Копировать'
    },
    en: {
      brandSub: 'Sh. Ualikhanov KU • MK-231',
      navMotion: 'Motion', navMixtures: 'Mixtures', navPipes: 'Pipes',
      navFinance: 'Finance', navTrainer: 'Trainer', navExam: 'Exam PDF', navAbout: 'About',
      btnParser: 'Parser', mod1Badge: 'Module 01 • Kinematic Modeling',
      mod1Title: 'Interactive Motion Word-Problem Simulator',
      mod1Desc: 'Explore opposite & catch-up motion (with start delay Δt and stops), river current, circular track, train-bridge, and average speed.',
      quickPresets: 'Quick presets:', prClassic: 'Opposite', prDelayStop: 'Δt + Stop',
      prRiver: 'River Current', prTrain: 'Train & Bridge', prAverage: 'Avg Speed',
      mOpposite: 'Opposite', mCatchup: 'Catch-up', mRiver: 'River',
      mCircle: 'Circular', mTrain: 'Train & Bridge', mAverage: 'Average Speed',
      paramsTitle: 'Problem Parameters', delayStopTitle: 'Start Delay (Δt) & Mid-Trip Stop',
      delay2Label: 'Car 2 start delay Δt (h)', stop1Label: 'Car 1 pause duration (h)',
      avgSplitTitle: 'Segment 1 Distance Share (S₁ / S)', avgRatioLabel: 'Segment 1 share (%)',
      animSpeed: 'Animation speed', btnStart: 'Start', btnPause: 'Pause',
      timeAxis: 'Time axis (t)', graphTitle: 'Position Graph — x(t)',
      mathModelTitle: 'Mathematical Model', stepByStep: 'Step-by-step',
      mod2Badge: 'Module 02 • Percentage Concentration', mod2Title: 'Mixtures, Solutions & Fruit Drying Lab',
      mod2Desc: 'Blend solutions, apply Pearson\'s Square, evaporate water, and model the classic Fruit Drying invariant.',
      mixBlend: 'Blending', mixPearson: 'Pearson Square', mixEvap: 'Dilute / Evaporate', mixDrying: 'Fruit Drying',
      beakerParams: 'Beaker Parameters', btnPour: 'Pour Animation', totalMass: 'Total Mass',
      pureSolute: 'Pure Solute', finalConc: 'Final Concentration (ω)', labVisual: 'Lab Visualization',
      massFractionEq: 'Mass Fraction Equation', pearsonDiag: 'Cross Diagram', evapParams: 'Process Parameters',
      subEvap: 'Evaporate (−water)', subDilute: 'Add Water (+0%)', btnRunExp: 'Run Experiment',
      newMass: 'New Mass', newConc: 'New ω',
      dryTitle: 'Fruit Drying Model', dryGrape: 'Grapes → Raisins', dryApple: 'Apples → Dried', dryApricot: 'Apricots → Dried',
      dryFreshMass: 'Fresh fruit mass m₁ (kg)', dryFreshWater: 'Fresh water % w₁', dryFinalWater: 'Dried water % w₂',
      btnDryAnim: 'Dry Animation', dryMatter: 'Dry Matter (const)', dryResultMass: 'Dried Mass m₂',
      dryEvapWater: 'Water Lost', dryShrink: 'Mass Ratio', dryVisualTitle: 'Water vs Dry Matter Balance',
      dryMathTitle: 'Dry Matter Invariant Formula',
      mod3Badge: 'Module 03 • Work & Rates', mod3Title: 'Pipes & Combined Work Simulator',
      mod3Desc: 'Explore hourly flow rates (1/T) for filling and draining pipes with live tank animation.',
      pipeParams: 'Pipe Parameters', drainPipe: 'Pipe 3 (Drain)', drainHint: 'Simultaneous draining',
      btnFillStart: 'Start Filling', fillTime: 'Fill Time', netRate: 'Net Rate P', tankModel: 'Water Tank Model', rateEqTitle: 'Rate Equation',
      mod4Badge: 'Module 04 • Financial Literacy (PISA)', mod4Title: 'Financial Math: Simple vs Compound Interest',
      mod4Desc: 'Compare linear (simple) and exponential (compound) growth dynamically.',
      finParams: 'Deposit Parameters', simpleInt: 'Simple Interest', compoundInt: 'Compound Interest', netGrowth: 'Growth %',
      finChartTitle: 'Growth Dynamics: Linear vs Exponential', finFormulas: 'Financial Formulas', finTable: 'Yearly Table',
      mod5Badge: 'Module 05 • Adaptive Trainer', mod5Title: 'Interactive Trainer & Drag-and-Drop Equation Builder',
      mod5Desc: 'Solve problems, build equations from blocks via Drag & Drop, review mistakes, and check diagnostics.',
      stTotal: 'Solved:', stCorrect: 'Correct:', stAcc: 'Accuracy:', stStreak: 'Streak:',
      trPracticeTab: 'Solve Problems', trBuilderTab: 'Equation Builder (Drag & Drop)', trMistakesTab: 'Mistakes', trDiagTab: 'Diagnostics',
      catAll: 'All', catMotion: 'Motion & Avg v', catMix: 'Mixtures & Drying', catPipes: 'Pipes', catFin: 'Finance',
      btnNewProb: 'New Problem ↻', btnCheck: 'Check', btnFormula: 'Formula', btnSolution: 'Solution', btnHandbook: 'Handbook', btnToSim: 'Open in Simulator',
      ddHint: 'Drag or click blocks to assemble the correct equation', ddDropLabel: 'Mathematical model (equation zone):',
      ddBankLabel: 'Available blocks (drag or click):', ddCheck: 'Check Equation', ddClear: 'Clear', ddShowAns: 'Show Answer',
      mistakesTitle: 'Mistake Review', btnClearList: 'Clear', diagTitle: 'Topic Diagnostics', btnResetStats: 'Reset',
      mod6Badge: 'Module 06 • Teacher Tool', mod6Title: 'Printable Exam Generator (PDF)',
      mod6Desc: 'Generate up to 30 unique variants with an automatic answer key on a separate page.',
      examSettings: 'Settings', varCount: 'Variants', probCount: 'Tasks / Variant', keySep: 'Separate Key Page',
      btnGenVars: 'Generate Variants', btnPrint: 'Print / PDF', previewSheet: 'Print Preview',
      aboutTitle: 'Interactive Modeling System for Motion & Mixture Word Problems',
      aboutLead: 'MathModel KZ v4.4 is an interactive platform featuring 60 FPS simulations, voice-enabled problem parsing, Drag & Drop equation building, and full trilingual (KZ/RU/EN) PWA support.',
      parserTitle: 'Smart Word-Problem Parser', parserDesc: 'Paste a problem, choose a sample, or dictate using the microphone.',
      btnVoice: 'Voice Input', btnVoiceListening: 'Listening...', btnAnalyze: 'Analyze', btnLaunchSim: 'Launch in Simulator',
      formulasTitle: 'Core Formulas Reference', shareTitle: 'Share Problem', btnCopy: 'Copy'
    }
  };

  let curLang = localStorage.getItem('mathmodel_lang') || 'kk';
  let activeTab = 'motion';

  function applyLang(lang) {
    curLang = I18N[lang] ? lang : 'kk';
    localStorage.setItem('mathmodel_lang', curLang);
    document.documentElement.lang = curLang;
    $$('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === curLang));
    const dict = I18N[curLang];
    $$('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n;
      if (dict[k]) el.textContent = dict[k];
    });
    renderAllStatic();
  }

  $$('.lang-btn').forEach((btn) => btn.addEventListener('click', () => {
    SoundFX.click();
    applyLang(btn.dataset.lang);
  }));

  /* =========================================================
     WEB AUDIO API ДЫБЫСТЫҚ ЖҮЙЕСІ
     ========================================================= */
  const SoundFX = (() => {
    let enabled = localStorage.getItem('mathmodel_sound') !== 'off';
    let ctx = null;
    const ac = () => {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
      if (ctx && ctx.state === 'suspended') ctx.resume();
      return ctx;
    };
    const tone = (f, d, type = 'sine', v = 0.08, delay = 0) => {
      if (!enabled) return;
      const c = ac(); if (!c) return;
      const t0 = c.currentTime + delay;
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(v, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(g); g.connect(c.destination);
      o.start(t0); o.stop(t0 + d + 0.02);
    };
    return {
      isEnabled: () => enabled,
      toggle() { enabled = !enabled; localStorage.setItem('mathmodel_sound', enabled ? 'on' : 'off'); if (enabled) this.click(); return enabled; },
      click() { tone(560, 0.05, 'triangle', 0.04); },
      meet() { tone(523.25, 0.16, 'sine', 0.09, 0); tone(659.25, 0.18, 'sine', 0.09, 0.09); tone(783.99, 0.28, 'sine', 0.09, 0.18); },
      full() { tone(440, 0.14, 'sine', 0.08, 0); tone(554.37, 0.14, 'sine', 0.08, 0.08); tone(659.25, 0.25, 'sine', 0.08, 0.16); },
      pour() { tone(320, 0.22, 'sine', 0.05, 0); tone(420, 0.25, 'triangle', 0.05, 0.12); },
      correct() { tone(587.33, 0.12, 'sine', 0.09, 0); tone(880, 0.24, 'sine', 0.09, 0.1); },
      wrong() { tone(220, 0.18, 'sawtooth', 0.05, 0); tone(175, 0.24, 'sawtooth', 0.05, 0.12); }
    };
  })();

  /* =========================================================
     OFFLINE QR-КОД ГЕНЕРАТОРЫ (ISO/IEC 18004, EC-L, V1-V10)
     ========================================================= */
  const QRGen = (() => {
    const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
    const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);
    const rsPoly = (deg) => {
      let poly = [1];
      for (let i = 0; i < deg; i++) {
        const next = new Array(poly.length + 1).fill(0);
        for (let j = 0; j < poly.length; j++) { next[j] ^= poly[j]; next[j + 1] ^= gfMul(poly[j], EXP[i]); }
        poly = next;
      }
      return poly;
    };
    const rsRem = (data, ecLen) => {
      const gen = rsPoly(ecLen), res = new Uint8Array(data.length + ecLen);
      res.set(data);
      for (let i = 0; i < data.length; i++) {
        const f = res[i];
        if (f) for (let j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], f);
      }
      return res.slice(data.length);
    };
    const SPECS = [
      null,
      [1, 19, 7, [[1, 19]], []], [2, 34, 10, [[1, 34]], [6, 18]], [3, 55, 15, [[1, 55]], [6, 22]],
      [4, 80, 20, [[1, 80]], [6, 26]], [5, 108, 26, [[1, 108]], [6, 30]], [6, 136, 18, [[2, 68]], [6, 34]],
      [7, 156, 20, [[2, 78]], [6, 22, 38]], [8, 194, 24, [[2, 97]], [6, 24, 42]],
      [9, 232, 30, [[2, 116]], [6, 26, 46]], [10, 274, 18, [[2, 68], [2, 69]], [6, 28, 50]]
    ];
    const VER_BITS = { 7: 0x7c94, 8: 0x85bc, 9: 0x9a99, 10: 0xa4d3 };

    function encode(text) {
      const bytes = Array.from(new TextEncoder().encode(text));
      let ver = 1;
      for (; ver <= 10; ver++) if (4 + (ver < 10 ? 8 : 16) + bytes.length * 8 <= SPECS[ver][1] * 8) break;
      if (ver > 10) ver = 10;
      const [, totalData, ecLen, blockDefs, align] = SPECS[ver];
      const trimmed = bytes.slice(0, totalData - (ver < 10 ? 2 : 3));
      const bits = [];
      const push = (v, l) => { for (let i = l - 1; i >= 0; i--) bits.push((v >> i) & 1); };
      push(4, 4); push(trimmed.length, ver < 10 ? 8 : 16);
      trimmed.forEach((b) => push(b, 8));
      for (let i = 0; i < 4 && bits.length < totalData * 8; i++) bits.push(0);
      while (bits.length % 8) bits.push(0);
      const cw = [];
      for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; cw.push(b); }
      const pad = [0xec, 0x11]; let pi = 0;
      while (cw.length < totalData) { cw.push(pad[pi % 2]); pi++; }
      const dBlks = [], eBlks = []; let off = 0;
      for (const [cnt, dl] of blockDefs) for (let c = 0; c < cnt; c++) {
        const sl = cw.slice(off, off + dl); off += dl;
        dBlks.push(sl); eBlks.push(Array.from(rsRem(sl, ecLen)));
      }
      const stream = [], maxD = Math.max(...dBlks.map((b) => b.length));
      for (let i = 0; i < maxD; i++) for (const b of dBlks) if (i < b.length) stream.push(b[i]);
      for (let i = 0; i < ecLen; i++) for (const b of eBlks) stream.push(b[i]);

      const size = ver * 4 + 17;
      const mat = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
      const isF = Array.from({ length: size }, () => new Uint8Array(size));
      const setF = (r, c, v) => { if (r >= 0 && r < size && c >= 0 && c < size) { mat[r][c] = v ? 1 : 0; isF[r][c] = 1; } };
      const finder = (r0, c0) => {
        for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
          const ins = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          setF(r0 + r, c0 + c, ins && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)));
        }
      };
      finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
      for (const r of align) for (const c of align) if (!isF[r][c]) {
        for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) setF(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
      }
      for (let i = 8; i < size - 8; i++) { if (!isF[6][i]) setF(6, i, i % 2 === 0); if (!isF[i][6]) setF(i, 6, i % 2 === 0); }
      setF(size - 8, 8, 1);
      for (let i = 0; i < 9; i++) { if (!isF[8][i]) setF(8, i, 0); if (!isF[i][8]) setF(i, 8, 0); }
      for (let i = size - 8; i < size; i++) { if (!isF[8][i]) setF(8, i, 0); if (!isF[i][8]) setF(i, 8, 0); }
      if (ver >= 7) {
        const vb = VER_BITS[ver];
        for (let i = 0; i < 18; i++) { const b = (vb >> i) & 1; setF(Math.floor(i / 3), size - 11 + (i % 3), b); setF(size - 11 + (i % 3), Math.floor(i / 3), b); }
      }
      let bi = 0, up = true; const totB = stream.length * 8;
      for (let col = size - 1; col >= 1; col -= 2) {
        if (col === 6) col--;
        for (let step = 0; step < size; step++) {
          const r = up ? size - 1 - step : step;
          for (let dx = 0; dx < 2; dx++) {
            const c = col - dx;
            if (!isF[r][c]) {
              let bit = bi < totB ? (stream[bi >> 3] >> (7 - (bi & 7))) & 1 : 0;
              bi++;
              if ((r + c) % 2 === 0) bit ^= 1;
              mat[r][c] = bit;
            }
          }
        }
        up = !up;
      }
      const fv = 0x77c4; // EC-L, Mask 0
      for (let i = 0; i <= 5; i++) mat[8][i] = (fv >> (14 - i)) & 1;
      mat[8][7] = (fv >> 8) & 1; mat[8][8] = (fv >> 7) & 1; mat[7][8] = (fv >> 6) & 1;
      for (let i = 9; i < 15; i++) mat[14 - i][8] = (fv >> (14 - i)) & 1;
      for (let i = 0; i < 8; i++) mat[8][size - 1 - i] = (fv >> i) & 1;
      for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = (fv >> (14 - i)) & 1;
      return mat;
    }

    return {
      drawToCanvas(canvas, text) {
        const mat = encode(text), n = mat.length, q = 3;
        const sc = Math.floor(canvas.width / (n + q * 2));
        const off = Math.floor((canvas.width - sc * (n + q * 2)) / 2);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#0f172a';
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (mat[r][c] === 1) ctx.fillRect(off + (c + q) * sc, off + (r + q) * sc, sc, sc);
      }
    };
  })();

  /* =========================================================
     PWA & PNG EXPORT & UI CONTROLS
     ========================================================= */
  if ('serviceWorker' in navigator && /^https?:/.test(window.location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  let deferredInstall = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstall = e;
    $('#pwaInstallBtn').classList.remove('hidden');
  });
  $('#pwaInstallBtn').addEventListener('click', async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt();
    await deferredInstall.userChoice;
    deferredInstall = null;
    $('#pwaInstallBtn').classList.add('hidden');
  });

  // PNG Export
  $$('[data-export-png]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.exportPng;
      const canvas = $(`#${id}`);
      if (!canvas) return;
      const link = document.createElement('a');
      link.download = `MathModel_KZ_v4.4_${id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      SoundFX.click();
      showToast('PNG сурет сақталды ✓');
    });
  });

  // Theme, Sound, Fullscreen, Tabs, Modals
  document.documentElement.setAttribute('data-theme', localStorage.getItem('mathmodel_theme') || 'dark');
  $('#themeToggle').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('mathmodel_theme', next);
    SoundFX.click(); renderAllStatic();
  });

  const syncSound = () => {
    const on = SoundFX.isEnabled();
    $('#soundToggleBtn').classList.toggle('active-soft', on);
    $('.icon-sound-on').classList.toggle('hidden', !on);
    $('.icon-sound-off').classList.toggle('hidden', on);
  };
  syncSound();
  $('#soundToggleBtn').addEventListener('click', () => { SoundFX.toggle(); syncSound(); });

  $('#fullscreenBtn').addEventListener('click', () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  function switchTab(tab) {
    activeTab = tab;
    $$('.nav-btn').forEach((b) => {
      const a = b.dataset.tab === tab;
      b.classList.toggle('active', a); b.setAttribute('aria-selected', String(a));
    });
    $$('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tab}`));
    requestAnimationFrame(renderAllStatic);
  }
  $$('.nav-btn').forEach((b) => b.addEventListener('click', () => { SoundFX.click(); switchTab(b.dataset.tab); }));
  $('#brandHomeLink').addEventListener('click', (e) => { e.preventDefault(); switchTab('motion'); });

  const openModal = (id) => { SoundFX.click(); $(`#${id}`).classList.remove('hidden'); };
  const closeModal = (id) => $(`#${id}`).classList.add('hidden');
  $$('[data-close-modal]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.closeModal)));
  $$('.modal-backdrop').forEach((bd) => bd.addEventListener('click', (e) => { if (e.target === bd) bd.classList.add('hidden'); }));
  $('#openParserBtn').addEventListener('click', () => openModal('parserModal'));
  $('#formulasBtn').addEventListener('click', () => openModal('formulasModal'));
  $('#trOpenFormulasBtn').addEventListener('click', () => openModal('formulasModal'));

  /* =========================================================
     МАРКЕР ТАҚТАСЫ (M)
     ========================================================= */
  const marker = { active: false, drawing: false, color: '#f43f5e', size: 4.5, strokes: [], cur: null };
  const mCanvas = $('#markerCanvas'), mCtx = mCanvas.getContext('2d');
  function resizeMarker() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    mCanvas.width = window.innerWidth * dpr; mCanvas.height = window.innerHeight * dpr;
    mCtx.setTransform(dpr, 0, 0, dpr, 0, 0); redrawMarker();
  }
  function redrawMarker() {
    mCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    mCtx.lineCap = 'round'; mCtx.lineJoin = 'round';
    marker.strokes.forEach((s) => {
      if (s.pts.length < 2) return;
      mCtx.strokeStyle = s.color; mCtx.lineWidth = s.size;
      mCtx.beginPath(); mCtx.moveTo(s.pts[0].x, s.pts[0].y);
      for (let i = 1; i < s.pts.length; i++) mCtx.lineTo(s.pts[i].x, s.pts[i].y);
      mCtx.stroke();
    });
  }
  function toggleMarker(force) {
    marker.active = typeof force === 'boolean' ? force : !marker.active;
    $('#markerOverlay').classList.toggle('hidden', !marker.active);
    $('#markerToggleBtn').classList.toggle('active-marker', marker.active);
    if (marker.active) resizeMarker();
  }
  $('#markerToggleBtn').addEventListener('click', () => toggleMarker());
  $('#markerExitBtn').addEventListener('click', () => toggleMarker(false));
  $('#markerClearBtn').addEventListener('click', () => { marker.strokes = []; redrawMarker(); });
  $('#markerUndoBtn').addEventListener('click', () => { marker.strokes.pop(); redrawMarker(); });
  $$('.m-color').forEach((b) => b.addEventListener('click', () => { $$('.m-color').forEach((x) => x.classList.remove('active')); b.classList.add('active'); marker.color = b.dataset.color; }));
  $$('.m-size').forEach((b) => b.addEventListener('click', () => { $$('.m-size').forEach((x) => x.classList.remove('active')); b.classList.add('active'); marker.size = Number(b.dataset.size); }));
  const pPos = (e) => e.touches?.[0] ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY };
  mCanvas.addEventListener('mousedown', (e) => { if (!marker.active) return; marker.drawing = true; marker.cur = { color: marker.color, size: marker.size, pts: [pPos(e)] }; marker.strokes.push(marker.cur); });
  mCanvas.addEventListener('mousemove', (e) => { if (!marker.drawing) return; marker.cur.pts.push(pPos(e)); redrawMarker(); });
  window.addEventListener('mouseup', () => { marker.drawing = false; });
  mCanvas.addEventListener('touchstart', (e) => { if (!marker.active) return; marker.drawing = true; marker.cur = { color: marker.color, size: marker.size, pts: [pPos(e)] }; marker.strokes.push(marker.cur); }, { passive: false });
  mCanvas.addEventListener('touchmove', (e) => { if (!marker.drawing) return; e.preventDefault(); marker.cur.pts.push(pPos(e)); redrawMarker(); }, { passive: false });
  window.addEventListener('touchend', () => { marker.drawing = false; });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (marker.active) toggleMarker(false); $$('.modal-backdrop').forEach((m) => m.classList.add('hidden')); }
    else if (e.key.toLowerCase() === 'm' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) toggleMarker();
  });

  /* =========================================================
     1-МОДУЛЬ: ҚОЗҒАЛЫС СИМУЛЯТОРЫ (6 РЕЖИМ: + Δt/АЯЛДАУ + ОРТАША v)
     ========================================================= */
  const motion = {
    mode: 'opposite', // opposite | catchup | river | circle | train | average
    S: 360, v1: 70, v2: 50,
    delay2: 0, stop1: 0, avgRatio: 50,
    speed: 1, t: 0, playing: false, lastFrame: 0
  };

  const mEls = {
    dist: $('#mDist'), v1: $('#mV1'), v2: $('#mV2'),
    delay2: $('#mDelay2'), stop1: $('#mStop1'), avgRatio: $('#mAvgRatio'),
    delay2Val: $('#mDelay2Val'), stop1Val: $('#mStop1Val'), avgRatioVal: $('#mAvgRatioVal'),
    delayPanel: $('#mDelayStopPanel'), avgPanel: $('#mAvgSplitPanel'),
    distLabel: $('#mDistLabel'), v1Label: $('#mV1Label'), v2Label: $('#mV2Label'),
    distVal: $('#mDistVal'), v1Val: $('#mV1Val'), v2Val: $('#mV2Val'),
    speedVal: $('#mSpeedVal'), timeSlider: $('#mTimeSlider'), timeReadout: $('#mTimeReadout'),
    playBtn: $('#mPlayBtn'), resetBtn: $('#mResetBtn'), statusPill: $('#motionStatusPill'), alert: $('#motionAlert'),
    kpiTime: $('#mKpiTime'), kpiMeet: $('#mKpiMeet'), kpiDelta: $('#mKpiDelta'), kpiRel: $('#mKpiRel'),
    kpiL1: $('#kpiLabel1'), kpiL2: $('#kpiLabel2'), kpiL3: $('#kpiLabel3'), kpiL4: $('#kpiLabel4'),
    leg1: $('#leg1'), leg2: $('#leg2'), leg3: $('#leg3'), sceneTitle: $('#mSceneTitle'),
    mathBox: $('#motionMathBox'), sceneCanvas: $('#motionSceneCanvas'), graphCanvas: $('#motionGraphCanvas')
  };

  // Бөлшек-сызықтық x1(t), x2(t) функциялары (Δt және аялдау үшін дәл модель)
  function getStopStart() {
    return motion.stop1 > 0 ? Math.min(1, Math.max(0.5, motion.S / Math.max(1, motion.v1 * 3))) : 9999;
  }

  function posCar1(t) {
    const ts = getStopStart();
    if (motion.stop1 <= 0 || t <= ts) return motion.v1 * t;
    if (t <= ts + motion.stop1) return motion.v1 * ts;
    return motion.v1 * (t - motion.stop1);
  }

  function posCar2(t) {
    const dt = motion.delay2;
    const movingT = Math.max(0, t - dt);
    return motion.mode === 'opposite' ? motion.S - motion.v2 * movingT : motion.S + motion.v2 * movingT;
  }

  function solvePiecewiseMeeting() {
    const ts = getStopStart();
    const te = ts + motion.stop1;
    const dt = motion.delay2;
    const knots = [0, ts, te, dt].filter((k) => Number.isFinite(k) && k >= 0 && k < 500).sort((a, b) => a - b);
    knots.push(1000);
    const diff = (t) => posCar1(t) - posCar2(t);
    for (let i = 0; i < knots.length - 1; i++) {
      const a = knots[i], b = knots[i + 1];
      if (b - a < 1e-9) continue;
      const fa = diff(a), fb = diff(b);
      if (Math.abs(fa) < 1e-7) return a;
      if (fa < 0 && fb >= 0) {
        return a + ((0 - fa) / (fb - fa)) * (b - a);
      }
    }
    return null;
  }

  function calcMotionModel() {
    const { mode, S, v1, v2 } = motion;
    if (mode === 'opposite') {
      const tMeet = solvePiecewiseMeeting();
      const xMeet = tMeet !== null ? posCar1(tMeet) : S / 2;
      return { valid: tMeet !== null, tTotal: tMeet || 4, tMeet, xMeet, vRel: v1 + v2, xMax: S, unitT: 'сағ', unitD: 'км', stopStart: getStopStart() };
    }
    if (mode === 'catchup') {
      if (v1 <= v2) {
        return {
          valid: false,
          reason: `1-көлік 2-көлікті қуып жете алмайды, себебі v₁ (${v1}) ≤ v₂ (${v2}).`,
          tTotal: 4, tMeet: null, xMeet: null, vRel: v1 - v2, xMax: S + v2 * 4, unitT: 'сағ', unitD: 'км', stopStart: getStopStart()
        };
      }
      const tMeet = solvePiecewiseMeeting();
      const xMeet = tMeet !== null ? posCar1(tMeet) : S;
      return { valid: tMeet !== null, tTotal: tMeet || 4, tMeet, xMeet, vRel: v1 - v2, xMax: Math.max(S, xMeet), unitT: 'сағ', unitD: 'км', stopStart: getStopStart() };
    }
    if (mode === 'river') {
      const vDown = v1 + v2, vUp = v1 - v2, tDown = S / vDown;
      if (vUp <= 0) {
        return { valid: false, reason: `Қайық ағысқа қарсы жүзе алмайды (vқ=${v1} ≤ vа=${v2}).`, tTotal: tDown, tDown, tUp: null, tMeet: null, xMeet: S, vRel: vDown, xMax: S, unitT: 'сағ', unitD: 'км' };
      }
      const tUp = S / vUp;
      return { valid: true, tTotal: tDown + tUp, tDown, tUp, tMeet: tDown + tUp, xMeet: 0, vDown, vUp, vRel: vDown, xMax: S, unitT: 'сағ', unitD: 'км' };
    }
    if (mode === 'circle') {
      if (v1 === v2) return { valid: false, reason: `v₁ = v₂ = ${v1} км/сағ — басып озу болмайды.`, tTotal: 4, tMeet: null, xMeet: null, vRel: 0, xMax: S, unitT: 'сағ', unitD: 'км' };
      const vRel = Math.abs(v1 - v2), tMeet = S / vRel;
      return { valid: true, tTotal: tMeet, tMeet, xMeet: (v1 * tMeet) % S, vRel, xMax: Math.max(v1, v2) * tMeet, unitT: 'сағ', unitD: 'км' };
    }
    if (mode === 'train') {
      const vMs = v1 / 3.6, tot = S + v2;
      return { valid: true, tTotal: tot / vMs, tMeet: tot / vMs, xMeet: tot, vMs, vRel: vMs, xMax: tot, unitT: 'сек', unitD: 'м' };
    }
    // average speed mode
    const s1 = (S * motion.avgRatio) / 100;
    const s2 = S - s1;
    const t1 = s1 / v1;
    const t2 = s2 / v2;
    const tTotal = t1 + t2;
    const vAvg = S / tTotal;
    const vArith = (v1 + v2) / 2;
    return { valid: true, tTotal, t1, t2, s1, s2, vAvg, vArith, tMeet: tTotal, xMeet: S, vRel: vAvg, xMax: S, unitT: 'сағ', unitD: 'км' };
  }

  function configureMotionSlidersForMode(mode) {
    mEls.delayPanel.classList.toggle('hidden', !(mode === 'opposite' || mode === 'catchup'));
    mEls.avgPanel.classList.toggle('hidden', mode !== 'average');
    if (mode === 'train') {
      mEls.dist.min = 50; mEls.dist.max = 1000; mEls.dist.step = 10;
      mEls.v1.min = 18; mEls.v1.max = 180; mEls.v1.step = 9;
      mEls.v2.min = 50; mEls.v2.max = 500; mEls.v2.step = 10;
    } else if (mode === 'river') {
      mEls.dist.min = 10; mEls.dist.max = 200; mEls.dist.step = 5;
      mEls.v1.min = 5; mEls.v1.max = 60; mEls.v1.step = 1;
      mEls.v2.min = 1; mEls.v2.max = 25; mEls.v2.step = 1;
    } else if (mode === 'circle') {
      mEls.dist.min = 5; mEls.dist.max = 100; mEls.dist.step = 5;
      mEls.v1.min = 5; mEls.v1.max = 80; mEls.v1.step = 1;
      mEls.v2.min = 5; mEls.v2.max = 80; mEls.v2.step = 1;
    } else {
      mEls.dist.min = 20; mEls.dist.max = 1000; mEls.dist.step = 10;
      mEls.v1.min = 10; mEls.v1.max = 160; mEls.v1.step = 5;
      mEls.v2.min = 10; mEls.v2.max = 150; mEls.v2.step = 5;
    }
  }

  function updateMotionLabels() {
    mEls.delay2Val.textContent = `${fmt(motion.delay2)} сағ`;
    mEls.stop1Val.textContent = `${fmt(motion.stop1)} сағ`;
    const s1 = (motion.S * motion.avgRatio) / 100;
    mEls.avgRatioVal.textContent = `${motion.avgRatio}% (${fmt(s1, 0)} + ${fmt(motion.S - s1, 0)} км)`;

    if (motion.mode === 'train') {
      mEls.distLabel.textContent = 'Көпір ұзындығы L_к (м)';
      mEls.v1Label.textContent = 'Пойыз жылдамдығы v (км/сағ)';
      mEls.v2Label.textContent = 'Пойыз ұзындығы L_п (м)';
      mEls.distVal.textContent = `${motion.S} м`;
      mEls.v1Val.textContent = `${motion.v1} км/сағ (${fmt(motion.v1 / 3.6, 1)} м/с)`;
      mEls.v2Val.textContent = `${motion.v2} м`;
      mEls.leg1.textContent = 'Пойыз басы'; mEls.leg2.textContent = 'Соңғы вагон'; mEls.leg3.textContent = 'Көпір шегі';
      mEls.kpiL1.textContent = 'Өту уақыты'; mEls.kpiL2.textContent = 'Жалпы жол'; mEls.kpiL3.textContent = 'Өтілген'; mEls.kpiL4.textContent = 'v (м/с)';
      mEls.sceneTitle.textContent = 'Пойыздың көпірден толық өтуі';
      return;
    }
    if (motion.mode === 'average') {
      mEls.distLabel.textContent = 'Жалпы жол S (км)';
      mEls.v1Label.textContent = '1-бөлік жылдамдығы v₁ (км/сағ)';
      mEls.v2Label.textContent = '2-бөлік жылдамдығы v₂ (км/сағ)';
      mEls.distVal.textContent = `${motion.S} км`;
      mEls.v1Val.textContent = `${motion.v1} км/сағ`;
      mEls.v2Val.textContent = `${motion.v2} км/сағ`;
      mEls.leg1.textContent = '1-бөлік (v₁)'; mEls.leg2.textContent = '2-бөлік (v₂)'; mEls.leg3.textContent = 'Орташа v сызығы';
      mEls.kpiL1.textContent = 'Нақты v_орт'; mEls.kpiL2.textContent = 'Қате (v₁+v₂)/2'; mEls.kpiL3.textContent = 'Жалпы уақыт T'; mEls.kpiL4.textContent = 'Айырмасы';
      mEls.sceneTitle.textContent = 'Орташа жылдамдық симуляторы (S₁/v₁ + S₂/v₂)';
      return;
    }

    mEls.distVal.textContent = `${motion.S} км`;
    mEls.v1Val.textContent = `${motion.v1} км/сағ`;
    mEls.v2Val.textContent = `${motion.v2} км/сағ`;
    mEls.kpiL3.textContent = 'Ағымдағы ΔS'; mEls.leg3.textContent = 'Нысана';
    if (motion.mode === 'river') {
      mEls.distLabel.textContent = 'Айлақ арасы S (км)'; mEls.v1Label.textContent = 'Қайық vқ (км/сағ)'; mEls.v2Label.textContent = 'Ағыс vа (км/сағ)';
      mEls.leg1.textContent = 'Қайық'; mEls.leg2.textContent = 'Ағыс';
      mEls.kpiL1.textContent = 'Жалпы уақыт'; mEls.kpiL2.textContent = 'Ағыспен / Қарсы'; mEls.kpiL4.textContent = 'v_ағыспен';
      mEls.sceneTitle.textContent = 'Өзен ағысымен және қарсы қозғалыс';
    } else if (motion.mode === 'circle') {
      mEls.distLabel.textContent = 'Шеңбер L (км)'; mEls.v1Label.textContent = '1-спортшы v₁'; mEls.v2Label.textContent = '2-спортшы v₂';
      mEls.leg1.textContent = '1-спортшы'; mEls.leg2.textContent = '2-спортшы';
      mEls.kpiL1.textContent = 'Озу уақыты'; mEls.kpiL2.textContent = '1-ші жолы'; mEls.kpiL4.textContent = '|v₁ − v₂|';
      mEls.sceneTitle.textContent = 'Шеңбер бойымен қозғалыс';
    } else {
      mEls.distLabel.textContent = 'Арақашықтық S (км)'; mEls.v1Label.textContent = '1-көлік v₁ (км/сағ)'; mEls.v2Label.textContent = '2-көлік v₂ (км/сағ)';
      mEls.leg1.textContent = '1-көлік'; mEls.leg2.textContent = '2-көлік';
      mEls.kpiL1.textContent = 'Кездесу уақыты'; mEls.kpiL2.textContent = 'Кездесу нүктесі';
      mEls.kpiL4.textContent = motion.mode === 'opposite' ? 'v₁ + v₂' : 'v₁ − v₂';
      mEls.sceneTitle.textContent = motion.mode === 'opposite' ? 'Қарама-қарсы қозғалыс' : 'Қуып жету қозғалысы';
    }
  }

  function renderMotionMath(res) {
    const { mode, S, v1, v2, delay2, stop1 } = motion;
    if (!res.valid) {
      mEls.mathBox.innerHTML = `<div class="math-step step-warn"><div class="math-step-title">Шекті жағдай</div><div class="formula">${res.reason}</div></div>`;
      return;
    }
    if (mode === 'average') {
      const equalHalf = motion.avgRatio === 50;
      mEls.mathBox.innerHTML = `
        <div class="math-step"><div class="math-step-title">1. Бөліктер уақыты</div><div class="formula">t₁ = ${fmt(res.s1)}/${v1} = ${fmt(res.t1)} сағ &nbsp;|&nbsp; t₂ = ${fmt(res.s2)}/${v2} = ${fmt(res.t2)} сағ</div></div>
        <div class="math-step step-ans"><div class="math-step-title">2. Нақты орташа жылдамдық</div><div class="formula">v_орт = ${S} / (${fmt(res.t1)} + ${fmt(res.t2)}) = ${fmt(res.vAvg)} км/сағ${equalHalf ? `  [= 2v₁v₂/(v₁+v₂)]` : ''}</div></div>
        <div class="math-step step-warn"><div class="math-step-title">3. Жиі кететін қате (Арифметикалық орта ≠ v_орт!)</div><div class="formula">(v₁ + v₂)/2 = ${fmt(res.vArith)} км/сағ — қате! Айырмасы: ${fmt(Math.abs(res.vArith - res.vAvg))} км/сағ</div></div>`;
      return;
    }
    if (mode === 'train') {
      mEls.mathBox.innerHTML = `
        <div class="math-step"><div class="math-step-title">1. м/с-қа аудару</div><div class="formula">v = ${v1} ÷ 3.6 = ${fmt(res.vMs)} м/с</div></div>
        <div class="math-step"><div class="math-step-title">2. Толық жол</div><div class="formula">S = L_п + L_к = ${v2} + ${S} = ${S + v2} м</div></div>
        <div class="math-step step-ans"><div class="math-step-title">3. Уақыт</div><div class="formula">t = ${S + v2} / ${fmt(res.vMs)} = ${fmt(res.tTotal)} сек</div></div>`;
      return;
    }
    if (mode === 'opposite' || mode === 'catchup') {
      const extraNote = (delay2 > 0 || stop1 > 0)
        ? `<div class="math-step"><div class="math-step-title">Ерекше шарттар (Δt және Аялдау)</div><div class="formula">${delay2 > 0 ? `2-көлік Δt = ${fmt(delay2)} сағ кеш шықты` : ''}${delay2 > 0 && stop1 > 0 ? ' • ' : ''}${stop1 > 0 ? `1-көлік t=${fmt(res.stopStart)} сағ-та ${fmt(stop1)} сағ аялдады` : ''}</div></div>`
        : '';
      const sign = mode === 'opposite' ? '+' : '−';
      const x1Str = stop1 > 0 ? `${v1}·(t − ${fmt(stop1)})` : `${v1}·t`;
      const x2Str = delay2 > 0 ? `${v2}·(t − ${fmt(delay2)})` : `${v2}·t`;
      mEls.mathBox.innerHTML = `
        ${extraNote}
        <div class="math-step"><div class="math-step-title">1. Кездесу теңдеуі</div><div class="formula">${x1Str} ${sign} ${x2Str} = ${S}</div></div>
        <div class="math-step step-ans"><div class="math-step-title">2. Дәл шешім</div><div class="formula">t* = ${fmt(res.tMeet)} сағ &nbsp;|&nbsp; x* = ${fmt(res.xMeet)} км</div></div>`;
      return;
    }
    if (mode === 'river') {
      mEls.mathBox.innerHTML = `
        <div class="math-step"><div class="math-step-title">1. Жылдамдықтар</div><div class="formula">v_ағ = ${res.vDown} &nbsp;|&nbsp; v_қарсы = ${res.vUp} км/сағ</div></div>
        <div class="math-step step-ans"><div class="math-step-title">2. Толық уақыт</div><div class="formula">T = ${S}/${res.vDown} + ${S}/${res.vUp} = ${fmt(res.tDown)} + ${fmt(res.tUp)} = ${fmt(res.tTotal)} сағ</div></div>`;
      return;
    }
    mEls.mathBox.innerHTML = `
      <div class="math-step"><div class="math-step-title">1. Салыстырмалы v</div><div class="formula">|v₁ − v₂| = ${res.vRel} км/сағ</div></div>
      <div class="math-step step-ans"><div class="math-step-title">2. 1 айналымға озу</div><div class="formula">t = ${S} / ${res.vRel} = ${fmt(res.tMeet)} сағ</div></div>`;
  }

  function updateMotionTelemetry(res) {
    const t = Math.min(motion.t, res.tTotal);
    mEls.timeReadout.textContent = `${fmt(t)} / ${fmt(res.tTotal)} ${res.unitT}`;
    mEls.timeSlider.value = res.tTotal > 0 ? Math.round((t / res.tTotal) * 1000) : 0;

    if (!res.valid) {
      mEls.alert.textContent = `⚠ ${res.reason}`; mEls.alert.classList.remove('hidden');
      mEls.statusPill.textContent = 'Шекті жағдай'; mEls.statusPill.className = 'pill pill-rose';
      mEls.kpiTime.textContent = '∞'; mEls.kpiMeet.textContent = '—'; mEls.kpiRel.textContent = `${res.vRel}`;
    } else {
      mEls.alert.classList.add('hidden');
      mEls.statusPill.textContent = motion.playing ? 'Қозғалыста...' : (t >= res.tTotal - 1e-4 ? 'Аяқталды ✓' : 'Дайын');
      mEls.statusPill.className = t >= res.tTotal - 1e-4 ? 'pill pill-emerald' : 'pill';

      if (motion.mode === 'average') {
        mEls.kpiTime.textContent = `${fmt(res.vAvg)} км/сағ`;
        mEls.kpiMeet.textContent = `${fmt(res.vArith)} км/сағ`;
        mEls.kpiDelta.textContent = `${fmt(res.tTotal)} сағ`;
        mEls.kpiRel.textContent = `${fmt(Math.abs(res.vArith - res.vAvg))} км/сағ`;
        return;
      }

      mEls.kpiTime.textContent = `${fmt(res.tTotal)} ${res.unitT}`;
      if (motion.mode === 'train') { mEls.kpiMeet.textContent = `${motion.S + motion.v2} м`; mEls.kpiRel.textContent = `${fmt(res.vMs)} м/с`; }
      else if (motion.mode === 'river') { mEls.kpiMeet.textContent = `${fmt(res.tDown)} / ${fmt(res.tUp)} сағ`; mEls.kpiRel.textContent = `${res.vRel} км/сағ`; }
      else if (motion.mode === 'circle') { mEls.kpiMeet.textContent = `${fmt(motion.v1 * res.tMeet)} км`; mEls.kpiRel.textContent = `${res.vRel} км/сағ`; }
      else { mEls.kpiMeet.textContent = `${fmt(res.xMeet)} км`; mEls.kpiRel.textContent = `${res.vRel} км/сағ`; }
    }

    let delta = 0;
    if (motion.mode === 'train') delta = res.vMs * t;
    else if (motion.mode === 'opposite' || motion.mode === 'catchup') delta = Math.abs(posCar2(t) - posCar1(t));
    else if (motion.mode === 'river') delta = t <= res.tDown ? (motion.v1 + motion.v2) * t : Math.max(0, motion.S - (motion.v1 - motion.v2) * (t - res.tDown));
    else { const d = (Math.abs(motion.v1 - motion.v2) * t) % motion.S; delta = Math.min(d, motion.S - d); }
    mEls.kpiDelta.textContent = `${fmt(delta, 1)} ${res.unitD}`;
  }

  function drawCar(ctx, x, y, color, dir = 1, label = '', badge = '') {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(0, 15, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(-23, -4, 46, 15, 6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-13, -4); ctx.lineTo(-7, -14); ctx.lineTo(10, -14); ctx.lineTo(16, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.moveTo(-9, -5); ctx.lineTo(-5, -11); ctx.lineTo(8, -11); ctx.lineTo(12, -5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fef08a'; ctx.fillRect(20, 0, 4, 5);
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2;
    [-12, 12].forEach((wx) => { ctx.beginPath(); ctx.arc(wx, 12, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    ctx.restore();
    if (label) {
      ctx.save(); ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.fillStyle = color; ctx.textAlign = 'center';
      ctx.fillText(label, x, y - 22); ctx.restore();
    }
    if (badge) {
      ctx.save(); ctx.fillStyle = '#f43f5e';
      ctx.beginPath(); ctx.roundRect(x - 36, y - 48, 72, 18, 5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '700 9.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(badge, x, y - 36); ctx.restore();
    }
  }

  function drawBoat(ctx, x, y, color, dir = 1, label = '') {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-25, -2); ctx.lineTo(27, -2); ctx.lineTo(17, 12); ctx.lineTo(-19, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.roundRect(-10, -13, 20, 11, 4); ctx.fill();
    ctx.fillStyle = '#0284c7'; ctx.fillRect(1, -10, 6, 5);
    ctx.restore();
    if (label) { ctx.save(); ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(label, x, y - 20); ctx.restore(); }
  }

  function drawMotionScene(res) {
    const { ctx, w, h } = setupHiDPI(mEls.sceneCanvas);
    const C = getThemeColors();
    const t = Math.min(motion.t, res.tTotal);
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);

    if (motion.mode === 'average') {
      const pad = 54, trackW = w - pad * 2, roadY = h * 0.62;
      const mapX = (km) => pad + (km / Math.max(1, motion.S)) * trackW;
      const splitX = mapX(res.s1);

      // 1-ші бөлік (cyan) және 2-ші бөлік (purple) жол бояуы
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath(); ctx.roundRect(pad - 14, roadY - 20, splitX - pad + 14, 48, [12, 0, 0, 12]); ctx.fill();
      ctx.fillStyle = 'rgba(168, 85, 247, 0.25)';
      ctx.beginPath(); ctx.roundRect(splitX, roadY - 20, w - pad - splitX + 14, 48, [0, 12, 12, 0]); ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.moveTo(pad, roadY + 4); ctx.lineTo(w - pad, roadY + 4); ctx.stroke(); ctx.setLineDash([]);

      // Бекет сызығы S1
      ctx.strokeStyle = C.amber; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(splitX, 34); ctx.lineTo(splitX, roadY + 34); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.amber; ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(`S₁=${fmt(res.s1, 0)} км (v₁=${motion.v1})`, (pad + splitX) / 2, roadY + 46);
      ctx.fillStyle = C.purple;
      ctx.fillText(`S₂=${fmt(res.s2, 0)} км (v₂=${motion.v2})`, (splitX + w - pad) / 2, roadY + 46);

      // Жоғарғы салыстыру плашкасы
      ctx.fillStyle = C.emerald;
      ctx.beginPath(); ctx.roundRect(w / 2 - 145, 14, 290, 26, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(`v_орт = ${fmt(res.vAvg)} км/сағ  (≠ ${fmt(res.vArith)} км/сағ)`, w / 2, 31);

      // Көлік орны
      const inFirst = t <= res.t1;
      const xKm = inFirst ? motion.v1 * t : res.s1 + motion.v2 * (t - res.t1);
      drawCar(ctx, mapX(Math.min(motion.S, xKm)), roadY + 2, inFirst ? C.cyan : C.purple, 1, `v = ${inFirst ? motion.v1 : motion.v2}`);
      return;
    }

    if (motion.mode === 'train') {
      const L_bridge = motion.S, L_train = motion.v2;
      const worldMin = -L_train - 40, worldMax = L_bridge + L_train + 40, pad = 28;
      const mapX = (m) => pad + ((m - worldMin) / (worldMax - worldMin)) * (w - pad * 2);
      const railY = h * 0.68, bStart = mapX(0), bEnd = mapX(L_bridge);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.28)'; ctx.fillRect(bStart, railY + 8, bEnd - bStart, h - railY);
      ctx.strokeStyle = C.axis; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(pad, railY + 6); ctx.lineTo(w - pad, railY + 6); ctx.stroke();
      ctx.strokeStyle = C.emerald; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.beginPath(); ctx.moveTo(bStart, railY + 6); ctx.quadraticCurveTo((bStart + bEnd) / 2, railY - 82, bEnd, railY + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.emerald; ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(`L_к = ${L_bridge} м`, (bStart + bEnd) / 2, 26);

      const frontM = res.vMs * t, rearM = frontM - L_train, fx = mapX(frontM), rx = mapX(rearM);
      const wagons = Math.max(2, Math.min(6, Math.round(L_train / 70))), segW = Math.max(24, fx - rx) / wagons;
      for (let i = 0; i < wagons; i++) {
        const wx = rx + i * segW;
        ctx.fillStyle = i === wagons - 1 ? C.cyan : C.purple;
        ctx.beginPath(); ctx.roundRect(wx + 1.5, railY - 22, Math.max(6, segW - 3), 22, 4); ctx.fill();
      }
      ctx.fillStyle = C.muted; ctx.fillText(`t = ${fmt(t, 1)} с | S = ${fmt(frontM, 0)} м`, w / 2, h - 14);
      return;
    }

    if (motion.mode === 'circle') {
      const cx = w / 2, cy = h / 2 + 6, R = Math.min(w, h) * 0.34;
      ctx.strokeStyle = C.road; ctx.lineWidth = 24; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.text; ctx.font = '700 14px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(`L = ${motion.S} км`, cx, cy - 4); ctx.fillStyle = C.muted; ctx.font = '600 11px "JetBrains Mono", monospace'; ctx.fillText(`t = ${fmt(t)} сағ`, cx, cy + 16);
      const a1 = -Math.PI / 2 + ((motion.v1 * t) / motion.S) * Math.PI * 2, a2 = -Math.PI / 2 + ((motion.v2 * t) / motion.S) * Math.PI * 2;
      [{ x: cx + Math.cos(a1) * (R + 6), y: cy + Math.sin(a1) * (R + 6), c: C.cyan, l: '1' }, { x: cx + Math.cos(a2) * (R - 6), y: cy + Math.sin(a2) * (R - 6), c: C.purple, l: '2' }].forEach((p) => {
        ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '800 11px "JetBrains Mono", monospace'; ctx.textBaseline = 'middle'; ctx.fillText(p.l, p.x, p.y);
      });
      ctx.textBaseline = 'alphabetic';
      return;
    }

    const pad = 54, trackW = w - pad * 2, roadY = h * 0.62;
    const mapX = (km) => pad + (km / Math.max(1, res.xMax)) * trackW;

    if (motion.mode === 'river') {
      const g = ctx.createLinearGradient(0, roadY - 26, 0, roadY + 46);
      g.addColorStop(0, 'rgba(14, 165, 233, 0.35)'); g.addColorStop(1, 'rgba(37, 99, 235, 0.55)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(pad - 16, roadY - 22, trackW + 32, 62, 14); ctx.fill();
      const goingDown = t <= res.tDown;
      const posKm = goingDown ? (motion.v1 + motion.v2) * t : Math.max(0, motion.S - (motion.v1 - motion.v2) * (t - res.tDown));
      drawBoat(ctx, mapX(Math.min(motion.S, posKm)), roadY + 2, C.cyan, goingDown ? 1 : -1, `${goingDown ? motion.v1 + motion.v2 : motion.v1 - motion.v2} км/сағ`);
      return;
    }

    // Opposite & Catchup (Δt + Аялдау қолдауымен)
    ctx.fillStyle = C.road; ctx.beginPath(); ctx.roundRect(pad - 18, roadY - 20, trackW + 36, 48, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.setLineDash([14, 12]);
    ctx.beginPath(); ctx.moveTo(pad, roadY + 4); ctx.lineTo(w - pad, roadY + 4); ctx.stroke(); ctx.setLineDash([]);

    ctx.fillStyle = C.muted; ctx.font = '600 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    for (let i = 0; i <= 4; i++) {
      const km = (res.xMax / 4) * i, px = mapX(km);
      ctx.fillRect(px - 0.5, roadY + 32, 1, 6); ctx.fillText(`${fmt(km, 0)} км`, px, roadY + 51);
    }

    if (res.valid && res.xMeet !== null) {
      const mx = mapX(res.xMeet);
      ctx.strokeStyle = C.emerald; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(mx, 34); ctx.lineTo(mx, roadY + 28); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.emerald; ctx.beginPath(); ctx.roundRect(mx - 46, 14, 92, 22, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '700 10.5px "JetBrains Mono", monospace'; ctx.fillText(`x* = ${fmt(res.xMeet, 1)} км`, mx, 29);
    }

    const x1Km = posCar1(t), x2Km = posCar2(t);
    const isStopped1 = motion.stop1 > 0 && t > res.stopStart && t < res.stopStart + motion.stop1;
    const isWaiting2 = motion.delay2 > 0 && t < motion.delay2;

    drawCar(ctx, mapX(Math.min(res.xMax, Math.max(0, x1Km))), roadY - 6, C.cyan, 1, `v₁=${motion.v1}`, isStopped1 ? 'АЯЛДАУ' : '');
    drawCar(ctx, mapX(Math.min(res.xMax, Math.max(0, x2Km))), roadY + 12, C.purple, motion.mode === 'opposite' ? -1 : 1, `v₂=${motion.v2}`, isWaiting2 ? `КҮТУ Δt` : '');
  }

  function drawMotionGraph(res) {
    const { ctx, w, h } = setupHiDPI(mEls.graphCanvas);
    const C = getThemeColors();
    const pad = { l: 52, r: 20, t: 18, b: 34 }, gw = w - pad.l - pad.r, gh = h - pad.t - pad.b;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);

    const tMax = Math.max(0.5, res.tTotal * 1.12);
    const yMin = motion.mode === 'train' ? -motion.v2 : 0;
    const yMax = Math.max(10, (motion.mode === 'circle' ? Math.max(motion.v1, motion.v2) * res.tTotal : res.xMax) * 1.12);
    const tx = (t) => pad.l + (t / tMax) * gw;
    const xy = (x) => pad.t + gh - ((x - yMin) / (yMax - yMin)) * gh;

    ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.font = '600 10.5px "JetBrains Mono", monospace'; ctx.fillStyle = C.muted;
    for (let i = 0; i <= 4; i++) {
      const yv = yMin + ((yMax - yMin) / 4) * i, py = xy(yv);
      ctx.beginPath(); ctx.moveTo(pad.l, py); ctx.lineTo(w - pad.r, py); ctx.stroke();
      ctx.textAlign = 'right'; ctx.fillText(fmt(yv, 0), pad.l - 7, py + 4);
      const tv = (tMax / 4) * i, px = tx(tv);
      ctx.beginPath(); ctx.moveTo(px, pad.t); ctx.lineTo(px, pad.t + gh); ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillText(`${fmt(tv, 1)}${res.unitT[0]}`, px, h - 12);
    }
    ctx.strokeStyle = C.axis; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, pad.t + gh); ctx.lineTo(w - pad.r, pad.t + gh); ctx.stroke();

    const curT = Math.min(motion.t, res.tTotal);
    const plot = (fn, col, dashed, endT) => {
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = dashed ? 1.5 : 2.8;
      if (dashed) ctx.setLineDash([5, 5]);
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const ti = (endT / 80) * i, px = tx(ti), py = xy(fn(ti));
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke(); ctx.restore();
    };

    if (motion.mode === 'average') {
      const fnAvg = (ti) => ti <= res.t1 ? motion.v1 * ti : res.s1 + motion.v2 * (ti - res.t1);
      const fnSecant = (ti) => res.vAvg * ti;
      plot(fnSecant, C.emerald, true, res.tTotal); // Орташа жылдамдықтың түзу көлбеуі
      plot(fnAvg, 'rgba(56,189,248,0.28)', true, res.tTotal);
      plot(fnAvg, C.cyan, false, curT);
      ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(tx(res.t1), xy(res.s1), 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.arc(tx(curT), xy(fnAvg(curT)), 4.5, 0, Math.PI * 2); ctx.fill();
      return;
    }

    const fn1 = (ti) => {
      if (motion.mode === 'train') return res.vMs * ti;
      if (motion.mode === 'river') return ti <= res.tDown ? (motion.v1 + motion.v2) * ti : Math.max(0, motion.S - (motion.v1 - motion.v2) * (ti - res.tDown));
      if (motion.mode === 'opposite' || motion.mode === 'catchup') return posCar1(ti);
      return motion.v1 * ti;
    };
    const fn2 = (ti) => {
      if (motion.mode === 'train') return res.vMs * ti - motion.v2;
      if (motion.mode === 'opposite' || motion.mode === 'catchup') return posCar2(ti);
      if (motion.mode === 'circle') return motion.v2 * ti;
      return null;
    };

    plot(fn1, 'rgba(56,189,248,0.28)', true, res.tTotal);
    if (motion.mode !== 'river') plot(fn2, 'rgba(168,85,247,0.28)', true, res.tTotal);
    plot(fn1, C.cyan, false, curT);
    if (motion.mode !== 'river') plot(fn2, C.purple, false, curT);

    if (res.valid && (motion.mode === 'opposite' || motion.mode === 'catchup')) {
      ctx.fillStyle = C.emerald; ctx.beginPath(); ctx.arc(tx(res.tMeet), xy(res.xMeet), 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.stroke();
    }
    ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.arc(tx(curT), xy(fn1(curT)), 4.5, 0, Math.PI * 2); ctx.fill();
    if (motion.mode !== 'river') { ctx.fillStyle = C.purple; ctx.beginPath(); ctx.arc(tx(curT), xy(fn2(curT)), 4.5, 0, Math.PI * 2); ctx.fill(); }
  }

  function renderMotion() {
    updateMotionLabels();
    const res = calcMotionModel();
    updateMotionTelemetry(res);
    renderMotionMath(res);
    drawMotionScene(res);
    drawMotionGraph(res);
  }

  function setMotionPlay(st) {
    motion.playing = st;
    const lbl = st ? I18N[curLang].btnPause : I18N[curLang].btnStart;
    mEls.playBtn.innerHTML = st
      ? `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg><span>${lbl}</span>`
      : `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg><span>${lbl}</span>`;
    if (st) motion.lastFrame = performance.now();
  }

  const motionPresets = {
    classic:   { mode: 'opposite', S: 360, v1: 70, v2: 50, delay2: 0, stop1: 0 },
    delayStop: { mode: 'opposite', S: 420, v1: 80, v2: 60, delay2: 1, stop1: 0.5 },
    chase:     { mode: 'catchup',  S: 90,  v1: 85, v2: 55, delay2: 0, stop1: 0 },
    river:     { mode: 'river',    S: 48,  v1: 20, v2: 4,  delay2: 0, stop1: 0 },
    circle:    { mode: 'circle',   S: 40,  v1: 28, v2: 20, delay2: 0, stop1: 0 },
    train:     { mode: 'train',    S: 400, v1: 72, v2: 200, delay2: 0, stop1: 0 },
    average:   { mode: 'average',  S: 240, v1: 60, v2: 40, delay2: 0, stop1: 0, avgRatio: 50 }
  };

  function applyMotionPreset(p, autoPlay = false) {
    motion.mode = p.mode;
    configureMotionSlidersForMode(p.mode);
    motion.S = p.S; motion.v1 = p.v1; motion.v2 = p.v2;
    motion.delay2 = p.delay2 || 0; motion.stop1 = p.stop1 || 0;
    if (p.avgRatio) { motion.avgRatio = p.avgRatio; mEls.avgRatio.value = p.avgRatio; }
    motion.t = 0;
    mEls.dist.value = p.S; mEls.v1.value = p.v1; mEls.v2.value = p.v2;
    mEls.delay2.value = motion.delay2; mEls.stop1.value = motion.stop1;
    $$('#motionModes .mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === p.mode));
    renderMotion();
    setMotionPlay(autoPlay);
  }

  $$('#motionModes .mode-btn').forEach((b) => b.addEventListener('click', () => {
    SoundFX.click();
    const map = { opposite: 'classic', catchup: 'chase', river: 'river', circle: 'circle', train: 'train', average: 'average' };
    applyMotionPreset(motionPresets[map[b.dataset.mode]], false);
  }));
  $$('[data-motion-preset]').forEach((b) => b.addEventListener('click', () => { SoundFX.click(); applyMotionPreset(motionPresets[b.dataset.motionPreset], true); }));
  [[mEls.dist, 'S'], [mEls.v1, 'v1'], [mEls.v2, 'v2'], [mEls.delay2, 'delay2'], [mEls.stop1, 'stop1'], [mEls.avgRatio, 'avgRatio']].forEach(([el, k]) => {
    el.addEventListener('input', () => { motion[k] = Number(el.value); motion.t = 0; renderMotion(); });
  });
  $$('#mSpeedGroup .speed-btn').forEach((b) => b.addEventListener('click', () => {
    $$('#mSpeedGroup .speed-btn').forEach((x) => x.classList.remove('active')); b.classList.add('active');
    motion.speed = Number(b.dataset.speed); mEls.speedVal.textContent = `${motion.speed.toFixed(1)}×`;
  }));
  mEls.playBtn.addEventListener('click', () => { SoundFX.click(); if (motion.t >= calcMotionModel().tTotal - 1e-4) motion.t = 0; setMotionPlay(!motion.playing); });
  mEls.resetBtn.addEventListener('click', () => { SoundFX.click(); motion.t = 0; setMotionPlay(false); renderMotion(); });
  mEls.timeSlider.addEventListener('input', () => { setMotionPlay(false); motion.t = (Number(mEls.timeSlider.value) / 1000) * calcMotionModel().tTotal; renderMotion(); });

  /* =========================================================
     2-МОДУЛЬ: ҚОСПАЛАР + ПИРСОН + БУЛАНДЫРУ + ЖЕМІСТЕРДІ КЕПТІРУ
     ========================================================= */
  const mix = { view: 'blend', m1: 200, p1: 15, m2: 300, p2: 40, pourProgress: 1, pouring: false };
  const evap = { submode: 'evaporate', m0: 500, p0: 20, delta: 100, progress: 1, playing: false };
  const dry = { m1: 45, w1: 80, w2: 10, fruit: 'grape', progress: 1, playing: false };

  function setMixView(v) {
    mix.view = v;
    $$('#mixModeSwitcher .mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mixmode === v));
    $('#mixBlendView').classList.toggle('hidden', v !== 'blend');
    $('#mixPearsonView').classList.toggle('hidden', v !== 'pearson');
    $('#mixEvapView').classList.toggle('hidden', v !== 'evap');
    $('#mixDryingView').classList.toggle('hidden', v !== 'drying');
    if (v === 'blend') renderMixture();
    else if (v === 'pearson') renderPearson();
    else if (v === 'evap') renderEvap();
    else renderDrying();
  }
  $$('#mixModeSwitcher .mode-btn').forEach((b) => b.addEventListener('click', () => { SoundFX.click(); setMixView(b.dataset.mixmode); }));

  function drawBeaker(ctx, x, y, bw, bh, fillRatio, pct, color, title, massText, waveT) {
    const C = getThemeColors();
    const lH = bh * Math.min(0.92, Math.max(0.08, fillRatio)), lTop = y + bh - lH;
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 3, y + 3, bw - 6, bh - 6, [0, 0, 14, 14]); ctx.clip();
    ctx.fillStyle = color.replace('ALPHA', (0.22 + (Math.min(100, pct) / 100) * 0.65).toFixed(2));
    ctx.beginPath(); ctx.moveTo(x, y + bh); ctx.lineTo(x, lTop);
    for (let sx = 0; sx <= bw; sx += 8) ctx.lineTo(x + sx, lTop + Math.sin(sx * 0.08 + waveT) * 3.5);
    ctx.lineTo(x + bw, y + bh); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    for (let i = 0; i < Math.round((Math.min(100, pct) / 100) * 48); i++) {
      const px = x + 12 + ((i * 37) % Math.max(12, bw - 24)), py = lTop + 10 + ((i * 53 + Math.sin(waveT + i) * 5) % Math.max(12, lH - 16));
      if (py < y + bh - 6) { ctx.beginPath(); ctx.arc(px, py, 2.2, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
    ctx.strokeStyle = C.axis; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x, y); ctx.lineTo(x, y + bh - 14);
    ctx.quadraticCurveTo(x, y + bh, x + 14, y + bh); ctx.lineTo(x + bw - 14, y + bh);
    ctx.quadraticCurveTo(x + bw, y + bh, x + bw, y + bh - 14); ctx.lineTo(x + bw, y); ctx.lineTo(x + bw + 4, y); ctx.stroke();
    ctx.fillStyle = C.text; ctx.font = '700 13px "Plus Jakarta Sans", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(title, x + bw / 2, y - 24);
    ctx.fillStyle = C.muted; ctx.font = '700 11.5px "JetBrains Mono", monospace'; ctx.fillText(`${massText} • ${fmt(pct, 1)}%`, x + bw / 2, y - 8);
  }

  function renderMixture() {
    const s1 = (mix.m1 * mix.p1) / 100, s2 = (mix.m2 * mix.p2) / 100, totM = mix.m1 + mix.m2, totS = s1 + s2, pct = (totS / totM) * 100;
    $('#mixM1Val').textContent = `${mix.m1} г`; $('#mixP1Val').textContent = `${mix.p1}%`;
    $('#mixM2Val').textContent = `${mix.m2} г`; $('#mixP2Val').textContent = `${mix.p2}%`;
    $('#mixKpiTotal').textContent = `${totM} г`; $('#mixKpiSolute').textContent = `${fmt(totS)} г`; $('#mixKpiPct').textContent = `${fmt(pct)}%`;
    $('#mixMathBox').innerHTML = `
      <div class="math-step"><div class="math-step-title">1. m_зат</div><div class="formula">${fmt(s1)} г + ${fmt(s2)} г = ${fmt(totS)} г</div></div>
      <div class="math-step step-ans"><div class="math-step-title">2. ω</div><div class="formula">ω = (${fmt(totS)} / ${totM}) · 100% = ${fmt(pct)}%</div></div>`;
    drawMixtureCanvas(pct, totM);
  }
  function drawMixtureCanvas(resPct, totM) {
    const { ctx, w, h } = setupHiDPI($('#mixtureCanvas')), C = getThemeColors(), wt = performance.now() * 0.003;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const bw = Math.min(124, w * 0.22), bh = h * 0.56, by = h * 0.32, p = mix.pourProgress;
    drawBeaker(ctx, w * 0.16 - bw / 2, by, bw, bh, (mix.m1 / 1000) * (1 - p * 0.3), mix.p1, 'rgba(56,189,248,ALPHA)', 'A', `${mix.m1}г`, wt);
    drawBeaker(ctx, w * 0.45 - bw / 2, by, bw, bh, (mix.m2 / 1000) * (1 - p * 0.3), mix.p2, 'rgba(168,85,247,ALPHA)', 'B', `${mix.m2}г`, wt + 1.2);
    drawBeaker(ctx, w * 0.80 - bw * 0.6, by - 10, bw * 1.2, bh + 10, Math.min(0.95, (totM / 1800) * p), resPct, 'rgba(16,185,129,ALPHA)', 'A + B', `${Math.round(totM * p)}г`, wt + 2.4);
  }
  [['#mixM1', 'm1'], ['#mixP1', 'p1'], ['#mixM2', 'm2'], ['#mixP2', 'p2']].forEach(([s, k]) => $(s).addEventListener('input', (e) => { mix[k] = Number(e.target.value); mix.pourProgress = 1; mix.pouring = false; renderMixture(); }));
  $('#mixPourBtn').addEventListener('click', () => { SoundFX.pour(); mix.pourProgress = 0; mix.pouring = true; });

  function renderPearson() {
    const p1 = Number($('#prP1').value), p2 = Number($('#prP2').value), pt = Number($('#prTarget').value), M = Number($('#prMass').value);
    $('#prP1Val').textContent = `${p1}%`; $('#prP2Val').textContent = `${p2}%`; $('#prTargetVal').textContent = `${pt}%`; $('#prMassVal').textContent = `${M} г`;
    $('#pdP1').textContent = `${p1}%`; $('#pdP2').textContent = `${p2}%`; $('#pdTarget').textContent = `${pt}%`;
    const lo = Math.min(p1, p2), hi = Math.max(p1, p2);
    if (pt <= lo || pt >= hi) {
      $('#pearsonAlert').textContent = `⚠ ${lo}% < p < ${hi}%!`; $('#pearsonAlert').classList.remove('hidden');
      $('#pdR1').textContent = '—'; $('#pdR2').textContent = '—'; $('#pearsonMathBox').innerHTML = ''; return;
    }
    $('#pearsonAlert').classList.add('hidden');
    const r1 = Math.abs(p2 - pt), r2 = Math.abs(p1 - pt), g = gcd(r1, r2);
    $('#pdR1').textContent = `${r1}`; $('#pdR2').textContent = `${r2}`;
    $('#pearsonMathBox').innerHTML = `<div class="math-step step-ans"><div class="math-step-title">m₁ : m₂ = ${r1 / g} : ${r2 / g}</div><div class="formula">m₁ = ${fmt((M * r1) / (r1 + r2))} г &nbsp;|&nbsp; m₂ = ${fmt((M * r2) / (r1 + r2))} г</div></div>`;
  }
  ['#prP1', '#prP2', '#prTarget', '#prMass'].forEach((s) => $(s).addEventListener('input', renderPearson));

  function calcEvap() {
    const sol = (evap.m0 * evap.p0) / 100, w0 = evap.m0 - sol;
    if (evap.submode === 'evaporate') {
      if (evap.delta >= w0) return { valid: false, sol, reason: `Δm (${evap.delta} г) ≥ су (${fmt(w0)} г)!` };
      const nm = evap.m0 - evap.delta, np = (sol / nm) * 100;
      return { valid: true, sol, newM: nm, newP: np, diff: np - evap.p0 };
    }
    const nm = evap.m0 + evap.delta, np = (sol / nm) * 100;
    return { valid: true, sol, newM: nm, newP: np, diff: np - evap.p0 };
  }
  function renderEvap() {
    const isE = evap.submode === 'evaporate';
    $('#evapM0Val').textContent = `${evap.m0} г`; $('#evapP0Val').textContent = `${evap.p0}%`; $('#evapDeltaVal').textContent = `${evap.delta} г`;
    const r = calcEvap();
    if (!r.valid) { $('#evapAlert').textContent = `⚠ ${r.reason}`; $('#evapAlert').classList.remove('hidden'); drawEvapCanvas(r); return; }
    $('#evapAlert').classList.add('hidden');
    $('#evapKpiNewMass').textContent = `${r.newM} г`; $('#evapKpiSolute').textContent = `${fmt(r.sol)} г`;
    $('#evapKpiNewPct').textContent = `${fmt(r.newP)}%`; $('#evapKpiDiff').textContent = `${r.diff >= 0 ? '+' : ''}${fmt(r.diff)}%`;
    $('#evapMathBox').innerHTML = `<div class="math-step step-ans"><div class="math-step-title">m_зат = ${fmt(r.sol)} г (const)</div><div class="formula">ω = (${fmt(r.sol)} / ${r.newM}) · 100% = ${fmt(r.newP)}%</div></div>`;
    drawEvapCanvas(r);
  }
  function drawEvapCanvas(r) {
    const { ctx, w, h } = setupHiDPI($('#evapCanvas')), C = getThemeColors(), now = performance.now() * 0.004;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const isE = evap.submode === 'evaporate', p = evap.progress;
    const cm = r.valid ? evap.m0 + (isE ? -evap.delta : evap.delta) * p : evap.m0;
    const cp = r.valid ? (r.sol / cm) * 100 : evap.p0;
    const bw = 180, bh = 160, bx = w / 2 - bw / 2, by = isE ? h * 0.26 : h * 0.34;
    if (isE) {
      for (let i = -2; i <= 2; i++) {
        const fx = w / 2 + i * 24, fh = 18 + Math.sin(now * 3 + i) * 5;
        ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(fx - 7, by + bh + 18); ctx.quadraticCurveTo(fx, by + bh + 18 - fh * 1.4, fx + 7, by + bh + 18); ctx.fill();
      }
    }
    drawBeaker(ctx, bx, by, bw, bh, Math.min(0.92, Math.max(0.14, cm / 1400)), cp, isE ? 'rgba(245,158,11,ALPHA)' : 'rgba(56,189,248,ALPHA)', isE ? 'Буландыру' : 'Сұйылту', `${Math.round(cm)}г`, now);
  }
  $$('#evapSubMode .speed-btn').forEach((b) => b.addEventListener('click', () => { $$('#evapSubMode .speed-btn').forEach((x) => x.classList.remove('active')); b.classList.add('active'); evap.submode = b.dataset.evapmode; evap.progress = 1; evap.playing = false; renderEvap(); }));
  [['#evapM0', 'm0'], ['#evapP0', 'p0'], ['#evapDelta', 'delta']].forEach(([s, k]) => $(s).addEventListener('input', (e) => { evap[k] = Number(e.target.value); evap.progress = 1; evap.playing = false; renderEvap(); }));
  $('#evapPlayBtn').addEventListener('click', () => { if (!calcEvap().valid) return; SoundFX.pour(); evap.progress = 0; evap.playing = true; });
  $('#evapResetBtn').addEventListener('click', () => { evap.progress = 0; evap.playing = false; renderEvap(); });

  /* ЖАҢА: «Жемістерді кептіру» моделі (Жүзім -> Мейіз) */
  function calcDrying() {
    if (dry.w2 >= dry.w1) return { valid: false, reason: `Кепкен жеміс ылғалдылығы w₂ (${dry.w2}%) бастапқы w₁ (${dry.w1}%)-ден кіші болуы тиіс!` };
    const solidPct1 = 100 - dry.w1;
    const solidPct2 = 100 - dry.w2;
    const solidMass = (dry.m1 * solidPct1) / 100;
    const m2 = solidMass / (solidPct2 / 100);
    const waterLost = dry.m1 - m2;
    return { valid: true, solidPct1, solidPct2, solidMass, m2, waterLost, ratio: dry.m1 / m2 };
  }

  function renderDrying() {
    $('#dryM1Val').textContent = `${dry.m1} кг`;
    $('#dryW1Val').textContent = `${dry.w1}%`;
    $('#dryW2Val').textContent = `${dry.w2}%`;
    const r = calcDrying();
    if (!r.valid) {
      $('#dryAlert').textContent = `⚠ ${r.reason}`; $('#dryAlert').classList.remove('hidden');
      $('#dryMathBox').innerHTML = ''; drawDryingCanvas(r); return;
    }
    $('#dryAlert').classList.add('hidden');
    $('#dryKpiSolid').textContent = `${fmt(r.solidMass)} кг`;
    $('#dryKpiResult').textContent = `${fmt(r.m2)} кг`;
    $('#dryKpiLost').textContent = `${fmt(r.waterLost)} кг`;
    $('#dryKpiRatio').textContent = `${fmt(r.ratio, 1)}×`;

    $('#dryMathBox').innerHTML = `
      <div class="math-step"><div class="math-step-title">1. Құрғақ зат массасы (кептіргенде өзгермейді!)</div><div class="formula">m_құрғақ = ${dry.m1} · (100% − ${dry.w1}%) = ${dry.m1} · ${r.solidPct1}% = ${fmt(r.solidMass)} кг</div></div>
      <div class="math-step"><div class="math-step-title">2. Кепкен жемістегі құрғақ зат үлесі</div><div class="formula">100% − ${dry.w2}% = ${r.solidPct2}% &nbsp;⇒&nbsp; m₂ · ${r.solidPct2}% = ${fmt(r.solidMass)} кг</div></div>
      <div class="math-step step-ans"><div class="math-step-title">3. Қорытынды кепкен масса</div><div class="formula">m₂ = ${fmt(r.solidMass)} / ${(r.solidPct2 / 100).toFixed(2)} = ${fmt(r.m2)} кг (ұшқан су: ${fmt(r.waterLost)} кг)</div></div>`;

    drawDryingCanvas(r);
  }

  function drawDryingCanvas(r) {
    const { ctx, w, h } = setupHiDPI($('#dryingCanvas')), C = getThemeColors();
    const now = performance.now() * 0.004;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    if (!r.valid) return;

    const p = dry.progress;
    const barW = Math.min(110, w * 0.18), maxH = h * 0.62, baseY = h * 0.84;

    // 1. Сол жақ баған: Жаңа жеміс (m1)
    const xL = w * 0.22 - barW / 2;
    const solidH = maxH * (r.solidMass / dry.m1);
    const water1H = maxH - solidH;

    // Су бөлігі (сол жақ)
    ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.beginPath(); ctx.roundRect(xL, baseY - maxH, barW, water1H, [10, 10, 0, 0]); ctx.fill();
    // Құрғақ зат (сол жақ)
    ctx.fillStyle = 'rgba(245, 158, 11, 0.85)';
    ctx.beginPath(); ctx.roundRect(xL, baseY - solidH, barW, solidH, [0, 0, 10, 10]); ctx.fill();
    ctx.strokeStyle = C.axis; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(xL, baseY - maxH, barW, maxH, 10); ctx.stroke();

    // 2. Оң жақ баған: Кептірілген жеміс (анимациямен кішірейеді!)
    const curTotalM = dry.m1 - r.waterLost * p;
    const curTotalH = maxH * (curTotalM / dry.m1);
    const curWaterH = Math.max(0, curTotalH - solidH);
    const xR = w * 0.76 - barW / 2;

    if (curWaterH > 1) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.beginPath(); ctx.roundRect(xR, baseY - curTotalH, barW, curWaterH, [10, 10, 0, 0]); ctx.fill();
    }
    // ДӘЛ СОЛ БИІКТІКТЕГІ құрғақ зат (инвариант!)
    ctx.fillStyle = 'rgba(245, 158, 11, 0.85)';
    ctx.beginPath(); ctx.roundRect(xR, baseY - solidH, barW, solidH, curWaterH > 1 ? [0, 0, 10, 10] : 10); ctx.fill();
    ctx.strokeStyle = C.emerald; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(xR, baseY - curTotalH, barW, curTotalH, 10); ctx.stroke();

    // Инвариант сызығы (құрғақ зат деңгейі өзгермейтінін көрсетеді!)
    ctx.strokeStyle = C.amber; ctx.lineWidth = 1.8; ctx.setLineDash([6, 4]);
    ctx.beginPath(); ctx.moveTo(xL, baseY - solidH); ctx.lineTo(xR + barW, baseY - solidH); ctx.stroke(); ctx.setLineDash([]);

    // Ортада күн сәулесі және ұшып жатқан су тамшылары
    const midX = w * 0.49, sunY = h * 0.24;
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(midX, sunY, 16, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 + now * 0.4;
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(midX + Math.cos(ang) * 20, sunY + Math.sin(ang) * 20); ctx.lineTo(midX + Math.cos(ang) * 28, sunY + Math.sin(ang) * 28); ctx.stroke();
    }
    ctx.fillStyle = C.cyan; ctx.font = '700 11.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText(`−${fmt(r.waterLost * p, 1)} кг H₂O ↑`, midX, h * 0.48);

    // Мәтіндер
    ctx.fillStyle = C.text; ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`m₁ = ${dry.m1} кг`, xL + barW / 2, baseY + 20);
    ctx.fillText(`m₂ = ${fmt(curTotalM, 1)} кг`, xR + barW / 2, baseY + 20);
    ctx.fillStyle = C.amber; ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(`const = ${fmt(r.solidMass)} кг`, midX, baseY - solidH - 8);
    ctx.fillStyle = '#fff';
    if (water1H > 22) ctx.fillText(`${dry.w1}% су`, xL + barW / 2, baseY - solidH - water1H / 2 + 4);
  }

  const dryPresets = {
    grape:   { m1: 45, w1: 80, w2: 10 }, // solid=9kg, m2=10kg
    apple:   { m1: 50, w1: 84, w2: 20 }, // solid=8kg, m2=10kg
    apricot: { m1: 40, w1: 85, w2: 25 }  // solid=6kg, m2=8kg
  };
  $$('[data-dry-preset]').forEach((b) => b.addEventListener('click', () => {
    SoundFX.click();
    const p = dryPresets[b.dataset.dryPreset];
    dry.m1 = p.m1; dry.w1 = p.w1; dry.w2 = p.w2;
    $('#dryM1').value = p.m1; $('#dryW1').value = p.w1; $('#dryW2').value = p.w2;
    dry.progress = 0; dry.playing = true; renderDrying();
  }));
  [['#dryM1', 'm1'], ['#dryW1', 'w1'], ['#dryW2', 'w2']].forEach(([s, k]) => $(s).addEventListener('input', (e) => { dry[k] = Number(e.target.value); dry.progress = 1; dry.playing = false; renderDrying(); }));
  $('#dryPlayBtn').addEventListener('click', () => { if (!calcDrying().valid) return; SoundFX.pour(); dry.progress = 0; dry.playing = true; });
  $('#dryResetBtn').addEventListener('click', () => { dry.progress = 0; dry.playing = false; renderDrying(); });

  /* =========================================================
     3-МОДУЛЬ: ҚҰБЫРЛАР
     ========================================================= */
  const pipe = { t1: 6, t2: 3, t3: 12, drain: false, fill: 0, elapsed: 0, playing: false, lastFrame: 0 };
  function calcPipeModel() {
    const r1 = 1 / pipe.t1, r2 = 1 / pipe.t2, r3 = pipe.drain ? 1 / pipe.t3 : 0, net = r1 + r2 - r3;
    const den = pipe.t1 * pipe.t2 * (pipe.drain ? pipe.t3 : 1);
    const num = (den / pipe.t1) + (den / pipe.t2) - (pipe.drain ? (den / pipe.t3) : 0);
    const g = gcd(num, den), rn = num / g, rd = den / g;
    return { r1, r2, r3, net, valid: net > 1e-9, totalTime: net > 1e-9 ? 1 / net : Infinity, fracRate: `${rn}/${rd}`, fracTime: rn > 0 ? (rd % rn === 0 ? `${rd / rn}` : `${rd}/${rn}`) : '∞' };
  }
  function renderPipe() {
    $('#pipeT1Val').textContent = `${pipe.t1} сағ`; $('#pipeT2Val').textContent = `${pipe.t2} сағ`; $('#pipeT3Val').textContent = `${pipe.t3} сағ`;
    const r = calcPipeModel();
    if (!r.valid) { $('#pipeAlert').textContent = '⚠ Хауыз толмайды (P ≤ 0)!'; $('#pipeAlert').classList.remove('hidden'); $('#pipeKpiTime').textContent = '∞'; }
    else { $('#pipeAlert').classList.add('hidden'); $('#pipeKpiTime').textContent = `${fmt(r.totalTime)} сағ`; $('#pipeKpiRate').textContent = `${r.fracRate} /сағ`; }
    $('#pipeFillReadout').textContent = `${fmt(pipe.fill * 100, 1)}% • ${fmt(pipe.elapsed)} сағ`;
    const bars = [{ l: `T₁ (+1/${pipe.t1})`, p: Math.min(100, r.r1 * 100), c: 'var(--cyan)' }, { l: `T₂ (+1/${pipe.t2})`, p: Math.min(100, r.r2 * 100), c: 'var(--emerald)' }];
    if (pipe.drain) bars.push({ l: `T₃ (−1/${pipe.t3})`, p: Math.min(100, r.r3 * 100), c: 'var(--rose)' });
    $('#pipeRateBars').innerHTML = bars.map((b) => `<div class="rate-item"><div class="rate-item-head"><span>${b.l}</span><span class="mono-val">${fmt(b.p, 1)}%</span></div><div class="rate-track"><div class="rate-fill" style="width:${b.p}%;background:${b.c}"></div></div></div>`).join('');
    $('#pipeMathBox').innerHTML = r.valid
      ? `<div class="math-step step-ans"><div class="math-step-title">P = ${r.fracRate}</div><div class="formula">T = ${r.fracTime} сағ ≈ ${fmt(r.totalTime)} сағ</div></div>`
      : `<div class="math-step step-warn"><div class="formula">P ≤ 0</div></div>`;
    drawPipeCanvas();
  }
  function drawPipeCanvas() {
    const { ctx, w, h } = setupHiDPI($('#pipeCanvas')), C = getThemeColors(), ta = performance.now() * 0.005;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const tw = Math.min(360, w * 0.56), th = h * 0.56, tx = (w - tw) / 2, ty = h * 0.34;
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, ty - 40, tx + 34, 15); ctx.fillRect(tx + 20, ty - 40, 15, 28);
    ctx.fillRect(tx + tw - 34, ty - 40, w - (tx + tw - 34), 15); ctx.fillRect(tx + tw - 35, ty - 40, 15, 28);
    if (pipe.drain) { ctx.fillStyle = C.rose; ctx.fillRect(tx + tw, ty + th - 24, w - (tx + tw) - 24, 13); }
    const wh = th * Math.min(1, Math.max(0, pipe.fill)), wy = ty + th - wh;
    ctx.save(); ctx.beginPath(); ctx.roundRect(tx + 3, ty + 3, tw - 6, th - 6, [0, 0, 12, 12]); ctx.clip();
    if (wh > 1) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.78)'; ctx.beginPath(); ctx.moveTo(tx, ty + th); ctx.lineTo(tx, wy);
      for (let x = 0; x <= tw; x += 10) ctx.lineTo(tx + x, wy + Math.sin(x * 0.04 + ta) * 4);
      ctx.lineTo(tx + tw, ty + th); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = C.axis; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, ty + th - 12); ctx.quadraticCurveTo(tx, ty + th, tx + 12, ty + th); ctx.lineTo(tx + tw - 12, ty + th); ctx.quadraticCurveTo(tx + tw, ty + th, tx + tw, ty + th - 12); ctx.lineTo(tx + tw, ty); ctx.stroke();
    ctx.fillStyle = C.text; ctx.font = '800 24px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText(`${Math.round(pipe.fill * 100)}%`, tx + tw / 2, ty + th / 2 + 8);
  }
  [['#pipeT1', 't1'], ['#pipeT2', 't2'], ['#pipeT3', 't3']].forEach(([s, k]) => $(s).addEventListener('input', (e) => { pipe[k] = Number(e.target.value); pipe.fill = 0; pipe.elapsed = 0; pipe.playing = false; renderPipe(); }));
  $('#pipeDrainToggle').addEventListener('change', (e) => { pipe.drain = e.target.checked; $('#pipeT3Wrap').classList.toggle('hidden', !pipe.drain); pipe.fill = 0; pipe.elapsed = 0; pipe.playing = false; renderPipe(); });
  $('#pipePlayBtn').addEventListener('click', () => { if (!calcPipeModel().valid) return; SoundFX.click(); if (pipe.fill >= 0.999) { pipe.fill = 0; pipe.elapsed = 0; } pipe.playing = !pipe.playing; pipe.lastFrame = performance.now(); });
  $('#pipeResetBtn').addEventListener('click', () => { pipe.fill = 0; pipe.elapsed = 0; pipe.playing = false; renderPipe(); });

  /* =========================================================
     4-МОДУЛЬ: ҚАРЖЫ (PISA)
     ========================================================= */
  const fin = { principal: 1000000, rate: 14, years: 10, freq: 12, monthly: 0 };
  function renderFinance() {
    $('#finPrincipalVal').textContent = fmtMoney(fin.principal); $('#finRateVal').textContent = `${fin.rate}%`;
    $('#finYearsVal').textContent = `${fin.years}`; $('#finMonthlyVal').textContent = fmtMoney(fin.monthly);
    $('#finFreqVal').textContent = `${fin.freq}×`;
    const P = fin.principal, r = fin.rate / 100, k = fin.freq, M = fin.monthly, series = [];
    for (let y = 0; y <= fin.years; y++) {
      const simple = P * (1 + r * y) + (M > 0 ? M * 12 * y + M * r * (12 * y * (12 * y - 1) / 24) : 0);
      let comp = P * Math.pow(1 + r / k, k * y);
      if (M > 0 && y > 0) comp += M * ((Math.pow(1 + r / 12, 12 * y) - 1) / (r / 12));
      series.push({ y, simple, comp, diff: comp - simple, contrib: P + M * 12 * y });
    }
    const last = series[series.length - 1];
    $('#finKpiSimple').textContent = fmtMoney(last.simple); $('#finKpiCompound').textContent = fmtMoney(last.comp);
    $('#finKpiAdvantage').textContent = `+${fmtMoney(last.diff)}`;
    $('#finKpiProfit').textContent = `+${fmt(((last.comp - last.contrib) / Math.max(1, last.contrib)) * 100, 1)}%`;
    $('#financeMathBox').innerHTML = `
      <div class="math-step"><div class="math-step-title">Simple</div><div class="formula">A = P(1 + rn) = ${fmtMoney(last.simple)}</div></div>
      <div class="math-step step-ans"><div class="math-step-title">Compound (k=${k})</div><div class="formula">A = P(1 + r/k)^(kn) = ${fmtMoney(last.comp)}</div></div>`;
    $('#financeTableBody').innerHTML = series.filter((s) => s.y > 0).map((s) => `<tr><td>${s.y}</td><td>${Math.round(s.simple).toLocaleString('ru-RU')}</td><td class="text-emerald">${Math.round(s.comp).toLocaleString('ru-RU')}</td><td class="text-amber">+${Math.round(s.diff).toLocaleString('ru-RU')}</td></tr>`).join('');

    const { ctx, w, h } = setupHiDPI($('#financeChartCanvas')), C = getThemeColors();
    const pad = { l: 70, r: 20, t: 20, b: 32 }, gw = w - pad.l - pad.r, gh = h - pad.t - pad.b;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const maxV = Math.max(...series.map((s) => s.comp)) * 1.1;
    const xm = (yr) => pad.l + (yr / Math.max(1, fin.years)) * gw, ym = (v) => pad.t + gh - (v / maxV) * gh;
    ctx.fillStyle = 'rgba(245,158,11,0.16)'; ctx.beginPath();
    series.forEach((s, i) => { if (i === 0) ctx.moveTo(xm(s.y), ym(s.comp)); else ctx.lineTo(xm(s.y), ym(s.comp)); });
    for (let i = series.length - 1; i >= 0; i--) ctx.lineTo(xm(series[i].y), ym(series[i].simple));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]); ctx.beginPath();
    series.forEach((s, i) => { if (i === 0) ctx.moveTo(xm(s.y), ym(s.simple)); else ctx.lineTo(xm(s.y), ym(s.simple)); });
    ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = C.emerald; ctx.lineWidth = 3; ctx.beginPath();
    series.forEach((s, i) => { if (i === 0) ctx.moveTo(xm(s.y), ym(s.comp)); else ctx.lineTo(xm(s.y), ym(s.comp)); });
    ctx.stroke();
  }
  [['#finPrincipal', 'principal'], ['#finRate', 'rate'], ['#finYears', 'years'], ['#finMonthly', 'monthly']].forEach(([s, k]) => $(s).addEventListener('input', (e) => { fin[k] = Number(e.target.value); renderFinance(); }));
  $$('#finFreqGroup .speed-btn').forEach((b) => b.addEventListener('click', () => { $$('#finFreqGroup .speed-btn').forEach((x) => x.classList.remove('active')); b.classList.add('active'); fin.freq = Number(b.dataset.freq); renderFinance(); }));
  const finPresets = { deposit: { principal: 1000000, rate: 14, years: 5, freq: 12, monthly: 0 }, edu: { principal: 500000, rate: 13.5, years: 8, freq: 12, monthly: 30000 }, longterm: { principal: 2000000, rate: 15, years: 15, freq: 12, monthly: 0 }, monthly: { principal: 300000, rate: 12, years: 10, freq: 12, monthly: 50000 } };
  $$('[data-fin-preset]').forEach((b) => b.addEventListener('click', () => {
    const p = finPresets[b.dataset.finPreset]; Object.assign(fin, p);
    $('#finPrincipal').value = p.principal; $('#finRate').value = p.rate; $('#finYears').value = p.years; $('#finMonthly').value = p.monthly;
    renderFinance();
  }));

  /* =========================================================
     5-МОДУЛЬ: ЕСЕП ГЕНЕРАТОРЫ + DRAG & DROP ТЕҢДЕУ ҚҰРУ
     ========================================================= */
  function generateProblem(cat) {
    const pick = cat === 'all' ? randChoice(['motion', 'mixtures', 'pipes', 'finance']) : cat;
    if (pick === 'motion' || pick === 'train') {
      const sub = pick === 'train' ? 'train' : randChoice(['opposite', 'average', 'train', 'river']);
      if (sub === 'average') {
        const pairs = [[60, 40, 48], [60, 30, 40], [90, 60, 72], [80, 20, 32]];
        const [v1, v2, ans] = randChoice(pairs);
        return {
          cat: 'motion', badge: 'Орташа жылдамдық', diff: 'Жоғары', unit: 'км/сағ', answer: ans,
          question: `Автокөлік жолдың бірінші жартысын ${v1} км/сағ, ал екінші жартысын ${v2} км/сағ жылдамдықпен жүріп өтті. Барлық жолдағы орташа жылдамдықты табыңыз.`,
          hint: 'v_орт = 2·v₁·v₂ / (v₁ + v₂).',
          solution: `v_орт = (2 · ${v1} · ${v2}) / (${v1} + ${v2}) = <strong>${ans} км/сағ</strong>.`,
          simPayload: { tab: 'motion', mode: 'average', S: 240, v1, v2, avgRatio: 50 }
        };
      }
      if (sub === 'train') {
        const vKmh = randChoice([36, 72, 90]), vMs = vKmh / 3.6, lT = randChoice([150, 200]), lB = randChoice([300, 400]);
        const ans = Number(((lT + lB) / vMs).toFixed(2));
        return {
          cat: 'motion', badge: 'Пойыз & Көпір', diff: 'Жоғары', unit: 'сек', answer: ans,
          question: `Ұзындығы ${lT} м пойыз ${vKmh} км/сағ жылдамдықпен ұзындығы ${lB} м көпірден неше секундта толық өтеді?`,
          hint: 't = (L_п + L_к) / (v ÷ 3.6).',
          solution: `v = ${vMs} м/с ⇒ t = (${lT}+${lB}) / ${vMs} = <strong>${ans} сек</strong>.`,
          simPayload: { tab: 'motion', mode: 'train', S: lB, v1: vKmh, v2: lT }
        };
      }
      if (sub === 'river') {
        const p = randChoice([{ v1: 15, v2: 3, S: 36 }, { v1: 20, v2: 4, S: 48 }, { v1: 25, v2: 5, S: 60 }]);
        const ans = p.S / (p.v1 + p.v2) + p.S / (p.v1 - p.v2);
        return {
          cat: 'motion', badge: 'Өзен ағысы', diff: 'Жоғары', unit: 'сағ', answer: ans,
          question: `Меншікті жылдамдығы ${p.v1} км/сағ катер ағысы ${p.v2} км/сағ өзенде ${p.S} км жолды барып қайтты. Барлық жолға неше сағат кетті?`,
          hint: 'T = S/(vқ+vа) + S/(vқ−vа).',
          solution: `T = ${p.S}/${p.v1 + p.v2} + ${p.S}/${p.v1 - p.v2} = <strong>${ans} сағ</strong>.`,
          simPayload: { tab: 'motion', mode: 'river', S: p.S, v1: p.v1, v2: p.v2 }
        };
      }
      const v1 = randChoice([60, 70, 80]), v2 = randChoice([40, 50, 60]), t = randChoice([2, 3, 4]), S = (v1 + v2) * t;
      return {
        cat: 'motion', badge: 'Қарама-қарсы', diff: 'Орташа', unit: 'сағ', answer: t,
        question: `Арасы ${S} км екі қаладан қарама-қарсы ${v1} км/сағ және ${v2} км/сағ жылдамдықпен екі көлік шықты. Неше сағатта кездеседі?`,
        hint: 't = S / (v₁ + v₂).',
        solution: `t = ${S} / (${v1} + ${v2}) = <strong>${t} сағ</strong>.`,
        simPayload: { tab: 'motion', mode: 'opposite', S, v1, v2 }
      };
    }

    if (pick === 'mixtures') {
      const sub = randChoice(['drying', 'blend']);
      if (sub === 'drying') {
        const s = randChoice([{ m1: 45, w1: 80, w2: 10, ans: 10 }, { m1: 50, w1: 84, w2: 20, ans: 10 }, { m1: 40, w1: 85, w2: 25, ans: 8 }, { m1: 90, w1: 80, w2: 10, ans: 20 }]);
        return {
          cat: 'mixtures', badge: 'Жемістерді кептіру', diff: 'Жоғары', unit: 'кг', answer: s.ans,
          question: `Жаңа жиналған ${s.m1} кг жүзімде ${s.w1}% су бар. Оны кептіріп ${s.w2}% суы бар мейіз алса, неше килограмм мейіз шығады?`,
          hint: 'Құрғақ зат өзгермейді: m₁·(100−w₁) = m₂·(100−w₂).',
          solution: `Құрғақ зат = ${s.m1}·${100 - s.w1}% = ${(s.m1 * (100 - s.w1)) / 100} кг ⇒ m₂ = <strong>${s.ans} кг</strong>.`,
          simPayload: { tab: 'mixtures', view: 'drying', m1: s.m1, w1: s.w1, w2: s.w2 }
        };
      }
      const d = randChoice([{ m1: 200, p1: 15, m2: 300, p2: 40 }, { m1: 100, p1: 20, m2: 400, p2: 45 }, { m1: 300, p1: 10, m2: 200, p2: 35 }]);
      const ans = (d.m1 * d.p1 + d.m2 * d.p2) / (d.m1 + d.m2);
      return {
        cat: 'mixtures', badge: 'Қоспалар', diff: 'Орташа', unit: '%', answer: ans,
        question: `${d.p1}%-дық ${d.m1} г ерітіндіге ${d.p2}%-дық ${d.m2} г ерітінді қосылды. Жаңа концентрация неше %?`,
        hint: 'ω = (m₁p₁ + m₂p₂) / (m₁ + m₂).',
        solution: `ω = (${d.m1}·${d.p1} + ${d.m2}·${d.p2}) / ${d.m1 + d.m2} = <strong>${ans}%</strong>.`,
        simPayload: { tab: 'mixtures', view: 'blend', ...d }
      };
    }

    if (pick === 'pipes') {
      const ps = randChoice([{ t1: 6, t2: 3, drain: false, t3: 12 }, { t1: 12, t2: 4, drain: false, t3: 12 }, { t1: 4, t2: 6, drain: true, t3: 12 }]);
      const ans = Number((1 / (1 / ps.t1 + 1 / ps.t2 - (ps.drain ? 1 / ps.t3 : 0))).toFixed(2));
      return {
        cat: 'pipes', badge: 'Құбырлар', diff: 'Орташа', unit: 'сағ', answer: ans,
        question: ps.drain ? `1-құбыр ${ps.t1} сағ, 2-құбыр ${ps.t2} сағ толтырады, 3-құбыр ${ps.t3} сағ босатады. Бірге ашса неше сағатта толады?` : `1-құбыр ${ps.t1} сағ, 2-құбыр ${ps.t2} сағ толтырады. Бірге неше сағатта толады?`,
        hint: ps.drain ? '1/T = 1/T₁ + 1/T₂ − 1/T₃' : '1/T = 1/T₁ + 1/T₂',
        solution: `T = <strong>${ans} сағ</strong>.`,
        simPayload: { tab: 'pipes', ...ps }
      };
    }

    const fs = randChoice([{ P: 200000, r: 10, n: 2 }, { P: 500000, r: 10, n: 2 }, { P: 100000, r: 20, n: 2 }]);
    const ans = Math.round(fs.P * Math.pow(1 + fs.r / 100, fs.n));
    return {
      cat: 'finance', badge: 'Қаржы (PISA)', diff: 'Орташа', unit: '₸', answer: ans,
      question: `Банкке жылдық ${fs.r}% күрделі пайызбен ${fs.P.toLocaleString('ru-RU')} ₸ салынды. ${fs.n} жылдан кейін қанша болады?`,
      hint: 'A = P·(1 + r)ⁿ.',
      solution: `A = <strong>${ans.toLocaleString('ru-RU')} ₸</strong>.`,
      simPayload: { tab: 'finance', principal: fs.P, rate: fs.r, years: fs.n, freq: 1, monthly: 0 }
    };
  }

  function launchSimPayload(p) {
    if (!p) return;
    switchTab(p.tab);
    if (p.tab === 'motion') applyMotionPreset(p, true);
    else if (p.tab === 'mixtures') {
      if (p.view === 'drying') {
        setMixView('drying'); dry.m1 = p.m1; dry.w1 = p.w1; dry.w2 = p.w2;
        $('#dryM1').value = p.m1; $('#dryW1').value = p.w1; $('#dryW2').value = p.w2;
        dry.progress = 0; dry.playing = true; renderDrying();
      } else {
        setMixView('blend'); mix.m1 = p.m1; mix.p1 = p.p1; mix.m2 = p.m2; mix.p2 = p.p2;
        $('#mixM1').value = p.m1; $('#mixP1').value = p.p1; $('#mixM2').value = p.m2; $('#mixP2').value = p.p2;
        mix.pourProgress = 0; mix.pouring = true; renderMixture();
      }
    } else if (p.tab === 'pipes') {
      pipe.t1 = p.t1; pipe.t2 = p.t2; pipe.t3 = p.t3 || 12; pipe.drain = Boolean(p.drain);
      $('#pipeT1').value = pipe.t1; $('#pipeT2').value = pipe.t2; $('#pipeT3').value = pipe.t3;
      $('#pipeDrainToggle').checked = pipe.drain; $('#pipeT3Wrap').classList.toggle('hidden', !pipe.drain);
      pipe.fill = 0; pipe.elapsed = 0; pipe.playing = true; pipe.lastFrame = performance.now(); renderPipe();
    } else if (p.tab === 'finance') {
      Object.assign(fin, p);
      $('#finPrincipal').value = fin.principal; $('#finRate').value = fin.rate; $('#finYears').value = fin.years;
      renderFinance();
    }
  }

  /* ЖАҢА: Drag & Drop «Теңдеу құру» конструкторы */
  const DD_TASKS = [
    {
      badge: 'Қозғалыс • Қарама-қарсы',
      question: 'Арақашықтығы 360 км екі қаладан бір уақытта 70 км/сағ және 50 км/сағ жылдамдықпен екі көлік қарама-қарсы шықты. Кездесу уақыты t-ны табу теңдеуін құрыңыз:',
      tokens: ['70·t', '+', '50·t', '=', '360', '−', '70/t'],
      valid: ['70·t+50·t=360', '50·t+70·t=360', '360=70·t+50·t', '360=50·t+70·t'],
      answerDisplay: '70·t + 50·t = 360',
      sim: { tab: 'motion', mode: 'opposite', S: 360, v1: 70, v2: 50 }
    },
    {
      badge: 'Қозғалыс • Кешігіп шығу (Δt)',
      question: 'Арасы 420 км екі қаладан 1-көлік 80 км/сағ жылдамдықпен шықты. Одан 1 сағат кейін қарсы 2-көлік 60 км/сағ жылдамдықпен шықты. Кездесу теңдеуін құрыңыз:',
      tokens: ['80·t', '+', '60·(t−1)', '=', '420', '−', '60·(t+1)'],
      valid: ['80·t+60·(t−1)=420', '60·(t−1)+80·t=420', '420=80·t+60·(t−1)'],
      answerDisplay: '80·t + 60·(t−1) = 420',
      sim: { tab: 'motion', mode: 'opposite', S: 420, v1: 80, v2: 60, delay2: 1, stop1: 0 }
    },
    {
      badge: 'Қоспалар • Жемістерді кептіру',
      question: '80% суы бар 45 кг жаңа жүзімді кептіріп, 10% суы бар x кг мейіз алынды. Құрғақ зат инварианты бойынша теңдеу құрыңыз:',
      tokens: ['45·0.2', '=', 'x·0.9', '45·0.8', 'x·0.1', '+'],
      valid: ['45·0.2=x·0.9', 'x·0.9=45·0.2'],
      answerDisplay: '45·0.2 = x·0.9',
      sim: { tab: 'mixtures', view: 'drying', m1: 45, w1: 80, w2: 10 }
    },
    {
      badge: 'Құбырлар • Ағызумен толтыру',
      question: '1-құбыр хауызды 4 сағ, 2-құбыр 6 сағ толтырады, ал 3-құбыр 12 сағ босатады. Бірлескен толу уақыты T-ның теңдеуін құрыңыз:',
      tokens: ['1/4', '+', '1/6', '−', '1/12', '=', '1/T', '12'],
      valid: ['1/4+1/6−1/12=1/T', '1/6+1/4−1/12=1/T', '1/T=1/4+1/6−1/12', '1/T=1/6+1/4−1/12'],
      answerDisplay: '1/4 + 1/6 − 1/12 = 1/T',
      sim: { tab: 'pipes', t1: 4, t2: 6, drain: true, t3: 12 }
    },
    {
      badge: 'Орташа жылдамдық',
      question: 'Көлік жолдың жартысын 60 км/сағ, екінші жартысын 40 км/сағ жылдамдықпен өтті. Орташа жылдамдық v-ны табу формуласын құрыңыз:',
      tokens: ['v', '=', '2·60·40', '/', '(60+40)', '(60+40)/2', '+'],
      valid: ['v=2·60·40/(60+40)', '2·60·40/(60+40)=v'],
      answerDisplay: 'v = 2·60·40 / (60+40)',
      sim: { tab: 'motion', mode: 'average', S: 240, v1: 60, v2: 40, avgRatio: 50 }
    }
  ];

  const dd = { idx: 0, zoneTokens: [], bankTokens: [] };

  function loadDDTask(index) {
    dd.idx = index % DD_TASKS.length;
    const task = DD_TASKS[dd.idx];
    dd.zoneTokens = [];
    dd.bankTokens = [...task.tokens].sort(() => Math.random() - 0.5);
    $('#ddBadge').textContent = task.badge;
    $('#ddQuestion').textContent = task.question;
    $('#ddFeedback').classList.add('hidden');
    renderDDBoard();
  }

  function renderDDBoard() {
    const dz = $('#ddDropzone'), bk = $('#ddBank');
    const isOp = (txt) => ['+', '−', '=', '/'].includes(txt);

    dz.innerHTML = dd.zoneTokens.length
      ? dd.zoneTokens.map((t, i) => `<button class="dd-token in-zone${isOp(t) ? ' op-token' : ''}" draggable="true" data-from="zone" data-idx="${i}">${t}</button>`).join('')
      : `<span class="dd-placeholder">Блоктарды осында сүйреп әкеліңіз немесе төменнен басыңыз...</span>`;

    bk.innerHTML = dd.bankTokens.map((t, i) => `<button class="dd-token${isOp(t) ? ' op-token' : ''}" draggable="true" data-from="bank" data-idx="${i}">${t}</button>`).join('');

    $$('.dd-token').forEach((el) => {
      el.addEventListener('click', () => {
        SoundFX.click();
        const from = el.dataset.from, i = Number(el.dataset.idx);
        if (from === 'bank') { dd.zoneTokens.push(dd.bankTokens.splice(i, 1)[0]); }
        else { dd.bankTokens.push(dd.zoneTokens.splice(i, 1)[0]); }
        renderDDBoard();
      });
      el.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', JSON.stringify({ from: el.dataset.from, idx: Number(el.dataset.idx) }));
      });
    });
  }

  const dzEl = $('#ddDropzone'), bkEl = $('#ddBank');
  [dzEl, bkEl].forEach((zone) => {
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault(); zone.classList.remove('drag-over');
      try {
        const data = JSON.parse(e.dataTransfer.getData('text/plain'));
        if (zone === dzEl && data.from === 'bank') { dd.zoneTokens.push(dd.bankTokens.splice(data.idx, 1)[0]); SoundFX.click(); renderDDBoard(); }
        else if (zone === bkEl && data.from === 'zone') { dd.bankTokens.push(dd.zoneTokens.splice(data.idx, 1)[0]); SoundFX.click(); renderDDBoard(); }
      } catch {}
    });
  });

  $('#ddCheckBtn').addEventListener('click', () => {
    const task = DD_TASKS[dd.idx];
    const assembled = dd.zoneTokens.join('').replace(/\s+/g, '');
    const fb = $('#ddFeedback');
    fb.classList.remove('hidden');
    if (task.valid.includes(assembled)) {
      SoundFX.correct();
      fb.className = 'feedback-box ok';
      fb.textContent = `✓ Дәл солай! Дұрыс математикалық модель: ${task.answerDisplay}`;
    } else {
      SoundFX.wrong();
      fb.className = 'feedback-box err';
      fb.textContent = `✕ Теңдеу дұрыс емес. Блоктардың ретін тексеріңіз немесе «Дұрыс теңдеу» батырмасын басыңыз.`;
    }
  });
  $('#ddClearBtn').addEventListener('click', () => loadDDTask(dd.idx));
  $('#ddNewBtn').addEventListener('click', () => { SoundFX.click(); loadDDTask(dd.idx + 1); });
  $('#ddShowAnswerBtn').addEventListener('click', () => {
    const fb = $('#ddFeedback');
    fb.className = 'feedback-box ok'; fb.classList.remove('hidden');
    fb.textContent = `📐 Дұрыс теңдеу: ${DD_TASKS[dd.idx].answerDisplay}`;
  });
  $('#ddSimBtn').addEventListener('click', () => launchSimPayload(DD_TASKS[dd.idx].sim));

  /* Тренажер статистикасы + Практика */
  const defaultStats = () => ({ total: 0, correct: 0, streak: 0, byCat: { motion: { t: 0, c: 0 }, mixtures: { t: 0, c: 0 }, pipes: { t: 0, c: 0 }, finance: { t: 0, c: 0 } } });
  const trainer = {
    category: 'all', current: null, solved: false,
    stats: (() => { try { const s = JSON.parse(localStorage.getItem('mm_stats_44')); return s && s.byCat ? s : defaultStats(); } catch { return defaultStats(); } })(),
    mistakes: (() => { try { return JSON.parse(localStorage.getItem('mm_mistakes_44')) || []; } catch { return []; } })()
  };

  function updateTrainerUI() {
    const { total, correct, streak } = trainer.stats;
    $('#trTotal').textContent = total; $('#trCorrect').textContent = correct;
    $('#trAccuracy').textContent = total ? `${Math.round((correct / total) * 100)}%` : '0%';
    $('#trStreak').textContent = `${streak} 🔥`; $('#trMistakeCount').textContent = trainer.mistakes.length;
    localStorage.setItem('mm_stats_44', JSON.stringify(trainer.stats));
    localStorage.setItem('mm_mistakes_44', JSON.stringify(trainer.mistakes));

    $('#mistakesList').innerHTML = trainer.mistakes.length
      ? trainer.mistakes.map((m, i) => `<div class="mistake-item"><span class="pill pill-rose">${m.badge}</span><p>${m.question}</p><button class="btn btn-accent btn-sm" data-msim="${i}">Симуляторда көру</button></div>`).join('')
      : `<p class="small-muted" style="text-align:center;padding:16px;">Қателер тізімі бос ✓</p>`;
    $$('[data-msim]').forEach((b) => b.addEventListener('click', () => launchSimPayload(trainer.mistakes[Number(b.dataset.msim)].simPayload)));

    const cats = [{ k: 'motion', n: 'Қозғалыс', c: 'var(--cyan)' }, { k: 'mixtures', n: 'Қоспа & Кептіру', c: 'var(--emerald)' }, { k: 'pipes', n: 'Құбырлар', c: 'var(--purple)' }, { k: 'finance', n: 'Қаржы', c: 'var(--amber)' }];
    $('#diagBarsContainer').innerHTML = cats.map((it) => {
      const b = trainer.stats.byCat[it.k] || { t: 0, c: 0 }, pct = b.t ? Math.round((b.c / b.t) * 100) : 0;
      return `<div class="diag-row"><div class="diag-head"><span>${it.n}</span><span class="mono-val">${b.c}/${b.t} (${pct}%)</span></div><div class="diag-track"><div class="diag-fill" style="width:${pct}%;background:${it.c}"></div></div></div>`;
    }).join('');
    $('#diagAdviceBox').textContent = total === 0 ? 'Диагностика үшін тренажерде есептер шығарыңыз.' : `Жалпы дәлдік: ${Math.round((correct / total) * 100)}%.`;
  }

  function loadProblem() {
    trainer.current = generateProblem(trainer.category); trainer.solved = false;
    $('#trTypeBadge').textContent = trainer.current.badge; $('#trDiffBadge').textContent = trainer.current.diff;
    $('#trQuestion').textContent = trainer.current.question; $('#trUnit').textContent = trainer.current.unit;
    $('#trAnswerInput').value = ''; $('#trFeedback').classList.add('hidden'); $('#trHintBox').classList.add('hidden'); $('#trSolutionBox').classList.add('hidden');
  }
  function checkTrainer() {
    const val = parseFloat($('#trAnswerInput').value.trim().replace(/\s+/g, '').replace(',', '.'));
    if (Number.isNaN(val)) return;
    const ok = Math.abs(val - trainer.current.answer) <= (trainer.current.cat === 'finance' ? 5 : 0.1);
    if (!trainer.solved) {
      trainer.stats.total++; const b = trainer.stats.byCat[trainer.current.cat]; if (b) b.t++;
      if (ok) { trainer.stats.correct++; trainer.stats.streak++; if (b) b.c++; }
      else { trainer.stats.streak = 0; trainer.mistakes.unshift(trainer.current); }
      trainer.solved = true; updateTrainerUI();
    }
    const fb = $('#trFeedback'); fb.classList.remove('hidden');
    if (ok) { SoundFX.correct(); fb.className = 'feedback-box ok'; fb.textContent = `✓ Дұрыс! (${trainer.current.answer} ${trainer.current.unit})`; }
    else { SoundFX.wrong(); fb.className = 'feedback-box err'; fb.textContent = `✕ Қате. Дұрыс жауап: ${trainer.current.answer} ${trainer.current.unit}`; }
  }

  $$('#trSubTabs .mode-btn').forEach((b) => b.addEventListener('click', () => {
    SoundFX.click();
    $$('#trSubTabs .mode-btn').forEach((x) => x.classList.remove('active')); b.classList.add('active');
    const v = b.dataset.trview;
    $('#trPracticeView').classList.toggle('hidden', v !== 'practice');
    $('#trBuilderView').classList.toggle('hidden', v !== 'builder');
    $('#trMistakesView').classList.toggle('hidden', v !== 'mistakes');
    $('#trDiagView').classList.toggle('hidden', v !== 'diag');
  }));
  $$('#trCategoryGroup .chip-btn').forEach((b) => b.addEventListener('click', () => { $$('#trCategoryGroup .chip-btn').forEach((x) => x.classList.remove('active')); b.classList.add('active'); trainer.category = b.dataset.cat; loadProblem(); }));
  $('#trCheckBtn').addEventListener('click', checkTrainer);
  $('#trAnswerInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') checkTrainer(); });
  $('#trNewBtn').addEventListener('click', loadProblem);
  $('#trHintBtn').addEventListener('click', () => { $('#trHintBox').innerHTML = trainer.current.hint; $('#trHintBox').classList.toggle('hidden'); });
  $('#trSolutionBtn').addEventListener('click', () => { $('#trSolutionBox').innerHTML = trainer.current.solution; $('#trSolutionBox').classList.toggle('hidden'); });
  $('#trVisualizeBtn').addEventListener('click', () => launchSimPayload(trainer.current?.simPayload));
  $('#clearMistakesBtn').addEventListener('click', () => { trainer.mistakes = []; updateTrainerUI(); });
  $('#resetStatsBtn').addEventListener('click', () => { trainer.stats = defaultStats(); updateTrainerUI(); });

  /* =========================================================
     6-МОДУЛЬ: БАҚЫЛАУ ГЕНЕРАТОРЫ
     ========================================================= */
  let examPlain = '';
  function generateExamSheet() {
    const school = $('#exSchool').value, title = $('#exTitle').value, cls = $('#exClass').value;
    const vc = Number($('#exVariants').value), pc = Number($('#exPerVariant').value), sep = $('#exSeparateKeys').checked;
    $('#exVariantsVal').textContent = vc; $('#exPerVariantVal').textContent = pc; $('#examSummaryTag').textContent = `${vc * pc} есеп`;
    const topics = [];
    if ($('#exTopicMotion').checked) topics.push('motion');
    if ($('#exTopicTrain').checked) topics.push('train');
    if ($('#exTopicMix').checked) topics.push('mixtures');
    if ($('#exTopicPipes').checked) topics.push('pipes');
    if ($('#exTopicFinance').checked) topics.push('finance');
    if (!topics.length) topics.push('motion');

    const vars = []; examPlain = `${school}\n${title}\n\n`;
    for (let v = 1; v <= vc; v++) {
      const probs = Array.from({ length: pc }, (_, i) => generateProblem(topics[(v + i - 1) % topics.length]));
      vars.push({ v, probs });
      examPlain += `--- ${v}-НҰСҚА ---\n` + probs.map((p, i) => `${i + 1}. ${p.question}`).join('\n') + '\n\n';
    }
    $('#examPreviewSheet').innerHTML = `
      <div class="exam-doc-header"><p>${school}</p><h3>${title}</h3><p>${cls} • MathModel KZ v4.4</p></div>
      ${vars.map((vr) => `<div class="exam-variant-card"><div class="exam-variant-head"><span>${vr.v}-НҰСҚА</span><span>Аты-жөні: _______________</span></div><ol>${vr.probs.map((p) => `<li>${p.question}</li>`).join('')}</ol></div>`).join('')}
      <div class="exam-keys-section ${sep ? 'page-break' : ''}"><h3 style="text-align:center;">Жауап кілті</h3><table class="keys-table"><thead><tr><th>№</th>${Array.from({ length: pc }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr></thead><tbody>${vars.map((vr) => `<tr><td>${vr.v}</td>${vr.probs.map((p) => `<td>${p.answer} ${p.unit}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  ['#exVariants', '#exPerVariant', '#exSchool', '#exTitle', '#exClass', '#exSeparateKeys', '#exTopicMotion', '#exTopicTrain', '#exTopicMix', '#exTopicPipes', '#exTopicFinance'].forEach((s) => $(s).addEventListener('input', generateExamSheet));
  $('#exGenerateBtn').addEventListener('click', () => { SoundFX.click(); generateExamSheet(); });
  $('#exPrintBtn').addEventListener('click', () => window.print());
  $('#exCopyBtn').addEventListener('click', async () => { try { await navigator.clipboard.writeText(examPlain); showToast('📋 Көшірілді!'); } catch {} });

  /* =========================================================
     АҚЫЛДЫ ПАРСЕР + ДАУЫСПЕН ЕНГІЗУ (WEB SPEECH API)
     ========================================================= */
  const parseSamples = [
    'Арақашықтығы 480 км екі қаладан қарама-қарсы 70 км/сағ және 50 км/сағ жылдамдықпен екі көлік шықты.',
    'Ұзындығы 200 м пойыз 72 км/сағ жылдамдықпен 400 м көпірден неше секундта өтеді?',
    'Автокөлік жолдың бірінші жартысын 60 км/сағ, екінші жартысын 40 км/сағ жылдамдықпен өтті. Орташа жылдамдық қанша?',
    'Жаңа жиналған 45 кг жүзімде 80% су бар. Оны кептіріп 10% суы бар мейіз алса неше кг мейіз шығады?',
    '15%-дық 200 г ерітіндіге 40%-дық 300 г ерітінді қосылды.',
    '1-құбыр 6 сағ, 2-құбыр 3 сағ толтырады, 3-құбыр 12 сағ босатады.',
    'Банкке 15% күрделі пайызбен 1000000 теңге 8 жылға салынды.'
  ];
  let parsedPayload = null;

  function parseWordProblem(text) {
    const low = text.toLowerCase();
    const nums = (text.replace(/(\d)\s+(?=\d{3}\b)/g, '$1').match(/\d+(?:[.,]\d+)?/g) || []).map((s) => parseFloat(s.replace(',', '.')));
    if (nums.length < 2) return { ok: false, msg: 'Кемінде 2 сан енгізіңіз.' };

    if (/орташа|средн|average|жартыс/.test(low)) {
      const v1 = nums[0] || 60, v2 = nums[1] || 40;
      return { ok: true, label: 'Орташа жылдамдық', summary: `v₁=${v1} км/сағ, v₂=${v2} км/сағ`, payload: { tab: 'motion', mode: 'average', S: 240, v1, v2, avgRatio: 50 } };
    }
    if (/жүзім|мейіз|кептір|виноград|изюм|суш|grape|raisin|dry/.test(low) && nums.length >= 3) {
      const pcts = [...text.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)].map((m) => parseFloat(m[1].replace(',', '.')));
      const w1 = pcts[0] ?? 80, w2 = pcts[1] ?? 10;
      const m1 = nums.find((n) => n !== w1 && n !== w2) || 45;
      return { ok: true, label: 'Жемістерді кептіру', summary: `m₁=${m1} кг, w₁=${w1}%, w₂=${w2}%`, payload: { tab: 'mixtures', view: 'drying', m1, w1, w2 } };
    }
    if (/пойыз|көпір|поезд|мост|train|bridge/.test(low) && nums.length >= 3) {
      return { ok: true, label: 'Пойыз & көпір', summary: `L_п=${nums[0]} м, v=${nums[1]} км/сағ, L_к=${nums[2]} м`, payload: { tab: 'motion', mode: 'train', S: nums[2], v1: nums[1], v2: nums[0] } };
    }
    if (/банк|депозит|теңге|deposit|bank/.test(low) && nums.length >= 3) {
      const P = Math.max(...nums), sm = nums.filter((n) => n !== P);
      return { ok: true, label: 'Қаржы (PISA)', summary: `P=${fmtMoney(P)}, r=${sm[0]}%, n=${sm[1]}ж`, payload: { tab: 'finance', principal: P, rate: sm[0] || 14, years: Math.min(25, sm[1] || 5), freq: 12, monthly: 0 } };
    }
    if (/ерітінді|қоспа|раствор|смес|mixture|%/.test(low) && nums.length >= 4) {
      return { ok: true, label: 'Қоспалар', summary: `${nums[1]}г(${nums[0]}%) + ${nums[3]}г(${nums[2]}%)`, payload: { tab: 'mixtures', view: 'blend', p1: nums[0], m1: nums[1], p2: nums[2], m2: nums[3] } };
    }
    if (/құбыр|хауыз|труб|бассейн|pipe/.test(low)) {
      return { ok: true, label: 'Құбырлар', summary: `T₁=${nums[0]}, T₂=${nums[1]}`, payload: { tab: 'pipes', t1: Math.round(nums[0]), t2: Math.round(nums[1]), drain: nums.length >= 3, t3: Math.round(nums[2] || 12) } };
    }
    if (nums.length >= 3) {
      const S = Math.max(...nums), rest = nums.filter((n) => n !== S);
      return { ok: true, label: 'Қозғалыс', summary: `S=${S} км, v₁=${rest[0]}, v₂=${rest[1]}`, payload: { tab: 'motion', mode: /қуып|догон|catch/.test(low) ? 'catchup' : 'opposite', S, v1: rest[0] || 70, v2: rest[1] || 50 } };
    }
    return { ok: false, msg: 'Есеп түрін нақтырақ жазыңыз.' };
  }

  $$('[data-parse-sample]').forEach((b) => b.addEventListener('click', () => { $('#parserInput').value = parseSamples[Number(b.dataset.parseSample)]; $('#parserAnalyzeBtn').click(); }));
  $('#parserAnalyzeBtn').addEventListener('click', () => {
    const r = parseWordProblem($('#parserInput').value), box = $('#parserResultBox'), lb = $('#parserLaunchBtn');
    box.classList.remove('hidden', 'warn');
    if (!r.ok) { parsedPayload = null; box.classList.add('warn'); box.textContent = `⚠ ${r.msg}`; lb.classList.add('hidden'); SoundFX.wrong(); }
    else { parsedPayload = r.payload; box.innerHTML = `<strong>✓ ${r.label}:</strong> ${r.summary}`; lb.classList.remove('hidden'); SoundFX.correct(); }
  });
  $('#parserLaunchBtn').addEventListener('click', () => { if (!parsedPayload) return; closeModal('parserModal'); launchSimPayload(parsedPayload); });

  // Web Speech API (Дауыспен есеп енгізу)
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognizer = null;
  let isListening = false;

  $('#voiceInputBtn').addEventListener('click', () => {
    if (!SpeechRec) {
      showToast('⚠ Бұл браузер дауыспен енгізуді (Web Speech API) қолдамайды. Chrome қолданыңыз.');
      return;
    }
    if (isListening && recognizer) { recognizer.stop(); return; }
    recognizer = new SpeechRec();
    recognizer.lang = curLang === 'kk' ? 'kk-KZ' : (curLang === 'ru' ? 'ru-RU' : 'en-US');
    recognizer.interimResults = true;
    recognizer.continuous = false;

    const btn = $('#voiceInputBtn'), txt = $('#voiceBtnText');
    recognizer.onstart = () => { isListening = true; btn.classList.add('listening'); txt.textContent = I18N[curLang].btnVoiceListening; };
    recognizer.onresult = (e) => {
      const transcript = Array.from(e.results).map((r) => r[0].transcript).join('');
      $('#parserInput').value = transcript;
      if (e.results[e.results.length - 1].isFinal) $('#parserAnalyzeBtn').click();
    };
    recognizer.onerror = () => { showToast('⚠ Микрофонға рұқсат берілмеді немесе дыбыс анықталмады'); };
    recognizer.onend = () => { isListening = false; btn.classList.remove('listening'); txt.textContent = I18N[curLang].btnVoice; };
    recognizer.start();
  });

  /* QR & URL Share */
  $('#shareBtn').addEventListener('click', () => {
    const p = new URLSearchParams(); p.set('t', activeTab);
    if (activeTab === 'motion') { p.set('m', motion.mode); p.set('s', motion.S); p.set('a', motion.v1); p.set('b', motion.v2); }
    const url = `${window.location.href.split('?')[0].split('#')[0]}?${p.toString()}`;
    $('#shareSummary').textContent = `MathModel KZ v4.4 • ${activeTab.toUpperCase()}`;
    $('#shareUrlInput').value = url;
    QRGen.drawToCanvas($('#qrCanvas'), url);
    openModal('shareModal');
  });
  $('#copyUrlBtn').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#shareUrlInput').value); showToast('🔗 Сілтеме көшірілді!'); } catch {} });

  /* =========================================================
     60 FPS БАСТЫ ЦИКЛ
     ========================================================= */
  function loop(now) {
    if (activeTab === 'motion') {
      const res = calcMotionModel();
      if (motion.playing) {
        const dt = Math.min(0.05, (now - motion.lastFrame) / 1000); motion.lastFrame = now;
        motion.t += dt * Math.max(0.4, res.tTotal / 5) * motion.speed;
        if (motion.t >= res.tTotal) { motion.t = res.tTotal; setMotionPlay(false); SoundFX.meet(); }
        updateMotionTelemetry(res);
      }
      if (motion.playing || motion.mode === 'river') { drawMotionScene(res); drawMotionGraph(res); }
    } else if (activeTab === 'mixtures') {
      if (mix.view === 'blend') {
        if (mix.pouring) { mix.pourProgress = Math.min(1, mix.pourProgress + 0.016); if (mix.pourProgress >= 1) { mix.pouring = false; SoundFX.full(); } }
        drawMixtureCanvas((mix.m1 * mix.p1 + mix.m2 * mix.p2) / (mix.m1 + mix.m2), mix.m1 + mix.m2);
      } else if (mix.view === 'evap') {
        if (evap.playing) { evap.progress = Math.min(1, evap.progress + 0.012); if (evap.progress >= 1) { evap.playing = false; SoundFX.full(); renderEvap(); } }
        drawEvapCanvas(calcEvap());
      } else if (mix.view === 'drying') {
        if (dry.playing) { dry.progress = Math.min(1, dry.progress + 0.012); if (dry.progress >= 1) { dry.playing = false; SoundFX.full(); } }
        drawDryingCanvas(calcDrying());
      }
    } else if (activeTab === 'pipes') {
      const res = calcPipeModel();
      if (pipe.playing && res.valid) {
        const dt = Math.min(0.05, (now - pipe.lastFrame) / 1000); pipe.lastFrame = now;
        pipe.elapsed = Math.min(res.totalTime, pipe.elapsed + (res.totalTime / 5) * dt);
        pipe.fill = Math.min(1, pipe.elapsed / res.totalTime);
        if (pipe.fill >= 1) { pipe.playing = false; SoundFX.full(); }
        $('#pipeFillReadout').textContent = `${fmt(pipe.fill * 100, 1)}% • ${fmt(pipe.elapsed)} сағ`;
      }
      drawPipeCanvas();
    }
    requestAnimationFrame(loop);
  }

  function renderAllStatic() {
    renderMotion(); renderMixture(); renderPearson(); renderEvap(); renderDrying(); renderPipe(); renderFinance();
  }
  window.addEventListener('resize', () => { renderAllStatic(); if (marker.active) resizeMarker(); });

  // Бастапқы іске қосу
  configureMotionSlidersForMode(motion.mode);
  updateTrainerUI();
  loadProblem();
  loadDDTask(0);
  generateExamSheet();
  applyLang(curLang);
  requestAnimationFrame(loop);
})();
