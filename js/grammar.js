// Gramatyka: lekcje o szyku zdania i słowach funkcyjnych (了, 把, 过…), z kolorowym schematem ról w zdaniu i ćwiczeniami.
// Zdanie zapisujemy jako segmenty „tekst:pinyin:rola” rozdzielone „·”. Role: patrz ROLES.
// Ćwiczenia: order (ułóż z kafelków, z przykładów), role (wskaż rolę, z przykładów), fill (luka) i fix (popraw błąd) z danych lekcji.

export const ROLES = {
  S: { name: 'podmiot', tip: 'kto albo co wykonuje czynność', c: '#7f77dd' },
  V: { name: 'czasownik', tip: 'czynność lub stan: co się dzieje', c: '#d85a30' },
  O: { name: 'dopełnienie', tip: 'na kim lub na czym wykonujemy czynność', c: '#1d9e75' },
  A: { name: 'przymiotnik', tip: 'jaki? jaka? jakie? (w chińskim działa też jak orzeczenie)', c: '#d4537e' },
  T: { name: 'czas', tip: 'kiedy? stoi przed czasownikiem', c: '#378add' },
  L: { name: 'miejsce', tip: 'gdzie? zwykle 在 + miejsce, przed czasownikiem', c: '#ba7517' },
  D: { name: 'przysłówek', tip: 'jak? jak bardzo? (很, 也, 都, 已经…)', c: '#5f8fa0' },
  N: { name: 'przeczenie', tip: '不 albo 没', c: '#e24b4a' },
  M: { name: 'modalny', tip: 'móc, chcieć, umieć, musieć', c: '#a06cd5' },
  R: { name: 'wynik / kierunek', tip: 'dopowiada, jak skończyła się czynność albo dokąd poszła', c: '#639922' },
  K: { name: 'liczba + klasyfikator', tip: 'ile? 一本, 两个, 三岁', c: '#8a7a3a' },
  P: { name: 'partykuła', tip: 'małe słowo z funkcją gramatyczną: 了, 过, 着, 的, 吗, 把…', c: '#888780' },
  Q: { name: 'słowo pytające', tip: 'co? kto? gdzie? kiedy?', c: '#c06a2b' },
  X: { name: '', tip: '', c: 'transparent' },
};

export const parseSent = (s) => s.split('·').map((x) => { const [t, py = '', r = 'X'] = x.split(':'); return { t, py, r }; });
export const sentText = (segs) => segs.map((x) => x.t).join('');

// Lekcja: { id, lv, icon, title, sub, rule, points: [tekst], ex: [{ s, pl, note? }], fill: [{ q, o: [..], a, pl }], fix: [{ bad, good, why }] }
export const LEVELS = [['basic', 'Podstawy szyku'], ['aspect', 'Aspekty i czasy'], ['constr', 'Konstrukcje'], ['modal', 'Czasowniki modalne'], ['life', 'Liczby w życiu']];

