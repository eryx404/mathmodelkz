/* =========================================================
   MathModel KZ v4.4 — Full Trilingual Engine (KK / RU / EN)
   Author: Alaidar Erdaulet | MK-231 | Sh. Ualikhanov KU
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
     ТОЛЫҚ 3-ТІЛДІ СӨЗДІК (ҚАЗ / РУС / ENG)
     ========================================================= */
  const I18N = {
    kk: {
      pageTitle: 'MathModel KZ v4.4 — Мәтіндік есептерді интерактивті модельдеу жүйесі',
      brandSub: 'Ш. Уәлиханов атындағы КУ • МК-231',
      navMotion: 'Қозғалыс', navMixtures: 'Қоспалар', navPipes: 'Құбырлар',
      navFinance: 'Қаржы', navTrainer: 'Тренажер', navExam: 'Бақылау', navAbout: 'Жоба',
      btnParser: 'Парсер',
      tipParser: 'Ақылды парсер + Дауыс', tipPwa: 'Қосымша ретінде орнату (PWA)', tipMarker: 'Маркер (M)',
      tipFormulas: 'Формулалар анықтамалығы', tipShare: 'QR және сілтеме', tipSound: 'Дыбыс', tipTheme: 'Күндізгі / Түнгі режим', tipFull: 'Толық экран',
      uKm: 'км', uM: 'м', uH: 'сағ', uS: 'сек', uKmh: 'км/сағ', uMs: 'м/с', uG: 'г', uKg: 'кг', uYr: 'жыл', uMo: 'ай',
      stReady: 'Дайын', stMoving: 'Қозғалыста...', stDone: 'Аяқталды ✓', stEdge: 'Шекті жағдай',
      stFilling: 'Толуда...', stFull: 'Толды ✓', stNoFill: 'Толмайды',

      mod1Badge: 'Модуль 01 • Кинематикалық модельдеу',
      mod1Title: 'Қозғалысқа берілген есептер симуляторы',
      mod1Desc: 'Қарама-қарсы, қуып жету (кешігіп шығу Δt және жолда аялдау), өзен ағысы, шеңбер, пойыз-көпір және орташа жылдамдықты зерттеңіз.',
      quickPresets: 'Жылдам мысалдар:', prClassic: 'Қарама-қарсы', prDelayStop: 'Δt + Аялдау',
      prRiver: 'Өзен ағысы', prTrain: 'Пойыз & Көпір', prAverage: 'Орташа v',
      mOpposite: 'Қарама-қарсы', mCatchup: 'Қуып жету', mRiver: 'Өзен ағысы',
      mCircle: 'Шеңбер', mTrain: 'Пойыз & көпір', mAverage: 'Орташа жылдамдық',
      paramsTitle: 'Есеп параметрлері', delayStopTitle: 'Кешігіп шығу (Δt) және аялдау',
      delay2Label: '2-көліктің кешігуі Δt', stop1Label: '1-көліктің аялдауы',
      avgSplitTitle: '1-ші бөліктің жол үлесі (S₁ / S)', avgRatioLabel: '1-бөлік үлесі (%)',
      animSpeed: 'Анимация жылдамдығы', btnStart: 'Іске қосу', btnPause: 'Кідірту',
      timeAxis: 'Уақыт шкаласы (t)', graphTitle: 'Координата графигі — x(t)',
      mathModelTitle: 'Математикалық модель', stepByStep: 'Қадамдап шешу',
      // Dynamic Motion Labels
      lblDistRoad: 'Арақашықтық S (км)', lblCar1: '1-көлік v₁ (км/сағ)', lblCar2: '2-көлік v₂ (км/сағ)',
      lblBridge: 'Көпір ұзындығы L_к (м)', lblTrainV: 'Пойыз жылдамдығы v (км/сағ)', lblTrainL: 'Пойыз ұзындығы L_п (м)',
      lblAvgS: 'Жалпы жол S (км)', lblAvgV1: '1-бөлік жылдамдығы v₁ (км/сағ)', lblAvgV2: '2-бөлік жылдамдығы v₂ (км/сағ)',
      lblRiverS: 'Айлақ арасы S (км)', lblBoatV: 'Қайық vқ (км/сағ)', lblStreamV: 'Ағыс vа (км/сағ)',
      lblCircleL: 'Шеңбер ұзындығы L (км)', lblRun1: '1-спортшы v₁ (км/сағ)', lblRun2: '2-спортшы v₂ (км/сағ)',
      legCar1: '1-көлік', legCar2: '2-көлік', legTarget: 'Нысана',
      legTrainF: 'Пойыз басы', legTrainR: 'Соңғы вагон', legBridgeEnd: 'Көпір шегі',
      legSeg1: '1-бөлік (v₁)', legSeg2: '2-бөлік (v₂)', legAvgLine: 'Орташа v сызығы',
      legBoat: 'Қайық', legStream: 'Ағыс', legRun1: '1-спортшы', legRun2: '2-спортшы',
      scOpp: 'Қарама-қарсы қозғалыс', scCatch: 'Қуып жету қозғалысы', scRiver: 'Өзен ағысымен және қарсы қозғалыс',
      scCircle: 'Шеңбер бойымен қозғалыс', scTrain: 'Пойыздың көпірден толық өтуі', scAvg: 'Орташа жылдамдық симуляторы',
      kpiMeetT: 'Кездесу уақыты', kpiMeetX: 'Кездесу нүктесі', kpiCurDS: 'Ағымдағы ΔS',
      kpiTrainT: 'Өту уақыты', kpiTrainS: 'Жалпы жол', kpiPassed: 'Өтілген жол',
      kpiAvgReal: 'Нақты v_орт', kpiAvgErr: 'Қате (v₁+v₂)/2', kpiTotT: 'Жалпы уақыт T', kpiDiff: 'Айырмасы',
      kpiRiverSplit: 'Ағыспен / Қарсы', kpiOvertake: 'Озу уақыты', kpiDist1: '1-ші жолы',
      badgeStop: 'АЯЛДАУ', badgeWait: 'КҮТУ Δt',
      errCatch: (v1, v2) => `1-көлік 2-көлікті қуып жете алмайды, себебі v₁ (${v1}) ≤ v₂ (${v2}).`,
      errRiver: (v1, v2) => `Қайық ағысқа қарсы жүзе алмайды (vқ=${v1} ≤ vа=${v2}).`,
      errCircle: (v1) => `v₁ = v₂ = ${v1} км/сағ — басып озу болмайды.`,
      mStepSegT: '1. Бөліктер уақыты', mStepAvgOk: '2. Нақты орташа жылдамдық', mStepAvgErr: '3. Жиі кететін қате (Арифметикалық орта ≠ v_орт!)',
      mStepConv: '1. м/с-қа аудару', mStepTotS: '2. Толық жол', mStepTime: '3. Уақыт',
      mStepSpecial: 'Ерекше шарттар (Δt және Аялдау)', mStepMeetEq: '1. Кездесу теңдеуі', mStepExact: '2. Дәл шешім',
      mStepSpeeds: '1. Жылдамдықтар', mStepTotTime: '2. Толық уақыт', mStepRelV: '1. Салыстырмалы v', mStepLap: '2. 1 айналымға озу',
      txtDelay2: (d) => `2-көлік Δt = ${d} сағ кеш шықты`, txtStop1: (ts, st) => `1-көлік t=${ts} сағ-та ${st} сағ аялдады`,
      txtWrongArith: (v, d) => `${v} км/сағ — қате! Айырмасы: ${d} км/сағ`,

      mod2Badge: 'Модуль 02 • Пайыздық концентрация', mod2Title: 'Қоспалар, ерітінділер және кептіру зертханасы',
      mod2Desc: 'Ерітінділерді араластыру, Пирсон шаршысы, буландыру және ҰБТ-ның «Жемістерді кептіру» моделін зерттеңіз.',
      mixBlend: 'Араластыру', mixPearson: 'Пирсон шаршысы', mixEvap: 'Су қосу / Буландыру', mixDrying: 'Жемістерді кептіру',
      beakerParams: 'Ыдыс параметрлері', twoComp: '2 компонент', beakerA: '1-ыдыс (Ерітінді A)', beakerB: '2-ыдыс (Ерітінді B)',
      lblMass1: 'Масса m₁ (г)', lblConc1: 'Концентрация p₁ (%)', lblMass2: 'Масса m₂ (г)', lblConc2: 'Концентрация p₂ (%)',
      btnPour: 'Араластыру анимациясы', totalMass: 'Жалпы масса', pureSolute: 'Таза зат', finalConc: 'Қорытынды концентрация (ω)',
      labVisual: 'Зертханалық визуализация', massFractionEq: 'Массалық үлес теңдеуі',
      pearsonRuleTag: 'Крест ережесі', lblTargetConc: 'Қажетті p (%)', lblTargetMass: 'Қоспа массасы M (г)',
      pearsonDiag: 'Крест диаграммасы', nodeSol1: '1-ерітінді', nodePart1: '1-бөлік', nodeTarget: 'Нысана', nodeSol2: '2-ерітінді', nodePart2: '2-бөлік',
      evapParams: 'Процесс параметрлері', subEvap: 'Буландыру (−су)', subDilute: 'Су қосу (+0%)',
      lblInitMass: 'Бастапқы m₀ (г)', lblInitConc: 'Бастапқы p₀ (%)', lblEvapD: 'Буландырылатын су Δm (г)', lblDiluteD: 'Қосылатын таза су Δm (г)',
      btnRunExp: 'Тәжірибені бастау', newMass: 'Жаңа масса', soluteConst: 'Таза зат (const)', newConc: 'Жаңа ω',
      evapTitleEvap: 'Қыздыру және буландыру моделі', evapTitleDil: 'Таза сумен сұйылту моделі', evapMathTitle: 'Инвариант теңдеуі (m_зат = const)',
      errEvap: (d, w) => `Δm (${d} г) ≥ ерітіндідегі су (${w} г)!`,
      dryTitle: 'Жемістерді кептіру моделі', dryConstTag: 'm_құрғақ = const',
      dryGrape: 'Жүзім → Мейіз', dryApple: 'Алма → Қақ', dryApricot: 'Өрік → Кепкен өрік',
      dryFreshMass: 'Жаңа жеміс m₁ (кг)', dryFreshWater: 'Бастапқы ылғал w₁ (%)', dryFinalWater: 'Кепкен ылғал w₂ (%)',
      btnDryAnim: 'Кептіру анимациясы', dryMatter: 'Құрғақ зат (const)', dryResultMass: 'Кепкен масса m₂',
      dryEvapWater: 'Ұшқан су', dryShrink: 'Салмақ азаюы', dryVisualTitle: 'Ылғал мен құрғақ зат балансы',
      dryMathTitle: 'Құрғақ зат инварианты (ҰБТ әдісі)', dryWaterWord: 'су',
      errDry: (w1, w2) => `Кепкен ылғал w₂ (${w2}%) бастапқы w₁ (${w1}%)-ден кіші болуы тиіс!`,
      dryStep1: '1. Құрғақ зат массасы (кептіргенде өзгермейді!)', dryStep2: '2. Кепкен жемістегі құрғақ зат үлесі', dryStep3: '3. Қорытынды кепкен масса',

      mod3Badge: 'Модуль 03 • Бірлескен өнімділік', mod3Title: 'Құбырлар мен жұмыс симуляторы',
      mod3Desc: 'Толтыру және ағызу құбырларының сағаттық өнімділігін (1/T) және хауыздың толу процесін зерттеңіз.',
      pipeParams: 'Құбыр параметрлері', pipe1Lbl: '1-құбыр T₁ (+)', pipe2Lbl: '2-құбыр T₂ (+)', pipe3Lbl: '3-құбыр T₃ (−)',
      drainPipe: '3-құбыр (Ағызу)', drainHint: 'Суды қатар босату', btnFillStart: 'Толтыруды бастау',
      fillTime: 'Толу уақыты', netRate: 'Өнімділік P', tankModel: 'Су хауызының моделі', rateEqTitle: 'Өнімділік теңдеуі',
      errPipe: '⚠ Ағызу жылдамдығы толтырудан артық — хауыз толмайды (P ≤ 0)!',

      mod4Badge: 'Модуль 04 • Функционалдық сауаттылық (PISA)', mod4Title: 'Қаржылық математика: Жай және күрделі пайыз',
      mod4Desc: 'Сызықтық (жай) және экспоненциалды (күрделі) өсудің айырмашылығын графикте салыстырыңыз.',
      finPr1: 'Депозит 14%', finPr2: 'Оқу жинағы', finPr3: '15 жыл', finPr4: '+50k/ай',
      finParams: 'Қаржы параметрлері', finLblP: 'Бастапқы сома P (₸)', finLblR: 'Мөлшерлеме r (%)',
      finLblN: 'Мерзімі n (жыл)', finLblK: 'Капитализация k', finLblM: 'Ай сайынғы толықтыру (₸)',
      simpleInt: 'Жай пайыз', compoundInt: 'Күрделі пайыз', finGainDelta: 'Капитализация Δ', netGrowth: 'Өсім %',
      finChartTitle: 'Өсу динамикасы: Сызықтық vs Экспоненциалды', finFormulas: 'Қаржылық формулалар', finTable: 'Жылдық кесте', thYear: 'Жыл',

      mod5Badge: 'Модуль 05 • Адаптивті тренажер', mod5Title: 'ҰБТ Интерактивті тренажері және Теңдеу конструкторы',
      mod5Desc: 'Есеп шығару, блоктардан Drag & Drop арқылы теңдеу құру, қатемен жұмыс және диагностика.',
      stTotal: 'Шығарылды:', stCorrect: 'Дұрыс:', stAcc: 'Дәлдік:', stStreak: 'Серия:',
      trPracticeTab: 'Есеп шығару', trBuilderTab: 'Теңдеу құру (Drag & Drop)', trMistakesTab: 'Қатемен жұмыс', trDiagTab: 'Диагностика',
      catAll: 'Барлығы', catMotion: 'Қозғалыс & Орташа v', catMix: 'Қоспа & Кептіру', catPipes: 'Құбырлар', catFin: 'Қаржы',
      btnNewProb: 'Жаңа есеп ↻', btnCheck: 'Тексеру', btnFormula: 'Формула', btnSolution: 'Шешуі', btnHandbook: 'Анықтамалық', btnToSim: 'Симуляторда көру',
      ansPh: 'Жауабыңызды жазыңыз...',
      ddHint: 'Блоктарды сүйреп немесе басып теңдеу құрастырыңыз', ddDropLabel: 'Математикалық модель (теңдеу аймағы):',
      ddBankLabel: 'Қолжетімді блоктар:', ddCheck: 'Теңдеуді тексеру', ddClear: 'Тазалау', ddShowAns: 'Дұрыс теңдеу',
      ddPh: 'Блоктарды осында сүйреп әкеліңіз немесе төменнен басыңыз...',
      ddOk: (eq) => `✓ Дәл солай! Дұрыс математикалық модель: ${eq}`,
      ddErr: '✕ Теңдеу дұрыс емес. Блоктардың ретін тексеріңіз.',
      ddShowTxt: (eq) => `📐 Дұрыс теңдеу: ${eq}`,
      trOk: (a, u) => `✓ Дұрыс! Жауабы: ${a} ${u}`, trErr: (a, u) => `✕ Қате. Дұрыс жауап: ${a} ${u}`,
      mistakesTitle: 'Қате жіберілген есептер', btnClearList: 'Тазалау', mistakesEmpty: 'Қателер тізімі бос ✓',
      diagTitle: 'Білім диагностикасы', btnResetStats: 'Нөлдеу',
      diagEmpty: 'Диагностика үшін тренажерде есептер шығарыңыз.', diagSummary: (p) => `Жалпы дәлдік: ${p}%.`,
      diffMed: 'Орташа', diffHigh: 'Жоғары',

      mod6Badge: 'Модуль 06 • Мұғалім құралы', mod6Title: 'Бақылау жұмысының генераторы (PDF / Баспа)',
      mod6Desc: '30 нұсқаға дейін бірегей тапсырма карточкалары және соңғы бетте мұғалімге арналған жауап кілті.',
      examSettings: 'Баптаулар', exLblSchool: 'Оқу орны', exLblTitle: 'Жұмыс атауы', exLblClass: 'Сынып / Топ',
      exDefSchool: 'Ш. Уәлиханов атындағы Көкшетау университеті • Математика',
      exDefTitle: 'Мәтіндік есептер бойынша бақылау жұмысы', exDefClass: '9–11 сынып • ҰБТ дайындық',
      exT1: 'Қозғалыс / Орташа v', exT2: 'Пойыз және көпір', exT3: 'Қоспалар / Жеміс кептіру', exT4: 'Құбырлар / Жұмыс', exT5: 'Қаржы (PISA)',
      varCount: 'Нұсқалар', probCount: 'Есеп саны', keySep: 'Кілт бөлек бетте',
      btnGenVars: 'Нұсқаларды құру', btnPrint: 'Басып шығару / PDF', previewSheet: 'Алдын ала қарау',
      exVarLabel: 'НҰСҚА', exStudent: 'Аты-жөні: _______________', exKeyTitle: 'Мұғалімге арналған жауап кілті', exTaskWord: 'есеп',

      aboutYearBadge: 'Ғылыми жоба • 2026',
      aboutTitle: 'Қозғалыс пен қоспаларға берілген мәтіндік есептерді интерактивті модельдеу жүйесі',
      aboutLead: 'MathModel KZ v4.4 — мектеп математика курсында және ҰБТ/PISA емтихандарында кездесетін мәтіндік есептерді 60 FPS анимация, дауыстық парсер, Drag & Drop теңдеу құру және көптілді (ҚАЗ/РУС/ENG) орта арқылы оқыту платформасы.',
      authorInitials: 'ӘЕ', authorName: 'Әлайдар Ердәулет', authorUni: 'Ш. Уәлиханов атындағы Көкшетау университеті • Математика факультеті',
      authorGroup: 'МК-231 тобы', authorYear: '4-курс студенті', authorMajor: 'Математика пәнінің мұғалімі',
      abCard1T: 'Кешігіп шығу & Орташа v', abCard1P: 'Қозғалыс симуляторына Δt кешігу, жолда аялдау платосы және гармоникалық орташа жылдамдық визуализаторы қосылды.',
      abCard2T: 'Жемістерді кептіру', abCard2P: 'Жүзім-мейіз және қақ есептеріндегі құрғақ зат инвариантын көрнекі анимациямен дәлелдейді.',
      abCard3T: 'Drag & Drop теңдеу құру', abCard3P: 'Оқушы мәтіннен математикалық теңдеуді блоктардан өзі құрастырып, модельдеу дағдысын бекітеді.',
      abCard4T: 'Дауыстық парсер + PWA + PNG', abCard4P: 'Web Speech API арқылы дауыспен есеп енгізу, ҚАЗ/РУС/ENG тілдері, PNG экспорт және телефонға орнату (PWA).',
      footerLeft: 'Мәтіндік есептерді интерактивті модельдеу жүйесі',
      footerRight: 'Әзірлеген: Әлайдар Ердәулет • МК-231 • Ш. Уәлиханов атындағы КУ',

      markerLbl: 'Маркер', parserTitle: 'Мәтіндік есепті автоматты тану',
      parserDesc: 'Есептің мәтінін жазыңыз, үлгіні таңдаңыз немесе микрофонды басып дауыстап оқыңыз.',
      parserPh: 'Мысалы: Арақашықтығы 480 км екі қаладан 70 км/сағ және 50 км/сағ жылдамдықпен...',
      btnVoice: 'Дауыспен оқу', btnVoiceListening: 'Тыңдап тұрмын...', btnAnalyze: 'Талдау', btnLaunchSim: 'Симуляторда ашу',
      formulasTitle: 'Негізгі формулалар анықтамалығы', shareTitle: 'Есеппен бөлісу', btnCopy: 'Көшіру',
      toastPng: 'PNG сурет сақталды ✓', toastCopied: '📋 Көшірілді!', toastLinkCopied: '🔗 Сілтеме көшірілді!',
      toastNoVoice: '⚠ Бұл браузер дауыспен енгізуді қолдамайды. Chrome қолданыңыз.',
      toastMicErr: '⚠ Микрофонға рұқсат берілмеді немесе дыбыс анықталмады',
      parseNeedNums: 'Кемінде 2 сан енгізіңіз.', parseUnclear: 'Есеп түрін нақтырақ жазыңыз.'
    },

    ru: {
      pageTitle: 'MathModel KZ v4.4 — Система интерактивного моделирования текстовых задач',
      brandSub: 'КУ им. Ш. Уалиханова • МК-231',
      navMotion: 'Движение', navMixtures: 'Смеси', navPipes: 'Трубы',
      navFinance: 'Финансы', navTrainer: 'Тренажёр', navExam: 'Контрольная', navAbout: 'О проекте',
      btnParser: 'Парсер',
      tipParser: 'Умный парсер + Голос', tipPwa: 'Установить как приложение (PWA)', tipMarker: 'Маркер (M)',
      tipFormulas: 'Справочник формул', tipShare: 'QR и ссылка', tipSound: 'Звук', tipTheme: 'Светлая / Тёмная тема', tipFull: 'Полный экран',
      uKm: 'км', uM: 'м', uH: 'ч', uS: 'сек', uKmh: 'км/ч', uMs: 'м/с', uG: 'г', uKg: 'кг', uYr: 'лет', uMo: 'мес',
      stReady: 'Готово', stMoving: 'В движении...', stDone: 'Завершено ✓', stEdge: 'Особый случай',
      stFilling: 'Наполняется...', stFull: 'Заполнено ✓', stNoFill: 'Не заполнится',

      mod1Badge: 'Модуль 01 • Кинематическое моделирование',
      mod1Title: 'Симулятор текстовых задач на движение',
      mod1Desc: 'Исследуйте встречное движение, догонку (задержка Δt и остановка в пути), течение реки, круг, поезд-мост и среднюю скорость.',
      quickPresets: 'Примеры:', prClassic: 'Встречное', prDelayStop: 'Δt + Остановка',
      prRiver: 'Течение реки', prTrain: 'Поезд & Мост', prAverage: 'Средняя v',
      mOpposite: 'Встречное', mCatchup: 'Догонка', mRiver: 'Река',
      mCircle: 'Круг', mTrain: 'Поезд & мост', mAverage: 'Средняя скорость',
      paramsTitle: 'Параметры задачи', delayStopTitle: 'Задержка старта (Δt) и остановка',
      delay2Label: 'Задержка 2-й машины Δt', stop1Label: 'Остановка 1-й машины',
      avgSplitTitle: 'Доля 1-го участка пути (S₁ / S)', avgRatioLabel: 'Доля 1-го участка (%)',
      animSpeed: 'Скорость анимации', btnStart: 'Запустить', btnPause: 'Пауза',
      timeAxis: 'Шкала времени (t)', graphTitle: 'График координаты — x(t)',
      mathModelTitle: 'Математическая модель', stepByStep: 'Пошагово',
      lblDistRoad: 'Расстояние S (км)', lblCar1: '1-я машина v₁ (км/ч)', lblCar2: '2-я машина v₂ (км/ч)',
      lblBridge: 'Длина моста L_м (м)', lblTrainV: 'Скорость поезда v (км/ч)', lblTrainL: 'Длина поезда L_п (м)',
      lblAvgS: 'Общий путь S (км)', lblAvgV1: 'Скорость 1-го участка v₁ (км/ч)', lblAvgV2: 'Скорость 2-го участка v₂ (км/ч)',
      lblRiverS: 'Между пристанями S (км)', lblBoatV: 'Катер v_к (км/ч)', lblStreamV: 'Течение v_т (км/ч)',
      lblCircleL: 'Длина круга L (км)', lblRun1: '1-й бегун v₁ (км/ч)', lblRun2: '2-й бегун v₂ (км/ч)',
      legCar1: '1-я машина', legCar2: '2-я машина', legTarget: 'Цель',
      legTrainF: 'Голова поезда', legTrainR: 'Хвост поезда', legBridgeEnd: 'Конец моста',
      legSeg1: '1-й участок (v₁)', legSeg2: '2-й участок (v₂)', legAvgLine: 'Линия средней v',
      legBoat: 'Катер', legStream: 'Течение', legRun1: '1-й бегун', legRun2: '2-й бегун',
      scOpp: 'Встречное движение', scCatch: 'Движение вдогонку', scRiver: 'Движение по реке и против течения',
      scCircle: 'Движение по кругу', scTrain: 'Прохождение поезда по мосту', scAvg: 'Симулятор средней скорости',
      kpiMeetT: 'Время встречи', kpiMeetX: 'Точка встречи', kpiCurDS: 'Текущее ΔS',
      kpiTrainT: 'Время прохода', kpiTrainS: 'Полный путь', kpiPassed: 'Пройдено',
      kpiAvgReal: 'Точная v_ср', kpiAvgErr: 'Ошибка (v₁+v₂)/2', kpiTotT: 'Общее время T', kpiDiff: 'Разница',
      kpiRiverSplit: 'По / Против', kpiOvertake: 'Время обгона', kpiDist1: 'Путь 1-го',
      badgeStop: 'ОСТАНОВКА', badgeWait: 'ЖДЁТ Δt',
      errCatch: (v1, v2) => `1-я машина не догонит 2-ю, так как v₁ (${v1}) ≤ v₂ (${v2}).`,
      errRiver: (v1, v2) => `Катер не сможет плыть против течения (v_к=${v1} ≤ v_т=${v2}).`,
      errCircle: (v1) => `v₁ = v₂ = ${v1} км/ч — обгона не произойдёт.`,
      mStepSegT: '1. Время на участках', mStepAvgOk: '2. Точная средняя скорость', mStepAvgErr: '3. Частая ошибка (Среднее арифм. ≠ v_ср!)',
      mStepConv: '1. Перевод в м/с', mStepTotS: '2. Полный путь', mStepTime: '3. Время прохода',
      mStepSpecial: 'Особые условия (Δt и Остановка)', mStepMeetEq: '1. Уравнение встречи', mStepExact: '2. Точное решение',
      mStepSpeeds: '1. Скорости', mStepTotTime: '2. Общее время', mStepRelV: '1. Относительная v', mStepLap: '2. Обгон на 1 круг',
      txtDelay2: (d) => `2-я машина вышла позже на Δt = ${d} ч`, txtStop1: (ts, st) => `1-я машина сделала остановку в t=${ts} ч на ${st} ч`,
      txtWrongArith: (v, d) => `${v} км/ч — неверно! Ошибка: ${d} км/ч`,

      mod2Badge: 'Модуль 02 • Процентная концентрация', mod2Title: 'Лаборатория смесей, растворов и сушки',
      mod2Desc: 'Смешивание растворов, квадрат Пирсона, выпаривание и классическая модель ЕНТ «Сушка фруктов».',
      mixBlend: 'Смешивание', mixPearson: 'Квадрат Пирсона', mixEvap: 'Вода / Выпаривание', mixDrying: 'Сушка фруктов',
      beakerParams: 'Параметры сосудов', twoComp: '2 компонента', beakerA: 'Сосуд 1 (Раствор A)', beakerB: 'Сосуд 2 (Раствор B)',
      lblMass1: 'Масса m₁ (г)', lblConc1: 'Концентрация p₁ (%)', lblMass2: 'Масса m₂ (г)', lblConc2: 'Концентрация p₂ (%)',
      btnPour: 'Анимация смешивания', totalMass: 'Общая масса', pureSolute: 'Чистое вещество', finalConc: 'Итоговая концентрация (ω)',
      labVisual: 'Лабораторная визуализация', massFractionEq: 'Уравнение массовой доли',
      pearsonRuleTag: 'Правило креста', lblTargetConc: 'Нужная p (%)', lblTargetMass: 'Масса смеси M (г)',
      pearsonDiag: 'Диаграмма креста', nodeSol1: 'Раствор 1', nodePart1: 'Части 1', nodeTarget: 'Цель', nodeSol2: 'Раствор 2', nodePart2: 'Части 2',
      evapParams: 'Параметры процесса', subEvap: 'Выпаривание (−вода)', subDilute: 'Добавить воду (+0%)',
      lblInitMass: 'Исходная m₀ (г)', lblInitConc: 'Исходная p₀ (%)', lblEvapD: 'Испаряемая вода Δm (г)', lblDiluteD: 'Добавляемая вода Δm (г)',
      btnRunExp: 'Начать опыт', newMass: 'Новая масса', soluteConst: 'Вещество (const)', newConc: 'Новая ω',
      evapTitleEvap: 'Модель нагрева и выпаривания', evapTitleDil: 'Модель разбавления водой', evapMathTitle: 'Уравнение инварианта (m_вещ = const)',
      errEvap: (d, w) => `Δm (${d} г) ≥ всей воды в растворе (${w} г)!`,
      dryTitle: 'Модель сушки фруктов', dryConstTag: 'm_сух = const',
      dryGrape: 'Виноград → Изюм', dryApple: 'Яблоки → Сухофрукты', dryApricot: 'Абрикос → Курага',
      dryFreshMass: 'Масса свежих m₁ (кг)', dryFreshWater: 'Влажность свежих w₁ (%)', dryFinalWater: 'Влажность сушёных w₂ (%)',
      btnDryAnim: 'Анимация сушки', dryMatter: 'Сухое вещество (const)', dryResultMass: 'Масса сушёных m₂',
      dryEvapWater: 'Испарившаяся вода', dryShrink: 'Уменьшение веса', dryVisualTitle: 'Баланс влаги и сухого вещества',
      dryMathTitle: 'Инвариант сухого вещества (Метод ЕНТ)', dryWaterWord: 'вода',
      errDry: (w1, w2) => `Конечная влажность w₂ (${w2}%) должна быть меньше начальной w₁ (${w1}%)!`,
      dryStep1: '1. Масса сухого вещества (не меняется при сушке!)', dryStep2: '2. Доля сухого вещества в сушёных фруктах', dryStep3: '3. Итоговая масса сушёных фруктов',

      mod3Badge: 'Модуль 03 • Совместная работа', mod3Title: 'Симулятор труб и производительности',
      mod3Desc: 'Исследуйте часовую производительность (1/T) наполняющих и сливных труб.',
      pipeParams: 'Параметры труб', pipe1Lbl: '1-я труба T₁ (+)', pipe2Lbl: '2-я труба T₂ (+)', pipe3Lbl: '3-я труба T₃ (−)',
      drainPipe: '3-я труба (Слив)', drainHint: 'Параллельный слив воды', btnFillStart: 'Начать наполнение',
      fillTime: 'Время заполнения', netRate: 'Скорость P', tankModel: 'Модель бассейна', rateEqTitle: 'Уравнение работы',
      errPipe: '⚠ Скорость слива превышает приток — бассейн не наполнится (P ≤ 0)!',

      mod4Badge: 'Модуль 04 • Финансовая грамотность (PISA)', mod4Title: 'Финансовая математика: Простые и сложные проценты',
      mod4Desc: 'Сравните линейный и экспоненциальный рост вклада на интерактивном графике.',
      finPr1: 'Депозит 14%', finPr2: 'Накопление на учёбу', finPr3: '15 лет', finPr4: '+50k/мес',
      finParams: 'Параметры вклада', finLblP: 'Начальная сумма P (₸)', finLblR: 'Ставка r (%)',
      finLblN: 'Срок n (лет)', finLblK: 'Капитализация k', finLblM: 'Ежемесячное пополнение (₸)',
      simpleInt: 'Простые %', compoundInt: 'Сложные %', finGainDelta: 'Выигрыш Δ', netGrowth: 'Прирост %',
      finChartTitle: 'Динамика роста: Линейный vs Экспоненциальный', finFormulas: 'Финансовые формулы', finTable: 'Таблица по годам', thYear: 'Год',

      mod5Badge: 'Модуль 05 • Адаптивный тренажёр', mod5Title: 'Интерактивный тренажёр ЕНТ и Конструктор уравнений',
      mod5Desc: 'Решение задач, сборка уравнений методом Drag & Drop, работа над ошибками и диагностика.',
      stTotal: 'Решено:', stCorrect: 'Верно:', stAcc: 'Точность:', stStreak: 'Серия:',
      trPracticeTab: 'Решение задач', trBuilderTab: 'Сборка уравнения (Drag & Drop)', trMistakesTab: 'Ошибки', trDiagTab: 'Диагностика',
      catAll: 'Все', catMotion: 'Движение & Средняя v', catMix: 'Смеси & Сушка', catPipes: 'Трубы', catFin: 'Финансы',
      btnNewProb: 'Новая задача ↻', btnCheck: 'Проверить', btnFormula: 'Формула', btnSolution: 'Решение', btnHandbook: 'Справочник', btnToSim: 'В симулятор',
      ansPh: 'Введите ответ...',
      ddHint: 'Перетащите или нажмите на блоки, чтобы составить уравнение', ddDropLabel: 'Математическая модель (область уравнения):',
      ddBankLabel: 'Доступные блоки:', ddCheck: 'Проверить уравнение', ddClear: 'Очистить', ddShowAns: 'Показать ответ',
      ddPh: 'Перетащите блоки сюда или нажмите на них ниже...',
      ddOk: (eq) => `✓ Верно! Правильная математическая модель: ${eq}`,
      ddErr: '✕ Уравнение составлено неверно. Проверьте порядок блоков.',
      ddShowTxt: (eq) => `📐 Правильное уравнение: ${eq}`,
      trOk: (a, u) => `✓ Отлично! Ответ: ${a} ${u}`, trErr: (a, u) => `✕ Ошибка. Правильный ответ: ${a} ${u}`,
      mistakesTitle: 'Работа над ошибками', btnClearList: 'Очистить', mistakesEmpty: 'Список ошибок пуст ✓',
      diagTitle: 'Диагностика знаний', btnResetStats: 'Сбросить',
      diagEmpty: 'Решите несколько задач в тренажёре для диагностики.', diagSummary: (p) => `Общая точность: ${p}%.`,
      diffMed: 'Средний', diffHigh: 'Высокий',

      mod6Badge: 'Модуль 06 • Инструмент учителя', mod6Title: 'Генератор контрольных работ (PDF / Печать)',
      mod6Desc: 'До 30 уникальных вариантов и готовые ключи ответов на отдельной странице.',
      examSettings: 'Настройки', exLblSchool: 'Учебное заведение', exLblTitle: 'Название работы', exLblClass: 'Класс / Группа',
      exDefSchool: 'Кокшетауский университет им. Ш. Уалиханова • Математика',
      exDefTitle: 'Контрольная работа по текстовым задачам', exDefClass: '9–11 классы • Подготовка к ЕНТ',
      exT1: 'Движение / Средняя v', exT2: 'Поезд и мост', exT3: 'Смеси / Сушка фруктов', exT4: 'Трубы / Работа', exT5: 'Финансы (PISA)',
      varCount: 'Варианты', probCount: 'Задач в варианте', keySep: 'Ключи отдельно',
      btnGenVars: 'Сгенерировать', btnPrint: 'Печать / PDF', previewSheet: 'Предпросмотр',
      exVarLabel: 'ВАРИАНТ', exStudent: 'ФИО ученика: _______________', exKeyTitle: 'Ключи ответов для учителя', exTaskWord: 'задач',

      aboutYearBadge: 'Научный проект • 2026',
      aboutTitle: 'Система интерактивного моделирования текстовых задач на движение и смеси',
      aboutLead: 'MathModel KZ v4.4 — учебная платформа для моделирования школьных и экзаменационных задач с 60 FPS анимацией, голосовым парсером, Drag & Drop конструктором уравнений и поддержкой 3 языков.',
      authorInitials: 'АЕ', authorName: 'Алайдар Ердаулет', authorUni: 'Кокшетауский университет им. Ш. Уалиханова • Факультет математики',
      authorGroup: 'Группа МК-231', authorYear: 'Студент 4 курса', authorMajor: 'Учитель математики',
      abCard1T: 'Задержка старта & Средняя v', abCard1P: 'В симулятор движения добавлены задержка Δt, остановка в пути с плато на графике и визуализатор гармонической средней скорости.',
      abCard2T: 'Сушка фруктов', abCard2P: 'Наглядная анимация инварианта сухого вещества для классических задач «виноград → изюм» и сухофрукты.',
      abCard3T: 'Конструктор уравнений (Drag & Drop)', abCard3P: 'Ученик собирает алгебраическую модель из готовых блоков, отрабатывая переход от текста к уравнению.',
      abCard4T: 'Голосовой парсер + PWA + PNG', abCard4P: 'Диктовка задач через Web Speech API, локализация ҚАЗ/РУС/ENG, экспорт графиков в PNG и установка PWA на смартфон.',
      footerLeft: 'Система интерактивного моделирования текстовых задач',
      footerRight: 'Разработчик: Алайдар Ердаулет • МК-231 • КУ им. Ш. Уалиханова',

      markerLbl: 'Маркер', parserTitle: 'Автоматический анализ текста задачи',
      parserDesc: 'Вставьте текст задачи, выберите пример или продиктуйте условие голосом.',
      parserPh: 'Например: Расстояние между городами 480 км, навстречу выехали две машины со скоростями 70 км/ч и 50 км/ч...',
      btnVoice: 'Диктовать голосом', btnVoiceListening: 'Слушаю...', btnAnalyze: 'Анализировать', btnLaunchSim: 'Открыть в симуляторе',
      formulasTitle: 'Справочник основных формул', shareTitle: 'Поделиться задачей', btnCopy: 'Копировать',
      toastPng: 'Изображение PNG сохранено ✓', toastCopied: '📋 Скопировано!', toastLinkCopied: '🔗 Ссылка скопирована!',
      toastNoVoice: '⚠ Этот браузер не поддерживает голосовой ввод. Используйте Chrome.',
      toastMicErr: '⚠ Нет доступа к микрофону или речь не распознана',
      parseNeedNums: 'Введите минимум 2 числа.', parseUnclear: 'Уточните условие задачи (скорость, масса, проценты, трубы).'
    },

    en: {
      pageTitle: 'MathModel KZ v4.4 — Interactive Word-Problem Modeling System',
      brandSub: 'Sh. Ualikhanov KU • MK-231',
      navMotion: 'Motion', navMixtures: 'Mixtures', navPipes: 'Pipes',
      navFinance: 'Finance', navTrainer: 'Trainer', navExam: 'Exam PDF', navAbout: 'About',
      btnParser: 'Parser',
      tipParser: 'Smart Parser + Voice', tipPwa: 'Install App (PWA)', tipMarker: 'Whiteboard Marker (M)',
      tipFormulas: 'Formulas Reference', tipShare: 'QR & Share Link', tipSound: 'Sound FX', tipTheme: 'Light / Dark Theme', tipFull: 'Fullscreen',
      uKm: 'km', uM: 'm', uH: 'h', uS: 's', uKmh: 'km/h', uMs: 'm/s', uG: 'g', uKg: 'kg', uYr: 'yr', uMo: 'mo',
      stReady: 'Ready', stMoving: 'Moving...', stDone: 'Completed ✓', stEdge: 'Edge Case',
      stFilling: 'Filling...', stFull: 'Full ✓', stNoFill: 'Will Not Fill',

      mod1Badge: 'Module 01 • Kinematic Modeling',
      mod1Title: 'Interactive Motion Word-Problem Simulator',
      mod1Desc: 'Explore opposite & catch-up motion (with start delay Δt and stops), river current, circular track, train-bridge, and average speed.',
      quickPresets: 'Quick presets:', prClassic: 'Opposite', prDelayStop: 'Δt + Stop',
      prRiver: 'River Current', prTrain: 'Train & Bridge', prAverage: 'Avg Speed',
      mOpposite: 'Opposite', mCatchup: 'Catch-up', mRiver: 'River',
      mCircle: 'Circular', mTrain: 'Train & Bridge', mAverage: 'Average Speed',
      paramsTitle: 'Problem Parameters', delayStopTitle: 'Start Delay (Δt) & Mid-Trip Stop',
      delay2Label: 'Car 2 start delay Δt', stop1Label: 'Car 1 pause duration',
      avgSplitTitle: 'Segment 1 Distance Share (S₁ / S)', avgRatioLabel: 'Segment 1 share (%)',
      animSpeed: 'Animation speed', btnStart: 'Start', btnPause: 'Pause',
      timeAxis: 'Time axis (t)', graphTitle: 'Position Graph — x(t)',
      mathModelTitle: 'Mathematical Model', stepByStep: 'Step-by-step',
      lblDistRoad: 'Distance S (km)', lblCar1: 'Car 1 speed v₁ (km/h)', lblCar2: 'Car 2 speed v₂ (km/h)',
      lblBridge: 'Bridge length L_b (m)', lblTrainV: 'Train speed v (km/h)', lblTrainL: 'Train length L_t (m)',
      lblAvgS: 'Total distance S (km)', lblAvgV1: 'Segment 1 speed v₁ (km/h)', lblAvgV2: 'Segment 2 speed v₂ (km/h)',
      lblRiverS: 'Dock distance S (km)', lblBoatV: 'Boat speed v_b (km/h)', lblStreamV: 'Current v_c (km/h)',
      lblCircleL: 'Track length L (km)', lblRun1: 'Runner 1 v₁ (km/h)', lblRun2: 'Runner 2 v₂ (km/h)',
      legCar1: 'Car 1', legCar2: 'Car 2', legTarget: 'Target',
      legTrainF: 'Train front', legTrainR: 'Last car', legBridgeEnd: 'Bridge end',
      legSeg1: 'Segment 1 (v₁)', legSeg2: 'Segment 2 (v₂)', legAvgLine: 'Average v line',
      legBoat: 'Boat', legStream: 'Current', legRun1: 'Runner 1', legRun2: 'Runner 2',
      scOpp: 'Opposite-Direction Motion', scCatch: 'Catch-Up Motion', scRiver: 'Downstream & Upstream River Motion',
      scCircle: 'Circular Track Motion', scTrain: 'Train Crossing a Bridge', scAvg: 'Average Speed Simulator',
      kpiMeetT: 'Meeting Time', kpiMeetX: 'Meeting Point', kpiCurDS: 'Current ΔS',
      kpiTrainT: 'Crossing Time', kpiTrainS: 'Total Path', kpiPassed: 'Covered',
      kpiAvgReal: 'Exact v_avg', kpiAvgErr: 'Wrong (v₁+v₂)/2', kpiTotT: 'Total Time T', kpiDiff: 'Difference',
      kpiRiverSplit: 'Down / Up', kpiOvertake: 'Lap Overtake', kpiDist1: 'Runner 1 Dist',
      badgeStop: 'STOPPED', badgeWait: 'WAIT Δt',
      errCatch: (v1, v2) => `Car 1 cannot catch Car 2 because v₁ (${v1}) ≤ v₂ (${v2}).`,
      errRiver: (v1, v2) => `Boat cannot move upstream (v_b=${v1} ≤ v_c=${v2}).`,
      errCircle: (v1) => `v₁ = v₂ = ${v1} km/h — no overtaking occurs.`,
      mStepSegT: '1. Segment Times', mStepAvgOk: '2. Exact Average Speed', mStepAvgErr: '3. Common Mistake (Arithmetic Mean ≠ v_avg!)',
      mStepConv: '1. Convert to m/s', mStepTotS: '2. Total Distance', mStepTime: '3. Crossing Time',
      mStepSpecial: 'Special Conditions (Δt & Stop)', mStepMeetEq: '1. Meeting Equation', mStepExact: '2. Exact Solution',
      mStepSpeeds: '1. Effective Speeds', mStepTotTime: '2. Total Round-Trip Time', mStepRelV: '1. Relative Speed', mStepLap: '2. One-Lap Overtake',
      txtDelay2: (d) => `Car 2 departed Δt = ${d} h later`, txtStop1: (ts, st) => `Car 1 paused at t=${ts} h for ${st} h`,
      txtWrongArith: (v, d) => `${v} km/h — wrong! Error: ${d} km/h`,

      mod2Badge: 'Module 02 • Percentage Concentration', mod2Title: 'Mixtures, Solutions & Fruit Drying Lab',
      mod2Desc: 'Blend solutions, apply Pearson\'s Square, evaporate water, and model the classic Fruit Drying invariant.',
      mixBlend: 'Blending', mixPearson: 'Pearson Square', mixEvap: 'Dilute / Evaporate', mixDrying: 'Fruit Drying',
      beakerParams: 'Beaker Parameters', twoComp: '2 components', beakerA: 'Beaker 1 (Solution A)', beakerB: 'Beaker 2 (Solution B)',
      lblMass1: 'Mass m₁ (g)', lblConc1: 'Concentration p₁ (%)', lblMass2: 'Mass m₂ (g)', lblConc2: 'Concentration p₂ (%)',
      btnPour: 'Pour Animation', totalMass: 'Total Mass', pureSolute: 'Pure Solute', finalConc: 'Final Concentration (ω)',
      labVisual: 'Lab Visualization', massFractionEq: 'Mass Fraction Equation',
      pearsonRuleTag: 'Cross Rule', lblTargetConc: 'Target p (%)', lblTargetMass: 'Target Mass M (g)',
      pearsonDiag: 'Cross Diagram', nodeSol1: 'Solution 1', nodePart1: 'Parts 1', nodeTarget: 'Target', nodeSol2: 'Solution 2', nodePart2: 'Parts 2',
      evapParams: 'Process Parameters', subEvap: 'Evaporate (−water)', subDilute: 'Add Water (+0%)',
      lblInitMass: 'Initial m₀ (g)', lblInitConc: 'Initial p₀ (%)', lblEvapD: 'Evaporated water Δm (g)', lblDiluteD: 'Added pure water Δm (g)',
      btnRunExp: 'Run Experiment', newMass: 'New Mass', soluteConst: 'Solute (const)', newConc: 'New ω',
      evapTitleEvap: 'Heating & Evaporation Model', evapTitleDil: 'Pure Water Dilution Model', evapMathTitle: 'Invariant Equation (m_solute = const)',
      errEvap: (d, w) => `Δm (${d} g) ≥ total water in solution (${w} g)!`,
      dryTitle: 'Fruit Drying Model', dryConstTag: 'm_dry = const',
      dryGrape: 'Grapes → Raisins', dryApple: 'Apples → Dried', dryApricot: 'Apricots → Dried',
      dryFreshMass: 'Fresh fruit m₁ (kg)', dryFreshWater: 'Fresh water w₁ (%)', dryFinalWater: 'Dried water w₂ (%)',
      btnDryAnim: 'Dry Animation', dryMatter: 'Dry Matter (const)', dryResultMass: 'Dried Mass m₂',
      dryEvapWater: 'Water Lost', dryShrink: 'Mass Ratio', dryVisualTitle: 'Water vs Dry Matter Balance',
      dryMathTitle: 'Dry Matter Invariant Formula', dryWaterWord: 'water',
      errDry: (w1, w2) => `Final moisture w₂ (${w2}%) must be less than initial w₁ (${w1}%)!`,
      dryStep1: '1. Dry matter mass (remains constant during drying!)', dryStep2: '2. Dry matter share in dried fruit', dryStep3: '3. Final dried mass',

      mod3Badge: 'Module 03 • Work & Rates', mod3Title: 'Pipes & Combined Work Simulator',
      mod3Desc: 'Explore hourly flow rates (1/T) for filling and draining pipes with live tank animation.',
      pipeParams: 'Pipe Parameters', pipe1Lbl: 'Pipe 1 T₁ (+)', pipe2Lbl: 'Pipe 2 T₂ (+)', pipe3Lbl: 'Pipe 3 T₃ (−)',
      drainPipe: 'Pipe 3 (Drain)', drainHint: 'Simultaneous draining', btnFillStart: 'Start Filling',
      fillTime: 'Fill Time', netRate: 'Net Rate P', tankModel: 'Water Tank Model', rateEqTitle: 'Rate Equation',
      errPipe: '⚠ Drain rate exceeds inflow — tank will not fill (P ≤ 0)!',

      mod4Badge: 'Module 04 • Financial Literacy (PISA)', mod4Title: 'Financial Math: Simple vs Compound Interest',
      mod4Desc: 'Compare linear (simple) and exponential (compound) growth dynamically.',
      finPr1: 'Deposit 14%', finPr2: 'Tuition Savings', finPr3: '15 Years', finPr4: '+50k/mo',
      finParams: 'Deposit Parameters', finLblP: 'Principal P (₸)', finLblR: 'Annual Rate r (%)',
      finLblN: 'Term n (years)', finLblK: 'Compounding k', finLblM: 'Monthly Contribution (₸)',
      simpleInt: 'Simple', compoundInt: 'Compound', finGainDelta: 'Compounding Gain Δ', netGrowth: 'Growth %',
      finChartTitle: 'Growth Dynamics: Linear vs Exponential', finFormulas: 'Financial Formulas', finTable: 'Yearly Table', thYear: 'Year',

      mod5Badge: 'Module 05 • Adaptive Trainer', mod5Title: 'Interactive Trainer & Drag-and-Drop Equation Builder',
      mod5Desc: 'Solve problems, build equations from blocks via Drag & Drop, review mistakes, and check diagnostics.',
      stTotal: 'Solved:', stCorrect: 'Correct:', stAcc: 'Accuracy:', stStreak: 'Streak:',
      trPracticeTab: 'Solve Problems', trBuilderTab: 'Equation Builder (Drag & Drop)', trMistakesTab: 'Mistakes', trDiagTab: 'Diagnostics',
      catAll: 'All', catMotion: 'Motion & Avg v', catMix: 'Mixtures & Drying', catPipes: 'Pipes', catFin: 'Finance',
      btnNewProb: 'New Problem ↻', btnCheck: 'Check', btnFormula: 'Formula', btnSolution: 'Solution', btnHandbook: 'Handbook', btnToSim: 'Open in Simulator',
      ansPh: 'Enter your answer...',
      ddHint: 'Drag or click blocks to assemble the correct equation', ddDropLabel: 'Mathematical model (equation zone):',
      ddBankLabel: 'Available blocks:', ddCheck: 'Check Equation', ddClear: 'Clear', ddShowAns: 'Show Answer',
      ddPh: 'Drag blocks here or click them below...',
      ddOk: (eq) => `✓ Spot on! Correct mathematical model: ${eq}`,
      ddErr: '✕ Incorrect equation. Check the order of blocks.',
      ddShowTxt: (eq) => `📐 Correct equation: ${eq}`,
      trOk: (a, u) => `✓ Correct! Answer: ${a} ${u}`, trErr: (a, u) => `✕ Incorrect. Correct answer: ${a} ${u}`,
      mistakesTitle: 'Mistake Review', btnClearList: 'Clear', mistakesEmpty: 'No mistakes recorded ✓',
      diagTitle: 'Topic Diagnostics', btnResetStats: 'Reset',
      diagEmpty: 'Solve a few problems in the trainer to see diagnostics.', diagSummary: (p) => `Overall accuracy: ${p}%.`,
      diffMed: 'Medium', diffHigh: 'Advanced',

      mod6Badge: 'Module 06 • Teacher Tool', mod6Title: 'Printable Exam Generator (PDF)',
      mod6Desc: 'Generate up to 30 unique variants with an automatic answer key on a separate page.',
      examSettings: 'Settings', exLblSchool: 'Institution', exLblTitle: 'Worksheet Title', exLblClass: 'Grade / Group',
      exDefSchool: 'Sh. Ualikhanov Kokshetau University • Mathematics',
      exDefTitle: 'Word Problems Assessment Worksheet', exDefClass: 'Grades 9–11 • Exam Preparation',
      exT1: 'Motion / Average v', exT2: 'Train & Bridge', exT3: 'Mixtures / Fruit Drying', exT4: 'Pipes / Work', exT5: 'Finance (PISA)',
      varCount: 'Variants', probCount: 'Tasks / Variant', keySep: 'Separate Key Page',
      btnGenVars: 'Generate Variants', btnPrint: 'Print / PDF', previewSheet: 'Print Preview',
      exVarLabel: 'VARIANT', exStudent: 'Student Name: _______________', exKeyTitle: 'Teacher Answer Key', exTaskWord: 'tasks',

      aboutYearBadge: 'Research Project • 2026',
      aboutTitle: 'Interactive Modeling System for Motion and Mixture Word Problems',
      aboutLead: 'MathModel KZ v4.4 is an educational platform featuring 60 FPS simulations, voice-enabled problem parsing, Drag & Drop equation building, and full trilingual (KZ/RU/EN) PWA support.',
      authorInitials: 'EA', authorName: 'Erdaulet Alaidar', authorUni: 'Sh. Ualikhanov Kokshetau University • Faculty of Mathematics',
      authorGroup: 'Group MK-231', authorYear: '4th-Year Student', authorMajor: 'Mathematics Teacher',
      abCard1T: 'Start Delay & Average Speed', abCard1P: 'Added Δt departure delay, mid-trip stop plateaus on the x(t) graph, and a harmonic average speed visualizer.',
      abCard2T: 'Fruit Drying Model', abCard2P: 'Visualizes the dry-matter invariant for classic grape-to-raisin and dried fruit exam problems.',
      abCard3T: 'Drag & Drop Equation Builder', abCard3P: 'Students assemble algebraic equations directly from blocks, bridging verbal text to mathematical models.',
      abCard4T: 'Voice Parser + PWA + PNG', abCard4P: 'Dictate problems via Web Speech API, switch between KZ/RU/EN, export PNG charts, and install as an offline PWA.',
      footerLeft: 'Interactive Modeling System for Word Problems',
      footerRight: 'Developed by Erdaulet Alaidar • MK-231 • Sh. Ualikhanov KU',

      markerLbl: 'Marker', parserTitle: 'Smart Word-Problem Parser',
      parserDesc: 'Paste a word problem, pick a sample, or dictate using the microphone.',
      parserPh: 'Example: Two cities are 480 km apart. Two cars depart toward each other at 70 km/h and 50 km/h...',
      btnVoice: 'Voice Input', btnVoiceListening: 'Listening...', btnAnalyze: 'Analyze', btnLaunchSim: 'Launch in Simulator',
      formulasTitle: 'Core Formulas Reference', shareTitle: 'Share Problem', btnCopy: 'Copy',
      toastPng: 'PNG image saved ✓', toastCopied: '📋 Copied!', toastLinkCopied: '🔗 Link copied!',
      toastNoVoice: '⚠ This browser does not support Web Speech API. Please use Chrome.',
      toastMicErr: '⚠ Microphone permission denied or speech not recognized',
      parseNeedNums: 'Please include at least 2 numeric values.', parseUnclear: 'Please specify speed, mass, percentage, or pipe rates.'
    }
  };

  let curLang = localStorage.getItem('mathmodel_lang') || 'kk';
  let activeTab = 'motion';
  const T = () => I18N[curLang] || I18N.kk;

  /* =========================================================
     WEB AUDIO API SOUND FX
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
     OFFLINE QR GENERATOR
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
      const fv = 0x77c4;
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
     PWA, PNG EXPORT, THEME, SOUND, NAVIGATION, MODALS
     ========================================================= */
  if ('serviceWorker' in navigator && /^https?:/.test(window.location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  let deferredInstall = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e; $('#pwaInstallBtn').classList.remove('hidden'); });
  $('#pwaInstallBtn').addEventListener('click', async () => {
    if (!deferredInstall) return;
    deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null;
    $('#pwaInstallBtn').classList.add('hidden');
  });

  $$('[data-export-png]').forEach((btn) => btn.addEventListener('click', () => {
    const canvas = $(`#${btn.dataset.exportPng}`);
    if (!canvas) return;
    const a = document.createElement('a');
    a.download = `MathModel_KZ_v4.4_${btn.dataset.exportPng}.png`;
    a.href = canvas.toDataURL('image/png'); a.click();
    SoundFX.click(); showToast(T().toastPng);
  }));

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
     MARKER OVERLAY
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
     1-МОДУЛЬ: MOTION SIMULATOR (100% LOCALIZED)
     ========================================================= */
  const motion = {
    mode: 'opposite', S: 360, v1: 70, v2: 50,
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

  function getStopStart() { return motion.stop1 > 0 ? Math.min(1, Math.max(0.5, motion.S / Math.max(1, motion.v1 * 3))) : 9999; }
  function posCar1(t) {
    const ts = getStopStart();
    if (motion.stop1 <= 0 || t <= ts) return motion.v1 * t;
    if (t <= ts + motion.stop1) return motion.v1 * ts;
    return motion.v1 * (t - motion.stop1);
  }
  function posCar2(t) {
    const movingT = Math.max(0, t - motion.delay2);
    return motion.mode === 'opposite' ? motion.S - motion.v2 * movingT : motion.S + motion.v2 * movingT;
  }
  function solvePiecewiseMeeting() {
    const ts = getStopStart(), te = ts + motion.stop1, dt = motion.delay2;
    const knots = [0, ts, te, dt].filter((k) => Number.isFinite(k) && k >= 0 && k < 500).sort((a, b) => a - b);
    knots.push(1000);
    const diff = (t) => posCar1(t) - posCar2(t);
    for (let i = 0; i < knots.length - 1; i++) {
      const a = knots[i], b = knots[i + 1];
      if (b - a < 1e-9) continue;
      const fa = diff(a), fb = diff(b);
      if (Math.abs(fa) < 1e-7) return a;
      if (fa < 0 && fb >= 0) return a + ((0 - fa) / (fb - fa)) * (b - a);
    }
    return null;
  }

  function calcMotionModel() {
    const L = T();
    const { mode, S, v1, v2 } = motion;
    if (mode === 'opposite') {
      const tMeet = solvePiecewiseMeeting();
      return { valid: tMeet !== null, tTotal: tMeet || 4, tMeet, xMeet: tMeet !== null ? posCar1(tMeet) : S / 2, vRel: v1 + v2, xMax: S, unitT: L.uH, unitD: L.uKm, stopStart: getStopStart() };
    }
    if (mode === 'catchup') {
      if (v1 <= v2) return { valid: false, reason: L.errCatch(v1, v2), tTotal: 4, tMeet: null, xMeet: null, vRel: v1 - v2, xMax: S + v2 * 4, unitT: L.uH, unitD: L.uKm, stopStart: getStopStart() };
      const tMeet = solvePiecewiseMeeting();
      const xMeet = tMeet !== null ? posCar1(tMeet) : S;
      return { valid: tMeet !== null, tTotal: tMeet || 4, tMeet, xMeet, vRel: v1 - v2, xMax: Math.max(S, xMeet), unitT: L.uH, unitD: L.uKm, stopStart: getStopStart() };
    }
    if (mode === 'river') {
      const vDown = v1 + v2, vUp = v1 - v2, tDown = S / vDown;
      if (vUp <= 0) return { valid: false, reason: L.errRiver(v1, v2), tTotal: tDown, tDown, tUp: null, tMeet: null, xMeet: S, vRel: vDown, xMax: S, unitT: L.uH, unitD: L.uKm };
      const tUp = S / vUp;
      return { valid: true, tTotal: tDown + tUp, tDown, tUp, tMeet: tDown + tUp, xMeet: 0, vDown, vUp, vRel: vDown, xMax: S, unitT: L.uH, unitD: L.uKm };
    }
    if (mode === 'circle') {
      if (v1 === v2) return { valid: false, reason: L.errCircle(v1), tTotal: 4, tMeet: null, xMeet: null, vRel: 0, xMax: S, unitT: L.uH, unitD: L.uKm };
      const vRel = Math.abs(v1 - v2), tMeet = S / vRel;
      return { valid: true, tTotal: tMeet, tMeet, xMeet: (v1 * tMeet) % S, vRel, xMax: Math.max(v1, v2) * tMeet, unitT: L.uH, unitD: L.uKm };
    }
    if (mode === 'train') {
      const vMs = v1 / 3.6, tot = S + v2;
      return { valid: true, tTotal: tot / vMs, tMeet: tot / vMs, xMeet: tot, vMs, vRel: vMs, xMax: tot, unitT: L.uS, unitD: L.uM };
    }
    const s1 = (S * motion.avgRatio) / 100, s2 = S - s1, t1 = s1 / v1, t2 = s2 / v2, tTotal = t1 + t2;
    return { valid: true, tTotal, t1, t2, s1, s2, vAvg: S / tTotal, vArith: (v1 + v2) / 2, tMeet: tTotal, xMeet: S, vRel: S / tTotal, xMax: S, unitT: L.uH, unitD: L.uKm };
  }

  function configureMotionSlidersForMode(mode) {
    mEls.delayPanel.classList.toggle('hidden', !(mode === 'opposite' || mode === 'catchup'));
    mEls.avgPanel.classList.toggle('hidden', mode !== 'average');
    if (mode === 'train') { mEls.dist.min = 50; mEls.dist.max = 1000; mEls.dist.step = 10; mEls.v1.min = 18; mEls.v1.max = 180; mEls.v1.step = 9; mEls.v2.min = 50; mEls.v2.max = 500; mEls.v2.step = 10; }
    else if (mode === 'river') { mEls.dist.min = 10; mEls.dist.max = 200; mEls.dist.step = 5; mEls.v1.min = 5; mEls.v1.max = 60; mEls.v1.step = 1; mEls.v2.min = 1; mEls.v2.max = 25; mEls.v2.step = 1; }
    else if (mode === 'circle') { mEls.dist.min = 5; mEls.dist.max = 100; mEls.dist.step = 5; mEls.v1.min = 5; mEls.v1.max = 80; mEls.v1.step = 1; mEls.v2.min = 5; mEls.v2.max = 80; mEls.v2.step = 1; }
    else { mEls.dist.min = 20; mEls.dist.max = 1000; mEls.dist.step = 10; mEls.v1.min = 10; mEls.v1.max = 160; mEls.v1.step = 5; mEls.v2.min = 10; mEls.v2.max = 150; mEls.v2.step = 5; }
  }

  function updateMotionLabels() {
    const L = T();
    mEls.delay2Val.textContent = `${fmt(motion.delay2)} ${L.uH}`;
    mEls.stop1Val.textContent = `${fmt(motion.stop1)} ${L.uH}`;
    const s1 = (motion.S * motion.avgRatio) / 100;
    mEls.avgRatioVal.textContent = `${motion.avgRatio}% (${fmt(s1, 0)} + ${fmt(motion.S - s1, 0)} ${L.uKm})`;

    if (motion.mode === 'train') {
      mEls.distLabel.textContent = L.lblBridge; mEls.v1Label.textContent = L.lblTrainV; mEls.v2Label.textContent = L.lblTrainL;
      mEls.distVal.textContent = `${motion.S} ${L.uM}`;
      mEls.v1Val.textContent = `${motion.v1} ${L.uKmh} (${fmt(motion.v1 / 3.6, 1)} ${L.uMs})`;
      mEls.v2Val.textContent = `${motion.v2} ${L.uM}`;
      mEls.leg1.textContent = L.legTrainF; mEls.leg2.textContent = L.legTrainR; mEls.leg3.textContent = L.legBridgeEnd;
      mEls.kpiL1.textContent = L.kpiTrainT; mEls.kpiL2.textContent = L.kpiTrainS; mEls.kpiL3.textContent = L.kpiPassed; mEls.kpiL4.textContent = `v (${L.uMs})`;
      mEls.sceneTitle.textContent = L.scTrain;
      return;
    }
    if (motion.mode === 'average') {
      mEls.distLabel.textContent = L.lblAvgS; mEls.v1Label.textContent = L.lblAvgV1; mEls.v2Label.textContent = L.lblAvgV2;
      mEls.distVal.textContent = `${motion.S} ${L.uKm}`; mEls.v1Val.textContent = `${motion.v1} ${L.uKmh}`; mEls.v2Val.textContent = `${motion.v2} ${L.uKmh}`;
      mEls.leg1.textContent = L.legSeg1; mEls.leg2.textContent = L.legSeg2; mEls.leg3.textContent = L.legAvgLine;
      mEls.kpiL1.textContent = L.kpiAvgReal; mEls.kpiL2.textContent = L.kpiAvgErr; mEls.kpiL3.textContent = L.kpiTotT; mEls.kpiL4.textContent = L.kpiDiff;
      mEls.sceneTitle.textContent = L.scAvg;
      return;
    }

    mEls.distVal.textContent = `${motion.S} ${L.uKm}`; mEls.v1Val.textContent = `${motion.v1} ${L.uKmh}`; mEls.v2Val.textContent = `${motion.v2} ${L.uKmh}`;
    mEls.kpiL3.textContent = L.kpiCurDS; mEls.leg3.textContent = L.legTarget;
    if (motion.mode === 'river') {
      mEls.distLabel.textContent = L.lblRiverS; mEls.v1Label.textContent = L.lblBoatV; mEls.v2Label.textContent = L.lblStreamV;
      mEls.leg1.textContent = L.legBoat; mEls.leg2.textContent = L.legStream;
      mEls.kpiL1.textContent = L.kpiTotT; mEls.kpiL2.textContent = L.kpiRiverSplit; mEls.kpiL4.textContent = `v₁ + v₂`;
      mEls.sceneTitle.textContent = L.scRiver;
    } else if (motion.mode === 'circle') {
      mEls.distLabel.textContent = L.lblCircleL; mEls.v1Label.textContent = L.lblRun1; mEls.v2Label.textContent = L.lblRun2;
      mEls.leg1.textContent = L.legRun1; mEls.leg2.textContent = L.legRun2;
      mEls.kpiL1.textContent = L.kpiOvertake; mEls.kpiL2.textContent = L.kpiDist1; mEls.kpiL4.textContent = '|v₁ − v₂|';
      mEls.sceneTitle.textContent = L.scCircle;
    } else {
      mEls.distLabel.textContent = L.lblDistRoad; mEls.v1Label.textContent = L.lblCar1; mEls.v2Label.textContent = L.lblCar2;
      mEls.leg1.textContent = L.legCar1; mEls.leg2.textContent = L.legCar2;
      mEls.kpiL1.textContent = L.kpiMeetT; mEls.kpiL2.textContent = L.kpiMeetX;
      mEls.kpiL4.textContent = motion.mode === 'opposite' ? 'v₁ + v₂' : 'v₁ − v₂';
      mEls.sceneTitle.textContent = motion.mode === 'opposite' ? L.scOpp : L.scCatch;
    }
  }

  function renderMotionMath(res) {
    const L = T();
    const { mode, S, v1, v2, delay2, stop1 } = motion;
    if (!res.valid) {
      mEls.mathBox.innerHTML = `<div class="math-step step-warn"><div class="math-step-title">${L.stEdge}</div><div class="formula">${res.reason}</div></div>`;
      return;
    }
    if (mode === 'average') {
      const equalHalf = motion.avgRatio === 50;
      mEls.mathBox.innerHTML = `
        <div class="math-step"><div class="math-step-title">${L.mStepSegT}</div><div class="formula">t₁ = ${fmt(res.s1)}/${v1} = ${fmt(res.t1)} ${L.uH} &nbsp;|&nbsp; t₂ = ${fmt(res.s2)}/${v2} = ${fmt(res.t2)} ${L.uH}</div></div>
        <div class="math-step step-ans"><div class="math-step-title">${L.mStepAvgOk}</div><div class="formula">v = ${S} / (${fmt(res.t1)} + ${fmt(res.t2)}) = ${fmt(res.vAvg)} ${L.uKmh}${equalHalf ? '  [= 2v₁v₂/(v₁+v₂)]' : ''}</div></div>
        <div class="math-step step-warn"><div class="math-step-title">${L.mStepAvgErr}</div><div class="formula">(v₁ + v₂)/2 = ${L.txtWrongArith(fmt(res.vArith), fmt(Math.abs(res.vArith - res.vAvg)))}</div></div>`;
      return;
    }
    if (mode === 'train') {
      mEls.mathBox.innerHTML = `
        <div class="math-step"><div class="math-step-title">${L.mStepConv}</div><div class="formula">v = ${v1} ÷ 3.6 = ${fmt(res.vMs)} ${L.uMs}</div></div>
        <div class="math-step"><div class="math-step-title">${L.mStepTotS}</div><div class="formula">S = ${v2} + ${S} = ${S + v2} ${L.uM}</div></div>
        <div class="math-step step-ans"><div class="math-step-title">${L.mStepTime}</div><div class="formula">t = ${S + v2} / ${fmt(res.vMs)} = ${fmt(res.tTotal)} ${L.uS}</div></div>`;
      return;
    }
    if (mode === 'opposite' || mode === 'catchup') {
      const extra = (delay2 > 0 || stop1 > 0)
        ? `<div class="math-step"><div class="math-step-title">${L.mStepSpecial}</div><div class="formula">${delay2 > 0 ? L.txtDelay2(fmt(delay2)) : ''}${delay2 > 0 && stop1 > 0 ? ' • ' : ''}${stop1 > 0 ? L.txtStop1(fmt(res.stopStart), fmt(stop1)) : ''}</div></div>`
        : '';
      const sign = mode === 'opposite' ? '+' : '−';
      const x1Str = stop1 > 0 ? `${v1}·(t − ${fmt(stop1)})` : `${v1}·t`;
      const x2Str = delay2 > 0 ? `${v2}·(t − ${fmt(delay2)})` : `${v2}·t`;
      mEls.mathBox.innerHTML = `${extra}
        <div class="math-step"><div class="math-step-title">${L.mStepMeetEq}</div><div class="formula">${x1Str} ${sign} ${x2Str} = ${S}</div></div>
        <div class="math-step step-ans"><div class="math-step-title">${L.mStepExact}</div><div class="formula">t* = ${fmt(res.tMeet)} ${L.uH} &nbsp;|&nbsp; x* = ${fmt(res.xMeet)} ${L.uKm}</div></div>`;
      return;
    }
    if (mode === 'river') {
      mEls.mathBox.innerHTML = `
        <div class="math-step"><div class="math-step-title">${L.mStepSpeeds}</div><div class="formula">v_down = ${res.vDown} &nbsp;|&nbsp; v_up = ${res.vUp} ${L.uKmh}</div></div>
        <div class="math-step step-ans"><div class="math-step-title">${L.mStepTotTime}</div><div class="formula">T = ${S}/${res.vDown} + ${S}/${res.vUp} = ${fmt(res.tDown)} + ${fmt(res.tUp)} = ${fmt(res.tTotal)} ${L.uH}</div></div>`;
      return;
    }
    mEls.mathBox.innerHTML = `
      <div class="math-step"><div class="math-step-title">${L.mStepRelV}</div><div class="formula">|v₁ − v₂| = ${res.vRel} ${L.uKmh}</div></div>
      <div class="math-step step-ans"><div class="math-step-title">${L.mStepLap}</div><div class="formula">t = ${S} / ${res.vRel} = ${fmt(res.tMeet)} ${L.uH}</div></div>`;
  }

  function updateMotionTelemetry(res) {
    const L = T();
    const t = Math.min(motion.t, res.tTotal);
    mEls.timeReadout.textContent = `${fmt(t)} / ${fmt(res.tTotal)} ${res.unitT}`;
    mEls.timeSlider.value = res.tTotal > 0 ? Math.round((t / res.tTotal) * 1000) : 0;

    if (!res.valid) {
      mEls.alert.textContent = `⚠ ${res.reason}`; mEls.alert.classList.remove('hidden');
      mEls.statusPill.textContent = L.stEdge; mEls.statusPill.className = 'pill pill-rose';
      mEls.kpiTime.textContent = '∞'; mEls.kpiMeet.textContent = '—'; mEls.kpiRel.textContent = `${res.vRel}`;
    } else {
      mEls.alert.classList.add('hidden');
      mEls.statusPill.textContent = motion.playing ? L.stMoving : (t >= res.tTotal - 1e-4 ? L.stDone : L.stReady);
      mEls.statusPill.className = t >= res.tTotal - 1e-4 ? 'pill pill-emerald' : 'pill';

      if (motion.mode === 'average') {
        mEls.kpiTime.textContent = `${fmt(res.vAvg)} ${L.uKmh}`;
        mEls.kpiMeet.textContent = `${fmt(res.vArith)} ${L.uKmh}`;
        mEls.kpiDelta.textContent = `${fmt(res.tTotal)} ${L.uH}`;
        mEls.kpiRel.textContent = `${fmt(Math.abs(res.vArith - res.vAvg))} ${L.uKmh}`;
        return;
      }

      mEls.kpiTime.textContent = `${fmt(res.tTotal)} ${res.unitT}`;
      if (motion.mode === 'train') { mEls.kpiMeet.textContent = `${motion.S + motion.v2} ${L.uM}`; mEls.kpiRel.textContent = `${fmt(res.vMs)} ${L.uMs}`; }
      else if (motion.mode === 'river') { mEls.kpiMeet.textContent = `${fmt(res.tDown)} / ${fmt(res.tUp)} ${L.uH}`; mEls.kpiRel.textContent = `${res.vRel} ${L.uKmh}`; }
      else if (motion.mode === 'circle') { mEls.kpiMeet.textContent = `${fmt(motion.v1 * res.tMeet)} ${L.uKm}`; mEls.kpiRel.textContent = `${res.vRel} ${L.uKmh}`; }
      else { mEls.kpiMeet.textContent = `${fmt(res.xMeet)} ${L.uKm}`; mEls.kpiRel.textContent = `${res.vRel} ${L.uKmh}`; }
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
    if (label) { ctx.save(); ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(label, x, y - 22); ctx.restore(); }
    if (badge) {
      ctx.save(); ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.roundRect(x - 38, y - 48, 76, 18, 5); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '700 9.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText(badge, x, y - 36); ctx.restore();
    }
  }

  function drawBoat(ctx, x, y, color, dir = 1, label = '') {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-25, -2); ctx.lineTo(27, -2); ctx.lineTo(17, 12); ctx.lineTo(-19, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.roundRect(-10, -13, 20, 11, 4); ctx.fill();
    ctx.fillStyle = '#0284c7'; ctx.fillRect(1, -10, 6, 5); ctx.restore();
    if (label) { ctx.save(); ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.fillText(label, x, y - 20); ctx.restore(); }
  }

  function drawMotionScene(res) {
    const L = T();
    const { ctx, w, h } = setupHiDPI(mEls.sceneCanvas), C = getThemeColors();
    const t = Math.min(motion.t, res.tTotal);
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);

    if (motion.mode === 'average') {
      const pad = 54, trackW = w - pad * 2, roadY = h * 0.62;
      const mapX = (km) => pad + (km / Math.max(1, motion.S)) * trackW, splitX = mapX(res.s1);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)'; ctx.beginPath(); ctx.roundRect(pad - 14, roadY - 20, splitX - pad + 14, 48, [12, 0, 0, 12]); ctx.fill();
      ctx.fillStyle = 'rgba(168, 85, 247, 0.25)'; ctx.beginPath(); ctx.roundRect(splitX, roadY - 20, w - pad - splitX + 14, 48, [0, 12, 12, 0]); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(pad, roadY + 4); ctx.lineTo(w - pad, roadY + 4); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.amber; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(splitX, 34); ctx.lineTo(splitX, roadY + 34); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.amber; ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(`S₁=${fmt(res.s1, 0)} ${L.uKm} (v₁=${motion.v1})`, (pad + splitX) / 2, roadY + 46);
      ctx.fillStyle = C.purple; ctx.fillText(`S₂=${fmt(res.s2, 0)} ${L.uKm} (v₂=${motion.v2})`, (splitX + w - pad) / 2, roadY + 46);
      ctx.fillStyle = C.emerald; ctx.beginPath(); ctx.roundRect(w / 2 - 145, 14, 290, 26, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(`v_avg = ${fmt(res.vAvg)} ${L.uKmh} (≠ ${fmt(res.vArith)})`, w / 2, 31);
      const inFirst = t <= res.t1, xKm = inFirst ? motion.v1 * t : res.s1 + motion.v2 * (t - res.t1);
      drawCar(ctx, mapX(Math.min(motion.S, xKm)), roadY + 2, inFirst ? C.cyan : C.purple, 1, `v = ${inFirst ? motion.v1 : motion.v2}`);
      return;
    }

    if (motion.mode === 'train') {
      const L_bridge = motion.S, L_train = motion.v2, worldMin = -L_train - 40, worldMax = L_bridge + L_train + 40, pad = 28;
      const mapX = (m) => pad + ((m - worldMin) / (worldMax - worldMin)) * (w - pad * 2);
      const railY = h * 0.68, bStart = mapX(0), bEnd = mapX(L_bridge);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.28)'; ctx.fillRect(bStart, railY + 8, bEnd - bStart, h - railY);
      ctx.strokeStyle = C.axis; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(pad, railY + 6); ctx.lineTo(w - pad, railY + 6); ctx.stroke();
      ctx.strokeStyle = C.emerald; ctx.lineWidth = 3; ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.beginPath(); ctx.moveTo(bStart, railY + 6); ctx.quadraticCurveTo((bStart + bEnd) / 2, railY - 82, bEnd, railY + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.emerald; ctx.font = '700 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(`L = ${L_bridge} ${L.uM}`, (bStart + bEnd) / 2, 26);
      const frontM = res.vMs * t, rearM = frontM - L_train, fx = mapX(frontM), rx = mapX(rearM);
      const wagons = Math.max(2, Math.min(6, Math.round(L_train / 70))), segW = Math.max(24, fx - rx) / wagons;
      for (let i = 0; i < wagons; i++) {
        ctx.fillStyle = i === wagons - 1 ? C.cyan : C.purple;
        ctx.beginPath(); ctx.roundRect(rx + i * segW + 1.5, railY - 22, Math.max(6, segW - 3), 22, 4); ctx.fill();
      }
      ctx.fillStyle = C.muted; ctx.fillText(`t = ${fmt(t, 1)} ${L.uS} | S = ${fmt(frontM, 0)} ${L.uM}`, w / 2, h - 14);
      return;
    }

    if (motion.mode === 'circle') {
      const cx = w / 2, cy = h / 2 + 6, R = Math.min(w, h) * 0.34;
      ctx.strokeStyle = C.road; ctx.lineWidth = 24; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.text; ctx.font = '700 14px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
      ctx.fillText(`L = ${motion.S} ${L.uKm}`, cx, cy - 4); ctx.fillStyle = C.muted; ctx.font = '600 11px "JetBrains Mono", monospace'; ctx.fillText(`t = ${fmt(t)} ${L.uH}`, cx, cy + 16);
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
      drawBoat(ctx, mapX(Math.min(motion.S, posKm)), roadY + 2, C.cyan, goingDown ? 1 : -1, `${goingDown ? motion.v1 + motion.v2 : motion.v1 - motion.v2} ${L.uKmh}`);
      return;
    }

    ctx.fillStyle = C.road; ctx.beginPath(); ctx.roundRect(pad - 18, roadY - 20, trackW + 36, 48, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.setLineDash([14, 12]);
    ctx.beginPath(); ctx.moveTo(pad, roadY + 4); ctx.lineTo(w - pad, roadY + 4); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = C.muted; ctx.font = '600 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    for (let i = 0; i <= 4; i++) {
      const km = (res.xMax / 4) * i, px = mapX(km);
      ctx.fillRect(px - 0.5, roadY + 32, 1, 6); ctx.fillText(`${fmt(km, 0)} ${L.uKm}`, px, roadY + 51);
    }
    if (res.valid && res.xMeet !== null) {
      const mx = mapX(res.xMeet);
      ctx.strokeStyle = C.emerald; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(mx, 34); ctx.lineTo(mx, roadY + 28); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.emerald; ctx.beginPath(); ctx.roundRect(mx - 48, 14, 96, 22, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '700 10.5px "JetBrains Mono", monospace'; ctx.fillText(`x* = ${fmt(res.xMeet, 1)} ${L.uKm}`, mx, 29);
    }
    const x1Km = posCar1(t), x2Km = posCar2(t);
    const isStopped1 = motion.stop1 > 0 && t > res.stopStart && t < res.stopStart + motion.stop1;
    const isWaiting2 = motion.delay2 > 0 && t < motion.delay2;
    drawCar(ctx, mapX(Math.min(res.xMax, Math.max(0, x1Km))), roadY - 6, C.cyan, 1, `v₁=${motion.v1}`, isStopped1 ? L.badgeStop : '');
    drawCar(ctx, mapX(Math.min(res.xMax, Math.max(0, x2Km))), roadY + 12, C.purple, motion.mode === 'opposite' ? -1 : 1, `v₂=${motion.v2}`, isWaiting2 ? L.badgeWait : '');
  }

  function drawMotionGraph(res) {
    const { ctx, w, h } = setupHiDPI(mEls.graphCanvas), C = getThemeColors();
    const pad = { l: 52, r: 20, t: 18, b: 34 }, gw = w - pad.l - pad.r, gh = h - pad.t - pad.b;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const tMax = Math.max(0.5, res.tTotal * 1.12);
    const yMin = motion.mode === 'train' ? -motion.v2 : 0;
    const yMax = Math.max(10, (motion.mode === 'circle' ? Math.max(motion.v1, motion.v2) * res.tTotal : res.xMax) * 1.12);
    const tx = (t) => pad.l + (t / tMax) * gw, xy = (x) => pad.t + gh - ((x - yMin) / (yMax - yMin)) * gh;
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
      for (let i = 0; i <= 80; i++) { const ti = (endT / 80) * i, px = tx(ti), py = xy(fn(ti)); if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.stroke(); ctx.restore();
    };
    if (motion.mode === 'average') {
      const fnAvg = (ti) => ti <= res.t1 ? motion.v1 * ti : res.s1 + motion.v2 * (ti - res.t1);
      plot((ti) => res.vAvg * ti, C.emerald, true, res.tTotal);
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
    const lbl = st ? T().btnPause : T().btnStart;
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
    renderMotion(); setMotionPlay(autoPlay);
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
     2-МОДУЛЬ: MIXTURES + PEARSON + EVAP + FRUIT DRYING (LOCALIZED)
     ========================================================= */
  const mix = { view: 'blend', m1: 200, p1: 15, m2: 300, p2: 40, pourProgress: 1, pouring: false };
  const evap = { submode: 'evaporate', m0: 500, p0: 20, delta: 100, progress: 1, playing: false };
  const dry = { m1: 45, w1: 80, w2: 10, progress: 1, playing: false };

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
    const L = T();
    const s1 = (mix.m1 * mix.p1) / 100, s2 = (mix.m2 * mix.p2) / 100, totM = mix.m1 + mix.m2, totS = s1 + s2, pct = (totS / totM) * 100;
    $('#mixM1Val').textContent = `${mix.m1} ${L.uG}`; $('#mixP1Val').textContent = `${mix.p1}%`;
    $('#mixM2Val').textContent = `${mix.m2} ${L.uG}`; $('#mixP2Val').textContent = `${mix.p2}%`;
    $('#mixKpiTotal').textContent = `${totM} ${L.uG}`; $('#mixKpiSolute').textContent = `${fmt(totS)} ${L.uG}`; $('#mixKpiPct').textContent = `${fmt(pct)}%`;
    $('#mixMathBox').innerHTML = `
      <div class="math-step"><div class="math-step-title">1. ${L.pureSolute}</div><div class="formula">${fmt(s1)} ${L.uG} + ${fmt(s2)} ${L.uG} = ${fmt(totS)} ${L.uG}</div></div>
      <div class="math-step step-ans"><div class="math-step-title">2. ${L.finalConc}</div><div class="formula">ω = (${fmt(totS)} / ${totM}) · 100% = ${fmt(pct)}%</div></div>`;
    drawMixtureCanvas(pct, totM);
  }
  function drawMixtureCanvas(resPct, totM) {
    const L = T();
    const { ctx, w, h } = setupHiDPI($('#mixtureCanvas')), C = getThemeColors(), wt = performance.now() * 0.003;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    const bw = Math.min(124, w * 0.22), bh = h * 0.56, by = h * 0.32, p = mix.pourProgress;
    drawBeaker(ctx, w * 0.16 - bw / 2, by, bw, bh, (mix.m1 / 1000) * (1 - p * 0.3), mix.p1, 'rgba(56,189,248,ALPHA)', 'A', `${mix.m1}${L.uG}`, wt);
    drawBeaker(ctx, w * 0.45 - bw / 2, by, bw, bh, (mix.m2 / 1000) * (1 - p * 0.3), mix.p2, 'rgba(168,85,247,ALPHA)', 'B', `${mix.m2}${L.uG}`, wt + 1.2);
    drawBeaker(ctx, w * 0.80 - bw * 0.6, by - 10, bw * 1.2, bh + 10, Math.min(0.95, (totM / 1800) * p), resPct, 'rgba(16,185,129,ALPHA)', 'A + B', `${Math.round(totM * p)}${L.uG}`, wt + 2.4);
  }
  [['#mixM1', 'm1'], ['#mixP1', 'p1'], ['#mixM2', 'm2'], ['#mixP2', 'p2']].forEach(([s, k]) => $(s).addEventListener('input', (e) => { mix[k] = Number(e.target.value); mix.pourProgress = 1; mix.pouring = false; renderMixture(); }));
  $('#mixPourBtn').addEventListener('click', () => { SoundFX.pour(); mix.pourProgress = 0; mix.pouring = true; });

  function renderPearson() {
    const L = T();
    const p1 = Number($('#prP1').value), p2 = Number($('#prP2').value), pt = Number($('#prTarget').value), M = Number($('#prMass').value);
    $('#prP1Val').textContent = `${p1}%`; $('#prP2Val').textContent = `${p2}%`; $('#prTargetVal').textContent = `${pt}%`; $('#prMassVal').textContent = `${M} ${L.uG}`;
    $('#pdP1').textContent = `${p1}%`; $('#pdP2').textContent = `${p2}%`; $('#pdTarget').textContent = `${pt}%`;
    const lo = Math.min(p1, p2), hi = Math.max(p1, p2);
    if (pt <= lo || pt >= hi) {
      $('#pearsonAlert').textContent = `⚠ ${lo}% < p < ${hi}%!`; $('#pearsonAlert').classList.remove('hidden');
      $('#pdR1').textContent = '—'; $('#pdR2').textContent = '—'; $('#pearsonMathBox').innerHTML = ''; return;
    }
    $('#pearsonAlert').classList.add('hidden');
    const r1 = Math.abs(p2 - pt), r2 = Math.abs(p1 - pt), g = gcd(r1, r2);
    $('#pdR1').textContent = `${r1}`; $('#pdR2').textContent = `${r2}`;
    $('#pearsonMathBox').innerHTML = `<div class="math-step step-ans"><div class="math-step-title">m₁ : m₂ = ${r1 / g} : ${r2 / g}</div><div class="formula">m₁ = ${fmt((M * r1) / (r1 + r2))} ${L.uG} &nbsp;|&nbsp; m₂ = ${fmt((M * r2) / (r1 + r2))} ${L.uG}</div></div>`;
  }
  ['#prP1', '#prP2', '#prTarget', '#prMass'].forEach((s) => $(s).addEventListener('input', renderPearson));

  function calcEvap() {
    const L = T();
    const sol = (evap.m0 * evap.p0) / 100, w0 = evap.m0 - sol;
    if (evap.submode === 'evaporate') {
      if (evap.delta >= w0) return { valid: false, sol, reason: L.errEvap(evap.delta, fmt(w0)) };
      const nm = evap.m0 - evap.delta, np = (sol / nm) * 100;
      return { valid: true, sol, newM: nm, newP: np, diff: np - evap.p0 };
    }
    const nm = evap.m0 + evap.delta, np = (sol / nm) * 100;
    return { valid: true, sol, newM: nm, newP: np, diff: np - evap.p0 };
  }
  function renderEvap() {
    const L = T(), isE = evap.submode === 'evaporate';
    $('#evapStatusPill').textContent = L.stReady;
    $('#evapDeltaLabel').textContent = isE ? L.lblEvapD : L.lblDiluteD;
    $('#evapSceneTitle').textContent = isE ? L.evapTitleEvap : L.evapTitleDil;
    $('#evapM0Val').textContent = `${evap.m0} ${L.uG}`; $('#evapP0Val').textContent = `${evap.p0}%`; $('#evapDeltaVal').textContent = `${evap.delta} ${L.uG}`;
    const r = calcEvap();
    if (!r.valid) { $('#evapAlert').textContent = `⚠ ${r.reason}`; $('#evapAlert').classList.remove('hidden'); drawEvapCanvas(r); return; }
    $('#evapAlert').classList.add('hidden');
    $('#evapKpiNewMass').textContent = `${r.newM} ${L.uG}`; $('#evapKpiSolute').textContent = `${fmt(r.sol)} ${L.uG}`;
    $('#evapKpiNewPct').textContent = `${fmt(r.newP)}%`; $('#evapKpiDiff').textContent = `${r.diff >= 0 ? '+' : ''}${fmt(r.diff)}%`;
    $('#evapMathBox').innerHTML = `<div class="math-step step-ans"><div class="math-step-title">${L.soluteConst} = ${fmt(r.sol)} ${L.uG}</div><div class="formula">ω = (${fmt(r.sol)} / ${r.newM}) · 100% = ${fmt(r.newP)}%</div></div>`;
    drawEvapCanvas(r);
  }
  function drawEvapCanvas(r) {
    const L = T(), { ctx, w, h } = setupHiDPI($('#evapCanvas')), C = getThemeColors(), now = performance.now() * 0.004;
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
    drawBeaker(ctx, bx, by, bw, bh, Math.min(0.92, Math.max(0.14, cm / 1400)), cp, isE ? 'rgba(245,158,11,ALPHA)' : 'rgba(56,189,248,ALPHA)', isE ? L.subEvap : L.subDilute, `${Math.round(cm)}${L.uG}`, now);
  }
  $$('#evapSubMode .speed-btn').forEach((b) => b.addEventListener('click', () => { $$('#evapSubMode .speed-btn').forEach((x) => x.classList.remove('active')); b.classList.add('active'); evap.submode = b.dataset.evapmode; evap.progress = 1; evap.playing = false; renderEvap(); }));
  [['#evapM0', 'm0'], ['#evapP0', 'p0'], ['#evapDelta', 'delta']].forEach(([s, k]) => $(s).addEventListener('input', (e) => { evap[k] = Number(e.target.value); evap.progress = 1; evap.playing = false; renderEvap(); }));
  $('#evapPlayBtn').addEventListener('click', () => { if (!calcEvap().valid) return; SoundFX.pour(); evap.progress = 0; evap.playing = true; });
  $('#evapResetBtn').addEventListener('click', () => { evap.progress = 0; evap.playing = false; renderEvap(); });

  function calcDrying() {
    const L = T();
    if (dry.w2 >= dry.w1) return { valid: false, reason: L.errDry(dry.w1, dry.w2) };
    const sp1 = 100 - dry.w1, sp2 = 100 - dry.w2, solidMass = (dry.m1 * sp1) / 100, m2 = solidMass / (sp2 / 100);
    return { valid: true, solidPct1: sp1, solidPct2: sp2, solidMass, m2, waterLost: dry.m1 - m2, ratio: dry.m1 / m2 };
  }
  function renderDrying() {
    const L = T();
    $('#dryM1Val').textContent = `${dry.m1} ${L.uKg}`; $('#dryW1Val').textContent = `${dry.w1}%`; $('#dryW2Val').textContent = `${dry.w2}%`;
    const r = calcDrying();
    if (!r.valid) { $('#dryAlert').textContent = `⚠ ${r.reason}`; $('#dryAlert').classList.remove('hidden'); $('#dryMathBox').innerHTML = ''; drawDryingCanvas(r); return; }
    $('#dryAlert').classList.add('hidden');
    $('#dryKpiSolid').textContent = `${fmt(r.solidMass)} ${L.uKg}`; $('#dryKpiResult').textContent = `${fmt(r.m2)} ${L.uKg}`;
    $('#dryKpiLost').textContent = `${fmt(r.waterLost)} ${L.uKg}`; $('#dryKpiRatio').textContent = `${fmt(r.ratio, 1)}×`;
    $('#dryMathBox').innerHTML = `
      <div class="math-step"><div class="math-step-title">${L.dryStep1}</div><div class="formula">${dry.m1} · (100% − ${dry.w1}%) = ${dry.m1} · ${r.solidPct1}% = ${fmt(r.solidMass)} ${L.uKg}</div></div>
      <div class="math-step"><div class="math-step-title">${L.dryStep2}</div><div class="formula">100% − ${dry.w2}% = ${r.solidPct2}% &nbsp;⇒&nbsp; m₂ · ${r.solidPct2}% = ${fmt(r.solidMass)} ${L.uKg}</div></div>
      <div class="math-step step-ans"><div class="math-step-title">${L.dryStep3}</div><div class="formula">m₂ = ${fmt(r.solidMass)} / ${(r.solidPct2 / 100).toFixed(2)} = ${fmt(r.m2)} ${L.uKg} (−${fmt(r.waterLost)} ${L.uKg} H₂O)</div></div>`;
    drawDryingCanvas(r);
  }
  function drawDryingCanvas(r) {
    const L = T(), { ctx, w, h } = setupHiDPI($('#dryingCanvas')), C = getThemeColors(), now = performance.now() * 0.004;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = C.bg; ctx.fillRect(0, 0, w, h);
    if (!r.valid) return;
    const p = dry.progress, barW = Math.min(110, w * 0.18), maxH = h * 0.62, baseY = h * 0.84;
    const xL = w * 0.22 - barW / 2, solidH = maxH * (r.solidMass / dry.m1), water1H = maxH - solidH;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.55)'; ctx.beginPath(); ctx.roundRect(xL, baseY - maxH, barW, water1H, [10, 10, 0, 0]); ctx.fill();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.85)'; ctx.beginPath(); ctx.roundRect(xL, baseY - solidH, barW, solidH, [0, 0, 10, 10]); ctx.fill();
    ctx.strokeStyle = C.axis; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(xL, baseY - maxH, barW, maxH, 10); ctx.stroke();

    const curTotalM = dry.m1 - r.waterLost * p, curTotalH = maxH * (curTotalM / dry.m1), curWaterH = Math.max(0, curTotalH - solidH), xR = w * 0.76 - barW / 2;
    if (curWaterH > 1) { ctx.fillStyle = 'rgba(56, 189, 248, 0.55)'; ctx.beginPath(); ctx.roundRect(xR, baseY - curTotalH, barW, curWaterH, [10, 10, 0, 0]); ctx.fill(); }
    ctx.fillStyle = 'rgba(245, 158, 11, 0.85)'; ctx.beginPath(); ctx.roundRect(xR, baseY - solidH, barW, solidH, curWaterH > 1 ? [0, 0, 10, 10] : 10); ctx.fill();
    ctx.strokeStyle = C.emerald; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.roundRect(xR, baseY - curTotalH, barW, curTotalH, 10); ctx.stroke();

    ctx.strokeStyle = C.amber; ctx.lineWidth = 1.8; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(xL, baseY - solidH); ctx.lineTo(xR + barW, baseY - solidH); ctx.stroke(); ctx.setLineDash([]);
    const midX = w * 0.49, sunY = h * 0.24;
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(midX, sunY, 16, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4 + now * 0.4;
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(midX + Math.cos(ang) * 20, sunY + Math.sin(ang) * 20); ctx.lineTo(midX + Math.cos(ang) * 28, sunY + Math.sin(ang) * 28); ctx.stroke();
    }
    ctx.fillStyle = C.cyan; ctx.font = '700 11.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText(`−${fmt(r.waterLost * p, 1)} ${L.uKg} H₂O ↑`, midX, h * 0.48);
    ctx.fillStyle = C.text; ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`m₁ = ${dry.m1} ${L.uKg}`, xL + barW / 2, baseY + 20);
    ctx.fillText(`m₂ = ${fmt(curTotalM, 1)} ${L.uKg}`, xR + barW / 2, baseY + 20);
    ctx.fillStyle = C.amber; ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(`const = ${fmt(r.solidMass)} ${L.uKg}`, midX, baseY - solidH - 8);
    ctx.fillStyle = '#fff';
    if (water1H > 22) ctx.fillText(`${dry.w1}% ${L.dryWaterWord}`, xL + barW / 2, baseY - solidH - water1H / 2 + 4);
  }
  const dryPresets = { grape: { m1: 45, w1: 80, w2: 10 }, apple: { m1: 50, w1: 84, w2: 20 }, apricot: { m1: 40, w1: 85, w2: 25 } };
  $$('[data-dry-preset]').forEach((b) => b.addEventListener('click', () => {
    SoundFX.click(); const p = dryPresets[b.dataset.dryPreset];
    dry.m1 = p.m1; dry.w1 = p.w1; dry.w2 = p.w2; $('#dryM1').value = p.m1; $('#dryW1').value = p.w1; $('#dryW2').value = p.w2;
    dry.progress = 0; dry.playing = true; renderDrying();
  }));
  [['#dryM1', 'm1'], ['#dryW1', 'w1'], ['#dryW2', 'w2']].forEach(([s, k]) => $(s).addEventListener('input', (e) => { dry[k] = Number(e.target.value); dry.progress = 1; dry.playing = false; renderDrying(); }));
  $('#dryPlayBtn').addEventListener('click', () => { if (!calcDrying().valid) return; SoundFX.pour(); dry.progress = 0; dry.playing = true; });
  $('#dryResetBtn').addEventListener('click', () => { dry.progress = 0; dry.playing = false; renderDrying(); });

  /* =========================================================
     3-МОДУЛЬ: PIPES (LOCALIZED)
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
    const L = T(), r = calcPipeModel();
    $('#pipeT1Val').textContent = `${pipe.t1} ${L.uH}`; $('#pipeT2Val').textContent = `${pipe.t2} ${L.uH}`; $('#pipeT3Val').textContent = `${pipe.t3} ${L.uH}`;
    if (!r.valid) {
      $('#pipeAlert').textContent = L.errPipe; $('#pipeAlert').classList.remove('hidden');
      $('#pipeStatusPill').textContent = L.stNoFill; $('#pipeStatusPill').className = 'pill pill-rose';
      $('#pipeKpiTime').textContent = '∞'; $('#pipeKpiRate').textContent = `${r.fracRate} /${L.uH}`;
    } else {
      $('#pipeAlert').classList.add('hidden');
      $('#pipeStatusPill').textContent = pipe.playing ? L.stFilling : (pipe.fill >= 0.999 ? L.stFull : L.stReady);
      $('#pipeStatusPill').className = pipe.fill >= 0.999 ? 'pill pill-emerald' : 'pill pill-purple';
      $('#pipeKpiTime').textContent = `${fmt(r.totalTime)} ${L.uH}`; $('#pipeKpiRate').textContent = `${r.fracRate} /${L.uH}`;
    }
    $('#pipeFillReadout').textContent = `${fmt(pipe.fill * 100, 1)}% • ${fmt(pipe.elapsed)} ${L.uH}`;
    const bars = [{ l: `T₁ (+1/${pipe.t1})`, p: Math.min(100, r.r1 * 100), c: 'var(--cyan)' }, { l: `T₂ (+1/${pipe.t2})`, p: Math.min(100, r.r2 * 100), c: 'var(--emerald)' }];
    if (pipe.drain) bars.push({ l: `T₃ (−1/${pipe.t3})`, p: Math.min(100, r.r3 * 100), c: 'var(--rose)' });
    $('#pipeRateBars').innerHTML = bars.map((b) => `<div class="rate-item"><div class="rate-item-head"><span>${b.l}</span><span class="mono-val">${fmt(b.p, 1)}%/${L.uH}</span></div><div class="rate-track"><div class="rate-fill" style="width:${b.p}%;background:${b.c}"></div></div></div>`).join('');
    $('#pipeMathBox').innerHTML = r.valid
      ? `<div class="math-step step-ans"><div class="math-step-title">P = ${r.fracRate} /${L.uH}</div><div class="formula">T = ${r.fracTime} ${L.uH} ≈ ${fmt(r.totalTime)} ${L.uH}</div></div>`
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
  $('#pipePlayBtn').addEventListener('click', () => { if (!calcPipeModel().valid) return; SoundFX.click(); if (pipe.fill >= 0.999) { pipe.fill = 0; pipe.elapsed = 0; } pipe.playing = !pipe.playing; pipe.lastFrame = performance.now(); renderPipe(); });
  $('#pipeResetBtn').addEventListener('click', () => { pipe.fill = 0; pipe.elapsed = 0; pipe.playing = false; renderPipe(); });

  /* =========================================================
     4-МОДУЛЬ: FINANCE (LOCALIZED)
     ========================================================= */
  const fin = { principal: 1000000, rate: 14, years: 10, freq: 12, monthly: 0 };
  function renderFinance() {
    const L = T();
    $('#finPrincipalVal').textContent = fmtMoney(fin.principal); $('#finRateVal').textContent = `${fin.rate}%`;
    $('#finYearsVal').textContent = `${fin.years} ${L.uYr}`; $('#finMonthlyVal').textContent = fmtMoney(fin.monthly);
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
      <div class="math-step"><div class="math-step-title">${L.simpleInt}</div><div class="formula">A = P(1 + r·n) = ${fmtMoney(last.simple)}</div></div>
      <div class="math-step step-ans"><div class="math-step-title">${L.compoundInt} (k=${k})</div><div class="formula">A = P(1 + r/k)^(k·n) = ${fmtMoney(last.comp)}</div></div>`;
    $('#financeTableBody').innerHTML = series.filter((s) => s.y > 0).map((s) => `<tr><td>${s.y} ${L.uYr}</td><td>${Math.round(s.simple).toLocaleString('ru-RU')}</td><td class="text-emerald">${Math.round(s.comp).toLocaleString('ru-RU')}</td><td class="text-amber">+${Math.round(s.diff).toLocaleString('ru-RU')}</td></tr>`).join('');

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
     5-МОДУЛЬ: TRILINGUAL PROBLEM GENERATOR + DRAG & DROP
     ========================================================= */
  function createProblemSeed(cat) {
    const pick = cat === 'all' ? randChoice(['motion', 'mixtures', 'pipes', 'finance']) : cat;
    if (pick === 'motion' || pick === 'train') {
      const sub = pick === 'train' ? 'train' : randChoice(['opposite', 'average', 'train', 'river']);
      if (sub === 'average') {
        const [v1, v2, ans] = randChoice([[60, 40, 48], [60, 30, 40], [90, 60, 72], [80, 20, 32]]);
        return { cat: 'motion', sub, v1, v2, answer: ans, simPayload: { tab: 'motion', mode: 'average', S: 240, v1, v2, avgRatio: 50 } };
      }
      if (sub === 'train') {
        const vKmh = randChoice([36, 72, 90]), lT = randChoice([150, 200]), lB = randChoice([300, 400]);
        return { cat: 'motion', sub, vKmh, lT, lB, answer: Number(((lT + lB) / (vKmh / 3.6)).toFixed(2)), simPayload: { tab: 'motion', mode: 'train', S: lB, v1: vKmh, v2: lT } };
      }
      if (sub === 'river') {
        const p = randChoice([{ v1: 15, v2: 3, S: 36 }, { v1: 20, v2: 4, S: 48 }, { v1: 25, v2: 5, S: 60 }]);
        return { cat: 'motion', sub, ...p, answer: p.S / (p.v1 + p.v2) + p.S / (p.v1 - p.v2), simPayload: { tab: 'motion', mode: 'river', S: p.S, v1: p.v1, v2: p.v2 } };
      }
      const v1 = randChoice([60, 70, 80]), v2 = randChoice([40, 50, 60]), t = randChoice([2, 3, 4]), S = (v1 + v2) * t;
      return { cat: 'motion', sub: 'opposite', S, v1, v2, answer: t, simPayload: { tab: 'motion', mode: 'opposite', S, v1, v2 } };
    }
    if (pick === 'mixtures') {
      const sub = randChoice(['drying', 'blend']);
      if (sub === 'drying') {
        const s = randChoice([{ m1: 45, w1: 80, w2: 10, ans: 10 }, { m1: 50, w1: 84, w2: 20, ans: 10 }, { m1: 40, w1: 85, w2: 25, ans: 8 }, { m1: 90, w1: 80, w2: 10, ans: 20 }]);
        return { cat: 'mixtures', sub, m1: s.m1, w1: s.w1, w2: s.w2, answer: s.ans, simPayload: { tab: 'mixtures', view: 'drying', m1: s.m1, w1: s.w1, w2: s.w2 } };
      }
      const d = randChoice([{ m1: 200, p1: 15, m2: 300, p2: 40 }, { m1: 100, p1: 20, m2: 400, p2: 45 }, { m1: 300, p1: 10, m2: 200, p2: 35 }]);
      return { cat: 'mixtures', sub: 'blend', ...d, answer: (d.m1 * d.p1 + d.m2 * d.p2) / (d.m1 + d.m2), simPayload: { tab: 'mixtures', view: 'blend', ...d } };
    }
    if (pick === 'pipes') {
      const ps = randChoice([{ t1: 6, t2: 3, drain: false, t3: 12 }, { t1: 12, t2: 4, drain: false, t3: 12 }, { t1: 4, t2: 6, drain: true, t3: 12 }]);
      const ans = Number((1 / (1 / ps.t1 + 1 / ps.t2 - (ps.drain ? 1 / ps.t3 : 0))).toFixed(2));
      return { cat: 'pipes', sub: 'pipes', ...ps, answer: ans, simPayload: { tab: 'pipes', ...ps } };
    }
    const fs = randChoice([{ P: 200000, r: 10, n: 2 }, { P: 500000, r: 10, n: 2 }, { P: 100000, r: 20, n: 2 }]);
    return { cat: 'finance', sub: 'finance', ...fs, answer: Math.round(fs.P * Math.pow(1 + fs.r / 100, fs.n)), simPayload: { tab: 'finance', principal: fs.P, rate: fs.r, years: fs.n, freq: 1, monthly: 0 } };
  }

  function renderProblemText(seed, lang = curLang) {
    const L = I18N[lang];
    if (seed.sub === 'average') {
      return {
        badge: L.mAverage, diff: L.diffHigh, unit: L.uKmh,
        question: {
          kk: `Автокөлік жолдың бірінші жартысын ${seed.v1} км/сағ, ал екінші жартысын ${seed.v2} км/сағ жылдамдықпен жүріп өтті. Барлық жолдағы орташа жылдамдықты табыңыз.`,
          ru: `Автомобиль проехал первую половину пути со скоростью ${seed.v1} км/ч, а вторую половину — со скоростью ${seed.v2} км/ч. Найдите среднюю скорость на всём пути.`,
          en: `A car travels the first half of a journey at ${seed.v1} km/h and the second half at ${seed.v2} km/h. Find the average speed for the entire trip.`
        }[lang],
        hint: 'v_avg = 2·v₁·v₂ / (v₁ + v₂)',
        solution: `v = (2 · ${seed.v1} · ${seed.v2}) / (${seed.v1} + ${seed.v2}) = <strong>${seed.answer} ${L.uKmh}</strong>`
      };
    }
    if (seed.sub === 'train') {
      const vMs = seed.vKmh / 3.6;
      return {
        badge: L.mTrain, diff: L.diffHigh, unit: L.uS,
        question: {
          kk: `Ұзындығы ${seed.lT} м пойыз ${seed.vKmh} км/сағ жылдамдықпен ұзындығы ${seed.lB} м көпірден неше секундта толық өтеді?`,
          ru: `Поезд длиной ${seed.lT} м движется со скоростью ${seed.vKmh} км/ч. За сколько секунд он полностью пройдёт мост длиной ${seed.lB} м?`,
          en: `A ${seed.lT} m long train travels at ${seed.vKmh} km/h. How many seconds does it take to completely cross a ${seed.lB} m bridge?`
        }[lang],
        hint: 't = (L_train + L_bridge) / (v ÷ 3.6)',
        solution: `v = ${vMs} ${L.uMs} ⇒ t = (${seed.lT} + ${seed.lB}) / ${vMs} = <strong>${seed.answer} ${L.uS}</strong>`
      };
    }
    if (seed.sub === 'river') {
      return {
        badge: L.mRiver, diff: L.diffHigh, unit: L.uH,
        question: {
          kk: `Меншікті жылдамдығы ${seed.v1} км/сағ катер ағысы ${seed.v2} км/сағ өзенде ${seed.S} км жолды барып қайтты. Барлық жолға неше сағат кетті?`,
          ru: `Катер с собственной скоростью ${seed.v1} км/ч прошёл ${seed.S} км по течению реки (скорость течения ${seed.v2} км/ч) и вернулся обратно. Сколько часов занял весь путь?`,
          en: `A boat with still-water speed ${seed.v1} km/h travels ${seed.S} km downstream and back in a river with current ${seed.v2} km/h. Find the total round-trip time.`
        }[lang],
        hint: 'T = S/(v₁+v₂) + S/(v₁−v₂)',
        solution: `T = ${seed.S}/${seed.v1 + seed.v2} + ${seed.S}/${seed.v1 - seed.v2} = <strong>${seed.answer} ${L.uH}</strong>`
      };
    }
    if (seed.sub === 'opposite') {
      return {
        badge: L.mOpposite, diff: L.diffMed, unit: L.uH,
        question: {
          kk: `Арасы ${seed.S} км екі қаладан қарама-қарсы ${seed.v1} км/сағ және ${seed.v2} км/сағ жылдамдықпен екі көлік шықты. Неше сағатта кездеседі?`,
          ru: `Из двух городов на расстоянии ${seed.S} км навстречу друг другу одновременно выехали две машины со скоростями ${seed.v1} км/ч и ${seed.v2} км/ч. Через сколько часов они встретятся?`,
          en: `Two cars start simultaneously from cities ${seed.S} km apart, driving toward each other at ${seed.v1} km/h and ${seed.v2} km/h. After how many hours will they meet?`
        }[lang],
        hint: 't = S / (v₁ + v₂)',
        solution: `t = ${seed.S} / (${seed.v1} + ${seed.v2}) = <strong>${seed.answer} ${L.uH}</strong>`
      };
    }
    if (seed.sub === 'drying') {
      return {
        badge: L.mixDrying, diff: L.diffHigh, unit: L.uKg,
        question: {
          kk: `Жаңа жиналған ${seed.m1} кг жүзімде ${seed.w1}% су бар. Оны кептіріп ${seed.w2}% суы бар мейіз алса, неше килограмм мейіз шығады?`,
          ru: `В ${seed.m1} кг свежего винограда содержится ${seed.w1}% воды. Сколько килограммов изюма с влажностью ${seed.w2}% получится после сушки?`,
          en: `Fresh grapes (${seed.m1} kg) contain ${seed.w1}% water. How many kilograms of raisins containing ${seed.w2}% water will be obtained after drying?`
        }[lang],
        hint: 'm₁·(100 − w₁) = m₂·(100 − w₂)',
        solution: `${seed.m1}·${100 - seed.w1}% = m₂·${100 - seed.w2}% ⇒ m₂ = <strong>${seed.answer} ${L.uKg}</strong>`
      };
    }
    if (seed.sub === 'blend') {
      return {
        badge: L.mixBlend, diff: L.diffMed, unit: '%',
        question: {
          kk: `${seed.p1}%-дық ${seed.m1} г ерітіндіге ${seed.p2}%-дық ${seed.m2} г ерітінді қосылды. Жаңа концентрация неше %?`,
          ru: `К ${seed.m1} г ${seed.p1}%-го раствора добавили ${seed.m2} г ${seed.p2}%-го раствора. Найдите концентрацию полученной смеси (%).`,
          en: `Mix ${seed.m1} g of a ${seed.p1}% solution with ${seed.m2} g of a ${seed.p2}% solution. What is the final concentration (%)?`
        }[lang],
        hint: 'ω = (m₁p₁ + m₂p₂) / (m₁ + m₂)',
        solution: `ω = (${seed.m1}·${seed.p1} + ${seed.m2}·${seed.p2}) / ${seed.m1 + seed.m2} = <strong>${seed.answer}%</strong>`
      };
    }
    if (seed.sub === 'pipes') {
      return {
        badge: L.navPipes, diff: seed.drain ? L.diffHigh : L.diffMed, unit: L.uH,
        question: seed.drain ? {
          kk: `1-құбыр хауызды ${seed.t1} сағ, 2-құбыр ${seed.t2} сағ толтырады, 3-құбыр ${seed.t3} сағ босатады. Үшеуін бірге ашса неше сағатта толады?`,
          ru: `1-я труба наполняет бассейн за ${seed.t1} ч, 2-я — за ${seed.t2} ч, а 3-я сливает его за ${seed.t3} ч. За сколько часов наполнится бассейн при открытых трёх трубах?`,
          en: `Pipe 1 fills a tank in ${seed.t1} h, Pipe 2 in ${seed.t2} h, while Pipe 3 drains it in ${seed.t3} h. How many hours to fill the tank with all three open?`
        }[lang] : {
          kk: `1-құбыр хауызды ${seed.t1} сағ, 2-құбыр ${seed.t2} сағ толтырады. Екеуі бірге неше сағатта толтырады?`,
          ru: `1-я труба наполняет бассейн за ${seed.t1} ч, а 2-я — за ${seed.t2} ч. За сколько часов они наполнят бассейн вместе?`,
          en: `Pipe 1 fills a tank in ${seed.t1} h and Pipe 2 in ${seed.t2} h. How many hours will it take them together?`
        }[lang],
        hint: seed.drain ? '1/T = 1/T₁ + 1/T₂ − 1/T₃' : '1/T = 1/T₁ + 1/T₂',
        solution: `T = <strong>${seed.answer} ${L.uH}</strong>`
      };
    }
    return {
      badge: `${L.navFinance} (PISA)`, diff: L.diffMed, unit: '₸',
      question: {
        kk: `Банкке жылдық ${seed.r}% күрделі пайызбен ${seed.P.toLocaleString('ru-RU')} ₸ салынды. ${seed.n} жылдан кейін қанша болады?`,
        ru: `В банк положено ${seed.P.toLocaleString('ru-RU')} ₸ под ${seed.r}% годовых со сложными процентами. Какая сумма будет на счёте через ${seed.n} года?`,
        en: `${seed.P.toLocaleString('ru-RU')} ₸ is deposited at ${seed.r}% annual compound interest. What will the balance be after ${seed.n} years?`
      }[lang],
      hint: 'A = P · (1 + r)ⁿ',
      solution: `A = <strong>${seed.answer.toLocaleString('ru-RU')} ₸</strong>`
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

  /* Drag & Drop Equation Builder (3 languages) */
  const DD_TASKS = [
    {
      badge: { kk: 'Қозғалыс • Қарама-қарсы', ru: 'Движение • Встречное', en: 'Motion • Opposite' },
      question: {
        kk: 'Арақашықтығы 360 км екі қаладан бір уақытта 70 км/сағ және 50 км/сағ жылдамдықпен екі көлік қарама-қарсы шықты. Кездесу уақыты t-ны табу теңдеуін құрыңыз:',
        ru: 'Из двух городов на расстоянии 360 км одновременно навстречу выехали две машины со скоростями 70 км/ч и 50 км/ч. Составьте уравнение для времени встречи t:',
        en: 'Two cars leave cities 360 km apart toward each other at 70 km/h and 50 km/h. Build the equation for meeting time t:'
      },
      tokens: ['70·t', '+', '50·t', '=', '360', '−', '70/t'],
      valid: ['70·t+50·t=360', '50·t+70·t=360', '360=70·t+50·t', '360=50·t+70·t'],
      answerDisplay: '70·t + 50·t = 360',
      sim: { tab: 'motion', mode: 'opposite', S: 360, v1: 70, v2: 50 }
    },
    {
      badge: { kk: 'Қозғалыс • Кешігіп шығу (Δt)', ru: 'Движение • Задержка старта (Δt)', en: 'Motion • Start Delay (Δt)' },
      question: {
        kk: 'Арасы 420 км екі қаладан 1-көлік 80 км/сағ жылдамдықпен шықты. Одан 1 сағат кейін қарсы 2-көлік 60 км/сағ жылдамдықпен шықты. Кездесу теңдеуін құрыңыз:',
        ru: 'Из города выехала 1-я машина (80 км/ч). Через 1 ч навстречу из второго города (420 км) выехала 2-я машина (60 км/ч). Составьте уравнение встречи:',
        en: 'Car 1 departs at 80 km/h. One hour later, Car 2 departs from a city 420 km away toward Car 1 at 60 km/h. Build the meeting equation:'
      },
      tokens: ['80·t', '+', '60·(t−1)', '=', '420', '−', '60·(t+1)'],
      valid: ['80·t+60·(t−1)=420', '60·(t−1)+80·t=420', '420=80·t+60·(t−1)'],
      answerDisplay: '80·t + 60·(t−1) = 420',
      sim: { tab: 'motion', mode: 'opposite', S: 420, v1: 80, v2: 60, delay2: 1, stop1: 0 }
    },
    {
      badge: { kk: 'Қоспалар • Жемістерді кептіру', ru: 'Смеси • Сушка фруктов', en: 'Mixtures • Fruit Drying' },
      question: {
        kk: '80% суы бар 45 кг жаңа жүзімді кептіріп, 10% суы бар x кг мейіз алынды. Құрғақ зат инварианты бойынша теңдеу құрыңыз:',
        ru: 'Из 45 кг свежего винограда (80% воды) получили x кг изюма (10% воды). Составьте уравнение по инварианту сухого вещества:',
        en: '45 kg of fresh grapes (80% water) are dried into x kg of raisins (10% water). Build the dry-matter invariant equation:'
      },
      tokens: ['45·0.2', '=', 'x·0.9', '45·0.8', 'x·0.1', '+'],
      valid: ['45·0.2=x·0.9', 'x·0.9=45·0.2'],
      answerDisplay: '45·0.2 = x·0.9',
      sim: { tab: 'mixtures', view: 'drying', m1: 45, w1: 80, w2: 10 }
    },
    {
      badge: { kk: 'Құбырлар • Ағызумен толтыру', ru: 'Трубы • Наполнение со сливом', en: 'Pipes • Filling with Drain' },
      question: {
        kk: '1-құбыр хауызды 4 сағ, 2-құбыр 6 сағ толтырады, ал 3-құбыр 12 сағ босатады. Бірлескен толу уақыты T-ның теңдеуін құрыңыз:',
        ru: '1-я труба наполняет бассейн за 4 ч, 2-я за 6 ч, 3-я сливает за 12 ч. Составьте уравнение для общего времени T:',
        en: 'Pipe 1 fills a tank in 4 h, Pipe 2 in 6 h, and Pipe 3 drains it in 12 h. Build the equation for combined fill time T:'
      },
      tokens: ['1/4', '+', '1/6', '−', '1/12', '=', '1/T', '12'],
      valid: ['1/4+1/6−1/12=1/T', '1/6+1/4−1/12=1/T', '1/T=1/4+1/6−1/12', '1/T=1/6+1/4−1/12'],
      answerDisplay: '1/4 + 1/6 − 1/12 = 1/T',
      sim: { tab: 'pipes', t1: 4, t2: 6, drain: true, t3: 12 }
    },
    {
      badge: { kk: 'Орташа жылдамдық', ru: 'Средняя скорость', en: 'Average Speed' },
      question: {
        kk: 'Көлік жолдың жартысын 60 км/сағ, екінші жартысын 40 км/сағ жылдамдықпен өтті. Орташа жылдамдық v-ны табу формуласын құрыңыз:',
        ru: 'Машина проехала первую половину пути со скоростью 60 км/ч, вторую — 40 км/ч. Составьте формулу средней скорости v:',
        en: 'A car drove the first half of a trip at 60 km/h and the second half at 40 km/h. Build the formula for average speed v:'
      },
      tokens: ['v', '=', '2·60·40', '/', '(60+40)', '(60+40)/2', '+'],
      valid: ['v=2·60·40/(60+40)', '2·60·40/(60+40)=v'],
      answerDisplay: 'v = 2·60·40 / (60+40)',
      sim: { tab: 'motion', mode: 'average', S: 240, v1: 60, v2: 40, avgRatio: 50 }
    }
  ];

  const dd = { idx: 0, zoneTokens: [], bankTokens: [] };
  function loadDDTask(index, keepTokens = false) {
    dd.idx = index % DD_TASKS.length;
    const task = DD_TASKS[dd.idx];
    if (!keepTokens) {
      dd.zoneTokens = [];
      dd.bankTokens = [...task.tokens].sort(() => Math.random() - 0.5);
      $('#ddFeedback').classList.add('hidden');
    }
    $('#ddBadge').textContent = task.badge[curLang];
    $('#ddQuestion').textContent = task.question[curLang];
    renderDDBoard();
  }
  function renderDDBoard() {
    const dz = $('#ddDropzone'), bk = $('#ddBank');
    const isOp = (txt) => ['+', '−', '=', '/'].includes(txt);
    dz.innerHTML = dd.zoneTokens.length
      ? dd.zoneTokens.map((t, i) => `<button class="dd-token in-zone${isOp(t) ? ' op-token' : ''}" draggable="true" data-from="zone" data-idx="${i}">${t}</button>`).join('')
      : `<span class="dd-placeholder">${T().ddPh}</span>`;
    bk.innerHTML = dd.bankTokens.map((t, i) => `<button class="dd-token${isOp(t) ? ' op-token' : ''}" draggable="true" data-from="bank" data-idx="${i}">${t}</button>`).join('');
    $$('.dd-token').forEach((el) => {
      el.addEventListener('click', () => {
        SoundFX.click(); const from = el.dataset.from, i = Number(el.dataset.idx);
        if (from === 'bank') dd.zoneTokens.push(dd.bankTokens.splice(i, 1)[0]);
        else dd.bankTokens.push(dd.zoneTokens.splice(i, 1)[0]);
        renderDDBoard();
      });
      el.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', JSON.stringify({ from: el.dataset.from, idx: Number(el.dataset.idx) })));
    });
  }
  const dzEl = $('#ddDropzone'), bkEl = $('#ddBank');
  [dzEl, bkEl].forEach((zone) => {
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault(); zone.classList.remove('drag-over');
      try {
        const d = JSON.parse(e.dataTransfer.getData('text/plain'));
        if (zone === dzEl && d.from === 'bank') { dd.zoneTokens.push(dd.bankTokens.splice(d.idx, 1)[0]); SoundFX.click(); renderDDBoard(); }
        else if (zone === bkEl && d.from === 'zone') { dd.bankTokens.push(dd.zoneTokens.splice(d.idx, 1)[0]); SoundFX.click(); renderDDBoard(); }
      } catch {}
    });
  });
  $('#ddCheckBtn').addEventListener('click', () => {
    const task = DD_TASKS[dd.idx], assembled = dd.zoneTokens.join('').replace(/\s+/g, ''), fb = $('#ddFeedback');
    fb.classList.remove('hidden');
    if (task.valid.includes(assembled)) { SoundFX.correct(); fb.className = 'feedback-box ok'; fb.textContent = T().ddOk(task.answerDisplay); }
    else { SoundFX.wrong(); fb.className = 'feedback-box err'; fb.textContent = T().ddErr; }
  });
  $('#ddClearBtn').addEventListener('click', () => loadDDTask(dd.idx));
  $('#ddNewBtn').addEventListener('click', () => { SoundFX.click(); loadDDTask(dd.idx + 1); });
  $('#ddShowAnswerBtn').addEventListener('click', () => { const fb = $('#ddFeedback'); fb.className = 'feedback-box ok'; fb.classList.remove('hidden'); fb.textContent = T().ddShowTxt(DD_TASKS[dd.idx].answerDisplay); });
  $('#ddSimBtn').addEventListener('click', () => launchSimPayload(DD_TASKS[dd.idx].sim));

  /* Trainer State */
  const defaultStats = () => ({ total: 0, correct: 0, streak: 0, byCat: { motion: { t: 0, c: 0 }, mixtures: { t: 0, c: 0 }, pipes: { t: 0, c: 0 }, finance: { t: 0, c: 0 } } });
  const trainer = {
    category: 'all', currentSeed: null, solved: false,
    stats: (() => { try { const s = JSON.parse(localStorage.getItem('mm_stats_44')); return s && s.byCat ? s : defaultStats(); } catch { return defaultStats(); } })(),
    mistakes: (() => { try { return JSON.parse(localStorage.getItem('mm_mistakes_44')) || []; } catch { return []; } })()
  };

  function renderCurrentTrainerProblem() {
    if (!trainer.currentSeed) return;
    const p = renderProblemText(trainer.currentSeed, curLang);
    $('#trTypeBadge').textContent = p.badge; $('#trDiffBadge').textContent = p.diff;
    $('#trQuestion').textContent = p.question; $('#trUnit').textContent = p.unit;
    $('#trHintBox').innerHTML = p.hint; $('#trSolutionBox').innerHTML = p.solution;
  }

  function updateTrainerUI() {
    const L = T(), { total, correct, streak } = trainer.stats;
    $('#trTotal').textContent = total; $('#trCorrect').textContent = correct;
    $('#trAccuracy').textContent = total ? `${Math.round((correct / total) * 100)}%` : '0%';
    $('#trStreak').textContent = `${streak} 🔥`; $('#trMistakeCount').textContent = trainer.mistakes.length;
    localStorage.setItem('mm_stats_44', JSON.stringify(trainer.stats));
    localStorage.setItem('mm_mistakes_44', JSON.stringify(trainer.mistakes));

    $('#mistakesList').innerHTML = trainer.mistakes.length
      ? trainer.mistakes.map((m, i) => {
          const txt = m.sub ? renderProblemText(m, curLang) : m;
          return `<div class="mistake-item"><span class="pill pill-rose">${txt.badge}</span><p>${txt.question}</p><button class="btn btn-accent btn-sm" data-msim="${i}">${L.btnToSim}</button></div>`;
        }).join('')
      : `<p class="small-muted" style="text-align:center;padding:16px;">${L.mistakesEmpty}</p>`;
    $$('[data-msim]').forEach((b) => b.addEventListener('click', () => launchSimPayload(trainer.mistakes[Number(b.dataset.msim)].simPayload)));

    const cats = [{ k: 'motion', n: L.catMotion, c: 'var(--cyan)' }, { k: 'mixtures', n: L.catMix, c: 'var(--emerald)' }, { k: 'pipes', n: L.catPipes, c: 'var(--purple)' }, { k: 'finance', n: L.catFin, c: 'var(--amber)' }];
    $('#diagBarsContainer').innerHTML = cats.map((it) => {
      const b = trainer.stats.byCat[it.k] || { t: 0, c: 0 }, pct = b.t ? Math.round((b.c / b.t) * 100) : 0;
      return `<div class="diag-row"><div class="diag-head"><span>${it.n}</span><span class="mono-val">${b.c}/${b.t} (${pct}%)</span></div><div class="diag-track"><div class="diag-fill" style="width:${pct}%;background:${it.c}"></div></div></div>`;
    }).join('');
    $('#diagAdviceBox').textContent = total === 0 ? L.diagEmpty : L.diagSummary(Math.round((correct / total) * 100));
  }

  function loadProblem() {
    trainer.currentSeed = createProblemSeed(trainer.category); trainer.solved = false;
    $('#trAnswerInput').value = ''; $('#trFeedback').classList.add('hidden'); $('#trHintBox').classList.add('hidden'); $('#trSolutionBox').classList.add('hidden');
    renderCurrentTrainerProblem();
  }
  function checkTrainer() {
    if (!trainer.currentSeed) return;
    const val = parseFloat($('#trAnswerInput').value.trim().replace(/\s+/g, '').replace(',', '.'));
    if (Number.isNaN(val)) return;
    const ok = Math.abs(val - trainer.currentSeed.answer) <= (trainer.currentSeed.cat === 'finance' ? 5 : 0.1);
    if (!trainer.solved) {
      trainer.stats.total++; const b = trainer.stats.byCat[trainer.currentSeed.cat]; if (b) b.t++;
      if (ok) { trainer.stats.correct++; trainer.stats.streak++; if (b) b.c++; }
      else { trainer.stats.streak = 0; trainer.mistakes.unshift(trainer.currentSeed); }
      trainer.solved = true; updateTrainerUI();
    }
    const p = renderProblemText(trainer.currentSeed, curLang), fb = $('#trFeedback');
    fb.classList.remove('hidden');
    if (ok) { SoundFX.correct(); fb.className = 'feedback-box ok'; fb.textContent = T().trOk(trainer.currentSeed.answer, p.unit); }
    else { SoundFX.wrong(); fb.className = 'feedback-box err'; fb.textContent = T().trErr(trainer.currentSeed.answer, p.unit); }
  }

  $$('#trSubTabs .mode-btn').forEach((b) => b.addEventListener('click', () => {
    SoundFX.click(); $$('#trSubTabs .mode-btn').forEach((x) => x.classList.remove('active')); b.classList.add('active');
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
  $('#trHintBtn').addEventListener('click', () => $('#trHintBox').classList.toggle('hidden'));
  $('#trSolutionBtn').addEventListener('click', () => $('#trSolutionBox').classList.toggle('hidden'));
  $('#trVisualizeBtn').addEventListener('click', () => launchSimPayload(trainer.currentSeed?.simPayload));
  $('#clearMistakesBtn').addEventListener('click', () => { trainer.mistakes = []; updateTrainerUI(); });
  $('#resetStatsBtn').addEventListener('click', () => { trainer.stats = defaultStats(); updateTrainerUI(); });

  /* =========================================================
     6-МОДУЛЬ: TRILINGUAL EXAM GENERATOR (PDF)
     ========================================================= */
  let examSeeds = [];
  let examPlain = '';
  let examCustomEdited = false;

  function regenerateExamSeeds() {
    const vc = Number($('#exVariants').value), pc = Number($('#exPerVariant').value);
    const topics = [];
    if ($('#exTopicMotion').checked) topics.push('motion');
    if ($('#exTopicTrain').checked) topics.push('train');
    if ($('#exTopicMix').checked) topics.push('mixtures');
    if ($('#exTopicPipes').checked) topics.push('pipes');
    if ($('#exTopicFinance').checked) topics.push('finance');
    if (!topics.length) topics.push('motion');
    examSeeds = [];
    for (let v = 1; v <= vc; v++) {
      examSeeds.push(Array.from({ length: pc }, (_, i) => createProblemSeed(topics[(v + i - 1) % topics.length])));
    }
    renderExamSheet();
  }

  function renderExamSheet() {
    const L = T();
    const school = $('#exSchool').value || L.exDefSchool;
    const title = $('#exTitle').value || L.exDefTitle;
    const cls = $('#exClass').value || L.exDefClass;
    const vc = examSeeds.length, pc = vc ? examSeeds[0].length : Number($('#exPerVariant').value), sep = $('#exSeparateKeys').checked;
    $('#exVariantsVal').textContent = vc; $('#exPerVariantVal').textContent = pc;
    $('#examSummaryTag').textContent = `${vc * pc} ${L.exTaskWord}`;

    examPlain = `${school}\n${title} (${cls})\n\n`;
    const cardsHtml = examSeeds.map((seeds, idx) => {
      const rendered = seeds.map((s) => renderProblemText(s, curLang));
      examPlain += `--- ${idx + 1}-${L.exVarLabel} ---\n` + rendered.map((p, i) => `${i + 1}. ${p.question}`).join('\n') + '\n\n';
      return `<div class="exam-variant-card"><div class="exam-variant-head"><span>${idx + 1}-${L.exVarLabel}</span><span>${L.exStudent}</span></div><ol>${rendered.map((p) => `<li>${p.question}</li>`).join('')}</ol></div>`;
    }).join('');

    const keysRows = examSeeds.map((seeds, idx) => `<tr><td>${idx + 1}</td>${seeds.map((s) => `<td>${s.answer} ${renderProblemText(s, curLang).unit}</td>`).join('')}</tr>`).join('');
    $('#examPreviewSheet').innerHTML = `
      <div class="exam-doc-header"><p>${school}</p><h3>${title}</h3><p>${cls} • MathModel KZ v4.4</p></div>
      ${cardsHtml}
      <div class="exam-keys-section ${sep ? 'page-break' : ''}"><h3 style="text-align:center;">${L.exKeyTitle}</h3><table class="keys-table"><thead><tr><th>№</th>${Array.from({ length: pc }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr></thead><tbody>${keysRows}</tbody></table></div>`;
  }

  ['#exSchool', '#exTitle', '#exClass'].forEach((s) => $(s).addEventListener('input', () => { examCustomEdited = true; renderExamSheet(); }));
  ['#exVariants', '#exPerVariant', '#exTopicMotion', '#exTopicTrain', '#exTopicMix', '#exTopicPipes', '#exTopicFinance'].forEach((s) => $(s).addEventListener('input', regenerateExamSeeds));
  $('#exSeparateKeys').addEventListener('change', renderExamSheet);
  $('#exGenerateBtn').addEventListener('click', () => { SoundFX.click(); regenerateExamSeeds(); });
  $('#exPrintBtn').addEventListener('click', () => window.print());
  $('#exCopyBtn').addEventListener('click', async () => { try { await navigator.clipboard.writeText(examPlain); showToast(T().toastCopied); } catch {} });

  /* =========================================================
     FORMULAS MODAL (TRILINGUAL)
     ========================================================= */
  function renderFormulasModal() {
    const fData = {
      kk: [
        { cls: 'text-cyan', t: '1. Қозғалыс & Орташа v', items: ['Қарама-қарсы: <code>t = S / (v₁ + v₂)</code>', 'Кешігу Δt: <code>v₁·t + v₂·(t − Δt) = S</code>', 'Орташа v: <code>v_орт = (S₁ + S₂) / (t₁ + t₂)</code>', 'Тең жарты жол: <code>v_орт = 2v₁v₂ / (v₁ + v₂)</code>', 'Пойыз & көпір: <code>t = (L_п + L_к) / (v ÷ 3.6)</code>'] },
        { cls: 'text-emerald', t: '2. Қоспалар & Кептіру', items: ['Араластыру: <code>ω = (m₁p₁ + m₂p₂) / (m₁ + m₂)</code>', 'Пирсон: <code>m₁ : m₂ = |p₂ − p| : |p₁ − p|</code>', 'Буландыру: <code>ω = m₀p₀ / (m₀ − Δm)</code>', 'Жеміс кептіру: <code>m₁(100 − w₁) = m₂(100 − w₂)</code>'] },
        { cls: 'text-purple', t: '3. Құбырлар & Жұмыс', items: ['Өнімділік: <code>P = 1 / T</code>', 'Бірге толтыру: <code>1/T = 1/T₁ + 1/T₂</code>', 'Ағызумен: <code>1/T = 1/T₁ + 1/T₂ − 1/T₃</code>'] },
        { cls: 'text-amber', t: '4. Қаржы (PISA)', items: ['Жай пайыз: <code>A = P·(1 + r·n)</code>', 'Күрделі пайыз: <code>A = P·(1 + r/k)^(k·n)</code>', 'Капитализация Δ: <code>Δ = A_күр − A_жай</code>'] }
      ],
      ru: [
        { cls: 'text-cyan', t: '1. Движение и Средняя v', items: ['Встречное: <code>t = S / (v₁ + v₂)</code>', 'Задержка Δt: <code>v₁·t + v₂·(t − Δt) = S</code>', 'Средняя v: <code>v_ср = (S₁ + S₂) / (t₁ + t₂)</code>', 'Половины пути: <code>v_ср = 2v₁v₂ / (v₁ + v₂)</code>', 'Поезд и мост: <code>t = (L_п + L_м) / (v ÷ 3.6)</code>'] },
        { cls: 'text-emerald', t: '2. Смеси и Сушка', items: ['Смешивание: <code>ω = (m₁p₁ + m₂p₂) / (m₁ + m₂)</code>', 'Пирсон: <code>m₁ : m₂ = |p₂ − p| : |p₁ − p|</code>', 'Выпаривание: <code>ω = m₀p₀ / (m₀ − Δm)</code>', 'Сушка фруктов: <code>m₁(100 − w₁) = m₂(100 − w₂)</code>'] },
        { cls: 'text-purple', t: '3. Трубы и Работа', items: ['Производительность: <code>P = 1 / T</code>', 'Вместе: <code>1/T = 1/T₁ + 1/T₂</code>', 'Со сливом: <code>1/T = 1/T₁ + 1/T₂ − 1/T₃</code>'] },
        { cls: 'text-amber', t: '4. Финансы (PISA)', items: ['Простые %: <code>A = P·(1 + r·n)</code>', 'Сложные %: <code>A = P·(1 + r/k)^(k·n)</code>', 'Выигрыш Δ: <code>Δ = A_слож − A_прост</code>'] }
      ],
      en: [
        { cls: 'text-cyan', t: '1. Motion & Average Speed', items: ['Opposite: <code>t = S / (v₁ + v₂)</code>', 'Delay Δt: <code>v₁·t + v₂·(t − Δt) = S</code>', 'Average speed: <code>v_avg = (S₁ + S₂) / (t₁ + t₂)</code>', 'Equal halves: <code>v_avg = 2v₁v₂ / (v₁ + v₂)</code>', 'Train & bridge: <code>t = (L_t + L_b) / (v ÷ 3.6)</code>'] },
        { cls: 'text-emerald', t: '2. Mixtures & Drying', items: ['Blending: <code>ω = (m₁p₁ + m₂p₂) / (m₁ + m₂)</code>', 'Pearson: <code>m₁ : m₂ = |p₂ − p| : |p₁ − p|</code>', 'Evaporation: <code>ω = m₀p₀ / (m₀ − Δm)</code>', 'Fruit drying: <code>m₁(100 − w₁) = m₂(100 − w₂)</code>'] },
        { cls: 'text-purple', t: '3. Pipes & Work Rates', items: ['Hourly rate: <code>P = 1 / T</code>', 'Combined fill: <code>1/T = 1/T₁ + 1/T₂</code>', 'With drain: <code>1/T = 1/T₁ + 1/T₂ − 1/T₃</code>'] },
        { cls: 'text-amber', t: '4. Finance (PISA)', items: ['Simple: <code>A = P·(1 + r·n)</code>', 'Compound: <code>A = P·(1 + r/k)^(k·n)</code>', 'Gain Δ: <code>Δ = A_comp − A_simple</code>'] }
      ]
    };
    $('#formulasGrid').innerHTML = fData[curLang].map((c) => `<div class="formula-card"><h3 class="${c.cls}">${c.t}</h3><ul>${c.items.map((it) => `<li>${it}</li>`).join('')}</ul></div>`).join('');
  }

  /* =========================================================
     SMART PARSER + VOICE INPUT (TRILINGUAL)
     ========================================================= */
  const PARSE_SAMPLES = {
    kk: [
      'Арақашықтығы 480 км екі қаладан қарама-қарсы 70 км/сағ және 50 км/сағ жылдамдықпен екі көлік шықты.',
      'Ұзындығы 200 м пойыз 72 км/сағ жылдамдықпен 400 м көпірден неше секундта өтеді?',
      'Автокөлік жолдың бірінші жартысын 60 км/сағ, екінші жартысын 40 км/сағ жылдамдықпен өтті. Орташа жылдамдық қанша?',
      'Жаңа жиналған 45 кг жүзімде 80% су бар. Оны кептіріп 10% суы бар мейіз алса неше кг мейіз шығады?',
      '15%-дық 200 г ерітіндіге 40%-дық 300 г ерітінді қосылды.',
      '1-құбыр 6 сағ, 2-құбыр 3 сағ толтырады, 3-құбыр 12 сағ босатады.',
      'Банкке 15% күрделі пайызбен 1000000 теңге 8 жылға салынды.'
    ],
    ru: [
      'Из двух городов на расстоянии 480 км навстречу выехали две машины со скоростями 70 км/ч и 50 км/ч.',
      'Поезд длиной 200 м движется со скоростью 72 км/ч и проходит мост длиной 400 м.',
      'Автомобиль проехал первую половину пути со скоростью 60 км/ч, вторую — 40 км/ч. Найдите среднюю скорость.',
      'В 45 кг свежего винограда 80% воды. Сколько кг изюма (10% воды) получится после сушки?',
      'К 200 г 15%-го раствора добавили 300 г 40%-го раствора.',
      '1-я труба наполняет бассейн за 6 ч, 2-я за 3 ч, 3-я сливает за 12 ч.',
      'В банк положено 1000000 тенге под 15% годовых на 8 лет.'
    ],
    en: [
      'Two cars depart from cities 480 km apart toward each other at 70 km/h and 50 km/h.',
      'A 200 m train moving at 72 km/h crosses a 400 m bridge.',
      'A car drives the first half at 60 km/h and the second half at 40 km/h. Find the average speed.',
      '45 kg of fresh grapes contain 80% water. How many kg of raisins with 10% water remain after drying?',
      'Mix 200 g of a 15% solution with 300 g of a 40% solution.',
      'Pipe 1 fills a tank in 6 h, pipe 2 in 3 h, and pipe 3 drains it in 12 h.',
      'Deposit 1000000 at 15% compound interest in a bank for 8 years.'
    ]
  };
  let parsedPayload = null;

  function parseWordProblem(text) {
    const L = T(), low = text.toLowerCase();
    const nums = (text.replace(/(\d)\s+(?=\d{3}\b)/g, '$1').match(/\d+(?:[.,]\d+)?/g) || []).map((s) => parseFloat(s.replace(',', '.')));
    if (nums.length < 2) return { ok: false, msg: L.parseNeedNums };

    if (/орташа|средн|average|жартыс|half/.test(low)) {
      const v1 = nums[0] || 60, v2 = nums[1] || 40;
      return { ok: true, label: L.mAverage, summary: `v₁=${v1} ${L.uKmh}, v₂=${v2} ${L.uKmh}`, payload: { tab: 'motion', mode: 'average', S: 240, v1, v2, avgRatio: 50 } };
    }
    if (/жүзім|мейіз|кептір|виноград|изюм|суш|grape|raisin|dry/.test(low) && nums.length >= 3) {
      const pcts = [...text.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)].map((m) => parseFloat(m[1].replace(',', '.')));
      const w1 = pcts[0] ?? 80, w2 = pcts[1] ?? 10, m1 = nums.find((n) => n !== w1 && n !== w2) || 45;
      return { ok: true, label: L.mixDrying, summary: `m₁=${m1} ${L.uKg}, w₁=${w1}%, w₂=${w2}%`, payload: { tab: 'mixtures', view: 'drying', m1, w1, w2 } };
    }
    if (/пойыз|көпір|поезд|мост|train|bridge/.test(low) && nums.length >= 3) {
      return { ok: true, label: L.mTrain, summary: `L₁=${nums[0]} ${L.uM}, v=${nums[1]} ${L.uKmh}, L₂=${nums[2]} ${L.uM}`, payload: { tab: 'motion', mode: 'train', S: nums[2], v1: nums[1], v2: nums[0] } };
    }
    if (/банк|депозит|теңге|тенге|deposit|bank/.test(low) && nums.length >= 3) {
      const P = Math.max(...nums), sm = nums.filter((n) => n !== P);
      return { ok: true, label: `${L.navFinance} (PISA)`, summary: `P=${fmtMoney(P)}, r=${sm[0]}%, n=${sm[1]} ${L.uYr}`, payload: { tab: 'finance', principal: P, rate: sm[0] || 14, years: Math.min(25, sm[1] || 5), freq: 12, monthly: 0 } };
    }
    if (/ерітінді|қоспа|раствор|смес|mixture|solution|%/.test(low) && nums.length >= 4) {
      const pcts = [...text.matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)].map((m) => parseFloat(m[1].replace(',', '.')));
      const rest = nums.filter((n) => !pcts.includes(n));
      const p1 = pcts[0] ?? nums[0], p2 = pcts[1] ?? nums[2], m1 = rest[0] ?? nums[1], m2 = rest[1] ?? nums[3];
      return { ok: true, label: L.navMixtures, summary: `${m1}${L.uG}(${p1}%) + ${m2}${L.uG}(${p2}%)`, payload: { tab: 'mixtures', view: 'blend', p1, m1, p2, m2 } };
    }
    if (/құбыр|хауыз|труб|бассейн|pipe|tank/.test(low)) {
      return { ok: true, label: L.navPipes, summary: `T₁=${nums[0]} ${L.uH}, T₂=${nums[1]} ${L.uH}`, payload: { tab: 'pipes', t1: Math.round(nums[0]), t2: Math.round(nums[1]), drain: nums.length >= 3, t3: Math.round(nums[2] || 12) } };
    }
    if (nums.length >= 3) {
      const S = Math.max(...nums), rest = nums.filter((n) => n !== S);
      return { ok: true, label: L.navMotion, summary: `S=${S} ${L.uKm}, v₁=${rest[0]}, v₂=${rest[1]}`, payload: { tab: 'motion', mode: /қуып|догон|catch/.test(low) ? 'catchup' : 'opposite', S, v1: rest[0] || 70, v2: rest[1] || 50 } };
    }
    return { ok: false, msg: L.parseUnclear };
  }

  $$('[data-parse-sample]').forEach((b) => b.addEventListener('click', () => { $('#parserInput').value = PARSE_SAMPLES[curLang][Number(b.dataset.parseSample)]; $('#parserAnalyzeBtn').click(); }));
  $('#parserAnalyzeBtn').addEventListener('click', () => {
    const r = parseWordProblem($('#parserInput').value), box = $('#parserResultBox'), lb = $('#parserLaunchBtn');
    box.classList.remove('hidden', 'warn');
    if (!r.ok) { parsedPayload = null; box.classList.add('warn'); box.textContent = `⚠ ${r.msg}`; lb.classList.add('hidden'); SoundFX.wrong(); }
    else { parsedPayload = r.payload; box.innerHTML = `<strong>✓ ${r.label}:</strong> ${r.summary}`; lb.classList.remove('hidden'); SoundFX.correct(); }
  });
  $('#parserLaunchBtn').addEventListener('click', () => { if (!parsedPayload) return; closeModal('parserModal'); launchSimPayload(parsedPayload); });

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognizer = null, isListening = false;
  $('#voiceInputBtn').addEventListener('click', () => {
    if (!SpeechRec) { showToast(T().toastNoVoice); return; }
    if (isListening && recognizer) { recognizer.stop(); return; }
    recognizer = new SpeechRec();
    recognizer.lang = curLang === 'kk' ? 'kk-KZ' : (curLang === 'ru' ? 'ru-RU' : 'en-US');
    recognizer.interimResults = true; recognizer.continuous = false;
    const btn = $('#voiceInputBtn'), txt = $('#voiceBtnText');
    recognizer.onstart = () => { isListening = true; btn.classList.add('listening'); txt.textContent = T().btnVoiceListening; };
    recognizer.onresult = (e) => {
      $('#parserInput').value = Array.from(e.results).map((r) => r[0].transcript).join('');
      if (e.results[e.results.length - 1].isFinal) $('#parserAnalyzeBtn').click();
    };
    recognizer.onerror = () => showToast(T().toastMicErr);
    recognizer.onend = () => { isListening = false; btn.classList.remove('listening'); txt.textContent = T().btnVoice; };
    recognizer.start();
  });

  $('#shareBtn').addEventListener('click', () => {
    const p = new URLSearchParams(); p.set('t', activeTab);
    if (activeTab === 'motion') { p.set('m', motion.mode); p.set('s', motion.S); p.set('a', motion.v1); p.set('b', motion.v2); }
    const url = `${window.location.href.split('?')[0].split('#')[0]}?${p.toString()}`;
    $('#shareSummary').textContent = `MathModel KZ v4.4 • ${activeTab.toUpperCase()}`;
    $('#shareUrlInput').value = url;
    QRGen.drawToCanvas($('#qrCanvas'), url);
    openModal('shareModal');
  });
  $('#copyUrlBtn').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#shareUrlInput').value); showToast(T().toastLinkCopied); } catch {} });

  /* =========================================================
     APPLY LANGUAGE (100% FULL UPDATE)
     ========================================================= */
  function applyLang(lang) {
    curLang = I18N[lang] ? lang : 'kk';
    localStorage.setItem('mathmodel_lang', curLang);
    document.documentElement.lang = curLang;
    document.title = T().pageTitle;
    $$('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === curLang));
    const dict = T();
    $$('[data-i18n]').forEach((el) => { const k = el.dataset.i18n; if (typeof dict[k] === 'string') el.textContent = dict[k]; });
    $$('[data-i18n-title]').forEach((el) => { const k = el.dataset.i18nTitle; if (typeof dict[k] === 'string') el.title = dict[k]; });

    $('#authorInitials').textContent = dict.authorInitials;
    $('#trAnswerInput').placeholder = dict.ansPh;
    $('#parserInput').placeholder = dict.parserPh;
    if (!examCustomEdited) {
      $('#exSchool').value = dict.exDefSchool;
      $('#exTitle').value = dict.exDefTitle;
      $('#exClass').value = dict.exDefClass;
    }

    setMotionPlay(motion.playing);
    renderFormulasModal();
    renderCurrentTrainerProblem();
    loadDDTask(dd.idx, true);
    updateTrainerUI();
    renderExamSheet();
    renderAllStatic();
  }

  $$('.lang-btn').forEach((btn) => btn.addEventListener('click', () => { SoundFX.click(); applyLang(btn.dataset.lang); }));

  /* =========================================================
     60 FPS MAIN LOOP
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
        if (pipe.fill >= 1) { pipe.playing = false; SoundFX.full(); renderPipe(); }
        $('#pipeFillReadout').textContent = `${fmt(pipe.fill * 100, 1)}% • ${fmt(pipe.elapsed)} ${T().uH}`;
      }
      drawPipeCanvas();
    }
    requestAnimationFrame(loop);
  }

  function renderAllStatic() {
    renderMotion(); renderMixture(); renderPearson(); renderEvap(); renderDrying(); renderPipe(); renderFinance();
  }
  window.addEventListener('resize', () => { renderAllStatic(); if (marker.active) resizeMarker(); });

  // Init
  configureMotionSlidersForMode(motion.mode);
  loadProblem();
  loadDDTask(0);
  regenerateExamSeeds();
  applyLang(curLang);
  requestAnimationFrame(loop);
})();
