// Структура страницы. Факты: manas.edu.kg/ru/about_manas/ktmu_at_a_glance и /contacts.
const L = (ru, kg, tr, en) => ({ ru, kg, tr, en });
export const site = (lang, path) => `/${lang}/${path}`;

export const faculties = [
  ['eng', 'mf', L('Инженерный', 'Инженердик', 'Mühendislik', 'Engineering'), '49 27 81'],
  ['comm', 'ilef', L('Коммуникации', 'Коммуникация', 'İletişim', 'Communication'), '49 27 63'],
  ['hum', 'ef', L('Гуманитарный', 'Гуманитардык', 'Edebiyat', 'Humanities'), '49 27 63'],
  ['econ', 'iibf', L('Экономики и управления', 'Экономика жана башкаруу', 'İktisadi ve İdari Bilimler', 'Economics and Administrative Sciences'), '49 27 63'],
  ['sci', 'fenf', L('Естественных наук', 'Табигый илимдер', 'Fen', 'Sciences'), '49 27 81'],
  ['art', 'gsf', L('Искусств', 'Көркөм өнөр', 'Güzel Sanatlar', 'Fine Arts'), '49 27 82'],
  ['theo', 'ilhf', L('Теологии', 'Теология', 'İlahiyat', 'Theology'), '49 27 63'],
  ['sport', 'sporf', L('Спортивных наук', 'Спорт илимдери', 'Spor Bilimleri', 'Sport Sciences'), '49 27 63'],
  ['med', 'tf', L('Медицинский', 'Медицина', 'Tıp', 'Medicine'), null],
  ['tour', 'turf', L('Туризма', 'Туризм', 'Turizm', 'Tourism'), '49 27 82'],
  ['vet', 'vetf', L('Ветеринарный', 'Ветеринария', 'Veteriner', 'Veterinary Medicine'), '49 27 82'],
  ['agri', 'zf', L('Сельскохозяйственный', 'Айыл чарба', 'Ziraat', 'Agriculture'), '49 27 82']
].map(([icon, sub, name, phone]) => ({ icon, name, phone, sub, url: (l) => `/${l}/f/${sub}` }));

export const schools = [
  [L('Институт послевузовского образования', 'ЖОЖдон кийинки билим берүү институту', 'Lisansüstü Eğitim Enstitüsü', 'Institute of Graduate Studies'), (l) => `http://lee.manas.edu.kg/${l}`],
  [L('Высшая школа иностранных языков', 'Чет тилдер жогорку мектеби', 'Yabancı Diller Yüksekokulu', 'High School of Foreign Languages'), (l) => `/${l}/f/ydyo`],
  [L('Профессиональный колледж', 'Кесиптик колледж', 'Meslek Yüksekokulu', 'Vocational College'), (l) => `/${l}/f/myo`]
];

