// Tematy: słowa pogrupowane po znaczeniu (dni, rodzina, kolory…), z mini-regułą i układem graficznym.
// Słowa z listy HSK (words.js) i pojedyncze znaki (data.js) biorą stamtąd pinyin i tłumaczenie;
// brakujące słowa są w EXTRA i trafiają do BY_WORD (bez dopisywania do list HSK), żeby działały karta słowa i trudne słowa.
import { BY_HANZI } from './data.js';
import { BY_WORD } from './words.js';
import { HSK_X } from './hskx.js';
import { isKnown } from './store.js';

// [słowo, pinyin, angielski, polski]
const EXTRA = [
  ['星期一', 'xīngqīyī', 'Monday', 'poniedziałek'], ['星期二', 'xīngqī\'èr', 'Tuesday', 'wtorek'], ['星期三', 'xīngqīsān', 'Wednesday', 'środa'],
  ['星期四', 'xīngqīsì', 'Thursday', 'czwartek'], ['星期五', 'xīngqīwǔ', 'Friday', 'piątek'], ['星期六', 'xīngqīliù', 'Saturday', 'sobota'],
  ['每天', 'měitiān', 'every day', 'codziennie'], ['夜里', 'yèli', 'at night', 'w nocy'],
  ['一月', 'yīyuè', 'January', 'styczeń'], ['二月', 'èryuè', 'February', 'luty'], ['三月', 'sānyuè', 'March', 'marzec'], ['四月', 'sìyuè', 'April', 'kwiecień'],
  ['五月', 'wǔyuè', 'May', 'maj'], ['六月', 'liùyuè', 'June', 'czerwiec'], ['七月', 'qīyuè', 'July', 'lipiec'], ['八月', 'bāyuè', 'August', 'sierpień'],
  ['九月', 'jiǔyuè', 'September', 'wrzesień'], ['十月', 'shíyuè', 'October', 'październik'], ['十一月', 'shíyīyuè', 'November', 'listopad'], ['十二月', 'shí\'èryuè', 'December', 'grudzień'],
  ['春节', 'chūnjié', 'Spring Festival', 'Święto Wiosny (chiński Nowy Rok)'], ['第一', 'dìyī', 'first', 'pierwszy'],
  ['上边', 'shàngbian', 'above; top', 'na górze; nad'], ['下边', 'xiàbian', 'below; bottom', 'na dole; pod'], ['前边', 'qiánbian', 'in front', 'z przodu; przed'],
  ['后边', 'hòubian', 'behind', 'z tyłu; za'], ['里边', 'lǐbian', 'inside', 'w środku'],
  ['蓝色', 'lánsè', 'blue', 'niebieski'], ['粉色', 'fěnsè', 'pink', 'różowy'], ['紫色', 'zǐsè', 'purple', 'fioletowy'], ['灰色', 'huīsè', 'grey', 'szary'], ['橙色', 'chéngsè', 'orange', 'pomarańczowy'],
  ['面条', 'miàntiáo', 'noodles', 'makaron'], ['餐厅', 'cāntīng', 'restaurant', 'restauracja'], ['果汁', 'guǒzhī', 'juice', 'sok'],
  ['橙子', 'chéngzi', 'orange (fruit)', 'pomarańcza'], ['草莓', 'cǎoméi', 'strawberry', 'truskawka'], ['蔬菜', 'shūcài', 'vegetables', 'warzywa'], ['西红柿', 'xīhóngshì', 'tomato', 'pomidor'],
  ['熊猫', 'xióngmāo', 'panda', 'panda'], ['老虎', 'lǎohǔ', 'tiger', 'tygrys'],
  ['下雪', 'xiàxuě', 'to snow', 'pada śnieg'], ['刮风', 'guāfēng', 'to be windy', 'wieje wiatr'], ['暖和', 'nuǎnhuo', 'warm', 'ciepło; ciepły'],
  ['鼻子', 'bízi', 'nose', 'nos'], ['肚子', 'dùzi', 'belly', 'brzuch'], ['帽子', 'màozi', 'hat; cap', 'czapka'], ['袜子', 'wàzi', 'socks', 'skarpetki'],
  ['厨房', 'chúfáng', 'kitchen', 'kuchnia'], ['公共汽车', 'gōnggòngqìchē', 'bus', 'autobus'],
  ['多少钱', 'duōshaoqián', 'how much does it cost', 'ile to kosztuje?'], ['付钱', 'fùqián', 'to pay', 'płacić'], ['打折', 'dǎzhé', 'discount', 'zniżka; przecena'],
  ['什么时候', 'shénmeshíhou', 'when', 'kiedy'],
  ['几点', 'jǐdiǎn', 'what time', 'która godzina?; o której?'], ['点钟', 'diǎnzhōng', "o'clock", 'godzina (pełna, na zegarze)'],
  ['现在几点', 'xiànzàijǐdiǎn', 'what time is it now', 'która jest teraz godzina?'],
  ['三点半', 'sāndiǎnbàn', 'half past three', '3:30, wpół do czwartej'], ['两点一刻', 'liǎngdiǎnyīkè', 'quarter past two', '2:15, kwadrans po drugiej'],
  ['差五分三点', 'chàwǔfēnsāndiǎn', 'five to three', '2:55, za pięć trzecia'],
  ['等一下', 'děngyīxià', 'wait a moment', 'chwileczkę; zaczekaj'],
  ['一分钟以后', 'yīfēnzhōngyǐhòu', 'in a minute', 'za minutę'], ['一个小时以后', 'yīgèxiǎoshíyǐhòu', 'in an hour', 'za godzinę'],
  ['五分钟以前', 'wǔfēnzhōngyǐqián', 'five minutes ago', 'pięć minut temu'], ['两天以后', 'liǎngtiānyǐhòu', 'in two days', 'za dwa dni'],
  ['金', 'jīn', 'gold; metal', 'złoto; metal'],
  // Pojedyncze znaki z nazw kolorów, których nie ma na liście znaków (żeby karta słowa pokazywała każdy znak z tłumaczeniem).
  ['粉', 'fěn', 'powder; pink', 'róż (kolor); proszek'], ['紫', 'zǐ', 'purple', 'fiolet'], ['灰', 'huī', 'ash; grey', 'popiół; szary'], ['橙', 'chéng', 'orange', 'pomarańcza'],
  ['藏', 'zàng', 'Tibet; (cáng) to hide', 'Tybet; (cáng) chować'], ['青', 'qīng', 'blue-green; young', 'zielononiebieski; młody'], ['棕', 'zōng', 'brown; palm', 'brązowy; palma'],
  ['橄', 'gǎn', 'olive (in 橄榄)', 'oliwka (w 橄榄)'], ['榄', 'lǎn', 'olive (in 橄榄)', 'oliwka (w 橄榄)'], ['薄', 'bò', 'mint (in 薄荷); (báo) thin', 'mięta (w 薄荷); (báo) cienki'],
  ['荷', 'hé', 'lotus', 'lotos'], ['彩', 'cǎi', 'colour', 'barwa'], ['橘', 'jú', 'tangerine', 'mandarynka'], ['漆', 'qī', 'lacquer', 'lakier'], ['碧', 'bì', 'jade green', 'jadeitowa zieleń'],
  ['宝', 'bǎo', 'treasure', 'skarb, klejnot'], ['墨', 'mò', 'ink', 'tusz'], ['军', 'jūn', 'army', 'wojsko'], ['杏', 'xìng', 'apricot', 'morela'], ['驼', 'tuó', 'camel', 'wielbłąd'],
  ['槟', 'bīn', '(in 香槟) champagne', '(w 香槟) szampan'], ['雾', 'wù', 'fog', 'mgła'], ['霾', 'mái', 'haze, smog', 'smog'], ['仔', 'zǎi', 'young; (牛仔) cowboy, denim', 'młody; (牛仔) kowboj, dżins'],
  ['透', 'tòu', 'to pass through', 'przenikać, na wskroś'], ['云', 'yún', 'cloud', 'chmura'], ['圈', 'quān', 'circle', 'kółko, krąg'],
  ['粉红色', 'fěnhóngsè', 'pink', 'różowy'], ['橘色', 'júsè', 'orange', 'pomarańczowy'], ['金黄色', 'jīnhuángsè', 'golden yellow', 'złocistożółty'],
  ['雪白', 'xuěbái', 'snow-white', 'śnieżnobiały'], ['漆黑', 'qīhēi', 'pitch-black', 'czarny jak smoła'], ['碧绿', 'bìlǜ', 'jade green', 'szmaragdowy'],
  ['紫红色', 'zǐhóngsè', 'magenta, plum', 'śliwkowy, amarantowy'], ['宝蓝色', 'bǎolánsè', 'royal blue', 'szafirowy'], ['墨绿色', 'mòlǜsè', 'dark green', 'butelkowa zieleń'],
  ['军绿色', 'jūnlǜsè', 'army green', 'wojskowa zieleń'], ['咖色', 'kāsè', 'brown (colloquial)', 'brązowy (potocznie)'], ['杏色', 'xìngsè', 'apricot, beige', 'morelowy, ciepły beż'],
  ['驼色', 'tuósè', 'camel', 'karmelowy (camel)'], ['奶白色', 'nǎibáisè', 'cream white', 'kremowy, mleczny'], ['香槟色', 'xiāngbīnsè', 'champagne', 'szampański'],
  ['雾霾蓝', 'wùmáilán', 'dusty blue', 'przydymiony niebieski'], ['牛仔蓝', 'niúzǎilán', 'denim blue', 'dżinsowy'], ['透明', 'tòumíng', 'transparent', 'przezroczysty'],
  ['红酒', 'hóngjiǔ', 'red wine', 'czerwone wino'], ['白酒', 'báijiǔ', 'baijiu (Chinese liquor)', 'chińska wódka'], ['红包', 'hóngbāo', 'red envelope (money gift)', 'czerwona koperta z pieniędzmi'],
  ['红绿灯', 'hónglǜdēng', 'traffic lights', 'światła drogowe'], ['青菜', 'qīngcài', 'green vegetables', 'zielone warzywa'], ['白菜', 'báicài', 'Chinese cabbage', 'kapusta pekińska'],
  ['蓝天', 'lántiān', 'blue sky', 'błękitne niebo'], ['白云', 'báiyún', 'white clouds', 'białe chmury'], ['黑眼圈', 'hēiyǎnquān', 'dark circles under eyes', 'cienie pod oczami'],
  ['白头发', 'báitóufa', 'grey hair', 'siwe włosy'], ['红人', 'hóngrén', 'popular person', 'osoba na topie, ulubieniec'], ['深', 'shēn', 'dark (color); deep', 'ciemny (kolor); głęboki'], ['浅', 'qiǎn', 'light (color); shallow', 'jasny (kolor); płytki'],
  ['深蓝色', 'shēnlánsè', 'dark blue', 'ciemnoniebieski'], ['浅蓝色', 'qiǎnlánsè', 'light blue', 'jasnoniebieski'], ['天蓝色', 'tiānlánsè', 'sky blue', 'błękitny'],
  ['藏青色', 'zàngqīngsè', 'navy blue', 'granatowy'], ['深绿色', 'shēnlǜsè', 'dark green', 'ciemnozielony'], ['浅绿色', 'qiǎnlǜsè', 'light green', 'jasnozielony'],
  ['深红色', 'shēnhóngsè', 'dark red', 'ciemnoczerwony'], ['酒红色', 'jiǔhóngsè', 'burgundy', 'bordowy (kolor wina)'], ['深灰色', 'shēnhuīsè', 'dark grey', 'ciemnoszary'],
  ['浅灰色', 'qiǎnhuīsè', 'light grey', 'jasnoszary'], ['浅粉色', 'qiǎnfěnsè', 'light pink', 'jasnoróżowy'], ['深紫色', 'shēnzǐsè', 'dark purple', 'ciemnofioletowy'],
  ['棕色', 'zōngsè', 'brown', 'brązowy'], ['咖啡色', 'kāfēisè', 'coffee brown', 'brązowy (kawowy)'], ['深棕色', 'shēnzōngsè', 'dark brown', 'ciemnobrązowy'],
  ['米色', 'mǐsè', 'beige', 'beżowy'], ['卡其色', 'kǎqísè', 'khaki', 'khaki'], ['青绿色', 'qīnglǜsè', 'turquoise', 'turkusowy'],
  ['橄榄绿', 'gǎnlǎnlǜ', 'olive green', 'oliwkowy'], ['薄荷绿', 'bòhelǜ', 'mint green', 'miętowy'], ['金色', 'jīnsè', 'gold', 'złoty'],
  ['银色', 'yínsè', 'silver', 'srebrny'], ['彩色', 'cǎisè', 'colorful', 'kolorowy'], ['深色', 'shēnsè', 'dark color', 'ciemny kolor'], ['浅色', 'qiǎnsè', 'light color', 'jasny kolor'],
  // Rozszerzenia: trudniejsze, ale częste słowa w każdym temacie
  ['周一', 'zhōuyī', 'Monday (short)', 'poniedziałek (krótko)'], ['礼拜', 'lǐbài', 'week (colloquial)', 'tydzień (potocznie)'], ['礼拜天', 'lǐbàitiān', 'Sunday (colloquial)', 'niedziela (potocznie)'], ['上个星期', 'shàng ge xīngqī', 'last week', 'w zeszłym tygodniu'], ['这个星期', 'zhège xīngqī', 'this week', 'w tym tygodniu'], ['下个星期', 'xià ge xīngqī', 'next week', 'w przyszłym tygodniu'], ['大前天', 'dàqiántiān', 'three days ago', 'trzy dni temu'], ['大后天', 'dàhòutiān', 'in three days', 'za trzy dni'], ['第二天', 'dìèr tiān', 'the next day', 'następnego dnia'], ['工作日', 'gōngzuòrì', 'working day', 'dzień roboczy'], ['平时', 'píngshí', 'usually, normally', 'zwykle, na co dzień'], ['最近', 'zuìjìn', 'recently', 'ostatnio'], ['过去', 'guòqù', 'the past', 'przeszłość'], ['将来', 'jiānglái', 'the future', 'przyszłość'],
  ['准时', 'zhǔnshí', 'on time', 'punktualnie'], ['迟到', 'chídào', 'to be late', 'spóźnić się'], ['晚点', 'wǎndiǎn', 'delayed (train, plane)', 'opóźniony (pociąg, lot)'], ['来得及', 'láidejí', 'there is still time', 'zdążyć'], ['来不及', 'láibují', 'there is not enough time', 'nie zdążyć'], ['半天', 'bàntiān', 'half a day; ages', 'pół dnia; wieki'], ['好久', 'hǎojiǔ', 'a long time', 'długo, kopę lat'], ['一直', 'yīzhí', 'all along, continuously', 'cały czas'], ['刚刚', 'gānggāng', 'just now', 'dopiero co'], ['早点儿', 'zǎo diǎnr', 'a bit earlier', 'trochę wcześniej'], ['整点', 'zhěngdiǎn', 'on the hour', 'pełna godzina'],
  ['凌晨', 'língchén', 'small hours (after midnight)', 'po północy, nad ranem'], ['傍晚', 'bàngwǎn', 'dusk', 'zmierzch'], ['半夜', 'bànyè', 'midnight', 'środek nocy'], ['今晚', 'jīnwǎn', 'tonight', 'dziś wieczorem'], ['昨晚', 'zuówǎn', 'last night', 'wczoraj wieczorem'], ['明早', 'míngzǎo', 'tomorrow morning', 'jutro rano'], ['早安', 'zǎo\'ān', 'good morning', 'dzień dobry (rano)'], ['晚安', 'wǎn\'ān', 'good night', 'dobranoc'], ['午觉', 'wǔjiào', 'afternoon nap', 'drzemka po obiedzie'], ['熬夜', 'áoyè', 'stay up late', 'zarywać noc'], ['睡懒觉', 'shuì lǎnjiào', 'sleep in', 'wylegiwać się'],
  ['上个月', 'shàng ge yuè', 'last month', 'w zeszłym miesiącu'], ['下个月', 'xià ge yuè', 'next month', 'w przyszłym miesiącu'], ['月初', 'yuèchū', 'beginning of the month', 'początek miesiąca'], ['月底', 'yuèdǐ', 'end of the month', 'koniec miesiąca'], ['年底', 'niándǐ', 'end of the year', 'koniec roku'], ['前年', 'qiánnián', 'the year before last', 'dwa lata temu'], ['后年', 'hòunián', 'the year after next', 'za dwa lata'], ['日期', 'rìqī', 'date', 'data'], ['节日', 'jiérì', 'holiday, festival', 'święto'], ['元旦', 'Yuándàn', 'New Year\'s Day', 'Nowy Rok (1 stycznia)'], ['中秋节', 'Zhōngqiūjié', 'Mid-Autumn Festival', 'Święto Środka Jesieni'], ['国庆节', 'Guóqìngjié', 'National Day', 'Święto Narodowe (1 X)'], ['圣诞节', 'Shèngdànjié', 'Christmas', 'Boże Narodzenie'], ['情人节', 'Qíngrénjié', 'Valentine\'s Day', 'walentynki'], ['周年', 'zhōunián', 'anniversary', 'rocznica'],
  ['幺', 'yāo', 'one (in phone numbers)', 'jeden (w numerach)'], ['一万', 'yīwàn', 'ten thousand', 'dziesięć tysięcy'], ['十万', 'shíwàn', 'hundred thousand', 'sto tysięcy'], ['亿', 'yì', 'hundred million', 'sto milionów'], ['百分之', 'bǎifēnzhī', 'percent', 'procent'], ['一半', 'yībàn', 'half', 'połowa'], ['双', 'shuāng', 'pair; double', 'para; podwójny'], ['倍', 'bèi', 'times (-fold)', 'razy (krotność)'], ['第二', 'dìèr', 'second', 'drugi'], ['号码', 'hàomǎ', 'number (phone, size)', 'numer'], ['左右', 'zuǒyòu', 'about, approximately', 'około'], ['几个', 'jǐ ge', 'a few; how many', 'kilka; ile'],
  ['父母', 'fùmǔ', 'parents', 'rodzice'], ['老公', 'lǎogōng', 'husband (colloquial)', 'mąż (potocznie)'], ['老婆', 'lǎopo', 'wife (colloquial)', 'żona (potocznie)'], ['外公', 'wàigōng', 'maternal grandfather', 'dziadek (od mamy)'], ['外婆', 'wàipó', 'maternal grandmother', 'babcia (od mamy)'], ['叔叔', 'shūshu', 'uncle; mister', 'wujek; pan'], ['阿姨', 'āyí', 'aunt; ma\'am', 'ciocia; pani'], ['舅舅', 'jiùjiu', 'maternal uncle', 'wujek (brat mamy)'], ['姑姑', 'gūgu', 'paternal aunt', 'ciocia (siostra taty)'], ['孙子', 'sūnzi', 'grandson', 'wnuk'], ['亲戚', 'qīnqi', 'relatives', 'krewni'], ['男朋友', 'nánpéngyou', 'boyfriend', 'chłopak'], ['女朋友', 'nǚpéngyou', 'girlfriend', 'dziewczyna'], ['兄弟姐妹', 'xiōngdì jiěmèi', 'siblings', 'rodzeństwo'], ['宝宝', 'bǎobao', 'baby; darling', 'dzidziuś; skarbie'],
  ['对面', 'duìmiàn', 'opposite', 'naprzeciwko'], ['附近', 'fùjìn', 'nearby', 'w pobliżu'], ['周围', 'zhōuwéi', 'around', 'dookoła'], ['隔壁', 'gébì', 'next door', 'obok, za ścianą'], ['一直走', 'yīzhí zǒu', 'go straight', 'idź prosto'], ['往左拐', 'wǎng zuǒ guǎi', 'turn left', 'skręć w lewo'], ['往右拐', 'wǎng yòu guǎi', 'turn right', 'skręć w prawo'], ['路口', 'lùkǒu', 'intersection', 'skrzyżowanie'], ['东北', 'dōngběi', 'northeast', 'północny wschód'], ['西南', 'xīnán', 'southwest', 'południowy zachód'], ['这儿', 'zhèr', 'here', 'tu'], ['那儿', 'nàr', 'there', 'tam'], ['楼上', 'lóushàng', 'upstairs', 'na górze (piętro)'], ['楼下', 'lóuxià', 'downstairs', 'na dole (piętro)'],
  ['炒饭', 'chǎofàn', 'fried rice', 'smażony ryż'], ['火锅', 'huǒguō', 'hot pot', 'hot pot'], ['豆腐', 'dòufu', 'tofu', 'tofu'], ['汤', 'tāng', 'soup', 'zupa'], ['筷子', 'kuàizi', 'chopsticks', 'pałeczki'], ['碗', 'wǎn', 'bowl', 'miska'], ['菜单', 'càidān', 'menu', 'menu'], ['点菜', 'diǎncài', 'to order food', 'zamawiać'], ['买单', 'mǎidān', 'to pay the bill', 'rachunek proszę'], ['外卖', 'wàimài', 'takeaway, delivery', 'jedzenie na dowóz'], ['夜宵', 'yèxiāo', 'late-night snack', 'nocna przekąska'], ['酸', 'suān', 'sour', 'kwaśny'], ['甜', 'tián', 'sweet', 'słodki'], ['辣', 'là', 'spicy', 'ostry'], ['咸', 'xián', 'salty', 'słony'], ['吃饱', 'chībǎo', 'to be full', 'najeść się'],
  ['奶茶', 'nǎichá', 'milk tea', 'herbata z mlekiem (bubble tea)'], ['热水', 'rèshuǐ', 'hot water', 'ciepła woda'], ['开水', 'kāishuǐ', 'boiled water', 'przegotowana woda'], ['冰水', 'bīngshuǐ', 'iced water', 'woda z lodem'], ['矿泉水', 'kuàngquánshuǐ', 'mineral water', 'woda mineralna'], ['豆浆', 'dòujiāng', 'soy milk', 'mleko sojowe'], ['可乐', 'kělè', 'cola', 'cola'], ['饮料', 'yǐnliào', 'drink, beverage', 'napój'], ['干杯', 'gānbēi', 'cheers', 'na zdrowie'], ['喝醉', 'hēzuì', 'to get drunk', 'upić się'], ['瓶', 'píng', 'bottle', 'butelka'], ['少糖', 'shǎotáng', 'less sugar', 'mniej cukru'], ['去冰', 'qùbīng', 'no ice', 'bez lodu'],
  ['葡萄', 'pútao', 'grapes', 'winogrona'], ['桃子', 'táozi', 'peach', 'brzoskwinia'], ['梨', 'lí', 'pear', 'gruszka'], ['芒果', 'mángguǒ', 'mango', 'mango'], ['橘子', 'júzi', 'tangerine', 'mandarynka'], ['柠檬', 'níngméng', 'lemon', 'cytryna'], ['土豆', 'tǔdòu', 'potato', 'ziemniak'], ['黄瓜', 'huángguā', 'cucumber', 'ogórek'], ['胡萝卜', 'húluóbo', 'carrot', 'marchewka'], ['洋葱', 'yángcōng', 'onion', 'cebula'], ['大蒜', 'dàsuàn', 'garlic', 'czosnek'], ['辣椒', 'làjiāo', 'chili pepper', 'papryczka chili'], ['蘑菇', 'mógu', 'mushroom', 'grzyb'],
  ['宠物', 'chǒngwù', 'pet', 'zwierzątko domowe'], ['兔子', 'tùzi', 'rabbit', 'królik'], ['猴子', 'hóuzi', 'monkey', 'małpa'], ['猪', 'zhū', 'pig', 'świnia'], ['老鼠', 'lǎoshǔ', 'mouse, rat', 'mysz, szczur'], ['蛇', 'shé', 'snake', 'wąż'], ['龙', 'lóng', 'dragon', 'smok'], ['狮子', 'shīzi', 'lion', 'lew'], ['大象', 'dàxiàng', 'elephant', 'słoń'], ['虫子', 'chóngzi', 'bug, insect', 'robak'], ['蚊子', 'wénzi', 'mosquito', 'komar'], ['生肖', 'shēngxiào', 'Chinese zodiac sign', 'znak zodiaku'], ['属', 'shǔ', 'to be born in the year of', 'być spod znaku'],
  ['多云', 'duōyún', 'cloudy', 'pochmurno'], ['雾霾', 'wùmái', 'smog', 'smog'], ['打雷', 'dǎléi', 'to thunder', 'grzmi'], ['台风', 'táifēng', 'typhoon', 'tajfun'], ['温度', 'wēndù', 'temperature', 'temperatura'], ['度', 'dù', 'degree', 'stopień'], ['零下', 'língxià', 'below zero', 'poniżej zera'], ['天气预报', 'tiānqì yùbào', 'weather forecast', 'prognoza pogody'], ['闷热', 'mēnrè', 'muggy', 'parno'], ['潮湿', 'cháoshī', 'humid', 'wilgotno'], ['干燥', 'gānzào', 'dry', 'sucho'], ['雨伞', 'yǔsǎn', 'umbrella', 'parasol'], ['季节', 'jìjié', 'season', 'pora roku'],
  ['脖子', 'bózi', 'neck', 'szyja'], ['肩膀', 'jiānbǎng', 'shoulder', 'ramię (bark)'], ['胳膊', 'gēbo', 'arm', 'ręka (ramię)'], ['手指', 'shǒuzhǐ', 'finger', 'palec'], ['牙', 'yá', 'tooth', 'ząb'], ['嗓子', 'sǎngzi', 'throat', 'gardło'], ['背', 'bèi', 'back', 'plecy'], ['腰', 'yāo', 'waist, lower back', 'talia; krzyż'], ['皮肤', 'pífū', 'skin', 'skóra'], ['眉毛', 'méimao', 'eyebrow', 'brew'], ['疼', 'téng', 'to hurt', 'boleć'], ['头疼', 'tóuténg', 'headache', 'ból głowy'], ['感冒', 'gǎnmào', 'cold', 'przeziębienie'], ['发烧', 'fāshāo', 'fever', 'gorączka'],
  ['外套', 'wàitào', 'jacket, coat', 'kurtka, okrycie'], ['毛衣', 'máoyī', 'sweater', 'sweter'], ['羽绒服', 'yǔróngfú', 'down jacket', 'kurtka puchowa'], ['牛仔裤', 'niúzǎikù', 'jeans', 'dżinsy'], ['短裤', 'duǎnkù', 'shorts', 'szorty'], ['连衣裙', 'liányīqún', 'dress', 'sukienka'], ['运动鞋', 'yùndòngxié', 'sneakers', 'sneakersy'], ['高跟鞋', 'gāogēnxié', 'high heels', 'szpilki'], ['包', 'bāo', 'bag', 'torebka'], ['围巾', 'wéijīn', 'scarf', 'szalik'], ['手套', 'shǒutào', 'gloves', 'rękawiczki'], ['眼镜', 'yǎnjìng', 'glasses', 'okulary'], ['戴', 'dài', 'to wear (accessories)', 'nosić (dodatki)'], ['试', 'shì', 'to try on', 'przymierzyć'], ['尺码', 'chǐmǎ', 'size', 'rozmiar'], ['合适', 'héshì', 'suitable, fitting', 'pasuje'],
  ['客厅', 'kètīng', 'living room', 'salon'], ['卧室', 'wòshì', 'bedroom', 'sypialnia'], ['卫生间', 'wèishēngjiān', 'bathroom', 'łazienka'], ['阳台', 'yángtái', 'balcony', 'balkon'], ['楼', 'lóu', 'building; floor', 'budynek; piętro'], ['电梯', 'diàntī', 'elevator', 'winda'], ['窗户', 'chuānghu', 'window', 'okno'], ['沙发', 'shāfā', 'sofa', 'kanapa'], ['空调', 'kōngtiáo', 'air conditioner', 'klimatyzacja'], ['洗衣机', 'xǐyījī', 'washing machine', 'pralka'], ['钥匙', 'yàoshi', 'key', 'klucz'], ['灯', 'dēng', 'lamp, light', 'lampa, światło'], ['租房', 'zūfáng', 'to rent a flat', 'wynajmować mieszkanie'], ['搬家', 'bānjiā', 'to move house', 'przeprowadzać się'], ['打扫', 'dǎsǎo', 'to clean', 'sprzątać'],
  ['大学', 'dàxué', 'university', 'uniwersytet'], ['中学', 'zhōngxué', 'middle school', 'szkoła średnia'], ['小学', 'xiǎoxué', 'primary school', 'podstawówka'], ['专业', 'zhuānyè', 'major (subject)', 'kierunek studiów'], ['毕业', 'bìyè', 'to graduate', 'skończyć szkołę'], ['成绩', 'chéngjì', 'grades, results', 'oceny, wyniki'], ['复习', 'fùxí', 'to review', 'powtarzać materiał'], ['预习', 'yùxí', 'to prepare (before class)', 'przygotować się'], ['请假', 'qǐngjià', 'to ask for leave', 'wziąć wolne'], ['加班', 'jiābān', 'to work overtime', 'nadgodziny'], ['老板', 'lǎobǎn', 'boss', 'szef'], ['同事', 'tóngshì', 'colleague', 'kolega z pracy'], ['开会', 'kāihuì', 'to have a meeting', 'mieć zebranie'], ['工资', 'gōngzī', 'salary', 'pensja'], ['面试', 'miànshì', 'job interview', 'rozmowa o pracę'],
  ['打车', 'dǎchē', 'to take a taxi', 'złapać taksówkę'], ['高铁', 'gāotiě', 'high-speed rail', 'szybka kolej'], ['堵车', 'dǔchē', 'traffic jam', 'korek'], ['换乘', 'huànchéng', 'to transfer', 'przesiadka'], ['上车', 'shàngchē', 'to get on', 'wsiąść'], ['下车', 'xiàchē', 'to get off', 'wysiąść'], ['票', 'piào', 'ticket', 'bilet'], ['司机', 'sījī', 'driver', 'kierowca'], ['路', 'lù', 'road; route', 'droga; linia (autobusu)'], ['骑', 'qí', 'to ride', 'jechać (okrakiem)'], ['地铁站', 'dìtiězhàn', 'metro station', 'stacja metra'], ['停车场', 'tíngchēchǎng', 'parking lot', 'parking'], ['加油站', 'jiāyóuzhàn', 'gas station', 'stacja benzynowa'], ['共享单车', 'gòngxiǎng dānchē', 'shared bike', 'rower na minuty'],
  ['毛', 'máo', '0.1 yuan', '10 groszy (0,1 juana)'], ['现金', 'xiànjīn', 'cash', 'gotówka'], ['刷卡', 'shuākǎ', 'to pay by card', 'płacić kartą'], ['扫码', 'sǎomǎ', 'to scan a QR code', 'zeskanować kod'], ['微信支付', 'Wēixìn zhīfù', 'WeChat Pay', 'WeChat Pay'], ['支付宝', 'Zhīfùbǎo', 'Alipay', 'Alipay'], ['网购', 'wǎnggòu', 'online shopping', 'zakupy w sieci'], ['快递', 'kuàidì', 'courier, parcel', 'kurier, paczka'], ['退货', 'tuìhuò', 'to return goods', 'zwrot towaru'], ['打八折', 'dǎ bā zhé', '20% off', '20% zniżki'], ['找钱', 'zhǎoqián', 'to give change', 'wydać resztę'], ['优惠', 'yōuhuì', 'discount, deal', 'promocja'], ['便宜点', 'piányi diǎn', 'a bit cheaper', 'taniej proszę'],
  ['舒服', 'shūfu', 'comfortable', 'wygodnie, dobrze'], ['不舒服', 'bù shūfu', 'unwell', 'źle się czuję'], ['无聊', 'wúliáo', 'bored, boring', 'nudno'], ['紧张', 'jǐnzhāng', 'nervous', 'zdenerwowany, spięty'], ['担心', 'dānxīn', 'to worry', 'martwić się'], ['失望', 'shīwàng', 'disappointed', 'rozczarowany'], ['激动', 'jīdòng', 'excited', 'podekscytowany'], ['感动', 'gǎndòng', 'moved, touched', 'wzruszony'], ['后悔', 'hòuhuǐ', 'to regret', 'żałować'], ['讨厌', 'tǎoyàn', 'to dislike; annoying', 'nie znosić'], ['想你', 'xiǎng nǐ', 'miss you', 'tęsknię za tobą'], ['心情', 'xīnqíng', 'mood', 'nastrój'], ['不好意思', 'bù hǎoyìsi', 'sorry, embarrassed', 'sorry, głupio mi'], ['没关系', 'méi guānxi', 'it\'s okay', 'nic nie szkodzi'], ['加油', 'jiāyóu', 'go for it!', 'dasz radę!'],
  ['多大', 'duō dà', 'how old; how big', 'ile lat; jak duży'], ['多远', 'duō yuǎn', 'how far', 'jak daleko'], ['多久', 'duō jiǔ', 'how long', 'jak długo'], ['怎么了', 'zěnme le', 'what\'s wrong?', 'co się stało?'], ['干什么', 'gàn shénme', 'what are you doing?', 'co robisz?'], ['是不是', 'shì bu shì', 'is it or not?', 'czy tak?'], ['好不好', 'hǎo bu hǎo', 'okay?', 'dobrze?, może być?'], ['对吧', 'duì ba', 'right?', 'prawda?'], ['真的吗', 'zhēnde ma', 'really?', 'naprawdę?'], ['哪个', 'nǎge', 'which one', 'który'], ['为啥', 'wèishá', 'why (colloquial)', 'czemu (potocznie)'],
  // Rozbudowa: pory dnia, zwierzęta, twarz i ciało
  ['早上好', 'zǎoshang hǎo', 'good morning', 'dzień dobry (rano)'], ['下午好', 'xiàwǔ hǎo', 'good afternoon', 'dzień dobry (po południu)'], ['晚上好', 'wǎnshang hǎo', 'good evening', 'dobry wieczór'],
  ['天亮', 'tiānliàng', 'daybreak', 'świta'], ['天黑', 'tiānhēi', 'to get dark', 'zapada zmrok'], ['日出', 'rìchū', 'sunrise', 'wschód słońca'], ['日落', 'rìluò', 'sunset', 'zachód słońca'],
  ['清晨', 'qīngchén', 'early morning', 'wczesny ranek'], ['一大早', 'yídàzǎo', 'first thing in the morning', 'z samego rana'], ['深夜', 'shēnyè', 'late at night', 'późna noc'], ['整天', 'zhěngtiān', 'all day', 'cały dzień'],
  ['小猫', 'xiǎomāo', 'kitten', 'kotek'], ['小狗', 'xiǎogǒu', 'puppy', 'piesek'], ['金鱼', 'jīnyú', 'goldfish', 'złota rybka'], ['鸭子', 'yāzi', 'duck', 'kaczka'], ['鹅', 'é', 'goose', 'gęś'],
  ['蝴蝶', 'húdié', 'butterfly', 'motyl'], ['蜜蜂', 'mìfēng', 'bee', 'pszczoła'], ['蜘蛛', 'zhīzhū', 'spider', 'pająk'], ['青蛙', 'qīngwā', 'frog', 'żaba'], ['乌龟', 'wūguī', 'tortoise', 'żółw'],
  ['狐狸', 'húli', 'fox', 'lis'], ['狼', 'láng', 'wolf', 'wilk'], ['松鼠', 'sōngshǔ', 'squirrel', 'wiewiórka'], ['企鹅', 'qǐ\'é', 'penguin', 'pingwin'], ['海豚', 'hǎitún', 'dolphin', 'delfin'],
  ['鲸鱼', 'jīngyú', 'whale', 'wieloryb'], ['长颈鹿', 'chángjǐnglù', 'giraffe', 'żyrafa'], ['袋鼠', 'dàishǔ', 'kangaroo', 'kangur'],
  ['额头', 'étóu', 'forehead', 'czoło'], ['睫毛', 'jiémáo', 'eyelashes', 'rzęsy'], ['眼皮', 'yǎnpí', 'eyelid', 'powieka'], ['双眼皮', 'shuāngyǎnpí', 'double eyelid', 'podwójna powieka'],
  ['鼻梁', 'bíliáng', 'bridge of the nose', 'grzbiet nosa'], ['脸颊', 'liǎnjiá', 'cheek', 'policzek'], ['嘴唇', 'zuǐchún', 'lips', 'wargi'], ['牙齿', 'yáchǐ', 'teeth', 'zęby'], ['舌头', 'shétou', 'tongue', 'język'],
  ['下巴', 'xiàba', 'chin', 'podbródek'], ['胡子', 'húzi', 'beard, moustache', 'zarost, broda'], ['酒窝', 'jiǔwō', 'dimple', 'dołeczek'], ['痘痘', 'dòudou', 'pimple', 'pryszcz'], ['雀斑', 'quèbān', 'freckles', 'piegi'],
  ['胸', 'xiōng', 'chest', 'klatka piersiowa'], ['屁股', 'pìgu', 'bottom', 'pupa'], ['膝盖', 'xīgài', 'knee', 'kolano'], ['手腕', 'shǒuwàn', 'wrist', 'nadgarstek'], ['指甲', 'zhǐjia', 'nail', 'paznokieć'],
  ['脚趾', 'jiǎozhǐ', 'toe', 'palec u nogi'], ['骨头', 'gǔtou', 'bone', 'kość'], ['肌肉', 'jīròu', 'muscle', 'mięśnie'], ['血', 'xuè', 'blood', 'krew'], ['心脏', 'xīnzàng', 'heart (organ)', 'serce (narząd)'],
  ['开心', 'kāixīn', 'happy', 'wesoły'], ['高鼻梁', 'gāo bíliáng', 'high nose bridge', 'wysoki nos'], ['小脸', 'xiǎo liǎn', 'small face', 'mała twarz'],
  ['三十八块五', 'sānshíbā kuài wǔ', '38.50 yuan', '38,50 ¥'], ['一万五', 'yíwàn wǔ', '15,000', '15 000'], ['八点一刻', 'bā diǎn yí kè', 'quarter past eight', '8:15'], ['差五分九点', 'chà wǔ fēn jiǔ diǎn', 'five to nine', 'za pięć dziewiąta'],
  ['几号', 'jǐ hào', 'what date?', 'którego?'], ['十二月十一号', 'shí\'èr yuè shíyī hào', 'December 11th', '11 grudnia'], ['二零二六年', 'èr líng èr liù nián', 'the year 2026', 'rok 2026'],
  ['草', 'cǎo', 'euphemism for 操 (also: LOL)', 'ukryte 操 (dosł. trawa); w necie też „lol”'],
  ['肏', 'cào', 'fuck (vulgar, proper character)', 'pierdolić (właściwy znak, bardzo wulg.)'],
  ['我日', 'wǒ rì', 'fuck (northern)', 'o kurwa (wulg., północ)'],
  ['日了狗了', 'rì le gǒu le', 'what the fuck', 'ja pierdolę, kurwa mać (wulg.)'],
  ['他娘的', 'tā niáng de', 'damn it (vulgar)', 'kurwa mać (wulg., wersja z 娘)'],
  ['你大爷', 'nǐ dàye', 'screw you (Beijing)', 'pierdol się (Pekin, pot.)'],
  ['你妈逼', 'nǐ mā bī', 'fuck your mother (very vulgar)', 'kurwa twoja mać (bardzo wulg.)'],
  ['去吃屎', 'qù chī shǐ', 'go eat shit', 'idź zjeść gówno (wulg.)'],
  ['滚犊子', 'gǔn dúzi', 'piss off (northeast)', 'spierdalaj (pn.-wsch. Chiny, wulg.)'],
  ['丢你老母', 'diū nǐ lǎomǔ', 'fuck your mother (Cantonese)', 'pierdol się (kantoński, dīu nei lóu móu, bardzo wulg.)'],
  ['傻屄', 'shǎbī', 'dumb cunt (very vulgar)', 'głupia cipa, debil (bardzo wulg., właściwy znak)'],
  ['煞笔', 'shàbǐ', 'censored 傻逼', 'ukryte 傻逼 (internet)'],
  ['SB', 'SB', 'abbreviation of 傻逼', 'skrót od 傻逼 (internet)'],
  ['二逼', 'èrbī', 'total idiot (vulgar)', 'skończony debil, pajac (wulg.)'],
  ['2B', 'èrbī', 'abbreviation of 二逼', 'skrót od 二逼 (internet)'],
  ['蠢货', 'chǔnhuò', 'moron', 'kretyn, głąb (wulg.)'],
  ['逗比', 'dòubī', 'goofball', 'głupek, jajcarz (slang)'],
  ['狗日的', 'gǒurìde', 'bastard (vulgar)', 'skurwysyn (bardzo wulg.)'],
  ['狗娘养的', 'gǒu niáng yǎng de', 'son of a bitch', 'sukinsyn (wulg.)'],
  ['龟儿子', 'guī érzi', 'bastard (Sichuan)', 'skurwiel (Syczuan, wulg.)'],
  ['瓜娃子', 'guā wázi', 'idiot (Sichuan)', 'głupek (Syczuan, pot.)'],
  ['扑街', 'pūjiē', 'bastard (Cantonese)', 'skurwiel, „padnij na ulicy” (kantoński, wulg.)'],
  ['不要脸', 'búyàoliǎn', 'shameless', 'bezczelny, bez wstydu'],
  ['白眼狼', 'báiyǎnláng', 'ingrate', 'niewdzięcznik'],
  ['绿茶婊', 'lǜchábiǎo', 'fake innocent girl (vulgar)', 'fałszywa niewinna (wulg.)'],
  ['锤子', 'chuízi', 'nothing at all (Sichuan, vulgar)', 'gówno, chuja (Syczuan: 你懂个锤子 = gówno wiesz)'],
  ['屄', 'bī', 'cunt (very vulgar)', 'cipa (bardzo wulg.)'],
  ['我去', 'wǒ qù', 'whoa, damn', 'o kurde! (pot.)'],
  ['见鬼', 'jiànguǐ', 'damn it', 'do diabła, cholera'],
  ['该死', 'gāisǐ', 'damn', 'cholera, przeklęty'],
  ['倒霉', 'dǎoméi', 'bad luck', 'pech, kurde (pot.)'],
  ['妈呀', 'mā ya', 'oh my god', 'o matko!'],
  ['滚开', 'gǔnkāi', 'get out of the way', 'spadaj, zjeżdżaj (wulg.)'],
  ['去你的', 'qù nǐ de', 'screw you', 'odwal się (pot.)'],
  ['去你妈的', 'qù nǐ mā de', 'fuck off (very vulgar)', 'spierdalaj (bardzo wulg.)'],
  ['关你屁事', 'guān nǐ pì shì', 'none of your damn business', 'gówno cię to obchodzi (wulg.)'],
  ['你有病吧', 'nǐ yǒu bìng ba', 'are you sick in the head?', 'pojebało cię? (pot.)'],
  ['搞什么鬼', 'gǎo shénme guǐ', 'what the hell are you doing', 'co ty, kurde, odpierdalasz? (pot.)'],
  ['操你妈', 'cào nǐ mā', 'fuck your mother (very vulgar)', 'pierdol się (dosł. o matce, bardzo wulg.)'],
  ['草泥马', 'cǎonímǎ', 'euphemism for 操你妈', '„alpaka”: internetowe ukrycie 操你妈 (wulg.)'],
  ['尼玛', 'nímǎ', 'euphemism for 你妈', 'kurde, ja pierdolę (internet, wulg.)'],
  ['脑残', 'nǎocán', 'moron', 'debil, móżdżek (obraźl.)'],
  ['二货', 'èrhuò', 'idiot (playful)', 'głupek, przygłup (pot.)'],
  ['废物', 'fèiwù', 'loser, good-for-nothing', 'nieudacznik, zero'],
  ['垃圾', 'lājī', 'trash; garbage', 'śmieć; beznadziejny (pot.)'],
  ['贱人', 'jiànrén', 'bitch (vulgar)', 'szmata, podła osoba (wulg.)'],
  ['婊子', 'biǎozi', 'whore (very vulgar)', 'dziwka (bardzo wulg., obraźl.)'],
  ['屌丝', 'diǎosī', 'loser (slang)', 'przegryw, frajer (slang)'],
  ['渣男', 'zhānán', 'jerk (boyfriend)', 'chujowy facet, bawidamek (pot.)'],
  ['渣女', 'zhānǚ', 'player (girl)', 'zła dziewczyna, łamaczka serc (pot.)'],
  ['舔狗', 'tiǎngǒu', 'simp', 'podlizus, „simp” (slang)'],
  ['杠精', 'gàngjīng', 'contrarian troll', 'wieczny kłótnik, troll (slang)'],
  ['小气鬼', 'xiǎoqìguǐ', 'cheapskate', 'sknera'],
  ['屁话', 'pìhuà', 'bullshit', 'pierdolenie, bzdury (wulg.)'],
  ['狗屁', 'gǒupì', 'bullshit', 'gówno prawda, bzdura (wulg.)'],
  ['扯淡', 'chědàn', 'talk nonsense', 'pierdolić głupoty (pot.)'],
  ['胡说八道', 'húshuō bādào', 'nonsense', 'bzdury, brednie'],
  ['吹牛', 'chuīniú', 'to brag', 'przechwalać się, ściemniać'],
  ['吹牛逼', 'chuī niúbī', 'to brag (vulgar)', 'pierdolić, że jest się zajebistym (wulg.)'],
  ['狗屎', 'gǒushǐ', 'dog shit', 'gówno (wulg.)'],
  ['牛', 'niú', 'awesome (slang)', 'super, mocne (slang)'],
  ['666', 'liùliùliù', 'awesome (internet)', 'zajebiście! (internet)'],
  ['靠谱', 'kàopǔ', 'reliable', 'ogarnięty, można na nim polegać (slang)'],
  ['离谱', 'lípǔ', 'ridiculous', 'absurd, przegięcie (slang)'],
  ['醉了', 'zuì le', 'speechless (slang)', 'no bez jaj, padłem (slang)'],
  ['腚', 'dìng', 'butt (colloquial)', 'dupa (pot.)'],
  ['屁股蛋', 'pìgudàn', 'buttocks', 'półdupki, pośladki (pot.)'],
  ['奶子', 'nǎizi', 'boobs (vulgar)', 'cycki (wulg.)'],
  ['鸡巴', 'jība', 'dick (vulgar)', 'chuj (wulg.)'],
  ['屌', 'diǎo', 'dick; awesome (slang)', 'chuj (wulg.); zajebisty (slang)'],
  ['蛋蛋', 'dàndan', 'balls (colloquial)', 'jajka, jaja (pot.)'],
  ['放屁', 'fàngpì', 'to fart; bullshit!', 'pierdnąć; gówno prawda! (pot.)'],
  ['拉屎', 'lāshǐ', 'to take a shit', 'srać (wulg.)'],
  ['撒尿', 'sāniào', 'to piss', 'szczać, sikać (pot.)'],
  ['屎', 'shǐ', 'shit', 'gówno (wulg.)'],
  ['鼻屎', 'bíshǐ', 'booger', 'glut, smark'],
  ['秃头', 'tūtóu', 'baldy', 'łysol (pot.)'],
  ['气死我了', 'qì sǐ wǒ le', 'I\'m so pissed off', 'wkurwia mnie to! (pot.)'],
  ['火大', 'huǒdà', 'pissed off', 'wkurzony (pot.)'],
  ['发火', 'fāhuǒ', 'to blow up (in anger)', 'wściec się, wybuchnąć'],
  ['抓狂', 'zhuākuáng', 'to go crazy (with anger)', 'dostać szału'],
  ['烦死了', 'fán sǐ le', 'so annoying', 'wkurza mnie to strasznie'],
  ['受够了', 'shòugòu le', 'I\'ve had enough', 'mam dość'],
  ['郁闷', 'yùmèn', 'down, frustrated', 'zdołowany, wkurzony'],
  ['崩溃', 'bēngkuì', 'breakdown', 'załamka, jestem rozwalony'],
  ['无语', 'wúyǔ', 'speechless', 'brak słów (zażenowanie)'],
  ['丢人', 'diūrén', 'embarrassing', 'obciach'],
  ['爽', 'shuǎng', 'awesome, feels great', 'zajebiście! (pot.)'],
  ['牛逼', 'niúbī', 'awesome (vulgar)', 'zajebisty (wulg.)'],
  ['装逼', 'zhuāngbī', 'to show off (vulgar)', 'szpanować, zgrywać się (wulg.)'],
  ['靠', 'kào', 'damn!', 'kurde!, kurwa! (pot.)'],
  ['我靠', 'wǒkào', 'holy crap', 'o kurwa, ja pierdolę (pot.)'],
  ['卧槽', 'wòcáo', 'WTF (vulgar)', 'o kurwa! (wulg., zdziwienie)'],
  ['妈的', 'māde', 'damn it (vulgar)', 'kurwa (wulg.)'],
  ['他妈的', 'tāmāde', 'fucking (vulgar)', 'kurwa mać (wulg.)'],
  ['操', 'cào', 'fuck (vulgar)', 'kurwa, pierdolić (bardzo wulg.)'],
  ['滚', 'gǔn', 'get lost!', 'spierdalaj (wulg.)'],
  ['滚蛋', 'gǔndàn', 'piss off', 'wypierdalaj, spadaj (wulg.)'],
  ['闭嘴', 'bìzuǐ', 'shut up', 'zamknij się, stul pysk'],
  ['去死', 'qùsǐ', 'go to hell', 'zdychaj, idź do diabła (wulg.)'],
  ['白痴', 'báichī', 'idiot', 'idiota'],
  ['神经病', 'shénjīngbìng', 'psycho', 'świr, pojeb (pot.)'],
  ['混蛋', 'húndàn', 'bastard', 'drań, gnój (wulg.)'],
  ['王八蛋', 'wángbādàn', 'son of a bitch', 'skurwysyn (wulg.)'],
  ['傻逼', 'shǎbī', 'dumbass (very vulgar)', 'debil, chuj (bardzo wulg.)'],
  ['难吃死了', 'nánchī sǐ le', 'tastes awful', 'ohydne, paskudztwo'],
  ['饿死了', 'è sǐ le', 'I\'m starving', 'umieram z głodu'],
  ['撑死了', 'chēng sǐ le', 'I\'m stuffed', 'przeżarłem się'],
  ['吃货', 'chīhuò', 'foodie, glutton', 'żarłok (pot.)'],
  ['喝高了', 'hē gāo le', 'tipsy, drunk', 'nawalony, wstawiony (pot.)'],
  ['喝断片', 'hē duànpiàn', 'to black out (drinking)', 'urwał mi się film'],
  ['酒鬼', 'jiǔguǐ', 'drunkard', 'pijak, ochlapus'],
  ['醉鬼', 'zuìguǐ', 'drunk (person)', 'pijus'],
  ['老妈', 'lǎomā', 'mom (colloquial)', 'stara, mama (pot.)'],
  ['老爸', 'lǎobà', 'dad (colloquial)', 'stary, tata (pot.)'],
  ['老头', 'lǎotóu', 'old man', 'stary dziad (pot.)'],
  ['熊孩子', 'xióngháizi', 'brat', 'bachor'],
  ['小屁孩', 'xiǎopìhái', 'kid (dismissive)', 'gówniarz (pot.)'],
  ['学渣', 'xuézhā', 'poor student', 'nieuk, leser (pot.)'],
  ['学霸', 'xuébà', 'top student', 'kujon'],
  ['摸鱼', 'mōyú', 'to slack off', 'obijać się (pot.)'],
  ['炒鱿鱼', 'chǎo yóuyú', 'to fire (sb)', 'wywalić z roboty (pot.)'],
  ['打工人', 'dǎgōngrén', 'worker (self-mocking)', 'harujący (o sobie, z ironią)'],
  ['穷光蛋', 'qióngguāngdàn', 'broke person', 'golec, bez grosza (pot.)'],
  ['坑', 'kēng', 'to rip off', 'naciągać, oszukiwać (pot.)'],
  ['宰人', 'zǎirén', 'to rip off customers', 'zdzierać z klientów (pot.)'],
  ['剁手', 'duòshǒu', 'shopaholic regret', 'za dużo wydałem! (pot.)'],
  ['败家', 'bàijiā', 'to squander money', 'przepuszczać kasę (pot.)'],
  ['猪头', 'zhūtóu', 'idiot (pig head)', 'tępak, baran (pot.)'],
  ['狗东西', 'gǒudōngxi', 'scumbag', 'gnida, kanalia (wulg.)'],
  ['菜鸟', 'càiniǎo', 'newbie', 'lamus, żółtodziób (pot.)'],
  ['癞蛤蟆', 'làiháma', 'toad (ugly guy)', 'ropucha, brzydal (obraźl.)'],
  ['热死了', 'rè sǐ le', 'it\'s boiling', 'gorąco jak cholera'],
  ['冷死了', 'lěng sǐ le', 'it\'s freezing', 'zimno jak cholera'],
  ['鬼天气', 'guǐ tiānqì', 'damn weather', 'psia pogoda, cholerna pogoda'],
  ['堵死了', 'dǔ sǐ le', 'completely jammed', 'zakorkowane na amen'],
  ['路怒', 'lùnù', 'road rage', 'wściekłość za kierownicą'],
];
for (const [w, pinyin, en, pl] of EXTRA) if (!BY_WORD.has(w)) BY_WORD.set(w, { w, pinyin, hsk: HSK_X[w] || 0, en, pl, topic: true });

