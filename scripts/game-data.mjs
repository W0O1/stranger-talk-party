const portrait = file => `assets/portraits/${file}.webp`;
const thumb = file => `assets/portraits/thumbs/${file}.webp`;

const ability = (name, family, description) => ({ name, family, description });
const character = (subject, name, file, power) => ({ subject, name, portrait: portrait(file), thumbnail: thumb(file), ability: power });

export const CHARACTERS = [
  character('001','HENRY','henry',ability('TIME REWIND','control','重播上一道问题，由另一名愿意的玩家回答。')),
  character('002','ELEVEN','eleven',ability('VOID SEARCH','seer','查看当前信号并更换一张同层级问题。')),
  character('003','MIKE WHEELER','mike-wheeler',ability('PARTY LEADER','link','让下一次 Echo 变成双人共同回答。')),
  character('004','WILL BYERS','will-byers',ability('TRUE SIGHT','seer','感应当前信号，并更换一张同层级问题。')),
  character('005','DUSTIN HENDERSON','dustin-henderson',ability('CEREBRO','link','把下一次 Echo 变成全员一句话回答。')),
  character('006','LUCAS SINCLAIR','lucas-sinclair',ability('THE STRATEGIST','control','把当前未揭晓问题切换为另一张同层级问题。')),
  character('007','MAX MAYFIELD','max-mayfield',ability('RUNNING UP THAT HILL','guardian','解除当前正在生效的特殊协议。')),
  character('008','NANCY WHEELER','nancy-wheeler',ability('INVESTIGATION','control','为当前回答追加一次深入追问。')),
  character('009','JONATHAN BYERS','jonathan-byers',ability('QUIET LENS','link','让下一次 Echo 邀请另一位玩家补充观察。')),
  character('010','STEVE HARRINGTON','steve-harrington',ability('THE BABYSITTER','guardian','关闭当前问题并安全换成普通问题。')),
  character('011','ROBIN BUCKLEY','robin-buckley',ability('FAST TRANSLATION','link','把下一次 Echo 改成快速选边。')),
  character('012','JIM HOPPER','jim-hopper',ability("CHIEF'S VETO",'guardian','取消当前特殊信号并换成普通问题。')),
  character('013','JOYCE BYERS','joyce-byers',ability('CHRISTMAS LIGHTS','seer','感应并更换当前未揭晓信号。')),
  character('014','ERICA SINCLAIR','erica-sinclair',ability('NO FREE SAMPLES','distort','让下一次 Echo 变成提问者也要回答。')),
  character('015','EDDIE MUNSON','eddie-munson',ability('DUNGEON MASTER','distort','把下一次 Echo 变成全员故事接力。')),
  character('016','BILLY HARGROVE','billy-hargrove',ability('FULL THROTTLE','distort','主动承担下一回合，不改变原有轮换顺序。')),
  character('017','MURRAY BAUMAN','murray-bauman',ability('CONSPIRACY','seer','预测并重新抽取当前未揭晓问题。')),
  character('018','BARB HOLLAND','barb-holland',ability('MISSING FROM THE FILE','guardian','关闭当前问题但不消耗正式回合。')),
  character('019','KAREN WHEELER','karen-wheeler',ability('SAFE HOUSE','guardian','解除当前协议并保护房间回到稳定状态。')),
  character('020','SUZIE','suzie',ability('NEVERENDING SIGNAL','link','让下一次 Echo 变成双人互答。')),
  character('021','VICKIE','vickie',ability('MIXTAPE','control','在普通与深度信号之间重新选择当前问题。')),
  character('022','SCOTT CLARKE','scott-clarke',ability('CONTROLLED EXPERIMENT','control','把下一次 Echo 变成倒数后全员同时回答。')),
  character('023','HOLLY WHEELER','holly-wheeler',ability('THE WITNESS','seer','预感当前问题并更换一张同层级问题。')),
  character('024','VECNA','vecna',ability('THE CURSE','distort','扭曲下一次 Echo，由另一名愿意的玩家先回答。')),
  character('025','DEMOGORGON','demogorgon',ability('OPEN THE GATE','distort','把当前未揭晓问题转换成特殊信号。'))
];

const card = (id, signal, kind, tag, text, options = []) => ({ id, signal, kind, tag, text, options });