export const LESSONS = [
  // ——— Podstawy szyku ———
  { id: 'svo', lv: 'basic', icon: '我', title: 'Szyk: kto – co robi – co', sub: 'podstawowy porządek zdania',
    rule: 'Chińskie zdanie ma stały szyk: <b>podmiot → czasownik → dopełnienie</b>, tak jak „Ja piję herbatę”. Czasowniki się nie odmieniają: 我喝, 你喝, 他喝 – zawsze tak samo.',
    points: ['Nie ma końcówek ani odmiany przez osoby i czasy: o czasie mówią słowa takie jak 昨天 czy 了.', 'Szyk jest ważniejszy niż w polskim: 我爱你 (kocham cię) i 你爱我 (kochasz mnie) różnią się tylko kolejnością.'],
    ex: [{ s: '我:wǒ:S·喝:hē:V·茶:chá:O', pl: 'Piję herbatę.' },
      { s: '她:tā:S·学习:xuéxí:V·中文:Zhōngwén:O', pl: 'Ona uczy się chińskiego.' },
      { s: '我们:wǒmen:S·看:kàn:V·电影:diànyǐng:O', pl: 'Oglądamy film.' }],
    fill: [{ q: '我 ___ 苹果。', o: ['吃', '很', '的'], a: '吃', pl: 'Jem jabłko.' }],
    fix: [{ bad: '茶我喝。', good: '我喝茶。', why: 'Najpierw kto (我), potem czynność (喝), na końcu co (茶).' }] },
  { id: 'shi', lv: 'basic', icon: '是', title: 'Zdanie z 是 (być)', sub: 'A 是 B – kim lub czym ktoś jest',
    rule: '<b>是</b> łączy dwa rzeczowniki: <b>A 是 B</b> = A jest B. Używamy go do „kim jest” i „czym jest”, ale <b>nie</b> przed przymiotnikami (patrz lekcja 很).',
    points: ['Przeczenie: 不是 (nie jest).', '这是… = to jest…, 那是… = tamto jest…'],
    ex: [{ s: '我:wǒ:S·是:shì:V·学生:xuésheng:O', pl: 'Jestem studentem.' },
      { s: '他:tā:S·是:shì:V·我:wǒ:X·的:de:P·哥哥:gēge:O', pl: 'On jest moim starszym bratem.' },
      { s: '这:zhè:S·不:bù:N·是:shì:V·我的书:wǒ de shū:O', pl: 'To nie jest moja książka.' }],
    fill: [{ q: '她 ___ 老师。', o: ['是', '很', '在'], a: '是', pl: 'Ona jest nauczycielką.' }],
    fix: [{ bad: '我不学生。', good: '我不是学生。', why: 'Przeczenie stoi przed czasownikiem: 不 + 是.' }] },
  { id: 'hen', lv: 'basic', icon: '很', title: '很 + przymiotnik', sub: 'przymiotnik bez 是',
    rule: 'Przymiotnik w chińskim sam działa jak orzeczenie, więc <b>nie</b> stawiamy przed nim 是. Zamiast tego zwykle dajemy <b>很</b>: 她很高兴 = ona jest zadowolona. 很 często nie znaczy tu „bardzo”, tylko wypełnia miejsce.',
    points: ['Bez 很 zdanie brzmi jak porównanie: 今天冷 = dziś (jest) zimno (a nie jak wczoraj).', 'Przeczenie bez 很: 不 + przymiotnik → 不贵 (nie drogi).'],
    ex: [{ s: '她:tā:S·很:hěn:D·高兴:gāoxìng:A', pl: 'Ona jest zadowolona.' },
      { s: '今天:jīntiān:T·很:hěn:D·冷:lěng:A', pl: 'Dziś jest zimno.' },
      { s: '这个:zhège:S·不:bù:N·贵:guì:A', pl: 'To nie jest drogie.' }],
    fill: [{ q: '我的中文 ___ 好。', o: ['很', '是', '了'], a: '很', pl: 'Mój chiński jest dobry.' }],
    fix: [{ bad: '她是很漂亮。', good: '她很漂亮。', why: 'Przed przymiotnikiem nie ma 是: wystarczy 很 + przymiotnik.' }] },
  { id: 'ma', lv: 'basic', icon: '吗', title: 'Pytania: 吗, 呢 i słowa pytające', sub: 'pytanie bez zmiany szyku',
    rule: 'Pytanie tak/nie: zdanie + <b>吗</b>. Pytanie o szczegół: <b>słowo pytające stoi tam, gdzie będzie odpowiedź</b> (你去哪儿? → 我去北京). <b>呢</b> = „a ty?”, „a co z…?”.',
    points: ['Szyk się nie zmienia, jak w polskim „Ty idziesz dokąd?”.', 'Ze słowem pytającym (什么, 谁, 哪儿) nie dodajemy 吗.'],
    ex: [{ s: '你:nǐ:S·是:shì:V·中国人:Zhōngguórén:O·吗:ma:P', pl: 'Czy jesteś Chińczykiem?' },
      { s: '你:nǐ:S·去:qù:V·哪儿:nǎr:Q', pl: 'Dokąd idziesz?' },
      { s: '他:tā:S·是:shì:V·谁:shéi:Q', pl: 'Kim on jest?' },
      { s: '我:wǒ:S·很:hěn:D·好:hǎo:A·，::X·你:nǐ:S·呢:ne:P', pl: 'Dobrze, a ty?' }],
    fill: [{ q: '你喝咖啡 ___ ？', o: ['吗', '呢', '的'], a: '吗', pl: 'Pijesz kawę?' }, { q: '你叫 ___ 名字？', o: ['什么', '吗', '谁'], a: '什么', pl: 'Jak masz na imię?' }],
    fix: [{ bad: '你去哪儿吗？', good: '你去哪儿？', why: 'Ze słowem pytającym (哪儿) nie dodajemy 吗.' }] },
  { id: 'bumei', lv: 'basic', icon: '不', title: 'Przeczenie: 不 czy 没', sub: 'nie robię kontra nie zrobiłem',
    rule: '<b>不</b> = nie (teraz, zwykle, w przyszłości, „nie chcę”). <b>没</b> = nie zrobiłem / nie stało się (przeszłość). „Nie mieć” to zawsze <b>没有</b>, nigdy 不有.',
    points: ['不 stoi przed czasownikiem lub przymiotnikiem: 不去, 不贵.', 'Po 没 nie ma 了: 我没去 (nie poszedłem), a nie 我没去了.'],
    ex: [{ s: '我:wǒ:S·不:bù:N·喝:hē:V·咖啡:kāfēi:O', pl: 'Nie piję kawy.' },
      { s: '我:wǒ:S·昨天:zuótiān:T·没:méi:N·去:qù:V', pl: 'Wczoraj nie poszedłem.' },
      { s: '他:tā:S·没有:méiyǒu:V·钱:qián:O', pl: 'On nie ma pieniędzy.' }],
    fill: [{ q: '我 ___ 有时间。', o: ['没', '不', '很'], a: '没', pl: 'Nie mam czasu.' }, { q: '明天我 ___ 去。', o: ['不', '没', '了'], a: '不', pl: 'Jutro nie pójdę.' }],
    fix: [{ bad: '我不有钱。', good: '我没有钱。', why: '有 przecza się tylko przez 没: 没有.' }] },
  { id: 'when', lv: 'basic', icon: '在', title: 'Czas i miejsce przed czasownikiem', sub: 'kto – kiedy – gdzie – co robi',
    rule: 'Kolejność: <b>kto → kiedy → gdzie → co robi</b>. Czas (明天, 七点) i miejsce (在家) stoją <b>przed</b> czasownikiem, nigdy na końcu jak w polskim „pracuję jutro w domu”.',
    points: ['Czas może też stanąć na samym początku: 明天我在家工作.', 'Miejsce wprowadza 在: 在家, 在学校, 在公司.'],
    ex: [{ s: '我:wǒ:S·明天:míngtiān:T·在家:zài jiā:L·工作:gōngzuò:V', pl: 'Jutro pracuję w domu.' },
      { s: '他:tā:S·每天:měitiān:T·七点:qī diǎn:T·起床:qǐchuáng:V', pl: 'On codziennie wstaje o siódmej.' },
      { s: '我们:wǒmen:S·在:zài:P·饭馆:fànguǎn:L·吃饭:chīfàn:V', pl: 'Jemy w restauracji.' }],
    fill: [{ q: '我 ___ 学校学习。', o: ['在', '是', '了'], a: '在', pl: 'Uczę się w szkole.' }],
    fix: [{ bad: '我工作在家。', good: '我在家工作。', why: 'Miejsce (在家) stoi przed czasownikiem.' }, { bad: '我去北京明天。', good: '我明天去北京。', why: 'Czas (明天) stoi przed czasownikiem.' }] },
  { id: 'de1', lv: 'basic', icon: '的', title: '的: czyj i jaki', sub: 'przynależność i opis przed rzeczownikiem',
    rule: '<b>的</b> łączy opis z rzeczownikiem. Opis zawsze stoi <b>przed</b>: 我的书 = moja książka, 妈妈的手机 = telefon mamy, 我买的书 = książka, którą kupiłem.',
    points: ['Przy bliskich osobach 的 często się pomija: 我妈妈, 我朋友.', 'Całe zdanie może być opisem: 昨天来的人 = osoba, która przyszła wczoraj.'],
    ex: [{ s: '这:zhè:S·是:shì:V·我:wǒ:X·的:de:P·书:shū:O', pl: 'To jest moja książka.' },
      { s: '妈妈:māma:X·的:de:P·手机:shǒujī:S·很:hěn:D·新:xīn:A', pl: 'Telefon mamy jest nowy.' },
      { s: '我:wǒ:X·买:mǎi:V·的:de:P·书:shū:S·很:hěn:D·好看:hǎokàn:A', pl: 'Książka, którą kupiłem, jest ciekawa.' }],
    fill: [{ q: '这是老师 ___ 笔。', o: ['的', '得', '了'], a: '的', pl: 'To jest długopis nauczyciela.' }],
    fix: [{ bad: '书的我很好看。', good: '我的书很好看。', why: 'Opis (我的) stoi przed rzeczownikiem.' }] },

  // ——— Aspekty i czasy ———
  { id: 'le1', lv: 'aspect', icon: '了', title: '了 po czasowniku: zrobione', sub: 'czynność zakończona',
    rule: '<b>了 zaraz po czasowniku</b> mówi, że czynność się <b>dokonała</b>: 我买了一本书 = kupiłem książkę. To nie jest „czas przeszły”: liczy się, że czynność jest zamknięta.',
    points: ['Zwykle po 了 jest liczba albo opis: 买了一本书, 喝了两杯.', 'Przeczenie: 没 + czasownik, bez 了 → 我没买.', 'Zwyczajów z przeszłości nie oznaczamy 了: 我以前每天喝咖啡.'],
    ex: [{ s: '我:wǒ:S·买:mǎi:V·了:le:P·一本:yì běn:K·书:shū:O', pl: 'Kupiłem (jedną) książkę.' },
      { s: '他:tā:S·喝:hē:V·了:le:P·两杯:liǎng bēi:K·咖啡:kāfēi:O', pl: 'Wypił dwie kawy.' },
      { s: '我:wǒ:S·没:méi:N·买:mǎi:V·书:shū:O', pl: 'Nie kupiłem książki.' }],
    fill: [{ q: '我吃 ___ 三个饺子。', o: ['了', '过', '着'], a: '了', pl: 'Zjadłem trzy pierożki.' }],
    fix: [{ bad: '我没买了书。', good: '我没买书。', why: 'Po 没 nie dodajemy 了.' }] },
  { id: 'le2', lv: 'aspect', icon: '了', title: '了 na końcu: coś się zmieniło', sub: 'nowa sytuacja',
    rule: '<b>了 na końcu zdania</b> mówi, że sytuacja jest <b>nowa</b>, coś się zmieniło: 下雨了 = zaczęło padać (wcześniej nie padało), 我饿了 = zgłodniałem.',
    points: ['Działa też z przymiotnikami i liczbami: 他二十岁了 = skończył już dwadzieścia lat.', '不…了 = już nie: 我不去了 = już nie idę (zmiana planu).'],
    ex: [{ s: '下雨:xià yǔ:V·了:le:P', pl: 'Zaczęło padać.' },
      { s: '我:wǒ:S·饿:è:A·了:le:P', pl: 'Zgłodniałem.' },
      { s: '他:tā:S·二十岁:èrshí suì:K·了:le:P', pl: 'Ma już dwadzieścia lat.' },
      { s: '我:wǒ:S·不:bù:N·去:qù:V·了:le:P', pl: 'Już nie idę.' }],
    fill: [{ q: '天黑 ___ 。', o: ['了', '的', '吗'], a: '了', pl: 'Zrobiło się ciemno.' }],
    fix: [{ bad: '我饿的。', good: '我饿了。', why: 'Zmiana stanu (byłem syty, teraz głodny) to 了 na końcu.' }] },
  { id: 'guo', lv: 'aspect', icon: '过', title: '过: kiedyś już…', sub: 'doświadczenie',
    rule: '<b>过</b> po czasowniku = <b>zdarzyło mi się kiedyś</b>, mam to doświadczenie: 我去过中国 = byłem (kiedyś) w Chinach. Nie mówi kiedy, tylko że w ogóle.',
    points: ['Przeczenie: 没 + czasownik + 过 → 我没吃过 (nigdy nie jadłem). Tu 过 zostaje!', 'Pytanie: 你…过…吗? = czy kiedyś…?'],
    ex: [{ s: '我:wǒ:S·去:qù:V·过:guo:P·中国:Zhōngguó:O', pl: 'Byłem kiedyś w Chinach.' },
      { s: '你:nǐ:S·吃:chī:V·过:guo:P·饺子:jiǎozi:O·吗:ma:P', pl: 'Jadłeś kiedyś pierożki?' },
      { s: '我:wǒ:S·没:méi:N·看:kàn:V·过:guo:P·这个电影:zhège diànyǐng:O', pl: 'Nigdy nie widziałem tego filmu.' }],
    fill: [{ q: '我学 ___ 日语。', o: ['过', '着', '在'], a: '过', pl: 'Uczyłem się kiedyś japońskiego.' }],
    fix: [{ bad: '我没去了北京。', good: '我没去过北京。', why: '„Nigdy nie byłem” = 没 + czasownik + 过.' }] },
  { id: 'zhe', lv: 'aspect', icon: '着', title: '着: stan, który trwa', sub: 'drzwi są otwarte, ma na sobie…',
    rule: '<b>着</b> po czasowniku opisuje <b>stan, który trwa</b> po czynności: 门开着 = drzwi są otwarte (stoją otwarte). Albo czynność w tle: 他笑着说 = powiedział z uśmiechem.',
    points: ['Często przy ubraniach: 她穿着红色的裙子 = ma na sobie czerwoną sukienkę.', 'Różnica: 在 = właśnie coś robi, 着 = coś trwa jako stan.'],
    ex: [{ s: '门:mén:S·开:kāi:V·着:zhe:P', pl: 'Drzwi są otwarte.' },
      { s: '她:tā:S·穿:chuān:V·着:zhe:P·红色的裙子:hóngsè de qúnzi:O', pl: 'Ma na sobie czerwoną sukienkę.' },
      { s: '他:tā:S·笑:xiào:V·着:zhe:P·说:shuō:V', pl: 'Powiedział z uśmiechem.' }],
    fill: [{ q: '灯开 ___ 。', o: ['着', '过', '吗'], a: '着', pl: 'Światło jest zapalone.' }],
    fix: [{ bad: '她穿过一件白衬衫。', good: '她穿着一件白衬衫。', why: 'Ma na sobie teraz (stan) = 着, a 过 znaczyłoby „kiedyś miała”.' }] },
  { id: 'zai', lv: 'aspect', icon: '在', title: '在 / 正在: właśnie robię', sub: 'czynność w trakcie',
    rule: '<b>在</b> albo <b>正在</b> przed czasownikiem = czynność trwa <b>właśnie teraz</b> (albo trwała w danej chwili): 我在吃饭 = (właśnie) jem. Na końcu często dochodzi 呢.',
    points: ['正在 mocniej podkreśla „akurat w tej chwili”.', 'Przeczenie: 没在 → 我没在睡觉 = nie śpię (nie spałem).'],
    ex: [{ s: '我:wǒ:S·在:zài:D·吃饭:chīfàn:V', pl: 'Właśnie jem.' },
      { s: '他:tā:S·正在:zhèngzài:D·睡觉:shuìjiào:V·呢:ne:P', pl: 'On akurat śpi.' },
      { s: '昨天八点:zuótiān bā diǎn:T·我:wǒ:S·在:zài:D·看:kàn:V·书:shū:O', pl: 'Wczoraj o ósmej czytałem książkę.' }],
    fill: [{ q: '妈妈 ___ 做饭呢。', o: ['在', '了', '过'], a: '在', pl: 'Mama właśnie gotuje.' }],
    fix: [{ bad: '我吃饭在。', good: '我在吃饭。', why: '在 (w trakcie) stoi przed czasownikiem.' }] },
  { id: 'yaole', lv: 'aspect', icon: '快', title: '要…了 / 快…了: zaraz', sub: 'coś się zaraz stanie',
    rule: '<b>要…了</b>, <b>快…了</b>, <b>快要…了</b> = coś <b>zaraz</b> się stanie: 要下雨了 = zaraz będzie padać. 了 na końcu jest tu obowiązkowe.',
    points: ['Z konkretnym czasem używaj 要…了, nie 快…了: 明天就要考试了.', '快 + liczba + 了 = już prawie: 快十二点了 = już prawie dwunasta.'],
    ex: [{ s: '要:yào:D·下雨:xià yǔ:V·了:le:P', pl: 'Zaraz będzie padać.' },
      { s: '我们:wǒmen:S·快:kuài:D·到:dào:V·了:le:P', pl: 'Zaraz będziemy na miejscu.' },
      { s: '火车:huǒchē:S·快要:kuàiyào:D·开:kāi:V·了:le:P', pl: 'Pociąg zaraz odjedzie.' }],
    fill: [{ q: '快到家 ___ 。', o: ['了', '吗', '过'], a: '了', pl: 'Już prawie jesteśmy w domu.' }],
    fix: [{ bad: '要下雨。', good: '要下雨了。', why: 'W „zaraz się stanie” na końcu musi być 了.' }] },

  // ——— Konstrukcje ———
  { id: 'ba', lv: 'constr', icon: '把', title: '把: co zrobić z czymś', sub: 'dopełnienie przed czasownikiem',
    rule: 'Normalnie: kto → co robi → z czym. Z <b>把</b> to, <b>z czym</b> coś robimy, idzie <b>przed</b> czasownik: 我把书放在桌子上 = położyłem książkę na stole. Po czasowniku <b>musi</b> być wynik: gdzie, jak, 了, 完…',
    points: ['把 pasuje, gdy coś przenosimy, zmieniamy, kończymy: położyć, zamknąć, zjeść do końca.', 'Sam czasownik nie wystarczy: 我把饭吃 ✗ → 我把饭吃了 ✓.', 'Przeczenie przed 把: 我没把书带来.'],
    ex: [{ s: '我:wǒ:S·把:bǎ:P·书:shū:O·放:fàng:V·在桌子上:zài zhuōzi shang:R·了:le:P', pl: 'Położyłem książkę na stole.' },
      { s: '请:qǐng:D·把:bǎ:P·门:mén:O·关上:guānshang:V', pl: 'Proszę zamknąć drzwi.' },
      { s: '我:wǒ:S·把:bǎ:P·作业:zuòyè:O·做:zuò:V·完:wán:R·了:le:P', pl: 'Skończyłem pracę domową.' }],
    fill: [{ q: '他 ___ 蛋糕吃完了。', o: ['把', '被', '比'], a: '把', pl: 'Zjadł (całe) ciasto.' }],
    fix: [{ bad: '我把饭吃。', good: '我把饭吃了。', why: 'Po czasowniku z 把 musi być wynik, np. 了.' }, { bad: '我把放书在桌子上。', good: '我把书放在桌子上。', why: 'Po 把 od razu stoi to, z czym coś robimy (书), potem czasownik.' }] },
  { id: 'bei', lv: 'constr', icon: '被', title: '被: strona bierna', sub: 'coś zostało zrobione (zwykle przykrego)',
    rule: '<b>A 被 (B) + czasownik + wynik</b> = A zostało …-ne (przez B): 我的手机被偷了 = mój telefon został ukradziony. Najczęściej o czymś nieprzyjemnym.',
    points: ['Sprawcę (B) można pominąć: 手机被偷了.', 'Jak przy 把, po czasowniku jest wynik albo 了.'],
    ex: [{ s: '我的手机:wǒ de shǒujī:S·被:bèi:P·偷:tōu:V·了:le:P', pl: 'Ukradziono mi telefon.' },
      { s: '蛋糕:dàngāo:S·被:bèi:P·他:tā:O·吃:chī:V·了:le:P', pl: 'Ciasto zostało zjedzone przez niego.' },
      { s: '他:tā:S·被:bèi:P·老师:lǎoshī:O·批评:pīpíng:V·了:le:P', pl: 'Nauczyciel go skrytykował.' }],
    fill: [{ q: '我的自行车 ___ 偷了。', o: ['被', '把', '比'], a: '被', pl: 'Ukradziono mi rower.' }],
    fix: [{ bad: '被我的钱包偷了。', good: '我的钱包被偷了。', why: 'To, co ucierpiało (钱包), stoi przed 被.' }] },
  { id: 'bi', lv: 'constr', icon: '比', title: '比: porównania', sub: 'A 比 B + przymiotnik',
    rule: '<b>A 比 B + przymiotnik</b> = A jest bardziej … niż B: 我比他高 = jestem wyższy od niego. <b>Nie</b> dodajemy 很. Różnicę dajemy na końcu: 他比我大三岁.',
    points: ['Zamiast 很: 一点儿 (trochę), 多了 / 得多 (dużo): 今天比昨天冷多了.', 'Przeczenie: A 没有 B (那么) + przymiotnik → 我没有他高.'],
    ex: [{ s: '我:wǒ:S·比:bǐ:P·他:tā:O·高:gāo:A', pl: 'Jestem wyższy od niego.' },
      { s: '今天:jīntiān:S·比:bǐ:P·昨天:zuótiān:O·冷:lěng:A·一点儿:yìdiǎnr:K', pl: 'Dziś jest trochę zimniej niż wczoraj.' },
      { s: '他:tā:S·比:bǐ:P·我:wǒ:O·大:dà:A·三岁:sān suì:K', pl: 'Jest ode mnie starszy o trzy lata.' },
      { s: '我:wǒ:S·没有:méiyǒu:N·他:tā:O·高:gāo:A', pl: 'Nie jestem tak wysoki jak on.' }],
    fill: [{ q: '这个 ___ 那个贵。', o: ['比', '把', '被'], a: '比', pl: 'To jest droższe od tamtego.' }],
    fix: [{ bad: '我比他很高。', good: '我比他高。', why: 'W porównaniu z 比 nie ma 很.' }] },
  { id: 'shide', lv: 'constr', icon: '是', title: '是…的: jak, kiedy, skąd', sub: 'nacisk na szczegół przeszłości',
    rule: 'Gdy wiadomo, że coś się już stało, a pytamy o <b>szczegół</b> (jak, kiedy, gdzie, z kim), używamy <b>是 … 的</b>: 我是坐飞机来的 = przyleciałem samolotem (a nie np. pociągiem).',
    points: ['是 stoi przed szczegółem, 的 na końcu.', 'W mowie 是 często znika: 我坐飞机来的.'],
    ex: [{ s: '我:wǒ:S·是:shì:P·坐飞机:zuò fēijī:D·来:lái:V·的:de:P', pl: 'Przyleciałem samolotem.' },
      { s: '你:nǐ:S·是:shì:P·什么时候:shénme shíhou:Q·来:lái:V·的:de:P', pl: 'Kiedy przyjechałeś?' },
      { s: '他:tā:S·是:shì:P·在北京:zài Běijīng:L·出生:chūshēng:V·的:de:P', pl: 'Urodził się w Pekinie.' }],
    fill: [{ q: '你是跟谁一起来 ___ ？', o: ['的', '了', '吗'], a: '的', pl: 'Z kim przyjechałeś?' }],
    fix: [{ bad: '我是昨天来了。', good: '我是昨天来的。', why: 'Szczegół przeszłości: 是 … 的, nie 了.' }] },
  { id: 'dedede', lv: 'constr', icon: '得', title: '的, 得, 地: trzy „de”', sub: 'jaki, jak dobrze, w jaki sposób',
    rule: 'Wszystkie czyta się <b>de</b>, ale robią co innego. <b>的</b>: opis + rzeczownik (漂亮的衣服). <b>得</b>: czasownik + jak dobrze (她说得很快). <b>地</b>: sposób + czasownik (他慢慢地走).',
    points: ['的 → przed rzeczownikiem, 得 → po czasowniku, 地 → przed czasownikiem.', 'Pytanie o 得: 你说得怎么样?'],
    ex: [{ s: '她:tā:S·买:mǎi:V·了:le:P·漂亮:piàoliang:A·的:de:P·衣服:yīfu:O', pl: 'Kupiła ładne ubrania.' },
      { s: '她:tā:S·说:shuō:V·得:de:P·很:hěn:D·快:kuài:A', pl: 'Ona mówi szybko.' },
      { s: '他:tā:S·慢慢:mànmàn:D·地:de:P·走:zǒu:V', pl: 'On idzie powoli.' }],
    fill: [{ q: '他跑 ___ 很快。', o: ['得', '的', '地'], a: '得', pl: 'On szybko biega.' }, { q: '这是我 ___ 朋友。', o: ['的', '得', '地'], a: '的', pl: 'To mój przyjaciel.' }],
    fix: [{ bad: '她唱的很好。', good: '她唱得很好。', why: 'Jak dobrze coś robi (po czasowniku) = 得.' }] },
  { id: 'result', lv: 'constr', icon: '完', title: 'Dopełnienie wyniku', sub: '听懂, 做完, 找到, 看见',
    rule: 'Do czasownika doklejamy <b>wynik</b>: 听 (słuchać) + 懂 (rozumieć) = 听懂 (zrozumieć ze słuchu). Polski robi to przedrostkiem: czytać → przeczytać.',
    points: ['Częste wyniki: 完 (skończyć), 到 (osiągnąć, znaleźć), 懂 (zrozumieć), 见 (dostrzec), 好 (porządnie).', 'Przeczenie zawsze przez 没: 我没听懂 = nie zrozumiałem.'],
    ex: [{ s: '我:wǒ:S·听:tīng:V·懂:dǒng:R·了:le:P', pl: 'Zrozumiałem (to, co słyszałem).' },
      { s: '我:wǒ:S·找:zhǎo:V·到:dào:R·了:le:P·我的钥匙:wǒ de yàoshi:O', pl: 'Znalazłem swoje klucze.' },
      { s: '我:wǒ:S·没:méi:N·看:kàn:V·见:jiàn:R·他:tā:O', pl: 'Nie zauważyłem go.' }],
    fill: [{ q: '作业我做 ___ 了。', o: ['完', '着', '过'], a: '完', pl: 'Skończyłem pracę domową.' }],
    fix: [{ bad: '我不听懂了。', good: '我没听懂。', why: 'Brak wyniku w przeszłości: 没 + czasownik + wynik, bez 了.' }] },
  { id: 'dir', lv: 'constr', icon: '来', title: 'Dopełnienie kierunku: 来 i 去', sub: 'do mnie czy ode mnie',
    rule: '<b>来</b> = w stronę mówiącego, <b>去</b> = od mówiącego. Dokleja się je do ruchu: 进来 = wejdź (tu do mnie), 出去 = wyjdź (stąd). 上/下/回/进/出 + 来/去.',
    points: ['Miejsce wstawiamy przed 来/去: 回家来, 进房间去.', '请进! / 请进来! = proszę wejść.'],
    ex: [{ s: '请:qǐng:D·进:jìn:V·来:lai:R', pl: 'Proszę wejść.' },
      { s: '他:tā:S·跑:pǎo:V·出去:chuqu:R·了:le:P', pl: 'Wybiegł na zewnątrz.' },
      { s: '我:wǒ:S·明天:míngtiān:T·回:huí:V·来:lai:R', pl: 'Wrócę jutro.' }],
    fill: [{ q: '你快下 ___ 吧！（mówi ktoś na dole）', o: ['来', '去', '了'], a: '来', pl: 'Zejdź szybko (do mnie)!' }],
    fix: [{ bad: '我来回明天。', good: '我明天回来。', why: 'Czas przed czasownikiem, a kierunek 来 doklejony po 回.' }] },

  // ——— Czasowniki modalne ———
  { id: 'hui', lv: 'modal', icon: '会', title: '会, 能, 可以: móc i umieć', sub: 'trzy różne „móc”',
    rule: '<b>会</b> = umiem (nauczyłem się) albo „prawdopodobnie będzie”. <b>能</b> = mogę (dam radę, okoliczności pozwalają). <b>可以</b> = wolno mi, mogę (pozwolenie).',
    points: ['我会游泳 = umiem pływać; 我今天不能游泳 = dziś nie mogę pływać (np. jestem chory).', '可以…吗? = czy można…? To grzeczna prośba.', '明天会下雨 = jutro będzie (pewnie) padać.'],
    ex: [{ s: '我:wǒ:S·会:huì:M·说:shuō:V·中文:Zhōngwén:O', pl: 'Umiem mówić po chińsku.' },
      { s: '我:wǒ:S·今天:jīntiān:T·不:bù:N·能:néng:M·来:lái:V', pl: 'Dziś nie mogę przyjść.' },
      { s: '我:wǒ:S·可以:kěyǐ:M·坐:zuò:V·这儿:zhèr:L·吗:ma:P', pl: 'Mogę tu usiąść?' },
      { s: '明天:míngtiān:T·会:huì:M·下雨:xià yǔ:V', pl: 'Jutro będzie padać.' }],
    fill: [{ q: '你 ___ 开车吗？（czy umiesz）', o: ['会', '可以', '要'], a: '会', pl: 'Umiesz prowadzić?' }, { q: '这里 ___ 抽烟吗？（czy wolno）', o: ['可以', '会', '想'], a: '可以', pl: 'Czy tu wolno palić?' }],
    fix: [{ bad: '我能说中文一点儿。', good: '我会说一点儿中文。', why: 'Umiejętność wyuczona = 会, a 一点儿 stoi przed rzeczownikiem.' }] },
  { id: 'xiang', lv: 'modal', icon: '想', title: '想 i 要: chcieć', sub: 'chciałbym kontra chcę / zamierzam',
    rule: '<b>想</b> = chciałbym, mam ochotę (łagodne). <b>要</b> = chcę, zamierzam, będę (zdecydowane, też „trzeba”). Oba stoją przed czasownikiem.',
    points: ['Przeczenie „nie chcę” = 不想, bo 不要 znaczy „nie rób tego!”.', '要 + rzeczownik = chcę to: 我要这个 = poproszę to.'],
    ex: [{ s: '我:wǒ:S·想:xiǎng:M·喝:hē:V·水:shuǐ:O', pl: 'Chciałbym się napić wody.' },
      { s: '我:wǒ:S·要:yào:M·买:mǎi:V·这个:zhège:O', pl: 'Kupię to (chcę to kupić).' },
      { s: '我:wǒ:S·不:bù:N·想:xiǎng:M·去:qù:V', pl: 'Nie chcę iść.' },
      { s: '你:nǐ:S·不要:búyào:N·说话:shuōhuà:V', pl: 'Nie rozmawiaj!' }],
    fill: [{ q: '我今天不 ___ 出去，太累了。', o: ['想', '要', '会'], a: '想', pl: 'Nie chce mi się dziś wychodzić, jestem zmęczony.' }],
    fix: [{ bad: '我想要不去。', good: '我不想去。', why: 'Przeczenie stoi przed czasownikiem modalnym: 不想.' }] },
  { id: 'yinggai', lv: 'modal', icon: '该', title: '应该 i 得: powinienem, muszę', sub: 'rada i konieczność',
    rule: '<b>应该</b> = powinienem (rada, tak wypada). <b>得</b> (czyt. <b>děi</b>) = muszę (w mowie potocznej). Oba przed czasownikiem.',
    points: ['Przeczenie 得 to 不用 = nie trzeba: 你不用来.', '不应该 = nie powinieneś.', 'Ten sam znak 得 jako „de” znaczy coś innego (lekcja o trzech de).'],
    ex: [{ s: '你:nǐ:S·应该:yīnggāi:M·休息:xiūxi:V', pl: 'Powinieneś odpocząć.' },
      { s: '我:wǒ:S·得:děi:M·走:zǒu:V·了:le:P', pl: 'Muszę już iść.' },
      { s: '你:nǐ:S·不用:búyòng:N·来:lái:V', pl: 'Nie musisz przychodzić.' }],
    fill: [{ q: '太晚了，我 ___ 回家了。', o: ['得', '会', '过'], a: '得', pl: 'Jest późno, muszę wracać do domu.' }],
    fix: [{ bad: '你不得来。', good: '你不用来。', why: '„Nie musisz” to 不用, a nie 不得.' }] },
  // ——— Liczby w życiu: ceny, godziny, daty, telefony ———
  { id: 'price', lv: 'life', icon: '块', title: 'Ceny: 多少钱 i 块', sub: 'ile kosztuje, 38,50 ¥ na głos',
    rule: 'Cena na głos: <b>liczba + 块 (juan) + liczba dziesiątek groszy</b>. 块 to potoczne 元, a 毛 to potoczne 角 (0,10 ¥). Ostatnią jednostkę zwykle się opuszcza: <b>三十八块五</b> = 38,50 ¥. Pytanie: <b>多少钱?</b> = ile kosztuje?',
    points: ['Przed 块 „dwa” to 两: 两块 = 2 ¥ (ale 十二块 = 12 ¥).', 'Na metkach i paragonach pisze się 元: ¥38.5 = 三十八元五角.', 'Taniej? 便宜一点儿吧! A „za drogo” to 太贵了.'],
    ex: [{ s: '这个:zhège:S·多少钱:duōshao qián:Q', pl: 'Ile to kosztuje?' },
      { s: '三十八块五:sānshíbā kuài wǔ:K', pl: '38,50 ¥.' },
      { s: '一杯:yì bēi:K·奶茶:nǎichá:S·十五块:shíwǔ kuài:K', pl: 'Jedna herbata z mlekiem kosztuje 15 ¥.' }],
    fill: [{ q: '这个苹果 ___ 钱？', o: ['多少', '几', '什么'], a: '多少', pl: 'Ile kosztuje to jabłko?' },
      { q: '一共 ___ 块。', o: ['两', '二', '双'], a: '两', pl: 'Razem 2 ¥.' }],
    fix: [{ bad: '这个是多少钱块？', good: '这个多少钱？', why: 'Pytamy samym 多少钱, bez 是 i bez 块.' }, { bad: '二块钱', good: '两块钱', why: 'Przed jednostką (块) mówimy 两, nie 二.' }] },
  { id: 'clock', lv: 'life', icon: '点', title: 'Godziny: 点, 半, 刻, 差', sub: 'która godzina i o której',
    rule: 'Godzina: <b>liczba + 点</b> (+ minuty + 分). <b>半</b> = wpół, <b>一刻</b> = kwadrans, <b>差</b> = za (brakuje): 差五分九点 = za pięć dziewiąta. Pytanie: <b>现在几点?</b> Godzina, o której coś robisz, stoi <b>przed</b> czasownikiem.',
    points: ['2:00 to 两点, nie 二点.', 'Pora dnia przed godziną: 上午十点 (10 rano), 晚上八点 (8 wieczorem).', 'Szyk: 我八点上班 = pracę zaczynam o 8 (godzina przed czasownikiem, jak w lekcji o czasie i miejscu).'],
    ex: [{ s: '现在:xiànzài:T·几点:jǐ diǎn:Q', pl: 'Która jest teraz godzina?' },
      { s: '现在:xiànzài:T·三点半:sān diǎn bàn:K', pl: 'Jest wpół do czwartej.' },
      { s: '我:wǒ:S·晚上八点:wǎnshang bā diǎn:T·吃饭:chīfàn:V', pl: 'Jem kolację o ósmej wieczorem.' }],
    fill: [{ q: '现在 ___ 点？', o: ['几', '多少', '什么'], a: '几', pl: 'Która godzina?' },
      { q: '我七点 ___ 起床。', o: ['半', '的', '了'], a: '半', pl: 'Wstaję o wpół do ósmej.' }],
    fix: [{ bad: '我吃饭晚上八点。', good: '我晚上八点吃饭。', why: 'Godzina stoi przed czasownikiem, a nie na końcu zdania.' }, { bad: '现在二点。', good: '现在两点。', why: 'Druga godzina to 两点.' }] },
  { id: 'date', lv: 'life', icon: '号', title: 'Daty: od roku do dnia', sub: '2026年12月11号, 星期五',
    rule: 'Data idzie <b>od największej jednostki do najmniejszej</b>: rok 年 → miesiąc 月 → dzień 号 (w piśmie 日) → dzień tygodnia 星期. Rok czyta się cyfra po cyfrze: <b>二零二六年</b>. Miesiące to numery: 十二月 = grudzień.',
    points: ['Dni tygodnia: 星期一 (poniedziałek) … 星期六, a niedziela to 星期天 albo 星期日. Potocznie też 周一, 礼拜一.', 'Pytania: 今天几号? (którego dziś?), 今天星期几? (jaki dziś dzień tygodnia?).', 'Urodziny: 我的生日是六月二号 = moje urodziny są 2 czerwca.'],
    ex: [{ s: '今天:jīntiān:T·几号:jǐ hào:Q', pl: 'Którego jest dzisiaj?' },
      { s: '今天:jīntiān:T·十二月十一号:shí\'èr yuè shíyī hào:K·星期五:xīngqīwǔ:K', pl: 'Dziś jest 11 grudnia, piątek.' },
      { s: '我的:wǒ de:X·生日:shēngrì:S·是:shì:V·六月二号:liù yuè èr hào:K', pl: 'Moje urodziny są 2 czerwca.' }],
    fill: [{ q: '今天星期 ___ ？', o: ['几', '多少', '哪'], a: '几', pl: 'Jaki dziś dzień tygodnia?' },
      { q: '二零二七年一月一 ___', o: ['号', '点', '块'], a: '号', pl: '1 stycznia 2027.' }],
    fix: [{ bad: '十一号十二月', good: '十二月十一号', why: 'Najpierw miesiąc, potem dzień: od największej jednostki.' }, { bad: '两千二十六年', good: '二零二六年', why: 'Rok czyta się cyfra po cyfrze.' }] },
  { id: 'phone', lv: 'life', icon: '万', title: 'Numery i duże liczby', sub: '幺 w telefonie, 万 = 10 000',
    rule: 'W numerach telefonu, pokoi i autobusów cyfry czyta się po kolei, a <b>1 to 幺 (yāo)</b>, żeby nie pomylić go z 七. Duże liczby liczy się w <b>万</b> (10 000): 两万 = 20 000, 十万 = 100 000. Pytanie o numer: <b>你的电话号码是多少?</b>',
    points: ['Numer pokoju czy autobusu też cyframi: 三零幺 = pokój 301, 一零八路 = autobus 108.', '一万五 = 15 000 (jak 三十八块五: ostatnia jednostka opuszczona).', '“Dwa” przed 百, 千, 万 to zwykle 两: 两百, 两千, 两万.'],
    ex: [{ s: '你的:nǐ de:X·电话号码:diànhuà hàomǎ:S·是:shì:V·多少:duōshao:Q', pl: 'Jaki jest twój numer telefonu?' },
      { s: '幺三八:yāo sān bā:K·二零幺五:èr líng yāo wǔ:K', pl: '138 2015 (numer telefonu).' },
      { s: '这个:zhège:S·一万五:yíwàn wǔ:K', pl: 'To kosztuje 15 000.' }],
    fill: [{ q: '你的电话号码是 ___ ？', o: ['多少', '几', '什么'], a: '多少', pl: 'Jaki jest twój numer telefonu?' },
      { q: '一 ___ = 10 000', o: ['万', '千', '百'], a: '万', pl: 'dziesięć tysięcy' }],
    fix: [{ bad: '十千', good: '一万', why: '10 000 to osobna jednostka: 一万.' }, { bad: '我住一零一房间。', good: '我住幺零幺房间。', why: 'W numerach pokoi 1 czyta się 幺.' }] },
];