// Blok: { kind: układ, words, rule? }. Rodzaje: week, axis, sun, months, numbers, family, cross, colors, list.
export const TOPICS = [
  { id: 'czas', name: 'Dni i czas', icon: '星', color: '#2f5d8a', blocks: [
    { kind: 'week', rule: '<b>星期 + liczba</b> = dzień tygodnia: 星期一 to poniedziałek, 星期二 wtorek… Niedziela to wyjątek: <b>星期天</b> (albo 星期日).', words: ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期天'] },
    { kind: 'axis', rule: '<b>前</b> = przed, <b>后</b> = po. Od przedwczoraj do pojutrza: 前天 → 昨天 → 今天 → 明天 → 后天.', words: ['前天', '昨天', '今天', '明天', '后天'] },
    { kind: 'list', words: ['星期|tydzień', '星期日|niedziela', '周末', '每天', '天|dzień', '日|dzień (data)', '周|tydzień', '现在', '时候', '以前', '以后', '已经'] },
    { kind: 'list', more: true, rule: 'Na tydzień mówi się też potocznie <b>礼拜</b> albo krótko <b>周</b>: 周一 = poniedziałek. 上个 = poprzedni, 下个 = następny: 上个星期, 下个星期. 大 przed 前天/后天 dodaje dzień: 大后天 = za trzy dni.', words: ['周一|poniedziałek (krótko)', '礼拜|tydzień (potocznie)', '礼拜天|niedziela (potocznie)', '上个星期|w zeszłym tygodniu', '这个星期|w tym tygodniu', '下个星期|w przyszłym tygodniu', '大前天|trzy dni temu', '大后天|za trzy dni', '第二天|następnego dnia', '工作日|dzień roboczy', '平时|zwykle, na co dzień', '最近|ostatnio', '过去|przeszłość', '将来|przyszłość'] },
  ] },
  { id: 'godziny', name: 'Zegar i chwile', icon: '点', color: '#2f6f8a', blocks: [
    { kind: 'clock', rule: 'Godzina to <b>liczba + 点</b>: 三点 = trzecia. 半 = wpół (三点半 = 3:30), 一刻 = kwadrans (两点一刻 = 2:15), a 差 = „brakuje”: 差五分三点 = za pięć trzecia. Pytanie: 现在几点?', words: ['点|godzina', '几点', '现在几点', '点钟', '半|wpół', '刻|kwadrans', '分|minuta', '差|za… (brakuje)', '三点半', '两点一刻', '差五分三点', '小时', '分钟'] },
    { kind: 'list', rule: '<b>Czas + 以后</b> = za…: 一分钟以后 za minutę, 一个小时以后 za godzinę. <b>Czas + 以前</b> = …temu. Na „zaraz” mówi się 马上, na „chwileczkę” 等一下.', words: ['马上', '一会儿', '等一下', '刚才', '快|wkrótce; szybko', '一分钟以后', '一个小时以后', '两天以后', '五分钟以前', '前天', '后天'] },
    { kind: 'list', more: true, rule: '<b>来得及</b> = zdążyć, <b>来不及</b> = nie zdążyć (得 = da się, 不 = nie da się). 半天 to dosłownie pół dnia, ale mówi się tak o „wieczności”: 等了半天 = czekałem wieki.', words: ['准时|punktualnie', '迟到|spóźnić się', '晚点|opóźniony (pociąg, lot)', '来得及|zdążyć', '来不及|nie zdążyć', '半天|pół dnia', '好久|długo, kopę lat', '一直|cały czas', '刚刚|dopiero co', '早点儿|trochę wcześniej', '整点|pełna godzina'] },
  ] },
  { id: 'pory', name: 'Pory dnia', icon: '早', color: '#8a5a2f', blocks: [
    { kind: 'sun', rule: '<b>上</b> = przed, <b>下</b> = po: 上午 to przedpołudnie, 下午 popołudnie, a 中午 (środek) to południe.', words: ['早上', '上午', '中午', '下午', '晚上', '夜里'] },
    { kind: 'list', words: ['早', '晚', '白天'] },
    { kind: 'list', adv: true, rule: 'Pozdrowienia zależą od pory dnia: <b>早上好</b> (dzień dobry rano), 下午好 (po południu), 晚上好 (dobry wieczór). <b>天亮</b> = robi się jasno, <b>天黑</b> = robi się ciemno.', words: ['早上好|dzień dobry (rano)', '下午好|dzień dobry (po południu)', '晚上好|dobry wieczór', '天亮|świta', '天黑|zapada zmrok', '日出|wschód słońca', '日落|zachód słońca', '清晨|wczesny ranek', '一大早|z samego rana', '深夜|późna noc', '整天|cały dzień'] },
    { kind: 'list', more: true, rule: '<b>今</b> = dzisiejszy, <b>昨</b> = wczorajszy, <b>明</b> = jutrzejszy: 今晚 dziś wieczorem, 昨晚 wczoraj wieczorem, 明早 jutro rano. 早安 i 晚安 to „dzień dobry” rano i „dobranoc”. 凌晨 to godziny po północy: 凌晨两点 = 2 w nocy.', words: ['凌晨|po północy, nad ranem', '傍晚|zmierzch', '半夜|środek nocy', '今晚|dziś wieczorem', '昨晚|wczoraj wieczorem', '明早|jutro rano', '早安|dzień dobry (rano)', '晚安|dobranoc', '午觉|drzemka po obiedzie', '熬夜|zarywać noc', '睡懒觉|wylegiwać się'] },
  ] },
  { id: 'miesiace', name: 'Miesiące i daty', icon: '月', color: '#5a2f8a', blocks: [
    { kind: 'months', rule: '<b>Liczba + 月</b> = miesiąc: 一月 to styczeń, 十二月 grudzień. Data idzie od największego: 2026年 12月 8号.', words: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'] },
    { kind: 'list', words: ['月', '号', '年', '今年', '去年', '明年', '生日', '春节'] },
    { kind: 'list', more: true, rule: 'Data idzie od największego: 2026年12月8号 = 8 grudnia 2026. <b>初</b> = początek, <b>底</b> = koniec: 月初, 月底, 年底. Jak przy dniach: 前年 = dwa lata temu, 后年 = za dwa lata.', words: ['上个月|w zeszłym miesiącu', '下个月|w przyszłym miesiącu', '月初|początek miesiąca', '月底|koniec miesiąca', '年底|koniec roku', '前年|dwa lata temu', '后年|za dwa lata', '日期|data', '节日|święto', '元旦|Nowy Rok (1 stycznia)', '中秋节|Święto Środka Jesieni', '国庆节|Święto Narodowe (1 X)', '圣诞节|Boże Narodzenie', '情人节|walentynki', '周年|rocznica'] },
  ] },
  { id: 'liczby', name: 'Liczby', icon: '十', color: '#2f8a5a', blocks: [
    { kind: 'numbers', rule: 'Liczby składa się jak klocki: <b>十一</b> = 10 + 1, <b>二十</b> = 2 × 10, <b>二十一</b> = 2 × 10 + 1. Przed słowem z liczebnikiem „dwa” to <b>两</b>.', words: ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'] },
    { kind: 'list', words: ['百', '千', '万', '两', '半', '第一', '几', '多少'] },
    { kind: 'list', more: true, rule: 'W numerach telefonu 一 czyta się <b>幺</b> (yāo). <b>万</b> = 10 000, więc 十万 = 100 000, a 亿 = 100 milionów. 百分之 + liczba = procent: 百分之五十 = 50%. Liczba + 多 / 左右 = ponad / około: 二十多 = ponad dwadzieścia.', words: ['幺|jeden (w numerach)', '一万|dziesięć tysięcy', '十万|sto tysięcy', '亿|sto milionów', '百分之|procent', '一半|połowa', '双|para', '倍|razy (krotność)', '第二|drugi', '号码|numer', '左右|około', '几个|kilka'] },
    { kind: 'list', more: true, rule: 'Liczby w życiu (więcej w Gramatyce → Liczby w życiu). Cena: <b>三十八块五</b> = 38,50 ¥ (块 = juan, ostatnia jednostka opuszczona). Godzina: liczba + <b>点</b>, 半 = wpół, 一刻 = kwadrans, 差 = za. Data od roku do dnia: 二零二六年十二月十一号.', words: ['多少钱|ile kosztuje?', '块|juan (potocznie)', '三十八块五|38,50 ¥', '一万五|15 000', '几点|która godzina?', '三点半|wpół do czwartej', '八点一刻|8:15', '差五分九点|za pięć dziewiąta', '几号|którego?', '十二月十一号|11 grudnia', '星期五|piątek', '二零二六年|rok 2026'] },
  ] },
  { id: 'rodzina', name: 'Rodzina', icon: '家', color: '#8a2f45', blocks: [
    { kind: 'family', rule: 'Starsze i młodsze rodzeństwo to osobne słowa: <b>哥哥</b> starszy brat, <b>弟弟</b> młodszy, <b>姐姐</b> starsza siostra, <b>妹妹</b> młodsza.', words: ['爷爷', '奶奶', '爸爸', '妈妈', '哥哥', '姐姐', '弟弟', '妹妹', '儿子', '女儿'] },
    { kind: 'list', words: ['丈夫', '妻子', '孩子', '家', '家人', '朋友'] },
    { kind: 'list', more: true, rule: 'Dziadkowie ze strony mamy to <b>外公</b> i <b>外婆</b> (外 = zewnętrzny), ze strony taty 爷爷 i 奶奶. Mąż i żona na co dzień to 老公 i 老婆. 阿姨 to ciocia, ale też każda starsza pani, a 叔叔 każdy starszy pan.', words: ['父母|rodzice', '老公|mąż (potocznie)', '老婆|żona (potocznie)', '外公|dziadek (od mamy)', '外婆|babcia (od mamy)', '叔叔|wujek', '阿姨|ciocia', '舅舅|wujek (brat mamy)', '姑姑|ciocia (siostra taty)', '孙子|wnuk', '亲戚|krewni', '男朋友|chłopak', '女朋友|dziewczyna', '兄弟姐妹|rodzeństwo', '宝宝|dzidziuś'] },
    { kind: 'list', vulg: true, rule: 'Potocznie o rodzinie: 老妈 i 老爸 to „stara” i „stary” (z czułością), a 熊孩子 to niegrzeczny bachor.', words: ['老妈|stara, mama (pot.)', '老爸|stary, tata (pot.)', '老头|stary dziad (pot.)', '熊孩子|bachor', '小屁孩|gówniarz (pot.)'] },
  ] },
  { id: 'kierunki', name: 'Kierunki i miejsca', icon: '上', color: '#2f7a8a', blocks: [
    { kind: 'cross', rule: 'Kierunek + <b>边</b> = strona: 上边 na górze, 左边 po lewej. Strony świata: <b>东 南 西 北</b>.', words: ['上', '下', '左', '右', '前', '后', '里', '外', '东', '南', '西', '北'] },
    { kind: 'list', words: ['上边', '下边', '左边', '右边', '前边', '后边', '里边', '外边', '中间', '旁边', '这里', '那里', '哪里'] },
    { kind: 'list', more: true, rule: 'Kierunki pośrednie zaczynają się od wschodu lub zachodu: <b>东北</b> = północny wschód, 西南 = południowy zachód. Pytając o drogę: 一直走 = idź prosto, 往左拐 = skręć w lewo. 对面 = naprzeciwko, 隔壁 = obok, za ścianą.', words: ['对面|naprzeciwko', '附近|w pobliżu', '周围|dookoła', '隔壁|obok, za ścianą', '一直走|idź prosto', '往左拐|skręć w lewo', '往右拐|skręć w prawo', '路口|skrzyżowanie', '东北|północny wschód', '西南|południowy zachód', '这儿|tu', '那儿|tam', '楼上|na górze (piętro)', '楼下|na dole (piętro)'] },
  ] },
  { id: 'kolory', name: 'Kolory', icon: '色', color: '#8a2f7a', blocks: [
    { kind: 'colors', rule: '<b>Kolor + 色</b> = nazwa koloru: 红 czerwony → 红色. Samo 色 znaczy „kolor”, a 颜色 to „barwa”.', words: ['红色', '黄色', '蓝色', '绿色', '白色', '黑色', '粉色', '紫色', '灰色', '橙色'] },
    { kind: 'colors', cols: 4, rule: '<b>深</b> = ciemny, <b>浅</b> = jasny. Stawiasz je przed kolorem: 深 + 蓝色 = 深蓝色 (ciemnoniebieski), 浅 + 绿色 = 浅绿色 (jasnozielony).', words: ['深蓝色|ciemnoniebieski', '藏青色|granatowy', '浅蓝色|jasnoniebieski', '天蓝色|błękitny', '深绿色|ciemnozielony', '浅绿色|jasnozielony', '深红色|ciemnoczerwony', '酒红色|bordowy', '深灰色|ciemnoszary', '浅灰色|jasnoszary', '浅粉色|jasnoróżowy', '深紫色|ciemnofioletowy'] },
    { kind: 'colors', cols: 4, rule: 'Brązowy to 棕色 albo 咖啡色 (咖啡 = kawa). Kolory z rzeczy: 金 złoto → 金色, 米 ryż → 米色 beżowy. Turkus to „zielononiebieski”: 青绿色.', words: ['棕色|brązowy', '咖啡色|kawowy brąz', '深棕色|ciemnobrązowy', '米色|beżowy', '卡其色|khaki', '青绿色|turkusowy', '橄榄绿|oliwkowy', '薄荷绿|miętowy', '金色|złoty', '银色|srebrny', '彩色|kolorowy', '深色|ciemny kolor', '浅色|jasny kolor'] },
    { kind: 'colors', cols: 4, adv: true, rule: 'Różowy to 粉色 albo 粉红色, a pomarańczowy 橙色 albo 橘色: obie formy są w użyciu (粉色 jest krótsze i bardzo potoczne, 橘色 częste zwłaszcza na Tajwanie). Odcienie bierze się z rzeczy: 雪 śnieg → 雪白, 墨 tusz → 墨绿色, 宝 klejnot → 宝蓝色. W sklepach z ubraniami: 杏色, 驼色, 香槟色, 雾霾蓝.', words: ['粉红色|różowy', '橘色|pomarańczowy', '金黄色|złocistożółty', '雪白|śnieżnobiały', '漆黑|czarny jak smoła', '碧绿|szmaragdowy', '紫红色|śliwkowy', '宝蓝色|szafirowy', '墨绿色|butelkowa zieleń', '军绿色|wojskowa zieleń', '咖色|brązowy (pot.)', '奶白色|kremowy', '杏色|morelowy beż', '驼色|karmelowy', '香槟色|szampański', '雾霾蓝|przydymiony nieb.', '牛仔蓝|dżinsowy', '透明|przezroczysty'] },
    { kind: 'list', adv: true, rule: 'Uwaga na pułapki: 红茶 to czarna herbata (dosłownie „czerwona”), 白酒 to wódka, a 青菜 to zielone warzywa. 红包 to koperta z pieniędzmi na święta i wesela, a 红人 to ktoś „na topie”.', words: ['红茶|czarna herbata', '绿茶|zielona herbata', '红酒|czerwone wino', '白酒|chińska wódka', '红包|koperta z pieniędzmi', '红绿灯|światła', '青菜|zielenina', '白菜|kapusta pekińska', '黑板|tablica', '蓝天|błękitne niebo', '白云|białe chmury', '黑眼圈|cienie pod oczami', '白头发|siwe włosy', '红人|osoba na topie'] },
    { kind: 'list', adv: true, words: ['颜色'] },
  ] },
  { id: 'jedzenie', name: 'Jedzenie', icon: '饭', color: '#a0522d', blocks: [
    { kind: 'list', rule: '<b>饭</b> to „posiłek”: 早饭 śniadanie, 午饭 obiad, 晚饭 kolacja.', words: ['饭', '早饭', '午饭', '晚饭', '米饭', '面条', '饺子', '包子', '面包', '鸡蛋', '肉', '鱼', '菜', '吃', '饿', '好吃', '餐厅'] },
    { kind: 'list', more: true, rule: '<b>点菜</b> = zamawiać (dosł. „wskazywać dania”), a <b>买单</b> = poproszę rachunek. 外卖 to jedzenie z dowozem. Smaki: 酸 kwaśny, 甜 słodki, 辣 ostry, 咸 słony. 吃饱了 = najadłem się.', words: ['炒饭|smażony ryż', '火锅|hot pot', '豆腐|tofu', '汤|zupa', '筷子|pałeczki', '碗|miska', '菜单|menu', '点菜|zamawiać', '买单|rachunek proszę', '外卖|jedzenie na dowóz', '夜宵|nocna przekąska', '酸|kwaśny', '甜|słodki', '辣|ostry', '咸|słony', '吃饱|najeść się'] },
    { kind: 'list', vulg: true, rule: 'Dosadnie przy stole: <b>…死了</b> = jak cholera.', words: ['难吃死了|ohydne, paskudztwo', '饿死了|umieram z głodu', '撑死了|przeżarłem się', '吃货|żarłok (pot.)'] },
  ] },
  { id: 'picie', name: 'Picie', icon: '茶', color: '#3f8a6a', blocks: [
    { kind: 'list', rule: '<b>喝</b> = pić. Gdy chce się pić: 我渴了.', words: ['水', '茶', '咖啡', '牛奶', '果汁', '啤酒', '酒', '喝', '渴', '杯子'] },
    { kind: 'list', more: true, rule: 'Chińczycy często piją ciepłą wodę: <b>热水</b> albo <b>开水</b> (przegotowana). 干杯 = do dna, na zdrowie (dosł. „sucha szklanka”). Zamawiając 奶茶 możesz poprosić 少糖 (mniej cukru) i 去冰 (bez lodu).', words: ['奶茶|herbata z mlekiem (bubble tea)', '热水|ciepła woda', '开水|przegotowana woda', '冰水|woda z lodem', '矿泉水|woda mineralna', '豆浆|mleko sojowe', '可乐|cola', '饮料|napój', '干杯|na zdrowie', '喝醉|upić się', '瓶|butelka', '少糖|mniej cukru', '去冰|bez lodu'] },
    { kind: 'list', vulg: true, rule: 'Picie po imprezie, potocznie.', words: ['喝高了|nawalony, wstawiony (pot.)', '喝断片|urwał mi się film', '酒鬼|pijak, ochlapus', '醉鬼|pijus'] },
  ] },
  { id: 'owoce', name: 'Owoce i warzywa', icon: '果', color: '#c0392b', blocks: [
    { kind: 'list', rule: '<b>果</b> = owoc: 水果 owoce, 苹果 jabłko, 果汁 sok.', words: ['水果', '苹果', '香蕉', '西瓜', '橙子', '草莓', '蔬菜', '西红柿'] },
    { kind: 'list', more: true, rule: '<b>洋</b> i <b>西</b> = „zamorski”: 西红柿 pomidor, 洋葱 cebula. 土豆 = ziemniak (dosł. „ziemny groszek”). 黄瓜 to ogórek, choć znaczy „żółty melon”.', words: ['葡萄|winogrona', '桃子|brzoskwinia', '梨|gruszka', '芒果|mango', '橘子|mandarynka', '柠檬|cytryna', '土豆|ziemniak', '黄瓜|ogórek', '胡萝卜|marchewka', '洋葱|cebula', '大蒜|czosnek', '辣椒|papryczka chili', '蘑菇|grzyb'] },
  ] },
  { id: 'zwierzeta', name: 'Zwierzęta', icon: '鹿', color: '#7a6a2f', blocks: [
    { kind: 'list', words: ['动物', '狗', '猫', '鸟', '鱼', '马', '牛', '羊', '鸡', '鹿', '熊猫', '老虎'] },
    { kind: 'list', adv: true, rule: 'Wiele nazw zwierząt zawiera „kategorię”: <b>鱼</b> (ryba) → 金鱼 złota rybka, ale też 鲸鱼 wieloryb; <b>鼠</b> (mysz) → 松鼠 wiewiórka („sosnowa mysz”) i 袋鼠 kangur („mysz z torbą”). Żyrafa 长颈鹿 to „jeleń z długą szyją”.', words: ['小猫|kotek', '小狗|piesek', '金鱼|złota rybka', '鸭子|kaczka', '鹅|gęś', '蝴蝶|motyl', '蜜蜂|pszczoła', '蜘蛛|pająk', '青蛙|żaba', '乌龟|żółw', '狐狸|lis', '狼|wilk', '松鼠|wiewiórka', '企鹅|pingwin', '海豚|delfin', '鲸鱼|wieloryb', '长颈鹿|żyrafa', '袋鼠|kangur'] },
    { kind: 'list', more: true, rule: 'Chiński zodiak to <b>生肖</b>: 鼠 牛 虎 兔 龙 蛇 马 羊 猴 鸡 狗 猪. „Jestem spod znaku smoka” = 我属龙. 老 przed zwierzęciem nie znaczy „stary”: 老虎 tygrys, 老鼠 mysz.', words: ['宠物|zwierzątko domowe', '兔子|królik', '猴子|małpa', '猪|świnia', '老鼠|mysz, szczur', '蛇|wąż', '龙|smok', '狮子|lew', '大象|słoń', '虫子|robak', '蚊子|komar', '生肖|znak zodiaku', '属|być spod znaku'] },
  ] },
  { id: 'pogoda', name: 'Pogoda i pory roku', icon: '天', color: '#2f6a8a', blocks: [
    { kind: 'list', rule: 'Pora roku + <b>天</b>: 春天 wiosna, 夏天 lato, 秋天 jesień, 冬天 zima. „Pada deszcz” to dosłownie „spada deszcz”: 下雨.', words: ['春天', '夏天', '秋天', '冬天', '天气', '晴', '阴', '下雨', '下雪', '刮风', '冷', '热', '暖和', '凉快', '太阳', '雨', '雪', '风'] },
    { kind: 'list', more: true, rule: 'Temperatura: liczba + <b>度</b> = stopnie, 零下五度 = minus pięć. 多云 = pochmurno (dosł. „dużo chmur”), 雾霾 = smog. Pogodę sprawdzasz w 天气预报.', words: ['多云|pochmurno', '雾霾|smog', '打雷|grzmi', '台风|tajfun', '温度|temperatura', '度|stopień', '零下|poniżej zera', '天气预报|prognoza pogody', '闷热|parno', '潮湿|wilgotno', '干燥|sucho', '雨伞|parasol', '季节|pora roku'] },
    { kind: 'list', vulg: true, rule: 'Narzekanie na pogodę: …死了 = jak cholera, 鬼 = „cholerny”.', words: ['热死了|gorąco jak cholera', '冷死了|zimno jak cholera', '鬼天气|psia pogoda, cholerna pogoda'] },
  ] },
  { id: 'cialo', name: 'Ciało', icon: '身', color: '#a35a6a', blocks: [
    { kind: 'list', words: ['身体', '头', '头发', '脸', '眼睛', '耳朵', '鼻子', '嘴', '手', '脚', '腿', '肚子', '心'] },
    { kind: 'list', adv: true, rule: 'Twarz to <b>脸</b>. W rozmowach o urodzie często padają <b>双眼皮</b> (podwójna powieka), 高鼻梁 (wysoki nos) i 小脸 (mała twarz, komplement). 嘴 to usta, a same wargi to 嘴唇.', words: ['额头|czoło', '睫毛|rzęsy', '眼皮|powieka', '双眼皮|podwójna powieka', '鼻梁|grzbiet nosa', '脸颊|policzek', '嘴唇|wargi', '牙齿|zęby', '舌头|język', '下巴|podbródek', '胡子|zarost, broda', '酒窝|dołeczek', '痘痘|pryszcz', '雀斑|piegi'] },
    { kind: 'list', adv: true, rule: '<b>心</b> to serce w sensie uczuć (开心 = wesoły), a narząd to <b>心脏</b>. Kość to 骨头, a palce u nóg to dosłownie „palce stóp”: 脚趾.', words: ['胸|klatka piersiowa', '屁股|pupa', '膝盖|kolano', '手腕|nadgarstek', '指甲|paznokieć', '脚趾|palec u nogi', '骨头|kość', '肌肉|mięśnie', '血|krew', '心脏|serce (narząd)'] },
    { kind: 'list', more: true, rule: 'Co boli = część ciała + <b>疼</b>: 头疼 boli głowa, 肚子疼 boli brzuch, 嗓子疼 boli gardło. 感冒 = przeziębienie, 发烧 = gorączka.', words: ['脖子|szyja', '肩膀|ramię (bark)', '胳膊|ręka (ramię)', '手指|palec', '牙|ząb', '嗓子|gardło', '背|plecy', '腰|talia', '皮肤|skóra', '眉毛|brew', '疼|boleć', '头疼|ból głowy', '感冒|przeziębienie', '发烧|gorączka'] },
    { kind: 'list', vulg: true, rule: 'Potocznie i dosadnie. 屁股 to neutralna „pupa”, a 腚 (na północy) to bardziej „dupa”. Najmocniejsze są 鸡巴 i 屌: używaj tylko wśród swoich. 屌 w slangu znaczy też „zajebisty”: 太屌了!', words: ['腚|dupa (pot.)', '屁股蛋|półdupki, pośladki (pot.)', '奶子|cycki (wulg.)', '鸡巴|chuj (wulg.)', '屄|cipa (bardzo wulg.)', '屌|chuj (wulg.); zajebisty (slang)', '蛋蛋|jajka, jaja (pot.)', '拉屎|srać (wulg.)', '撒尿|szczać, sikać (pot.)', '屎|gówno (wulg.)', '鼻屎|glut, smark', '秃头|łysol (pot.)'] },
  ] },
  { id: 'ubrania', name: 'Ubrania', icon: '衣', color: '#6a4a8a', blocks: [
    { kind: 'list', rule: '<b>穿</b> = zakładać ubrania i buty. Czapkę, okulary i biżuterię „nosi się” innym słowem: 戴.', words: ['衣服', '裤子', '裙子', '衬衫', '大衣', '鞋', '帽子', '袜子', '穿'] },
    { kind: 'list', more: true, rule: '<b>穿</b> = nosić ubranie i buty, ale <b>戴</b> = nosić dodatki: czapkę, okulary, rękawiczki, zegarek. W sklepie: 可以试试吗? = mogę przymierzyć? 尺码 = rozmiar, 合适 = pasuje.', words: ['外套|kurtka, okrycie', '毛衣|sweter', '羽绒服|kurtka puchowa', '牛仔裤|dżinsy', '短裤|szorty', '连衣裙|sukienka', '运动鞋|sneakersy', '高跟鞋|szpilki', '包|torebka', '围巾|szalik', '手套|rękawiczki', '眼镜|okulary', '戴|nosić (dodatki)', '试|przymierzyć', '尺码|rozmiar', '合适|pasuje'] },
  ] },
  { id: 'dom', name: 'Dom', icon: '房', color: '#5a6a2f', blocks: [
    { kind: 'list', words: ['家', '房子', '房间', '门', '桌子', '椅子', '床', '厨房', '洗手间', '电视', '冰箱', '电脑', '手机'] },
    { kind: 'list', more: true, rule: '<b>机</b> = maszyna: 洗衣机 pralka, 手机 telefon. 卫生间 i 洗手间 to łazienka. 搬家 = przeprowadzać się, 租房 = wynajmować mieszkanie. Piętro to 楼: 三楼 = trzecie piętro (w Chinach parter to 一楼).', words: ['客厅|salon', '卧室|sypialnia', '卫生间|łazienka', '阳台|balkon', '楼|budynek', '电梯|winda', '窗户|okno', '沙发|kanapa', '空调|klimatyzacja', '洗衣机|pralka', '钥匙|klucz', '灯|lampa, światło', '租房|wynajmować mieszkanie', '搬家|przeprowadzać się', '打扫|sprzątać'] },
  ] },
  { id: 'szkola', name: 'Szkoła i praca', icon: '学', color: '#2f4a8a', blocks: [
    { kind: 'list', rule: '<b>上</b> i <b>下</b> to też „zacząć” i „skończyć”: 上课 / 下课 lekcja, 上班 / 下班 praca.', words: ['学校', '老师', '学生', '同学', '上课', '下课', '考试', '作业', '书', '笔', '工作', '公司', '医生', '上班', '下班'] },
    { kind: 'list', more: true, rule: '<b>复习</b> = powtarzać przed testem, <b>预习</b> = przygotować się przed lekcją. W pracy: 加班 = nadgodziny, 请假 = wziąć wolne, 老板 = szef, 同事 = kolega z pracy, 开会 = mieć zebranie.', words: ['大学|uniwersytet', '中学|szkoła średnia', '小学|podstawówka', '专业|kierunek studiów', '毕业|skończyć szkołę', '成绩|oceny, wyniki', '复习|powtarzać materiał', '预习|przygotować się', '请假|wziąć wolne', '加班|nadgodziny', '老板|szef', '同事|kolega z pracy', '开会|mieć zebranie', '工资|pensja', '面试|rozmowa o pracę'] },
    { kind: 'list', vulg: true, rule: 'Slang szkoły i pracy: 摸鱼 (dosł. „macać ryby”) = obijać się, 炒鱿鱼 (dosł. „smażyć kałamarnicę”) = wywalić z roboty.', words: ['学渣|nieuk, leser (pot.)', '学霸|kujon', '摸鱼|obijać się (pot.)', '炒鱿鱼|wywalić z roboty (pot.)', '打工人|harujący (o sobie, z ironią)'] },
  ] },
  { id: 'transport', name: 'Transport', icon: '车', color: '#4a5a6a', blocks: [
    { kind: 'list', rule: 'Pojazdem się „siedzi”: <b>坐</b> 飞机 lecieć samolotem, 坐火车 jechać pociągiem. Ale samochód się prowadzi: <b>开车</b>.', words: ['车', '汽车', '出租车', '公共汽车', '地铁', '火车', '飞机', '自行车', '船', '开车', '坐', '走', '到', '机场', '站'] },
    { kind: 'list', more: true, rule: '<b>坐</b> = jechać czymś, w czym się siedzi (坐地铁, 坐飞机), a <b>骑</b> = jechać okrakiem (骑自行车, 骑马). 打车 = złapać taksówkę, 堵车 = korek. 高铁 to szybka kolej.', words: ['打车|złapać taksówkę', '高铁|szybka kolej', '堵车|korek', '换乘|przesiadka', '上车|wsiąść', '下车|wysiąść', '票|bilet', '司机|kierowca', '路|droga', '骑|jechać (okrakiem)', '地铁站|stacja metra', '停车场|parking', '加油站|stacja benzynowa', '共享单车|rower na minuty'] },
    { kind: 'list', vulg: true, rule: 'W korku potocznie.', words: ['堵死了|zakorkowane na amen', '路怒|wściekłość za kierownicą'] },
  ] },
  { id: 'zakupy', name: 'Zakupy i pieniądze', icon: '钱', color: '#8a6a1f', blocks: [
    { kind: 'list', rule: '<b>块</b> mówi się na co dzień, <b>元</b> pisze się na cenach: 十块 = 十元 = 10 juanów.', words: ['买', '卖', '钱', '块', '元', '多少钱', '贵', '便宜', '付钱', '打折', '商店', '超市'] },
    { kind: 'list', more: true, rule: 'Na co dzień zamiast 元 mówi się 块, a <b>毛</b> = 1/10 juana: 三块五毛 = 3,50. 打八折 = 20% zniżki (płacisz 80%!). W Chinach płaci się telefonem: 扫码 = zeskanuj kod, 微信支付 i 支付宝.', words: ['毛|10 groszy (0,1 juana)', '现金|gotówka', '刷卡|płacić kartą', '扫码|zeskanować kod', '微信支付|WeChat Pay', '支付宝|Alipay', '网购|zakupy w sieci', '快递|kurier, paczka', '退货|zwrot towaru', '打八折|20% zniżki', '找钱|wydać resztę', '优惠|promocja', '便宜点|taniej proszę'] },
    { kind: 'list', vulg: true, rule: 'Pieniądze potocznie: 剁手 (dosł. „obciąć sobie ręce”) mówi się po zbyt dużych zakupach.', words: ['穷光蛋|golec, bez grosza (pot.)', '坑|naciągać, oszukiwać (pot.)', '宰人|zdzierać z klientów (pot.)', '剁手|za dużo wydałem! (pot.)', '败家|przepuszczać kasę (pot.)'] },
  ] },
  { id: 'emocje', name: 'Emocje i samopoczucie', icon: '心', color: '#a33a62', blocks: [
    { kind: 'list', words: ['高兴', '快乐', '开心', '难过', '生气', '着急', '害怕', '累', '忙', '喜欢', '爱', '觉得'] },
    { kind: 'list', more: true, rule: '<b>想</b> to „myśleć” i „chcieć”, ale też „tęsknić”: 我想你 = tęsknię za tobą. 不好意思 = sorry, głupio mi. 加油 = dasz radę! (dosł. „dolej oliwy”). 舒服 = wygodnie; 不舒服 = źle się czuję.', words: ['舒服|wygodnie, dobrze', '不舒服|źle się czuję', '无聊|nudno', '紧张|zdenerwowany, spięty', '担心|martwić się', '失望|rozczarowany', '激动|podekscytowany', '感动|wzruszony', '后悔|żałować', '讨厌|nie znosić', '想你|tęsknię za tobą', '心情|nastrój', '不好意思|sorry, głupio mi', '没关系|nic nie szkodzi', '加油|dasz radę!'] },
    { kind: 'list', vulg: true, rule: 'Złość i zmęczenie potocznie. <b>…死了</b> to wzmacniacz „jak cholera”: 烦死了 = wkurza mnie to strasznie. Przekleństwa i wyzwiska są w temacie <b>Przekleństwa i slang</b>.', words: ['气死我了|wkurwia mnie to! (pot.)', '火大|wkurzony (pot.)', '发火|wściec się, wybuchnąć', '抓狂|dostać szału', '烦死了|wkurza mnie to strasznie', '受够了|mam dość', '郁闷|zdołowany, wkurzony', '崩溃|załamka, jestem rozwalony', '无语|brak słów (zażenowanie)', '丢人|obciach', '爽|zajebiście! (pot.)'] },
  ] },
  { id: 'przeklenstwa', name: 'Przekleństwa i slang', icon: '靠', color: '#9c2f2f', noWeekly: true, blocks: [
    { kind: 'list', rule: 'Wykrzyknienia od łagodnych do mocnych: <b>我去</b> i <b>靠</b> to „kurde”, <b>我靠</b> i <b>卧槽</b> to „o kurwa!” (zdziwienie), <b>妈的</b> i <b>他妈的</b> to „kurwa (mać)”, a <b>操</b> jest bardzo mocne. W piśmie i w internecie często się je ukrywa: <b>草</b> (trawa, ten sam dźwięk) zamiast 操 albo 肏, 草泥马 zamiast 操你妈. Na północy zamiast 操 mówi się <b>日</b>: 我日, 日了狗了.', words: ['我去|o kurde! (pot.)', '靠|kurde!, kurwa! (pot.)', '我靠|o kurwa, ja pierdolę (pot.)', '卧槽|o kurwa! (wulg., zdziwienie)', '妈的|kurwa (wulg.)', '他妈的|kurwa mać (wulg.)', '操|kurwa, pierdolić (bardzo wulg.)', '见鬼|do diabła, cholera', '该死|cholera, przeklęty', '倒霉|pech, kurde (pot.)', '妈呀|o matko!', '尼玛|kurde, ja pierdolę (internet, wulg.)', '草|ukryte 操 (dosł. trawa); w necie też „lol”', '肏|pierdolić (właściwy znak, bardzo wulg.)', '我日|o kurwa (wulg., północ)', '日了狗了|ja pierdolę, kurwa mać (wulg.)', '他娘的|kurwa mać (wulg., wersja z 娘)', '你大爷|pierdol się (Pekin, pot.)'] },
    { kind: 'list', rule: 'Do kogoś: <b>滚</b> (dosł. „turlaj się”) = spierdalaj, <b>闭嘴</b> = zamknij się. Wszystko z 妈 (matka) jest bardzo mocne, bo obraża rodzinę: 去你妈的, 操你妈.', words: ['滚|spierdalaj (wulg.)', '滚蛋|wypierdalaj, spadaj (wulg.)', '滚开|spadaj, zjeżdżaj (wulg.)', '去你的|odwal się (pot.)', '去你妈的|spierdalaj (bardzo wulg.)', '闭嘴|zamknij się, stul pysk', '去死|zdychaj, idź do diabła (wulg.)', '关你屁事|gówno cię to obchodzi (wulg.)', '你有病吧|pojebało cię? (pot.)', '搞什么鬼|co ty, kurde, odpierdalasz? (pot.)', '操你妈|pierdol się (dosł. o matce, bardzo wulg.)', '草泥马|„alpaka”: ukryte 操你妈 (wulg.)', '你妈逼|kurwa twoja mać (bardzo wulg.)', '去吃屎|idź zjeść gówno (wulg.)', '滚犊子|spierdalaj (pn.-wsch. Chiny, wulg.)', '丢你老母|pierdol się (kantoński, dīu nei lóu móu, bardzo wulg.)'] },
    { kind: 'list', rule: 'Wyzwiska. Najmocniejsze: <b>傻逼</b> (właściwie 傻屄, 屄 = cipa), <b>二逼</b>, <b>婊子</b>, <b>狗日的</b>. W sieci się je ukrywa: 煞笔 albo SB zamiast 傻逼, 2B zamiast 二逼. Regionalne: 龟儿子 i 瓜娃子 (Syczuan), 扑街 (Kanton). Zwierzęta też obrażają: 猪头 (świńska głowa) = tępak, 狗东西 = gnida, 菜鸟 = lamus.', words: ['白痴|idiota', '二货|głupek, przygłup (pot.)', '神经病|świr, pojeb (pot.)', '脑残|debil, móżdżek (obraźl.)', '傻逼|debil, chuj (bardzo wulg.)', '混蛋|drań, gnój (wulg.)', '王八蛋|skurwysyn (wulg.)', '废物|nieudacznik, zero', '垃圾|śmieć; beznadziejny (pot.)', '贱人|szmata, podła osoba (wulg.)', '婊子|dziwka (bardzo wulg., obraźl.)', '狗东西|gnida, kanalia (wulg.)', '猪头|tępak, baran (pot.)', '菜鸟|lamus, żółtodziób (pot.)', '癞蛤蟆|ropucha, brzydal (obraźl.)', '屌丝|przegryw, frajer (slang)', '渣男|chujowy facet, bawidamek (pot.)', '渣女|zła dziewczyna, łamaczka serc (pot.)', '舔狗|podlizus, „simp” (slang)', '杠精|wieczny kłótnik, troll (slang)', '小气鬼|sknera', '傻屄|głupia cipa, debil (bardzo wulg., właściwy znak)', '煞笔|ukryte 傻逼 (internet)', 'SB|skrót od 傻逼 (internet)', '二逼|skończony debil, pajac (wulg.)', '2B|skrót od 二逼 (internet)', '蠢货|kretyn, głąb (wulg.)', '逗比|głupek, jajcarz (slang)', '狗日的|skurwysyn (bardzo wulg.)', '狗娘养的|sukinsyn (wulg.)', '龟儿子|skurwiel (Syczuan, wulg.)', '瓜娃子|głupek (Syczuan, pot.)', '扑街|skurwiel, „padnij na ulicy” (kantoński, wulg.)', '不要脸|bezczelny, bez wstydu', '白眼狼|niewdzięcznik', '绿茶婊|fałszywa niewinna (wulg.)'] },
    { kind: 'list', rule: 'Gówno prawda i bzdury: <b>放屁</b> (dosł. „puszczać bąki”) = pierdolisz!, <b>扯淡</b> = pierdolić głupoty.', words: ['放屁|gówno prawda! pierdolisz! (wulg.)', '狗屁|gówno prawda, bzdura (wulg.)', '屁话|pierdolenie, bzdury (wulg.)', '扯淡|pierdolić głupoty (pot.)', '胡说八道|bzdury, brednie', '吹牛|przechwalać się, ściemniać', '吹牛逼|pierdolić, że jest się zajebistym (wulg.)', '狗屎|gówno (wulg.)', '锤子|gówno, chuja (Syczuan: 你懂个锤子 = gówno wiesz)'] },
    { kind: 'list', rule: 'Slang na plus: <b>牛逼</b> (w skrócie 牛 albo NB) = zajebisty, <b>666</b> = „ale zajebiście!” (6 brzmi jak 溜 „gładko”). 装逼 = szpanować.', words: ['牛逼|zajebisty (wulg.)', '牛|super, mocne (slang)', '666|zajebiście! (internet)', '爽|zajebiście! (pot.)', '装逼|szpanować, zgrywać się (wulg.)', '靠谱|ogarnięty, można na nim polegać (slang)', '离谱|absurd, przegięcie (slang)', '醉了|no bez jaj, padłem (slang)'] },
  ] },
  { id: 'pytania', name: 'Pytania', icon: '吗', color: '#4a2f8a', blocks: [
    { kind: 'list', rule: 'Pytajnik stoi tam, gdzie będzie odpowiedź: 你是<b>谁</b>? → 我是 Kuba. Na „tak/nie” wystarczy <b>吗</b> na końcu zdania.', words: ['谁', '什么', '哪', '哪儿', '哪里', '几', '多少', '怎么', '怎么样', '为什么', '什么时候', '吗', '呢'] },
    { kind: 'list', more: true, rule: '<b>多 + przymiotnik</b> = jak bardzo: 多大 ile lat / jak duży, 多远 jak daleko, 多久 jak długo. Pytanie tak/nie bez 吗: powtórz czasownik z 不 – 是不是?, 好不好?. 怎么了? = co się stało?', words: ['多大|ile lat', '多远|jak daleko', '多久|jak długo', '怎么了|co się stało?', '干什么|co robisz?', '是不是|czy tak?', '好不好|dobrze?, może być?', '对吧|prawda?', '真的吗|naprawdę?', '哪个|który', '为啥|czemu (potocznie)'] },
  ] },
];
export const BY_TOPIC = new Map(TOPICS.map((t) => [t.id, t]));
// Słowo w temacie może mieć własną etykietę: '天|dzień' (znaczenie pasujące do tematu zamiast pierwszego słownikowego).
export const splitTW = (s) => { const [w, label] = s.split('|'); return { w, label: label || null }; };
// Bez bloków „Mocniej” (wulgarne): nie liczą się do postępu tematu ani do quizów.
export const topicWords = (t) => [...new Set(t.blocks.filter((b) => !b.vulg).flatMap((b) => b.words.map((s) => splitTW(s).w)))];

// Wpis słowa: { w, pinyin, pl, en, char: true dla pojedynczego znaku z bazy }.
export function entryOf(w) {
  const x = BY_WORD.get(w);
  if (x) return x;
  const c = BY_HANZI.get(w);
  return c ? { w, pinyin: c.pinyin, pl: c.pl, en: c.en, char: true } : null;
}
// Odblokowane: znasz wszystkie znaki z bazy (znaki spoza bazy nie blokują).
// Słowa bez żadnego znaku z Twojej listy (np. 豆腐, 葡萄) to „dodatkowe”: nie da się ich odblokować,
// więc nie wyglądają jak znane, nie liczą się do postępu i nie trafiają do quizu; można je otworzyć i dodać do trudnych.
export const isExtraWord = (w) => ![...w].some((h) => BY_HANZI.has(h));
export const topicUnlocked = (w) => { const hz = [...w].filter((h) => BY_HANZI.has(h)); return hz.length > 0 && hz.every((h) => isKnown(h)); };
export function topicProgress(t) {
  const ws = topicWords(t);
  const core = ws.filter((w) => !isExtraWord(w));
  return { done: core.filter(topicUnlocked).length, total: core.length, extra: ws.length - core.length };
}

// Temat tygodnia: ta sama kolejność na obu telefonach (stałe tasowanie), co tydzień kolejny temat.
const WEEK_ORDER = (() => { const ids = TOPICS.filter((t) => !t.noWeekly).map((t) => t.id); let s = 20261207; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; } return ids; })();
export function weeklyTopic(wk) {
  const n = Math.round((new Date(`${wk}T12:00:00`) - new Date('2026-12-07T12:00:00')) / (7 * 864e5));
  const i = ((n % WEEK_ORDER.length) + WEEK_ORDER.length) % WEEK_ORDER.length;
  return BY_TOPIC.get(n === 0 ? 'kolory' : WEEK_ORDER[i]); // pierwszy tydzień: Kolory
}
// Talia quizu tygodnia: najpierw odblokowane słowa tematu, potem pozostałe (bez słów spoza listy znaków), maks. 12.
// Ten sam zestaw dla obojga (losowanie z ziarnem tygodnia), tylko z podstawowych bloków tematu (bez „Częste i trudniejsze” i bloków adv).
export function weeklyWords(t, wk = '') {
  const base = [...new Set(t.blocks.filter((b) => !b.more && !b.adv && !b.vulg).flatMap((b) => b.words.map((s) => splitTW(s).w)))].filter((w) => !isExtraWord(w));
  let s = [...wk].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 2147483647, 7);
  const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  return base.map((w) => [rnd(), w]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, 12);
}
