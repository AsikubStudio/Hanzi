// Mini-książki HSK 1–2: krótkie historie po ~15 stron, codzienny język, z ilustracjami.
// Strona: { zh, pl, sc? } – zh można dzielić na słowa ukośnikiem „/”, a wymowę wymusić w nawiasie: 还[hái].
// sc = scena ilustracji: { bg, it: [[element, x, y, skala, odbicie]] } (rysuje ją ui.js w stylu książki: 'ink' albo 'line').

export const BOOKS = [
  {
    id: 'mao', zh: '我的猫不见了', pl: 'Mój kot zniknął', style: 'ink', level: 'HSK 1–2',
    blurb: 'Rano kot Baibai znika. Xiaomei szuka go w całym bloku… a sąsiadce ginie ryba.',
    pages: [
      { zh: '我叫小美。我有一只[zhī]猫，它叫白白。白白很白，也很胖。它最喜欢吃鱼。', pl: 'Mam na imię Xiaomei. Mam kota, nazywa się Baibai. Baibai jest bardzo biały i bardzo gruby. Najbardziej lubi jeść ryby.', sc: { bg: 'room', it: [['girl', 110, 130, 1], ['cat', 200, 150, 1.1], ['fish', 245, 158, 0.8]] } },
      { zh: '今天早上，我起床以后，没有看见白白。“白白！白白！你在哪儿？”家里没有猫的声音。', pl: 'Dziś rano, kiedy wstałam, nie zobaczyłam Baibai. „Baibai! Baibai! Gdzie jesteś?” W domu nie było słychać kota.', sc: { bg: 'room', it: [['bed', 90, 150, 1], ['girl', 200, 130, 1]] } },
      { zh: '我很着急。我看了桌子下面，也看了床上面。没有！白白不在家。', pl: 'Bardzo się zdenerwowałam. Zajrzałam pod stół i na łóżko. Nic! Baibai nie ma w domu.' },
      { zh: '我去问邻居王阿姨：“阿姨，您看见我的猫了吗？”王阿姨说：“没看见。可是我的鱼不见了！”', pl: 'Poszłam zapytać sąsiadkę, panią Wang: „Proszę pani, widziała pani mojego kota?” Pani Wang powiedziała: „Nie widziałam. Ale zniknęła mi ryba!”', sc: { bg: 'day', it: [['house', 70, 130, 1], ['girl', 160, 135, 1], ['lady', 225, 135, 1, 1]] } },
      { zh: '鱼不见了？我想：一定是白白！王阿姨说：“走，我们一起去找。”', pl: 'Ryba zniknęła? Pomyślałam: to na pewno Baibai! Pani Wang powiedziała: „Chodź, poszukamy razem.”' },
      { zh: '楼下有一个小商店。老板说：“白猫？昨天晚上我看见一只[zhī]白猫，它吃了我的面包。”', pl: 'Na dole jest mały sklep. Właściciel powiedział: „Biały kot? Wczoraj wieczorem widziałem białego kota, zjadł mi chleb.”', sc: { bg: 'day', it: [['shop', 160, 125, 1], ['man', 82, 140, 0.9], ['girl', 238, 140, 0.9, 1]] } },
      { zh: '“它也吃面包？”我说，“对不起，老板，我给您钱。”', pl: '„On je też chleb?” – powiedziałam. – „Przepraszam pana, oddam panu pieniądze.”' },
      { zh: '我们走到公园。公园里有很多人，有人跑步，有人唱歌。可是没有白猫。', pl: 'Doszłyśmy do parku. W parku było dużo ludzi: jedni biegali, inni śpiewali. Ale białego kota nie było.', sc: { bg: 'day', it: [['tree', 60, 120, 1.1], ['tree', 270, 125, 0.9], ['girl', 140, 140, 0.9], ['lady', 190, 140, 0.9]] } },
      { zh: '一个小男孩说：“姐姐，你找猫吗？我看见了！它在树上！”', pl: 'Jakiś chłopczyk powiedział: „Proszę pani, szuka pani kota? Widziałem! Jest na drzewie!”' },
      { zh: '我们跑到树下面。树上真的有白色的东西。可是那不是猫，是一件白衣服！大家都笑了。', pl: 'Pobiegłyśmy pod drzewo. Na drzewie naprawdę było coś białego. Ale to nie był kot, tylko biała koszulka! Wszyscy się śmiali.', sc: { bg: 'day', it: [['tree', 160, 115, 1.4], ['shirt', 175, 70, 0.8], ['girl', 90, 145, 0.9], ['lady', 245, 145, 0.9, 1]] } },
      { zh: '晚上，我很累，也很难过。我回到家，打开门……', pl: 'Wieczorem byłam bardzo zmęczona i smutna. Wróciłam do domu, otworzyłam drzwi…', sc: { bg: 'night', it: [['moon', 250, 50, 1], ['house', 130, 130, 1.1], ['girl', 200, 145, 0.85]] } },
      { zh: '我听到了“喵”的声音。声音是从厨房里来的。', pl: 'Usłyszałam „miau”. Dźwięk dochodził z kuchni.' },
      { zh: '我走进厨房。白白在我的大包里睡觉！包旁边还[hái]有王阿姨的鱼。', pl: 'Weszłam do kuchni. Baibai spał w mojej dużej torbie! Obok torby leżała jeszcze ryba pani Wang.', sc: { bg: 'room', it: [['bag', 160, 150, 1.3], ['cat', 160, 135, 0.9], ['fish', 225, 162, 0.8]] } },
      { zh: '“白白！你一天都在家？！”白白看了看我，说：“喵。”', pl: '„Baibai! Byłeś cały dzień w domu?!” Baibai spojrzał na mnie i powiedział: „Miau.”' },
      { zh: '第二天，我给王阿姨买了两条新鱼。现在楼里的人都叫白白“鱼先生”。', pl: 'Następnego dnia kupiłam pani Wang dwie nowe ryby. Teraz wszyscy w bloku nazywają Baibai „Panem Rybą”.', sc: { bg: 'day', it: [['lady', 110, 135, 1], ['fish', 160, 150, 0.9], ['fish', 185, 160, 0.9], ['cat', 240, 150, 1, 1]] } },
    ],
  },
  {
    id: 'jianmian', zh: '第一次见面', pl: 'Pierwsze spotkanie', style: 'line', level: 'HSK 1–2',
    blurb: 'Daming po raz pierwszy spotyka Xiaoyu z internetu. Zła kawiarnia, zła dziewczyna, za słodka herbata.',
    pages: [
      { zh: '大明在网上认识了一个女孩，她叫小雨。他们每天聊天，可是还[hái]没有见过面。', pl: 'Daming poznał w internecie dziewczynę, ma na imię Xiaoyu. Codziennie ze sobą piszą, ale jeszcze się nie spotkali.', sc: { bg: 'room', it: [['boy', 110, 135, 1], ['phone', 170, 120, 1]] } },
      { zh: '今天下午三点，他们要在一个咖啡馆见面。大明很紧张，他换了三次衣服。', pl: 'Dziś o trzeciej po południu mają się spotkać w kawiarni. Daming bardzo się denerwuje, trzy razy zmieniał ubranie.', sc: { bg: 'room', it: [['shirt', 90, 120, 0.9], ['shirt', 130, 110, 0.9], ['boy', 210, 135, 1]] } },
      { zh: '小雨说：“我穿红色的衣服。”大明两点半就到了咖啡馆。', pl: 'Xiaoyu napisała: „Będę ubrana na czerwono.” Daming był w kawiarni już o wpół do trzeciej.' },
      { zh: '咖啡馆里有一个穿红衣服的女孩。大明走过去说：“你好！你是小雨吧？我是大明！”', pl: 'W kawiarni siedziała dziewczyna w czerwonym. Daming podszedł i powiedział: „Cześć! Ty jesteś Xiaoyu, prawda? Jestem Daming!”', sc: { bg: 'cafe', it: [['table', 160, 160, 1], ['girl', 115, 140, 1, 0, 'red'], ['boy', 215, 140, 1, 1]] } },
      { zh: '女孩看了看他，说：“对不起，我不认识你。我在等我男朋友。”大明的脸红了。', pl: 'Dziewczyna spojrzała na niego i powiedziała: „Przepraszam, nie znam cię. Czekam na swojego chłopaka.” Daming się zaczerwienił.' },
      { zh: '这时候，一个很高很大的男人走进来了。他问大明：“你是谁？”大明说：“我……我是来喝咖啡的！”', pl: 'W tym momencie wszedł bardzo wysoki i duży mężczyzna. Zapytał Daminga: „A ty kto?” Daming odpowiedział: „Ja… ja przyszedłem na kawę!”', sc: { bg: 'cafe', it: [['bigman', 210, 125, 1.2, 1], ['boy', 120, 145, 0.9]] } },
      { zh: '大明坐下，叫服务员：“我要一杯咖啡，不要糖。”服务员给了他一杯茶，里面有很多糖。', pl: 'Daming usiadł i zawołał kelnera: „Poproszę kawę, bez cukru.” Kelner przyniósł mu herbatę z mnóstwem cukru.', sc: { bg: 'cafe', it: [['table', 160, 160, 1], ['cup', 160, 135, 1], ['boy', 105, 145, 0.95]] } },
      { zh: '三点到了。三点十分了。小雨还[hái]没来。大明想：“她是不是不来了？”', pl: 'Wybiła trzecia. Dziesięć po trzeciej. Xiaoyu jeszcze nie przyszła. Daming pomyślał: „Może ona nie przyjdzie?”', sc: { bg: 'cafe', it: [['clock', 230, 70, 1], ['boy', 130, 145, 1]] } },
      { zh: '他的手机响了。是小雨：“我到了！你在哪儿？我穿红衣服。”大明看了看：咖啡馆里没有别的女孩。', pl: 'Zadzwonił mu telefon. To Xiaoyu: „Jestem! Gdzie jesteś? Mam czerwone ubranie.” Daming się rozejrzał: w kawiarni nie było innej dziewczyny.' },
      { zh: '“我在门口旁边的桌子。”“我也在门口旁边……”大明站起来，往外看。', pl: '„Siedzę przy stoliku obok wejścia.” „Ja też jestem obok wejścia…” Daming wstał i wyjrzał na zewnątrz.' },
      { zh: '外面还[hái]有一个咖啡馆！名字一样，就在旁边！小雨在那儿，对他笑。', pl: 'Na zewnątrz była druga kawiarnia! Taka sama nazwa, tuż obok! Xiaoyu siedziała tam i się do niego uśmiechała.', sc: { bg: 'day', it: [['shop', 95, 125, 0.9], ['shop', 225, 125, 0.9], ['girl', 230, 150, 0.8, 1, 'red']] } },
      { zh: '大明跑出去，可是他忘了：他手里还[hái]有那杯很甜的茶。茶都到了他的衣服上。', pl: 'Daming wybiegł, ale zapomniał, że trzyma w ręce tę bardzo słodką herbatę. Cała herbata wylądowała na jego ubraniu.', sc: { bg: 'day', it: [['boy', 150, 140, 1.1], ['cup', 190, 115, 0.9], ['splash', 165, 150, 1]] } },
      { zh: '小雨看见他，笑得说不出话：“你好……大明？你的衣服……”', pl: 'Xiaoyu zobaczyła go i ze śmiechu nie mogła wydobyć słowa: „Cześć… Daming? Twoje ubranie…”' },
      { zh: '大明说：“这是我的……新衣服。很好看吧？”两个人都笑了。', pl: 'Daming odpowiedział: „To moje… nowe ubranie. Ładne, prawda?” Oboje się roześmiali.', sc: { bg: 'day', it: [['boy', 130, 140, 1], ['girl', 200, 140, 1, 1, 'red'], ['heart', 165, 85, 0.8]] } },
      { zh: '后来他们常常说起那一天。小雨说：“那是我最好的第一次见面。”大明说：“下次我先问好是哪个咖啡馆！”', pl: 'Potem często wspominali ten dzień. Xiaoyu mówi: „To było moje najlepsze pierwsze spotkanie.” Daming mówi: „Następnym razem najpierw upewnię się, która to kawiarnia!”' },
    ],
  },
  {
    id: 'xiaolong', zh: '小龙学中文', pl: 'Smok uczy się chińskiego', style: 'ink', level: 'HSK 1–2',
    blurb: 'Mały smok myli tony: zamiast pierogów zamawia spanie, a na „mama” przybiegają konie. Jeleń próbuje go uczyć.',
    pages: [
      { zh: '在很高很高的山上，住着一条小龙。小龙很大，可是它的中文很不好。', pl: 'Wysoko, wysoko w górach mieszkał mały smok. Smok był duży, ale jego chiński był bardzo słaby.', sc: { bg: 'mount', it: [['moon', 255, 45, 0.9], ['dragon', 150, 120, 1.1]] } },
      { zh: '它的好朋友是一只[zhī]小鹿。小鹿说：“小龙，我教[jiāo]你中文吧！”小龙说：“好啊！谢谢你！”', pl: 'Jego dobrym przyjacielem był mały jeleń. Jeleń powiedział: „Smoku, nauczę cię chińskiego!” Smok odpowiedział: „Dobrze! Dziękuję!”', sc: { bg: 'mount', it: [['dragon', 110, 125, 1], ['deer', 220, 135, 1, 1]] } },
      { zh: '第一课：“妈妈”。小龙说：“马马！”山下的马都跑来了。小鹿笑了：“不是马，是妈！”', pl: 'Lekcja pierwsza: „mama”. Smok powiedział: „mǎmǎ!” Wszystkie konie spod góry przybiegły. Jeleń się roześmiał: „Nie koń (mǎ), tylko mama (mā)!”', sc: { bg: 'mount', it: [['dragon', 90, 120, 0.9], ['horse', 190, 150, 0.8], ['horse', 245, 152, 0.7, 1], ['deer', 145, 145, 0.7]] } },
      { zh: '第二天，小龙饿了。它去饭馆说：“我要睡觉！”服务员说：“睡觉？我们这儿没有床。”', pl: 'Następnego dnia smok zgłodniał. Poszedł do restauracji i powiedział: „Poproszę spanie (shuìjiào)!” Kelner odpowiedział: „Spanie? Nie mamy tu łóżek.”', sc: { bg: 'night', it: [['shop', 190, 125, 1], ['dragon', 90, 125, 0.9]] } },
      { zh: '小鹿说：“小龙，你要的是‘水饺’，不是‘睡觉’！”小龙说：“声调太难了！”', pl: 'Jeleń powiedział: „Smoku, chciałeś pierogi (shuǐjiǎo), a nie spanie (shuìjiào)!” Smok odpowiedział: „Tony są za trudne!”', sc: { bg: 'night', it: [['bowl', 160, 150, 1], ['deer', 95, 140, 0.9], ['dragon', 235, 125, 0.8, 1]] } },
      { zh: '第三天，小龙去商店。它说：“我要卖一个苹果。”老板说：“好啊，你的苹果在哪儿？我买。”', pl: 'Trzeciego dnia smok poszedł do sklepu. Powiedział: „Chcę sprzedać (mài) jabłko.” Sprzedawca odpowiedział: „Dobrze, gdzie masz to jabłko? Kupię.”', sc: { bg: 'mount', it: [['shop', 200, 125, 1], ['apple', 140, 150, 1], ['dragon', 80, 125, 0.8]] } },
      { zh: '小龙看了看自己的手：没有苹果。小鹿说：“是‘买’，第三声，不是‘卖’，第四声。”小龙说：“三声，四声……我头疼。”', pl: 'Smok spojrzał na swoje łapy: żadnego jabłka. Jeleń wyjaśnił: „Kupić to mǎi, trzeci ton, a nie mài, czwarty.” Smok jęknął: „Trzeci ton, czwarty ton… boli mnie głowa.”' },
      { zh: '小龙不想学了。它坐在山上，很不高兴。天黑了，下雨了。', pl: 'Smok nie chciał się już uczyć. Siedział na górze bardzo niezadowolony. Zrobiło się ciemno i zaczęło padać.', sc: { bg: 'rain', it: [['dragon', 160, 125, 1.1]] } },
      { zh: '小鹿来了，给它一碗热汤。小龙说：“谢谢，我喜欢糖！”小鹿说：“是‘汤’！不过……没关系。”', pl: 'Przyszedł jeleń i przyniósł mu miskę gorącej zupy (tāng). Smok powiedział: „Dziękuję, lubię cukier (táng)!” Jeleń: „Zupa! Ale… nieważne.”', sc: { bg: 'rain', it: [['dragon', 110, 125, 1], ['bowl', 180, 150, 0.8], ['deer', 235, 140, 0.9, 1]] } },
      { zh: '小鹿说：“学中文不难，每天学一点儿就好。我们一起唱声调歌吧！”', pl: 'Jeleń powiedział: „Nauka chińskiego nie jest trudna, wystarczy codziennie trochę. Zaśpiewajmy razem piosenkę o tonach!”' },
      { zh: '“一声高高走，二声往上走，三声下去再上来，四声快快往下走！”', pl: '„Pierwszy ton idzie wysoko, drugi idzie w górę, trzeci schodzi i wraca w górę, czwarty szybko leci w dół!”', sc: { bg: 'mount', it: [['tones', 160, 80, 1], ['dragon', 100, 135, 0.8], ['deer', 225, 145, 0.8, 1]] } },
      { zh: '小龙每天唱这个歌。它唱得很大声，山下的人都会唱了。', pl: 'Smok śpiewał tę piosenkę codziennie. Śpiewał tak głośno, że wszyscy ludzie pod górą też się jej nauczyli.' },
      { zh: '一个月以后，小龙去饭馆说：“我要一碗水饺，不要睡觉！”服务员笑了：“好的！”', pl: 'Miesiąc później smok poszedł do restauracji i powiedział: „Poproszę miskę pierogów, a nie spanie!” Kelner się uśmiechnął: „Oczywiście!”', sc: { bg: 'night', it: [['bowl', 175, 150, 1], ['dragon', 100, 125, 0.9]] } },
      { zh: '小龙也给妈妈打电话：“妈妈，我会说中文了！”这次，山下的马没有跑来。', pl: 'Smok zadzwonił też do mamy: „Mamo, umiem mówić po chińsku!” Tym razem konie spod góry nie przybiegły.', sc: { bg: 'mount', it: [['moon', 250, 45, 0.8], ['dragon', 150, 120, 1], ['phone', 205, 105, 0.7]] } },
      { zh: '小鹿说：“小龙，你真棒！”小龙说：“谢谢老师！明天我们学什么？”小鹿说：“明天学‘四是四，十是十’。”小龙说：“啊？！”', pl: 'Jeleń powiedział: „Smoku, jesteś super!” Smok: „Dziękuję, nauczycielu! Czego uczymy się jutro?” Jeleń: „Jutro łamańca: ‘cztery to cztery, dziesięć to dziesięć’.” Smok: „Co?!”' },
    ],
  },
  {
    id: 'beijing', zh: '北京的第一天', pl: 'Pierwszy dzień w Pekinie', style: 'line', level: 'HSK 1–2',
    blurb: 'Anna z Polski przylatuje do Pekinu. Taksówkarz mówi za szybko, w daniu z rybą nie ma ryby, a metro wiezie ją na koniec świata.',
    pages: [
      { zh: '安娜是波兰人。今天是她在北京的第一天。她学了一年中文，她觉得没问题。', pl: 'Anna jest Polką. Dziś jest jej pierwszy dzień w Pekinie. Uczyła się chińskiego przez rok i uważa, że da sobie radę.', sc: { bg: 'day', it: [['plane', 220, 60, 1], ['girl', 120, 140, 1, 0, 'blue'], ['bag', 165, 160, 0.7]] } },
      { zh: '下了飞机，她坐出租车去宾馆。司机说了很多话，说得很快。安娜只听懂了一个字：“好”。', pl: 'Po wyjściu z samolotu pojechała taksówką do hotelu. Kierowca dużo mówił, i to bardzo szybko. Anna zrozumiała tylko jedno słowo: „dobrze”.', sc: { bg: 'day', it: [['car', 160, 145, 1.2]] } },
      { zh: '安娜说：“请您慢一点儿说。”司机说：“好！”然后他说得更快了。', pl: 'Anna powiedziała: „Proszę mówić trochę wolniej.” Kierowca odpowiedział: „Dobrze!” A potem mówił jeszcze szybciej.' },
      { zh: '到了宾馆，安娜很饿。她去旁边的饭馆。菜单上没有图片，只有汉字。', pl: 'W hotelu Anna była bardzo głodna. Poszła do restauracji obok. W menu nie było zdjęć, same znaki.', sc: { bg: 'cafe', it: [['table', 160, 160, 1], ['menu', 160, 128, 1], ['girl', 105, 145, 1, 0, 'blue']] } },
      { zh: '她看见了“鱼香肉丝”。她想：鱼？好，我喜欢鱼！', pl: 'Zobaczyła „yúxiāng ròusī”. Pomyślała: ryba (yú)? Super, lubię ryby!' },
      { zh: '菜来了。里面没有鱼，只有肉！服务员说：“鱼香肉丝没有鱼。”安娜说：“那为什么叫鱼？”服务员也不知道。', pl: 'Przyszło danie. W środku nie było ryby, tylko mięso! Kelner powiedział: „W yúxiāng ròusī nie ma ryby.” Anna: „To dlaczego nazywa się ryba?” Kelner też nie wiedział.', sc: { bg: 'cafe', it: [['bowl', 165, 150, 1], ['girl', 105, 145, 1, 0, 'blue'], ['man', 230, 140, 1, 1]] } },
      { zh: '吃完饭，她想坐地铁去天安门。地铁站里人非常多，大家都走得很快。', pl: 'Po obiedzie chciała pojechać metrem na Tiananmen. Na stacji metra było strasznie dużo ludzi i wszyscy szli bardzo szybko.', sc: { bg: 'day', it: [['train', 160, 135, 1.2], ['man', 70, 150, 0.7], ['lady', 255, 150, 0.7, 1]] } },
      { zh: '安娜在地铁上看手机。她太累了，就睡着了。', pl: 'Anna patrzyła w telefon w metrze. Była tak zmęczona, że zasnęła.', sc: { bg: 'night', it: [['girl', 150, 140, 1, 0, 'blue'], ['zzz', 190, 90, 1]] } },
      { zh: '她醒的时候，地铁上一个人也没有。这是最后一站！', pl: 'Kiedy się obudziła, w wagonie nie było nikogo. To była ostatnia stacja!' },
      { zh: '安娜下车，问一个老爷爷：“请问，这是哪儿？”老爷爷说：“这儿离天安门很远。你是哪国人？”', pl: 'Anna wysiadła i zapytała starszego pana: „Przepraszam, gdzie jestem?” Dziadek odpowiedział: „Stąd daleko do Tiananmen. Skąd jesteś?”', sc: { bg: 'day', it: [['oldman', 200, 140, 1, 1], ['girl', 120, 140, 1, 0, 'blue']] } },
      { zh: '“我是波兰人。”老爷爷很高兴：“波兰！我知道！”他开始唱歌，唱得很大声。', pl: '„Jestem z Polski.” Dziadek bardzo się ucieszył: „Polska! Znam!” Zaczął śpiewać, bardzo głośno.', sc: { bg: 'day', it: [['oldman', 160, 140, 1.1], ['notes', 210, 80, 1]] } },
      { zh: '老爷爷带她去公共汽车站，还[hái]给她一个苹果：“欢迎你来北京！”', pl: 'Dziadek zaprowadził ją na przystanek autobusowy i dał jej jeszcze jabłko: „Witaj w Pekinie!”', sc: { bg: 'day', it: [['bus', 200, 140, 1], ['oldman', 95, 140, 0.9], ['apple', 140, 120, 0.8]] } },
      { zh: '安娜到天安门的时候，天已经黑了。可是晚上的天安门也很漂亮。', pl: 'Kiedy Anna dotarła na Tiananmen, było już ciemno. Ale wieczorem Tiananmen też jest bardzo piękny.', sc: { bg: 'night', it: [['gate', 160, 120, 1.2], ['moon', 260, 45, 0.7]] } },
      { zh: '回到宾馆，她发现手机不见了！她找了很长时间……手机在她的包里。哦，没问题。', pl: 'Po powrocie do hotelu odkryła, że nie ma telefonu! Szukała go bardzo długo… Telefon był w jej torbie. Uff, żaden problem.', sc: { bg: 'room', it: [['bag', 150, 150, 1.2], ['phone', 150, 120, 0.8], ['girl', 225, 140, 1, 1, 'blue']] } },
      { zh: '晚上她给妈妈打电话：“妈妈，北京很好！我的中文……还[hái]要多学习。”', pl: 'Wieczorem zadzwoniła do mamy: „Mamo, Pekin jest super! Mój chiński… muszę się jeszcze dużo uczyć.”', sc: { bg: 'night', it: [['moon', 250, 45, 0.9], ['girl', 150, 140, 1, 0, 'blue'], ['phone', 185, 118, 0.6]] } },
    ],
  },
];
export const BY_BOOK = new Map(BOOKS.map((b) => [b.id, b]));