// s — студенту, a — поступающему, w — сотруднику
export const services = [
  ['clock', 's w', L('Расписание', 'Сабактардын планы', 'Ders Planı', 'Timetable'), () => 'http://timetable.manas.edu.kg/'],
  ['key', 's', L('OBİS', 'OBİS', 'OBİS', 'OBİS'), () => 'http://obis.manas.edu.kg/'],
  ['cal', 's a w', L('Академический календарь', 'Академиялык календарь', 'Akademik Takvim', 'Academic Calendar'), (l) => `https://oidb.manas.edu.kg/${l}/sayfa/21`],
  ['books', 's w', L('Библиотека', 'Китепкана', 'Kütüphane', 'Library'), () => 'http://library.manas.edu.kg/index.php/tr/'],
  ['screen', 's w', L('Онлайн-уроки', 'Дистанттык окутуу', 'Uzaktan Eğitim', 'Distance Education'), (l) => `https://eders.manas.edu.kg/?lang=${l === 'kg' ? 'ky' : l}`],
  ['mail', 's w', L('Э-почта', 'Э-куржун', 'E-posta', 'Email'), () => 'http://mail.google.com/a/manas.edu.kg'],
  ['pencil', 'a', L('Регистрация на экзамен', 'Сынакка катталуу', 'Sınav Kaydı', 'Exam Registration'), () => 'https://abiturient.manas.edu.kg/'],
  ['globe', 's a', L('Международный отдел', 'Тышкы байланыштар', 'Dış İlişkiler', 'International Affairs'), (l) => `https://iro.manas.edu.kg/${l}`],
  ['cap', 's', L('Студенческий отдел', 'Студенттер бөлүмү', 'Öğrenci İşleri', 'Student Affairs'), (l) => `https://oidb.manas.edu.kg/${l}`],
  ['bowl', 's w', L('Питание', 'Тамактануу', 'Beslenme', 'Food Services'), (l) => site(l, 'students/food-services')],
  ['med', 's w', L('Медцентр', 'Ден соолук', 'Sağlık', 'Health'), (l) => `https://medcenter.manas.edu.kg/${l}`],
  ['tour', 's', L('Карьера', 'Карьера', 'Kariyer', 'Career'), () => 'https://kariyer.manas.edu.kg'],
  ['comm', 's w', L('Словарь', 'Сөздүк', 'Sözlük', 'Dictionary'), () => 'http://sozduk.manas.edu.kg/'],
  ['hum', 'w', L('Журналы', 'Журналдар', 'Dergiler', 'Journals'), () => 'http://journals.manas.edu.kg/'],
  ['chart', 'a', L('Статистика', 'Статистика', 'İstatistik', 'Statistics'), (l) => site(l, 'about_manas/ktmu_at_a_glance')],
  ['cal', 's w', L('Мероприятия', 'Иш-чаралар', 'Etkinlikler', 'Events'), (l) => site(l, 'event')],
  ['people', 'w', L('Комиссии', 'Комиссиялар', 'Komisyonlar', 'Committees'), (l) => `https://komisyonlar.manas.edu.kg/?lang=${l}`],
  ['key', 'w', L('MABİS', 'MABİS', 'MABİS', 'MABİS'), () => 'http://mabis.manas.edu.kg/'],
].map(([icon, who, name, url]) => ({ icon, who, name, url }));

export const admission = [
  { icon: 'cap', name: L('После школы', 'Мектептен кийин', 'Lise sonrası', 'After school'), big: '44', unit: L('программы бакалавриата', 'бакалавр программасы', 'lisans programı', 'undergraduate programmes'),
    links: [[L('Зарегистрироваться на экзамен', 'Сынакка катталуу', 'Sınava kaydol', 'Register for the exam'), () => 'https://abiturient.manas.edu.kg/'], [L('Условия приёма', 'Кабыл алуу шарттары', 'Kabul koşulları', 'Admission rules'), () => 'https://exams.manas.edu.kg/']] },
  { icon: 'sci', name: L('В магистратуру или PhD', 'Магистратурага же PhDге', 'Yüksek lisans veya doktora', 'Master’s or PhD'), big: '27 + 17', unit: L('программ магистратуры и докторантуры', 'магистратура жана докторантура программасы', 'yüksek lisans ve doktora programı', 'master’s and PhD programmes'),
    links: [[L('Подать документы', 'Документ тапшыруу', 'Başvuru yap', 'Apply'), (l) => `https://lee.manas.edu.kg/${l}/apply`]] },
  { icon: 'eng', name: L('В колледж', 'Колледжге', 'Meslek yüksekokuluna', 'Vocational college'), big: '10', unit: L('программ среднего профобразования', 'кесиптик орто билим программасы', 'ön lisans programı', 'vocational programmes'),
    links: [[L('Сайт колледжа', 'Колледждин сайты', 'Yüksekokul sitesi', 'College website'), (l) => `/${l}/f/myo`]] },
  { icon: 'globe', name: L('Из другой страны', 'Башка өлкөдөн', 'Yurt dışından', 'From another country'), big: '840', unit: L('иностранных студентов уже учатся здесь', 'чет өлкөлүк студент бул жерде окуйт', 'uluslararası öğrenci burada okuyor', 'international students already study here'),
    links: [[L('Международным студентам', 'Эл аралык студенттерге', 'Uluslararası öğrenciler', 'International students'), (l) => `https://iro.manas.edu.kg/${l}/students`]] }
];