// Dosłowne tłumaczenie: dla każdego przykładu słowo po słowie (w chińskim szyku) i polskie zdanie,
// w którym {indeksy|słowa} wskazują, które chińskie słowa oddają (kolor = rola pierwszego z nich).
const LIT = {
"price#0": ["to|ile pieniędzy", "{1|Ile} {0|to} {1|kosztuje}?"],
"price#1": ["38 juanów 5 (dziesiątek groszy)", "{0|38,50 ¥}."],
"price#2": ["jeden kubek|herbata z mlekiem|15 juanów", "{0|Jedna} {1|herbata z mlekiem} kosztuje {2|15 ¥}."],
"clock#0": ["teraz|ile godzin", "{1|Która} jest {0|teraz} {1|godzina}?"],
"clock#1": ["teraz|trzecia godzina i pół", "{0|Jest} {1|wpół do czwartej}."],
"clock#2": ["ja|wieczór ósma godzina|jeść posiłek", "{2|Jem kolację} {1|o ósmej wieczorem}."],
"date#0": ["dziś|który numer", "{1|Którego} jest {0|dzisiaj}?"],
"date#1": ["dziś|dwunasty miesiąc jedenasty numer|tydzień piąty", "{0|Dziś} jest {1|11 grudnia}, {2|piątek}."],
"date#2": ["mój|urodziny|być|szósty miesiąc drugi numer", "{0|Moje} {1|urodziny} {2|są} {3|2 czerwca}."],
"phone#0": ["twój|numer telefonu|być|ile", "{3|Jaki} {2|jest} {0|twój} {1|numer telefonu}?"],
"phone#1": ["jeden trzy osiem|dwa zero jeden pięć", "{0,1|138 2015} (numer telefonu)."],
"phone#2": ["to|10 000 i 5 (tysięcy)", "{0|To} kosztuje {1|15 000}."],
"svo#0": [
"ja|pić|herbata",
"{1,0|Piję} {2|herbatę}."
],
"svo#1": [
"ona|uczyć się|chiński",
"{0|Ona} {1|uczy się} {2|chińskiego}."
],
"svo#2": [
"my|oglądać|film",
"{1,0|Oglądamy} {2|film}."
],
"shi#0": [
"ja|być|student",
"{1,0|Jestem} {2|studentem}."
],
"shi#1": [
"on|być|ja|(czyj?)|starszy brat",
"{0|On} {1|jest} {2,3|moim} {4|starszym bratem}."
],
"shi#2": [
"to|nie|być|moja książka",
"{0|To} {1|nie} {2|jest} {3|moja książka}."
],
"hen#0": [
"ona|bardzo|zadowolony",
"{0|Ona} jest {2|zadowolona}."
],
"hen#1": [
"dziś|bardzo|zimny",
"{0|Dziś} jest {2|zimno}."
],
"hen#2": [
"to|nie|drogi",
"{0|To} {1|nie} jest {2|drogie}."
],
"ma#0": [
"ty|być|Chińczyk|(pytanie)",
"{3|Czy} {1,0|jesteś} {2|Chińczykiem}?"
],
"ma#1": [
"ty|iść|dokąd",
"{2|Dokąd} {1,0|idziesz}?"
],
"ma#2": [
"on|być|kto",
"{2|Kim} {0|on} {1|jest}?"
],
"ma#3": [
"ja|bardzo|dobry||ty|(a…?)",
"{2|Dobrze}, {5|a} {4|ty}?"
],
"bumei#0": [
"ja|nie|pić|kawa",
"{1|Nie} {2,0|piję} {3|kawy}."
],
"bumei#1": [
"ja|wczoraj|nie (stało się)|iść",
"{1|Wczoraj} {2|nie} {3,0|poszedłem}."
],
"bumei#2": [
"on|nie mieć|pieniądze",
"{0|On} {1|nie ma} {2|pieniędzy}."
],
"when#0": [
"ja|jutro|w domu|pracować",
"{1|Jutro} {3,0|pracuję} {2|w domu}."
],
"when#1": [
"on|codziennie|godzina 7|wstawać",
"{0|On} {1|codziennie} {3|wstaje} {2|o siódmej}."
],
"when#2": [
"my|w|restauracja|jeść posiłek",
"{3,0|Jemy} {1|w} {2|restauracji}."
],
"de1#0": [
"to|być|ja|(czyj?)|książka",
"{0|To} {1|jest} {2,3|moja} {4|książka}."
],
"de1#1": [
"mama|(czyj?)|telefon|bardzo|nowy",
"{2|Telefon} {0,1|mamy} jest {4|nowy}."
],
"de1#2": [
"ja|kupić|(który)|książka|bardzo|ciekawy",
"{3|Książka}, {2|którą} {1,0|kupiłem}, jest {5|ciekawa}."
],
"le1#0": [
"ja|kupić|(zrobione)|jedna sztuka|książka",
"{1,0,2|Kupiłem} {3|(jedną)} {4|książkę}."
],
"le1#1": [
"on|pić|(zrobione)|dwie filiżanki|kawa",
"{1,0,2|Wypił} {3|dwie} {4|kawy}."
],
"le1#2": [
"ja|nie (stało się)|kupić|książka",
"{1|Nie} {2,0|kupiłem} {3|książki}."
],
"le2#0": [
"padać deszcz|(zmiana)",
"{1|Zaczęło} {0|padać}."
],
"le2#1": [
"ja|głodny|(zmiana)",
"{1,0,2|Zgłodniałem}."
],
"le2#2": [
"on|20 lat|(już, zmiana)",
"{0|Ma} {2|już} {1|dwadzieścia lat}."
],
"le2#3": [
"ja|nie|iść|(zmiana)",
"{3|Już} {1|nie} {2,0|idę}."
],
"guo#0": [
"ja|iść, jechać|(kiedyś)|Chiny",
"{1,0|Byłem} {2|kiedyś} {3|w Chinach}."
],
"guo#1": [
"ty|jeść|(kiedyś)|pierożki|(pytanie)",
"{1,0|Jadłeś} {2|kiedyś} {3|pierożki}{4|?}"
],
"guo#2": [
"ja|nie (stało się)|oglądać|(kiedyś)|ten film",
"{3|Nigdy} {1|nie} {2,0|widziałem} {4|tego filmu}."
],
"zhe#0": [
"drzwi|otwierać|(trwa)",
"{0|Drzwi} {2|są} {1|otwarte}."
],
"zhe#1": [
"ona|nosić ubranie|(trwa)|czerwona sukienka",
"{1,0|Ma} {2|na sobie} {3|czerwoną sukienkę}."
],
"zhe#2": [
"on|uśmiechać się|(w trakcie)|mówić",
"{3,0|Powiedział} {1,2|z uśmiechem}."
],
"zai#0": [
"ja|(właśnie)|jeść posiłek",
"{1|Właśnie} {2,0|jem}."
],
"zai#1": [
"on|(akurat)|spać|(teraz)",
"{0|On} {1|akurat} {2|śpi}."
],
"zai#2": [
"wczoraj o 8|ja|(właśnie)|czytać|książka",
"{0|Wczoraj o ósmej} {3,1|czytałem} {4|książkę}."
],
"yaole#0": [
"(zaraz)|padać deszcz|(zmiana)",
"{0|Zaraz} {1|będzie padać}."
],
"yaole#1": [
"my|(zaraz)|dotrzeć|(zmiana)",
"{1|Zaraz} {2,0|będziemy na miejscu}."
],
"yaole#2": [
"pociąg|(zaraz)|odjeżdżać|(zmiana)",
"{0|Pociąg} {1|zaraz} {2|odjedzie}."
],
"ba#0": [
"ja|(把: biorę)|książka|kłaść|na stole|(zrobione)",
"{3,0|Położyłem} {2|książkę} {4|na stole}."
],
"ba#1": [
"proszę|(把: biorę)|drzwi|zamknąć",
"{0|Proszę} {3|zamknąć} {2|drzwi}."
],
"ba#2": [
"ja|(把: biorę)|praca domowa|robić|(do końca)|(zrobione)",
"{4,3,0|Skończyłem} {2|pracę domową}."
],
"bei#0": [
"mój telefon|(zostać)|kraść|(zrobione)",
"{2,1|Ukradziono} {0|mi telefon}."
],
"bei#1": [
"ciasto|(zostać, przez)|on|jeść|(zrobione)",
"{0|Ciasto} {1|zostało} {3|zjedzone} {1|przez} {2|niego}."
],
"bei#2": [
"on|(zostać, przez)|nauczyciel|krytykować|(zrobione)",
"{2|Nauczyciel} {0|go} {3|skrytykował}."
],
"bi#0": [
"ja|(niż)|on|wysoki",
"{0|Jestem} {3|wyższy} {1|od} {2|niego}."
],
"bi#1": [
"dziś|(niż)|wczoraj|zimny|trochę",
"{0|Dziś} jest {4|trochę} {3|zimniej} {1|niż} {2|wczoraj}."
],
"bi#2": [
"on|(niż)|ja|duży, starszy|3 lata",
"{0|Jest} {1,2|ode mnie} {3|starszy} {4|o trzy lata}."
],
"bi#3": [
"ja|nie (aż tak)|on|wysoki",
"{1|Nie} {0|jestem} tak {3|wysoki} jak {2|on}."
],
"shide#0": [
"ja|(to…)|lecieć samolotem|przybyć|(…właśnie)",
"{3,0|Przyleciałem} {2|samolotem}."
],
"shide#1": [
"ty|(to…)|kiedy|przybyć|(…właśnie)",
"{2|Kiedy} {3,0|przyjechałeś}?"
],
"shide#2": [
"on|(to…)|w Pekinie|urodzić się|(…właśnie)",
"{3,0|Urodził się} {2|w Pekinie}."
],
"dedede#0": [
"ona|kupić|(zrobione)|ładny|(jaki?)|ubrania",
"{1,0,2|Kupiła} {3,4|ładne} {5|ubrania}."
],
"dedede#1": [
"ona|mówić|(jak?)|bardzo|szybki",
"{0|Ona} {1|mówi} {4,2|szybko}."
],
"dedede#2": [
"on|powoli|(w jaki sposób)|iść",
"{0|On} {3|idzie} {1,2|powoli}."
],
"result#0": [
"ja|słuchać|(zrozumieć)|(zrobione)",
"{2,0|Zrozumiałem} {1|(to, co słyszałem)}."
],
"result#1": [
"ja|szukać|(znaleźć)|(zrobione)|moje klucze",
"{2,1,0|Znalazłem} {4|swoje klucze}."
],
"result#2": [
"ja|nie (stało się)|patrzeć|(dostrzec)|on",
"{1|Nie} {3,2,0|zauważyłem} {4|go}."
],
"dir#0": [
"proszę|wchodzić|(tu, do mnie)",
"{0|Proszę} {1,2|wejść}."
],
"dir#1": [
"on|biec|(na zewnątrz, ode mnie)|(zrobione)",
"{1,0|Wybiegł} {2|na zewnątrz}."
],
"dir#2": [
"ja|jutro|wracać|(tu, do mnie)",
"{2,0|Wrócę} {1|jutro}."
],
"hui#0": [
"ja|umieć|mówić|chiński",
"{1,0|Umiem} {2|mówić} {3|po chińsku}."
],
"hui#1": [
"ja|dziś|nie|móc|przyjść",
"{1|Dziś} {2|nie} {3,0|mogę} {4|przyjść}."
],
"hui#2": [
"ja|wolno, móc|siedzieć|tutaj|(pytanie)",
"{1,0|Mogę} {3|tu} {2|usiąść}{4|?}"
],
"hui#3": [
"jutro|(pewnie będzie)|padać deszcz",
"{0|Jutro} {1|będzie} {2|padać}."
],
"xiang#0": [
"ja|chcieć, mieć ochotę|pić|woda",
"{1,0|Chciałbym} {2|się napić} {3|wody}."
],
"xiang#1": [
"ja|chcieć, zamierzać|kupić|to",
"{2,1,0|Kupię} {3|to}."
],
"xiang#2": [
"ja|nie|chcieć|iść",
"{1|Nie} {2,0|chcę} {3|iść}."
],
"xiang#3": [
"ty|nie (rób)|rozmawiać",
"{1|Nie} {2,0|rozmawiaj}!"
],
"yinggai#0": [
"ty|powinien|odpoczywać",
"{1,0|Powinieneś} {2|odpocząć}."
],
"yinggai#1": [
"ja|musieć|iść|(już)",
"{1,0|Muszę} {3|już} {2|iść}."
],
"yinggai#2": [
"ty|nie musieć|przyjść",
"{1,0|Nie musisz} {2|przychodzić}."
]
};
for (const l of LESSONS) l.ex.forEach((e, i) => { const x = LIT[`${l.id}#${i}`]; if (x) { e.gl = x[0].split('|'); e.pa = x[1]; } });