export const CARDS = [
  card('O01','ordinary','choice','THE PARTY ROLE','在今晚的冒险小队里，你最接近哪一种角色？',['核心行动者','团队军师','可靠守护者','直觉侦察员']),
  card('O02','ordinary','choice','SAFE HOUSE','如果 Hawkins 出现异常，你会把哪里当作安全屋？',['自己的房间','音乐或耳机里','朋友身边','一间通宵营业的小店']),
  card('O03','ordinary','choice','EIGHTIES REWIND','如果回到 1983 年，你最想体验什么？',['街机厅','地下室桌游','骑单车探险','逛 Starcourt']),
  card('O04','ordinary','choice','COMFORT FOOD','心情掉进颠倒世界时，什么食物最能把你拉回来？',['甜食','炸物','热汤或火锅','冰镇饮料']),
  card('O05','ordinary','choice','SIGNAL FOUND','你的情绪频道通常播放什么？',['慢综艺','剧集电影','音乐','安静']),
  card('O06','ordinary','choice','D&D STATS','你的初始最高属性是什么？',['智力','魅力','力量','幸运']),
  card('O07','ordinary','choice','TRAVEL PARTY','旅行中你最不能接受哪种队友行为？',['完全不做攻略','永远起不来床','对吃的极度挑剔','拍照停不下来']),
  card('O08','ordinary','choice','THE VOID POWER','如果借到 Eleven 的能力一天，你会怎么使用？',['寻找失物','隔空取物','短暂读心','建立保护罩']),
  card('O09','ordinary','text','SCOOPS AHOY','如果我们一起在 Starcourt 打暑假工，最可能因为什么离谱理由被炒鱿鱼？'),
  card('O10','ordinary','text','THE LOTTERY','意外收到五千万后，除存钱和还款外，你第一件会做的事是什么？'),
  card('O11','ordinary','text','BUCKET LIST','有什么事情是你这辈子一定想完成一次的？'),
  card('O12','ordinary','text','PET PEEVE','生活里哪件很小的事，会让你瞬间烦躁？'),
  card('O13','ordinary','text','THE LIFE SWAP','如果和在座某人交换人生 24 小时，你会选谁？最想体验什么？'),
  card('O14','ordinary','text','BODY SWAP','明天醒来变成右手边的人，你会先做什么？'),
  card('O15','ordinary','text','HORROR MOVIE CAST','如果我们在拍恐怖片，谁最像第一个发现异常的人？'),
  card('O16','ordinary','text','THE FBI AGENT','说出最近常用的一个 Emoji 和它通常代表的心情；也可以关闭大门。'),
  card('O17','ordinary','text','TIME CAPSULE','十年前的你，最可能留下什么让现在的自己脚趾抠地的内容？'),
  card('O18','ordinary','text',"MURRAY'S THEORY",'现场编造一个关于在座某人的善意阴谋论。'),
  card('O19','ordinary','text','STARCOURT SHIFT','如果大家都在 Starcourt 工作，你觉得自己会被分到什么岗位？'),
  card('O20','ordinary','text','SUPERSTITION SCAN','你有哪一种半信半疑、但偶尔会偷偷参考的玄学？'),
  card('O21','ordinary','text','THE LAST DAY','如果今天是你在这座城市的最后一天，你最想怎么度过？'),
  card('O22','ordinary','text','ESCAPE PLAN','不考虑现实条件，你最想在哪座城市或角落住上一年？'),
  card('O23','ordinary','text','THE RECRUITER','你会把在座哪位推荐给自己的好朋友认识？为什么？'),
  card('O24','ordinary','text','HIDDEN POWER','自信地说出自己三个真实优点，禁止谦虚。'),
  card('O25','ordinary','text','THE HOT TAKE','说一个你相信、但现场可能有人不同意的轻松观点。'),
  card('O26','ordinary','text','PARTY INVENTORY','如果今晚只能带走一种共同记忆，你希望是哪一种？'),
  card('O27','ordinary','text','WALKIE CHECK','用一句 “Do you copy?” 开头，向在座某人发送一条消息。'),
  card('O28','ordinary','text','ARCADE SCORE','有什么你并不擅长，却一直玩得很开心的事？'),
  card('O29','ordinary','text','HAWKINS WEATHER','用一种天气形容你最近的生活状态。'),
  card('O30','ordinary','text','PARTY PHOTO','如果现在拍一张合照，你希望未来看到它时记起什么？'),

  card('D01','deep','text',"FRIENDS DON'T LIE",'朋友做过哪件小事，让你确认这个人值得信任？'),
  card('D02','deep','text','GROWTH SIGNAL','相比一年前，你在哪件事上悄悄变得更勇敢了？'),
  card('D03','deep','text','CLASSIFIED FILE','你有没有一个很少向外广播的习惯或小仪式？'),
  card('D04','deep','text','DARK FREQUENCY','最近一次低落里，是什么信号把你慢慢拉了回来？'),
  card('D05','deep','text','REAL SELF','什么情境下，你最像真实的自己？'),
  card('D06','deep','text','TOLERATING','生活里有什么是你正在勉强接受、但其实并不满意的？'),
  card('D07','deep','text','SOFT SPOT','有什么事很久没做了，但每次想起仍会心软？'),
  card('D08','deep','text','THE TRIGGER','什么行为最容易让你关闭沟通频道？'),
  card('D09','deep','text','VOID CONFESSION','有没有一张你不会展示、但愿意描述来历的照片？你也可以关闭大门。'),
  card('D10','deep','text','PRIORITIES','在爱、事业、爱好与家庭之间，你现阶段最想优先保护什么？'),
  card('D11','deep','text','THE LAST CALL','如果今晚只能认真感谢一个人，你最想对谁说什么？'),
  card('D12','deep','text','UPSIDE DOWN SCAN','在座谁的生活方式和你差异最大？你对 TA 最好奇什么？'),
  card('D13','deep','text','MEMORY EXTRACT','讲一件发生在你身上、听起来像编的但完全真实的事。'),
  card('D14','deep','text','THE UNSENT MESSAGE','有没有一句话，你希望更早对某个人说？'),
  card('D15','deep','text','SAFE DISTANCE','当你需要独处时，希望亲近的人如何理解你？'),
  card('D16','deep','text','THE MIRROR','别人对你的哪一种评价，曾经让你重新认识自己？'),
  card('D17','deep','text','LOST SIGNAL','你和谁曾经很亲近，现在却慢慢失去了联系？你怀念什么？'),
  card('D18','deep','text','THE PROMISE','你正在努力兑现对自己的哪个承诺？'),
  card('D19','deep','text','HIDDEN ROOM','如果内心有一个不上锁的房间，里面现在放着什么？'),
  card('D20','deep','text','THE OTHER SIDE','你希望别人更容易理解你的哪一面？'),
  card('D21','deep','text','SIGNAL NOISE','最近什么外界声音让你很难听见自己的想法？'),
  card('D22','deep','text','THE ANCHOR','当生活失控时，什么人或习惯最能让你稳定下来？'),
  card('D23','deep','text','AFTER THE STORM','你经历过哪次改变，当时很难，现在却感谢它发生？'),
  card('D24','deep','text','DAWN REPORT','如果明早醒来有一件心事变轻了，你希望是哪一件？'),

  card('S01','special','event','THE HIVE MIND','下一道问题由全员轮流作答，不重复前面的人。'),
  card('S02','special','event','WALKIE TALKIE','接下来两轮，每次说完话都要加上 “Over”。忘记时由全场提醒。'),
  card('S03','special','event','THE RELAY','从“那天晚上，我们发现墙上多了一扇门”开始，每人接一句完成故事。'),
  card('S04','special','event','MIRROR PROTOCOL','两名自愿玩家在下一轮采用彼此的语气回答。'),
  card('S05','special','event','FREQUENCY SYNC','全员想一个词，倒数后同时说出；相同的人解释为什么想到它。'),
  card('S06','special','event','SILENT ZONE','接下来一分钟以手势沟通；任何人都可以随时结束协议。'),
  card('S07','special','event','MEMORY EXTRACT','一名自愿玩家讲述真实奇遇，全场猜测其中最不可思议的细节。'),
  card('S08','special','event','UPSIDE DOWN SWAP','两名自愿玩家交换下一轮的角色身份与回答顺序。'),
  card('S09','special','event','THE BROADCAST','每个人用十秒说出此刻脑中最真实的一件事；任何人可以跳过。'),
  card('S10','special','event','CONTROLLED EXPERIMENT','下一道题全员先独立思考，再倒数同时回答。'),
  card('S11','special','event','THE DOOR','全场选择：让下一题变成深度问题，或回到一张普通问题。'),
  card('S12','special','event','PARTY STATIC','当前玩家选择一种 Echo 方式：投票、追问、手势或全员回答。'),
  card('A01','special','asset',"SHERIFF'S BADGE",'获得一次否决权：关闭任意问题或事件，无需解释。'),
  card('A02','special','asset',"MAX'S HEADPHONES",'立即解除一个正在生效的特殊协议。'),
  card('A03','special','asset','THE BABYSITTER','邀请一名愿意的玩家与你共同回答或完成事件。'),
  card('A04','special','asset','TIME REWIND','在下一轮开始前，重播上一道问题给另一名愿意的玩家。'),
  card('A05','special','asset','THE DIRECTOR','选择下一次 Echo 的方式。'),
  card('A06','special','asset','SECRET MISSION','秘密选择一个无伤害的小动作并重复，直到有人发现。')
];