export const spots = {
  dorm: { name: L('Общежитие', 'Жатакана', 'Yurt', 'Dormitory'), fact: L('1450 мест: для быта, отдыха, учёбы и досуга.', '1450 орун: жашоо, эс алуу жана окуу үчүн.', '1450 kişilik modern öğrenci yurtları.', '1,450 places for living, rest and study.'), path: 'students/students-dormitory' },
  library: { name: L('Библиотека', 'Китепкана', 'Kütüphane', 'Library'), fact: L('3 библиотеки, 6 читальных залов, более 98 000 книг и 70 электронных баз.', '3 китепкана, 6 окуу залы, 98 000ден ашык китеп жана 70 электрондук база.', '3 kütüphane, 6 okuma salonu, 98.000’den fazla kitap ve 70 veri tabanı.', '3 libraries, 6 reading halls, over 98,000 books and 70 databases.'), path: 'students/libraries' },
  food: { name: L('Столовая', 'Ашкана', 'Yemekhane', 'Dining hall'), fact: L('1092 места для студентов. Одно питание стоит 80 сомов, работают 12 буфетов.', 'Студенттер үчүн 1092 орун. Бир маал тамак 80 сом, 12 буфет иштейт.', 'Öğrenciler için 1092 kişilik yer. Bir öğün 80 som, 12 kantin var.', '1,092 student seats. A meal costs 80 som, plus 12 canteens.'), path: 'students/food-services' },
  med: { name: L('Медцентр', 'Медборбор', 'Sağlık merkezi', 'Health centre'), fact: L('Работает круглосуточно, без выходных: 6 врачей и 8 медсестёр.', 'Күнү-түнү, дем алышсыз иштейт: 6 дарыгер жана 8 медайым.', '7 gün 24 saat açık: 6 doktor ve 8 hemşire.', 'Open 24 hours a day, 7 days a week, with 6 doctors and 8 nurses.'), path: 'students/healthcare-center' },
  sport: { name: L('Спорт', 'Спорт', 'Spor', 'Sports'), fact: L('Крытый комплекс 3180 м², 2 футбольных поля, теннисный корт, залы дзюдо, самбо и таэквондо.', '3180 м² жабык комплекс, 2 футбол талаасы, теннис корту, дзюдо, самбо жана таэквондо залдары.', '3180 m² kapalı salon, 2 futbol sahası, tenis kortu, judo, sambo ve tekvando salonları.', 'A 3,180 m² indoor complex, 2 football pitches, a tennis court, judo, sambo and taekwondo halls.'), path: 'students/sport-social' },
  clubs: { name: L('Клубы', 'Клубдар', 'Kulüpler', 'Clubs'), fact: L('44 студенческих клуба: фотография, горный туризм, поэзия, кулинария, экология и другие.', '44 студенттик клуб: фотография, тоо туризми, поэзия, ашпозчулук, экология жана башкалар.', '44 öğrenci kulübü: fotoğraf, dağcılık, şiir, mutfak, ekoloji ve daha fazlası.', '44 student clubs: photography, mountain tourism, poetry, cooking, ecology and more.'), path: 'students/clubs' }
};