export const BY_LESSON = new Map(LESSONS.map((l) => [l.id, l]));

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// Zestaw ćwiczeń lekcji: ułóż każde przykładowe zdanie, wskaż role, luki i poprawki.
export function lessonExercises(l) {
  const out = [];
  for (const e of l.ex) {
    const segs = parseSent(e.s).filter((x) => x.t.trim() && !/^[，。？！,.?!]$/.test(x.t));
    if (segs.length >= 3) out.push({ k: 'order', segs, pl: e.pl });
  }
  for (const e of l.ex) {
    const segs = parseSent(e.s);
    const roles = ['V', 'S', 'O', 'A', 'T', 'L', 'M', 'N', 'R', 'Q', 'D'].filter((r) => segs.filter((x) => x.r === r).length === 1);
    if (roles.length && segs.length >= 3) out.push({ k: 'role', segs, pl: e.pl, want: roles[Math.floor(Math.random() * Math.min(2, roles.length))] });
  }
  for (const f of l.fill || []) out.push({ k: 'fill', ...f, o: shuffle(f.o) });
  for (const f of l.fix || []) out.push({ k: 'fix', ...f, o: shuffle([f.good, f.bad]) });
  // Kolejność: najpierw rozpoznawanie, potem budowanie; w obrębie rodzaju losowo.
  const order = { role: 0, fill: 1, fix: 2, order: 3 };
  return shuffle(out).sort((a, b) => order[a.k] - order[b.k]).slice(0, 10);
}