// Tekst strony bez znaczników (do odsłuchu i liczenia znaków).
export const plainZh = (s) => s.replace(/\[[^\]]*\]/g, '').replace(/\//g, '');

// Słowa i imiona z książek, których nie ma w bazie (rejestrowane jak słowa z tematów, bez wpływu na listy HSK).
const BOOK_WORDS = [
  ['小美', 'Xiǎoměi', 'Xiaomei (name)', 'Xiaomei (imię)'], ['白白', 'Báibai', 'Baibai (cat\'s name)', 'Baibai (imię kota)'], ['王', 'Wáng', 'Wang (surname)', 'Wang (nazwisko)'],
  ['喵', 'miāo', 'meow', 'miau'], ['男孩', 'nánhái', 'boy', 'chłopiec'], ['女孩', 'nǚhái', 'girl', 'dziewczyna'], ['大明', 'Dàmíng', 'Daming (name)', 'Daming (imię)'],
  ['小雨', 'Xiǎoyǔ', 'Xiaoyu (name)', 'Xiaoyu (imię)'], ['聊天', 'liáotiān', 'to chat', 'gadać, pisać ze sobą'], ['咖啡馆', 'kāfēiguǎn', 'café', 'kawiarnia'],
  ['服务员', 'fúwùyuán', 'waiter', 'kelner'], ['小龙', 'Xiǎolóng', 'Little Dragon', 'Smoczek (imię)'], ['小鹿', 'Xiǎolù', 'Little Deer', 'Jelonek (imię)'],
  ['水饺', 'shuǐjiǎo', 'boiled dumplings', 'pierogi jiaozi'], ['声调', 'shēngdiào', 'tone', 'ton'], ['棒', 'bàng', 'great; stick', 'super; kij'], ['真棒', 'zhēn bàng', 'awesome', 'super, ekstra'],
  ['安娜', 'Ānnà', 'Anna', 'Anna'], ['波兰', 'Bōlán', 'Poland', 'Polska'], ['波兰人', 'Bōlánrén', 'Pole', 'Polak, Polka'], ['北京', 'Běijīng', 'Beijing', 'Pekin'],
  ['天安门', 'Tiān\'ānmén', 'Tiananmen', 'Tiananmen (Brama Niebiańskiego Spokoju)'], ['鱼香肉丝', 'yúxiāng ròusī', 'fish-flavored shredded pork', 'wieprzowina „o smaku ryby” (bez ryby!)'],
  ['图片', 'túpiàn', 'picture', 'obrazek, zdjęcie'], ['醒', 'xǐng', 'to wake up', 'obudzić się'], ['睡着', 'shuìzháo', 'to fall asleep', 'zasnąć'], ['哦', 'ò', 'oh', 'och, aha'],
  ['老爷爷', 'lǎo yéye', 'old man, grandpa', 'dziadek (starszy pan)'], ['鱼先生', 'Yú xiānsheng', 'Mr. Fish', 'Pan Ryba'], ['说不出', 'shuō bu chū', 'unable to say', 'nie móc wydusić'],
];
for (const [w, pinyin, en, pl] of BOOK_WORDS) if (!BY_WORD.has(w)) BY_WORD.set(w, { w, pinyin, en, pl, hsk: HSK_X[w] || 0, topic: true });

// Podział strony na słowa: najdłuższe dopasowanie do słownika (słowa i znaki), „/” wymusza granicę, [py] nadpisuje wymowę.
import { entryOf } from './topics.js';
import { BY_WORD } from './words.js';
import { HSK_X } from './hskx.js';
const HAN = /\p{Script=Han}/u;
export function tokenize(src) {
  const out = [];
  const parts = src.split('/');
  for (const part of parts) {
    const s = [...part];
    let i = 0;
    while (i < s.length) {
      if (!HAN.test(s[i])) {
        let j = i; while (j < s.length && !HAN.test(s[j]) && s[j] !== '[') j++;
        if (j === i) { const k = s.indexOf(']', i); i = k < 0 ? s.length : k + 1; continue; }
        out.push({ t: s.slice(i, j).join(''), han: false }); i = j; continue;
      }
      let n = Math.min(6, s.length - i);
      for (; n > 1; n--) { const w = s.slice(i, i + n).join(''); if ([...w].every((c) => HAN.test(c)) && entryOf(w)) break; }
      const w = s.slice(i, i + n).join('');
      let py = null;
      if (s[i + n] === '[') { const k = s.indexOf(']', i + n); py = s.slice(i + n + 1, k).join(''); i = k + 1; } else i += n;
      out.push({ t: w, han: true, py });
    }
  }
  return out;
}