export const people = [
  [3952, L('бакалавриат', 'бакалавр', 'lisans', 'undergraduate'), 'red'], [1432, L('языковая подготовка', 'тил даярдоо курсу', 'dil hazırlık', 'language preparatory'), 'navy'],
  [326, L('колледж', 'колледж', 'ön lisans', 'vocational college'), 'sun'], [316, L('магистратура', 'магистратура', 'yüksek lisans', 'master’s'), 'sky'], [105, L('докторантура', 'докторантура', 'doktora', 'PhD'), 'leaf']
];

export const ui = {
  ru: { prevPhoto: 'Предыдущее фото', nextPhoto: 'Следующее фото', home: 'Главная', fMenu: 'Меню факультета', section: 'В этом разделе', photos: 'Фотографии', empty: 'На этой странице пока нет текста.', source: 'Оригинал на manas.edu.kg', pPrev: 'Новее', pNext: 'Раньше', pageOf: (a, b) => `Страница ${a} из ${b}`, nf: 'Такой страницы нет', nfText: 'Возможно, её удалили или перенесли. Попробуйте поиск или вернитесь на главную.', down: 'Страница временно недоступна', downText: 'Сайт университета не ответил. Обновите страницу через минуту.', toHome: 'На главную', upcoming: 'События месяца', noEvents: 'В этом месяце событий нет.', mPrev: 'Предыдущий месяц', mNext: 'Следующий месяц', today: 'Сегодня', allList: 'Все объявления', photo: (n) => `Открыть фото ${n}`, moreNews: 'Другие новости', facEvents: 'Новости и события', backNews: 'Все новости',
    title: 'Кыргызско-Турецкий университет «Манас»', name: ['Кыргызско-Турецкий', 'университет «Манас»'], skip: 'К содержанию', about: 'Университет', search: 'Поиск', menu: 'Меню', close: 'Закрыть', lang: 'Язык сайта',
    h1: 'Больше, чем просто университет', lead: 'Бесплатное обучение в Бишкеке: 12 факультетов, 44 программы бакалавриата и студенты со всего тюркского мира.', cta: 'Поступить', cta2: 'Выбрать факультет', heroHint: 'Орнамент из герба. Потяните или нажмите на него.',
    svc: 'Что вам нужно сегодня?', all: 'Всё', s: 'Студенту', a: 'Поступающему', w: 'Сотруднику', fac: 'Найдите свой факультет', facSub: 'Нажмите на название. Фигуру можно крутить и мять.', facName: (n) => (/[иы]й$/.test(n) ? `${n} факультет` : `Факультет ${n[0].toLowerCase()}${n.slice(1)}`), facGo: 'Сайт факультета', prev: 'Предыдущий факультет', next: 'Следующий факультет', also: 'Ещё в университете',
    adm: 'Как вы хотите поступить?', free: 'Обучение бесплатное', camp: 'Прогуляйтесь по кампусу', campSub: 'Это условная модель, а не точная карта. Поверните остров и выберите место.', more: 'Подробнее',
    news: 'Новости', ann: 'Объявления', allNews: 'Все новости', allAnn: 'Все объявления', ppl: '6131 студент', pplSub: 'Размер шара показывает, сколько людей учится на каждой ступени. Данные университета на осень 2025 года.', grads: '13 155 выпускников работают в 43 странах мира.', qs: 'QS ставит университету 4 звезды и 10-е место в Центральной Азии.', nums: 'Все цифры',
    quote: 'Тяжелее всего человеку быть человеком изо дня в день', author: 'Чингиз Айтматов', film: 'Смотреть промо-ролик', contact: 'Приходите или позвоните', main: 'Главный корпус', mainA: 'Бишкек, проспект Чынгыза Айтматова, 56', campus: 'Кампус им. Ч. Айтматова', campusA: 'Бишкек, Джал, 720038', map: 'Открыть на карте', hours: 'Пн–Пт 8:30–17:30, выходные: суббота и воскресенье', foot: 'Концепция редизайна. Официальный сайт:',
    sPh: 'Например: общежитие, расписание, Scopus', sEmpty: (q) => `По запросу «${q}» ничего нет. Попробуйте одно слово, например «библиотека».`, sCount: (n) => `Найдено: ${n}`, why: 'Почему Манас?' },
  kg: { prevPhoto: 'Мурунку сүрөт', nextPhoto: 'Кийинки сүрөт', home: 'Башкы бет', fMenu: 'Факультеттин менюсу', section: 'Бул бөлүмдө', photos: 'Сүрөттөр', empty: 'Бул баракта азырынча текст жок.', source: 'manas.edu.kg сайтындагы түпнуска', pPrev: 'Жаңыраак', pNext: 'Эскирээк', pageOf: (a, b) => `${b} барактын ${a}-барагы`, nf: 'Мындай барак жок', nfText: 'Балким, ал өчүрүлгөн же жылдырылган. Издеп көрүңүз же башкы бетке кайтыңыз.', down: 'Барак убактылуу жеткиликсиз', downText: 'Университеттин сайты жооп берген жок. Бир мүнөттөн кийин жаңыртыңыз.', toHome: 'Башкы бетке', upcoming: 'Айдагы иш-чаралар', noEvents: 'Бул айда иш-чара жок.', mPrev: 'Мурунку ай', mNext: 'Кийинки ай', today: 'Бүгүн', allList: 'Бардык кулактандыруулар', photo: (n) => `${n}-сүрөттү ачуу`, moreNews: 'Башка жаңылыктар', facEvents: 'Жаңылыктар жана иш-чаралар', backNews: 'Бардык жаңылыктар',
    title: 'Кыргыз-Түрк «Манас» университети', name: ['Кыргыз-Түрк', '«Манас» университети'], skip: 'Мазмунга өтүү', about: 'Университет', search: 'Издөө', menu: 'Меню', close: 'Жабуу', lang: 'Сайттын тили',
    h1: 'Жөн гана университет эмес, андан да көп', lead: 'Бишкекте акысыз билим: 12 факультет, 44 бакалавр программасы жана бүт түрк дүйнөсүнөн келген студенттер.', cta: 'Тапшыруу', cta2: 'Факультет тандоо', heroHint: 'Гербдеги оюу. Тартып же басып көрүңүз.',
    svc: 'Бүгүн сизге эмне керек?', all: 'Баары', s: 'Студентке', a: 'Тапшыруучуга', w: 'Кызматкерге', fac: 'Өз факультетиңизди табыңыз', facSub: 'Аталышын басыңыз. Фигураны айлантып, эзсе болот.', facName: (n) => `${n} факультети`, facGo: 'Факультеттин сайты', prev: 'Мурунку факультет', next: 'Кийинки факультет', also: 'Университетте дагы',
    adm: 'Кантип тапшыргыңыз келет?', free: 'Окуу акысыз', camp: 'Кампусту кыдырыңыз', campSub: 'Бул шарттуу модель, так карта эмес. Аралды буруп, жерди тандаңыз.', more: 'Кененирээк',
    news: 'Жаңылыктар', ann: 'Кулактандыруулар', allNews: 'Бардык жаңылыктар', allAnn: 'Бардык кулактандыруулар', ppl: '6131 студент', pplSub: 'Шардын чоңдугу ар бир баскычта канча адам окуганын көрсөтөт. Университеттин 2025-жылдын күзүндөгү маалыматы.', grads: '13 155 бүтүрүүчү дүйнөнүн 43 өлкөсүндө иштейт.', qs: 'QS рейтингинде 4 жылдыз жана Борбордук Азияда 10-орун.', nums: 'Бардык сандар',
    quote: 'Адамга эң кыйыны — күн сайын адам болуу', author: 'Чыңгыз Айтматов', film: 'Таанытуу тасмасын көрүү', contact: 'Келиңиз же чалыңыз', main: 'Башкы корпус', mainA: 'Бишкек, Чыңгыз Айтматов проспекти, 56', campus: 'Ч. Айтматов атындагы кампус', campusA: 'Бишкек, Жал, 720038', map: 'Картадан ачуу', hours: 'Дш–Жм 8:30–17:30, ишемби жана жекшемби: жабык', foot: 'Редизайн концепциясы. Расмий сайт:',
    sPh: 'Мисалы: жатакана, календарь, Scopus', sEmpty: (q) => `«${q}» боюнча эч нерсе табылган жок. Бир сөз менен издеп көрүңүз, мисалы «китепкана».`, sCount: (n) => `Табылды: ${n}`, why: 'Эмне үчүн «Манас»?' },
  tr: { prevPhoto: 'Önceki fotoğraf', nextPhoto: 'Sonraki fotoğraf', home: 'Ana sayfa', fMenu: 'Fakülte menüsü', section: 'Bu bölümde', photos: 'Fotoğraflar', empty: 'Bu sayfada henüz metin yok.', source: 'manas.edu.kg’deki özgün sayfa', pPrev: 'Daha yeni', pNext: 'Daha eski', pageOf: (a, b) => `Sayfa ${a} / ${b}`, nf: 'Böyle bir sayfa yok', nfText: 'Silinmiş ya da taşınmış olabilir. Arama yapın veya ana sayfaya dönün.', down: 'Sayfaya şu anda ulaşılamıyor', downText: 'Üniversite sitesi yanıt vermedi. Bir dakika sonra yenileyin.', toHome: 'Ana sayfaya dön', upcoming: 'Ayın etkinlikleri', noEvents: 'Bu ay etkinlik yok.', mPrev: 'Önceki ay', mNext: 'Sonraki ay', today: 'Bugün', allList: 'Tüm duyurular', photo: (n) => `${n}. fotoğrafı aç`, moreNews: 'Diğer haberler', facEvents: 'Haberler ve etkinlikler', backNews: 'Tüm haberler',
    title: 'Kırgızistan-Türkiye Manas Üniversitesi', name: ['Kırgızistan-Türkiye', 'Manas Üniversitesi'], skip: 'İçeriğe geç', about: 'Üniversite', search: 'Ara', menu: 'Menü', close: 'Kapat', lang: 'Site dili',
    h1: 'Bir üniversiteden daha fazlası', lead: 'Bişkek’te ücretsiz eğitim: 12 fakülte, 44 lisans programı ve tüm Türk dünyasından öğrenciler.', cta: 'Başvur', cta2: 'Fakülte seç', heroHint: 'Amblemdeki motif. Çekin ya da üzerine basın.',
    svc: 'Bugün neye ihtiyacınız var?', all: 'Hepsi', s: 'Öğrenci', a: 'Aday', w: 'Personel', fac: 'Fakülteni bul', facSub: 'Bir ada tıklayın. Figürü çevirip bastırabilirsiniz.', facName: (n) => `${n} Fakültesi`, facGo: 'Fakülte sitesi', prev: 'Önceki fakülte', next: 'Sonraki fakülte', also: 'Üniversitede ayrıca',
    adm: 'Nasıl başvurmak istiyorsunuz?', free: 'Eğitim ücretsiz', camp: 'Kampüste gezinin', campSub: 'Bu temsili bir modeldir, gerçek harita değildir. Adayı çevirin ve bir yer seçin.', more: 'Daha fazla bilgi',
    news: 'Haberler', ann: 'Duyurular', allNews: 'Tüm haberler', allAnn: 'Tüm duyurular', ppl: '6131 öğrenci', pplSub: 'Kürenin büyüklüğü her düzeyde kaç kişinin okuduğunu gösterir. Üniversitenin 2025 güz verileri.', grads: '13.155 mezun dünyanın 43 ülkesinde çalışıyor.', qs: 'QS’te 4 yıldız ve Orta Asya’da 10. sıra.', nums: 'Tüm sayılar',
    quote: 'Bir insan için en zor şey, her gün insan kalabilmektir', author: 'Cengiz Aytmatov', film: 'Tanıtım filmini izle', contact: 'Gelin ya da arayın', main: 'Ana bina', mainA: 'Bişkek, Cengiz Aytmatov Caddesi 56', campus: 'Cengiz Aytmatov Kampüsü', campusA: 'Bişkek, Cal, 720038', map: 'Haritada aç', hours: 'Pzt–Cum 8:30–17:30, cumartesi ve pazar kapalı', foot: 'Yeniden tasarım konsepti. Resmî site:',
    sPh: 'Örneğin: yurt, takvim, Scopus', sEmpty: (q) => `“${q}” için sonuç yok. Tek kelime deneyin, örneğin “kütüphane”.`, sCount: (n) => `${n} sonuç`, why: 'Niçin Manas?' },
  en: { prevPhoto: 'Previous photo', nextPhoto: 'Next photo', home: 'Home', fMenu: 'Faculty menu', section: 'In this section', photos: 'Photos', empty: 'This page has no text yet.', source: 'Original on manas.edu.kg', pPrev: 'Newer', pNext: 'Older', pageOf: (a, b) => `Page ${a} of ${b}`, nf: 'There is no such page', nfText: 'It may have been removed or moved. Try the search or go back to the home page.', down: 'This page is temporarily unavailable', downText: 'The university website did not respond. Refresh in a minute.', toHome: 'Go to the home page', upcoming: 'Events this month', noEvents: 'No events this month.', mPrev: 'Previous month', mNext: 'Next month', today: 'Today', allList: 'All announcements', photo: (n) => `Open photo ${n}`, moreNews: 'More news', facEvents: 'News and events', backNews: 'All news',
    title: 'Kyrgyz-Turkish Manas University', name: ['Kyrgyz-Turkish', 'Manas University'], skip: 'Skip to content', about: 'University', search: 'Search', menu: 'Menu', close: 'Close', lang: 'Site language',
    h1: 'More than just a university', lead: 'Free education in Bishkek: 12 faculties, 44 undergraduate programmes and students from across the Turkic world.', cta: 'Apply', cta2: 'Choose a faculty', heroHint: 'The motif from our emblem. Drag it or press it.',
    svc: 'What do you need today?', all: 'Everything', s: 'Student', a: 'Applicant', w: 'Staff', fac: 'Find your faculty', facSub: 'Pick a name. You can spin and squish the figure.', facName: (n) => `Faculty of ${n}`, facGo: 'Faculty website', prev: 'Previous faculty', next: 'Next faculty', also: 'Also at the university',
    adm: 'How do you want to apply?', free: 'Tuition is free', camp: 'Walk around the campus', campSub: 'This is an illustrative model, not an exact map. Turn the island and pick a place.', more: 'Read more',
    news: 'News', ann: 'Announcements', allNews: 'All news', allAnn: 'All announcements', ppl: '6,131 students', pplSub: 'Each ball is sized by how many people study at that level. University data, autumn 2025.', grads: '13,155 graduates work in 43 countries.', qs: 'QS gives the university 4 stars and 10th place in Central Asia.', nums: 'All figures',
    quote: 'The hardest thing for anyone is to be a human being every day', author: 'Chyngyz Aitmatov', film: 'Watch the video', contact: 'Visit or call us', main: 'Main building', mainA: '56 Chyngyz Aitmatov Avenue, Bishkek', campus: 'Chyngyz Aitmatov Campus', campusA: 'Jal, Bishkek, 720038', map: 'Open in maps', hours: 'Mon–Fri 8:30–17:30, closed Saturday and Sunday', foot: 'Redesign concept. Official website:',
    sPh: 'For example: dormitory, timetable, Scopus', sEmpty: (q) => `Nothing found for “${q}”. Try a single word, such as “library”.`, sCount: (n) => `${n} found`, why: 'Why Manas?' }
};