export const ECHOES = [
  { id:'E01', mode:'followup', text:'指定一名愿意的玩家，只追问一个“为什么”。' },
  { id:'E02', mode:'gesture', text:'全员用手势表示：非常相似、部分相似或完全不同。' },
  { id:'E03', mode:'all', text:'每个人用一句话给出自己的答案。' },
  { id:'E04', mode:'pair', text:'邀请一名愿意的玩家补充自己的版本。' },
  { id:'E05', mode:'vote', text:'全员投票：这是今晚目前最意外的答案吗？' },
  { id:'E06', mode:'observe', text:'说出刚才答案里你记住的一个细节。' },
  { id:'E07', mode:'followup', text:'问一个“什么时候开始发生变化”的追问。' },
  { id:'E08', mode:'all', text:'倒数 3–2–1，全员同时说出第一个想到的词。' },
  { id:'E09', mode:'pair', text:'左手边的玩家可以分享一个相似经历。' },
  { id:'E10', mode:'gesture', text:'全员指向房间里最可能给出相同答案的人。' },
  { id:'E11', mode:'vote', text:'全员选边：会做同样选择，还是会走另一条路？' },
  { id:'E12', mode:'observe', text:'当前玩家选择：接受一次追问，或直接进入下一轮。' },
  { id:'E13', mode:'all', text:'每个人用不超过五个字回应这份答案。' },
  { id:'E14', mode:'pair', text:'邀请一个最了解你的人，说说 TA 是否意外。' },
  { id:'E15', mode:'followup', text:'问一句：“如果没有现实限制，答案会改变吗？”' },
  { id:'E16', mode:'gesture', text:'全员闭眼举手：有没有人也经历过类似的事？' },
  { id:'E17', mode:'vote', text:'全员投票决定：继续追问，还是把答案封存。' },
  { id:'E18', mode:'observe', text:'用一句话为刚才的答案写一个档案标题。' }
];

