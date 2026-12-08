// Tematy: słowa pogrupowane po znaczeniu (dni, rodzina, kolory…), z mini-regułą i układem graficznym.
// Słowa z listy HSK (words.js) i pojedyncze znaki (data.js) biorą stamtąd pinyin i tłumaczenie;
// brakujące słowa są w EXTRA i trafiają do BY_WORD (bez dopisywania do list HSK), żeby działały karta słowa i trudne słowa.
import { BY_HANZI } from './data.js';
import { BY_WORD } from './words.js';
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
];
for (const [w, pinyin, en, pl] of EXTRA) if (!BY_WORD.has(w)) BY_WORD.set(w, { w, pinyin, hsk: 0, en, pl, topic: true });

// Blok: { kind: układ, words, rule? }. Rodzaje: week, axis, sun, months, numbers, family, cross, colors, list.
export const TOPICS = [
  { id: 'czas', name: 'Dni i czas', icon: '星', color: '#2f5d8a', blocks: [
    { kind: 'week', rule: '<b>星期 + liczba</b> = dzień tygodnia: 星期一 to poniedziałek, 星期二 wtorek… Niedziela to wyjątek: <b>星期天</b> (albo 星期日).', words: ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期天'] },
    { kind: 'axis', rule: '<b>前</b> = przed, <b>后</b> = po. Od przedwczoraj do pojutrza: 前天 → 昨天 → 今天 → 明天 → 后天.', words: ['前天', '昨天', '今天', '明天', '后天'] },
    { kind: 'list', words: ['星期|tydzień', '星期日|niedziela', '周末', '每天', '天|dzień', '日|dzień (data)', '周|tydzień', '现在', '时候', '以前', '以后', '已经'] },
  ] },
  { id: 'godziny', name: 'Zegar i chwile', icon: '点', color: '#2f6f8a', blocks: [
    { kind: 'clock', rule: 'Godzina to <b>liczba + 点</b>: 三点 = trzecia. 半 = wpół (三点半 = 3:30), 一刻 = kwadrans (两点一刻 = 2:15), a 差 = „brakuje”: 差五分三点 = za pięć trzecia. Pytanie: 现在几点?', words: ['点|godzina', '几点', '现在几点', '点钟', '半|wpół', '刻|kwadrans', '分|minuta', '差|za… (brakuje)', '三点半', '两点一刻', '差五分三点', '小时', '分钟'] },
    { kind: 'list', rule: '<b>Czas + 以后</b> = za…: 一分钟以后 za minutę, 一个小时以后 za godzinę. <b>Czas + 以前</b> = …temu. Na „zaraz” mówi się 马上, na „chwileczkę” 等一下.', words: ['马上', '一会儿', '等一下', '刚才', '快|wkrótce; szybko', '一分钟以后', '一个小时以后', '两天以后', '五分钟以前', '前天', '后天'] },
  ] },
  { id: 'pory', name: 'Pory dnia', icon: '早', color: '#8a5a2f', blocks: [
    { kind: 'sun', rule: '<b>上</b> = przed, <b>下</b> = po: 上午 to przedpołudnie, 下午 popołudnie, a 中午 (środek) to południe.', words: ['早上', '上午', '中午', '下午', '晚上', '夜里'] },
    { kind: 'list', words: ['早', '晚', '白天'] },
  ] },
  { id: 'miesiace', name: 'Miesiące i daty', icon: '月', color: '#5a2f8a', blocks: [
    { kind: 'months', rule: '<b>Liczba + 月</b> = miesiąc: 一月 to styczeń, 十二月 grudzień. Data idzie od największego: 2026年 12月 8号.', words: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'] },
    { kind: 'list', words: ['月', '号', '年', '今年', '去年', '明年', '生日', '春节'] },
  ] },
  { id: 'liczby', name: 'Liczby', icon: '十', color: '#2f8a5a', blocks: [
    { kind: 'numbers', rule: 'Liczby składa się jak klocki: <b>十一</b> = 10 + 1, <b>二十</b> = 2 × 10, <b>二十一</b> = 2 × 10 + 1. Przed słowem z liczebnikiem „dwa” to <b>两</b>.', words: ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'] },
    { kind: 'list', words: ['百', '千', '万', '两', '半', '第一', '几', '多少'] },
  ] },
  { id: 'rodzina', name: 'Rodzina', icon: '家', color: '#8a2f45', blocks: [
    { kind: 'family', rule: 'Starsze i młodsze rodzeństwo to osobne słowa: <b>哥哥</b> starszy brat, <b>弟弟</b> młodszy, <b>姐姐</b> starsza siostra, <b>妹妹</b> młodsza.', words: ['爷爷', '奶奶', '爸爸', '妈妈', '哥哥', '姐姐', '弟弟', '妹妹', '儿子', '女儿'] },
    { kind: 'list', words: ['丈夫', '妻子', '孩子', '家', '家人', '朋友'] },
  ] },
  { id: 'kierunki', name: 'Kierunki i miejsca', icon: '上', color: '#2f7a8a', blocks: [
    { kind: 'cross', rule: 'Kierunek + <b>边</b> = strona: 上边 na górze, 左边 po lewej. Strony świata: <b>东 南 西 北</b>.', words: ['上', '下', '左', '右', '前', '后', '里', '外', '东', '南', '西', '北'] },
    { kind: 'list', words: ['上边', '下边', '左边', '右边', '前边', '后边', '里边', '外边', '中间', '旁边', '这里', '那里', '哪里'] },
  ] },
  { id: 'kolory', name: 'Kolory', icon: '色', color: '#8a2f7a', blocks: [
    { kind: 'colors', rule: '<b>Kolor + 色</b> = nazwa koloru: 红 czerwony → 红色. Samo 色 znaczy „kolor”, a 颜色 to „barwa”.', words: ['红色', '黄色', '蓝色', '绿色', '白色', '黑色', '粉色', '紫色', '灰色', '橙色'] },
    { kind: 'list', words: ['颜色'] },
  ] },
  { id: 'jedzenie', name: 'Jedzenie', icon: '饭', color: '#a0522d', blocks: [
    { kind: 'list', rule: '<b>饭</b> to „posiłek”: 早饭 śniadanie, 午饭 obiad, 晚饭 kolacja.', words: ['饭', '早饭', '午饭', '晚饭', '米饭', '面条', '饺子', '包子', '面包', '鸡蛋', '肉', '鱼', '菜', '吃', '饿', '好吃', '餐厅'] },
  ] },
  { id: 'picie', name: 'Picie', icon: '茶', color: '#3f8a6a', blocks: [
    { kind: 'list', rule: '<b>喝</b> = pić. Gdy chce się pić: 我渴了.', words: ['水', '茶', '咖啡', '牛奶', '果汁', '啤酒', '酒', '喝', '渴', '杯子'] },
  ] },
  { id: 'owoce', name: 'Owoce i warzywa', icon: '果', color: '#c0392b', blocks: [
    { kind: 'list', rule: '<b>果</b> = owoc: 水果 owoce, 苹果 jabłko, 果汁 sok.', words: ['水果', '苹果', '香蕉', '西瓜', '橙子', '草莓', '蔬菜', '西红柿'] },
  ] },
  { id: 'zwierzeta', name: 'Zwierzęta', icon: '鹿', color: '#7a6a2f', blocks: [
    { kind: 'list', words: ['动物', '狗', '猫', '鸟', '鱼', '马', '牛', '羊', '鸡', '鹿', '熊猫', '老虎'] },
  ] },
  { id: 'pogoda', name: 'Pogoda i pory roku', icon: '天', color: '#2f6a8a', blocks: [
    { kind: 'list', rule: 'Pora roku + <b>天</b>: 春天 wiosna, 夏天 lato, 秋天 jesień, 冬天 zima. „Pada deszcz” to dosłownie „spada deszcz”: 下雨.', words: ['春天', '夏天', '秋天', '冬天', '天气', '晴', '阴', '下雨', '下雪', '刮风', '冷', '热', '暖和', '凉快', '太阳', '雨', '雪', '风'] },
  ] },
  { id: 'cialo', name: 'Ciało', icon: '身', color: '#a35a6a', blocks: [
    { kind: 'list', words: ['身体', '头', '头发', '脸', '眼睛', '耳朵', '鼻子', '嘴', '手', '脚', '腿', '肚子', '心'] },
  ] },
  { id: 'ubrania', name: 'Ubrania', icon: '衣', color: '#6a4a8a', blocks: [
    { kind: 'list', rule: '<b>穿</b> = zakładać ubrania i buty. Czapkę, okulary i biżuterię „nosi się” innym słowem: 戴.', words: ['衣服', '裤子', '裙子', '衬衫', '大衣', '鞋', '帽子', '袜子', '穿'] },
  ] },
  { id: 'dom', name: 'Dom', icon: '房', color: '#5a6a2f', blocks: [
    { kind: 'list', words: ['家', '房子', '房间', '门', '桌子', '椅子', '床', '厨房', '洗手间', '电视', '冰箱', '电脑', '手机'] },
  ] },
  { id: 'szkola', name: 'Szkoła i praca', icon: '学', color: '#2f4a8a', blocks: [
    { kind: 'list', rule: '<b>上</b> i <b>下</b> to też „zacząć” i „skończyć”: 上课 / 下课 lekcja, 上班 / 下班 praca.', words: ['学校', '老师', '学生', '同学', '上课', '下课', '考试', '作业', '书', '笔', '工作', '公司', '医生', '上班', '下班'] },
  ] },
  { id: 'transport', name: 'Transport', icon: '车', color: '#4a5a6a', blocks: [
    { kind: 'list', rule: 'Pojazdem się „siedzi”: <b>坐</b> 飞机 lecieć samolotem, 坐火车 jechać pociągiem. Ale samochód się prowadzi: <b>开车</b>.', words: ['车', '汽车', '出租车', '公共汽车', '地铁', '火车', '飞机', '自行车', '船', '开车', '坐', '走', '到', '机场', '站'] },
  ] },
  { id: 'zakupy', name: 'Zakupy i pieniądze', icon: '钱', color: '#8a6a1f', blocks: [
    { kind: 'list', rule: '<b>块</b> mówi się na co dzień, <b>元</b> pisze się na cenach: 十块 = 十元 = 10 juanów.', words: ['买', '卖', '钱', '块', '元', '多少钱', '贵', '便宜', '付钱', '打折', '商店', '超市'] },
  ] },
  { id: 'emocje', name: 'Emocje i samopoczucie', icon: '心', color: '#a33a62', blocks: [
    { kind: 'list', words: ['高兴', '快乐', '开心', '难过', '生气', '着急', '害怕', '累', '忙', '喜欢', '爱', '觉得'] },
  ] },
  { id: 'pytania', name: 'Pytania', icon: '吗', color: '#4a2f8a', blocks: [
    { kind: 'list', rule: 'Pytajnik stoi tam, gdzie będzie odpowiedź: 你是<b>谁</b>? → 我是 Kuba. Na „tak/nie” wystarczy <b>吗</b> na końcu zdania.', words: ['谁', '什么', '哪', '哪儿', '哪里', '几', '多少', '怎么', '怎么样', '为什么', '什么时候', '吗', '呢'] },
  ] },
];
export const BY_TOPIC = new Map(TOPICS.map((t) => [t.id, t]));
// Słowo w temacie może mieć własną etykietę: '天|dzień' (znaczenie pasujące do tematu zamiast pierwszego słownikowego).
export const splitTW = (s) => { const [w, label] = s.split('|'); return { w, label: label || null }; };
export const topicWords = (t) => [...new Set(t.blocks.flatMap((b) => b.words.map((s) => splitTW(s).w)))];

// Wpis słowa: { w, pinyin, pl, en, char: true dla pojedynczego znaku z bazy }.
export function entryOf(w) {
  const x = BY_WORD.get(w);
  if (x) return x;
  const c = BY_HANZI.get(w);
  return c ? { w, pinyin: c.pinyin, pl: c.pl, en: c.en, char: true } : null;
}
// Odblokowane: znasz wszystkie znaki z bazy (znaki spoza bazy nie blokują).
export const topicUnlocked = (w) => { const hz = [...w].filter((h) => BY_HANZI.has(h)); return hz.length > 0 && hz.every((h) => isKnown(h)); };
export function topicProgress(t) {
  const ws = topicWords(t);
  return { done: ws.filter(topicUnlocked).length, total: ws.length };
}