export const RULES = [
  { index:'I', title:'SIGNAL', text:'十二轮信号会从 Hawkins 日常逐渐深入 White Void，并受到颠倒世界干扰。' },
  { index:'II', title:'ECHO', text:'当前玩家回答后，全场通过追问、投票、手势或共同回答留下回声。' },
  { index:'III', title:'CLOSE THE GATE', text:'任何人都可以跳过问题或停止任务，无需解释，也不会受到惩罚。' }
];

export const TRACKS = {
  entry:'assets/audio/playlist/01_Main Theme.mp3', rules:"assets/audio/playlist/03_This Isn't You.mp3", party:'assets/audio/playlist/10_Nancy and Barb.mp3', game:'assets/audio/playlist/09_Kids Two.mp3', report:'assets/audio/playlist/04_Eulogy.mp3'
};

export const SCENES = {
  entry:{desktop:'assets/scenes/editorial/entry-desktop.webp',mobile:'assets/scenes/editorial/entry-mobile.webp'},
  rules:{desktop:'assets/scenes/editorial/rules-desktop.webp',mobile:'assets/scenes/editorial/rules-mobile.webp'},
  party:{desktop:'assets/scenes/editorial/party-desktop.webp',mobile:'assets/scenes/editorial/party-mobile.webp'},
  game:{desktop:'assets/scenes/editorial/game-desktop.webp',mobile:'assets/scenes/editorial/game-mobile.webp'},
  report:{desktop:'assets/scenes/editorial/entry-desktop.webp',mobile:'assets/scenes/editorial/entry-mobile.webp'}
};
